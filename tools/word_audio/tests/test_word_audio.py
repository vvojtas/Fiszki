import base64
import sys
from pathlib import Path

import pytest
import requests

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import word_audio  # noqa: E402

KEY = "secret-test-key-123"
AUDIO = b"ID3-fake-mp3-bytes"


class FakeResponse:
    def __init__(self, status_code=200, payload=None, text=""):
        self.status_code = status_code
        self._payload = payload
        self.text = text

    def json(self):
        if self._payload is None:
            raise ValueError("no json")
        return self._payload


class FakePost:
    """Records calls and returns a canned response."""

    def __init__(self, response=None, exc=None):
        self.calls = []
        self.response = response or FakeResponse(
            payload={"audioContent": base64.b64encode(AUDIO).decode()}
        )
        self.exc = exc

    def __call__(self, url, **kwargs):
        self.calls.append((url, kwargs))
        if self.exc:
            raise self.exc
        return self.response


@pytest.fixture
def voices(tmp_path):
    d = tmp_path / "voices"
    d.mkdir()
    (d / "en-test.yaml").write_text(
        "name: en-GB-Chirp3-HD-Aoede\nlanguageCode: en-GB\nspeakingRate: 0.9\naudioEncoding: MP3\n",
        encoding="utf-8",
    )
    (d / "pl-test.yaml").write_text(
        "name: pl-PL-Chirp3-HD-Aoede\nlanguageCode: pl-PL\n", encoding="utf-8"
    )
    return d


def run(voices, out, *extra, env=None, post=None, text="sheep dog", voice="en-test"):
    argv = ["--voice", voice, "--text", text, "--out", str(out), "--voices-dir", str(voices), *extra]
    env = {word_audio.API_KEY_ENV: KEY} if env is None else env
    return word_audio.run(argv, env=env, post=post or FakePost())


# ---------------------------------------------------------------- voices


def test_load_valid_voice(voices):
    voice = word_audio.load_voice(voices, "en-test")
    assert voice["languageCode"] == "en-GB"
    assert voice["speakingRate"] == 0.9


def test_missing_required_key(voices):
    (voices / "broken.yaml").write_text("name: x\n", encoding="utf-8")
    with pytest.raises(word_audio.ToolError) as err:
        word_audio.load_voice(voices, "broken")
    assert "languageCode" in str(err.value) and "broken.yaml" in str(err.value)


def test_unknown_key(voices):
    (voices / "typo.yaml").write_text(
        "name: x\nlanguageCode: en-GB\nspeakingrate: 0.9\n", encoding="utf-8"
    )
    with pytest.raises(word_audio.ToolError) as err:
        word_audio.load_voice(voices, "typo")
    assert "speakingrate" in str(err.value) and "typo.yaml" in str(err.value)


def test_unknown_voice_lists_available(voices):
    with pytest.raises(word_audio.ToolError) as err:
        word_audio.load_voice(voices, "en-us-robot")
    msg = str(err.value)
    assert "en-us-robot" in msg and "en-test" in msg and "pl-test" in msg


def test_non_utf8_voice_file(voices, tmp_path, capsys):
    (voices / "ansi.yaml").write_bytes(
        "# Domyślny głos\nname: x\nlanguageCode: pl-PL\n".encode("cp1250")
    )
    out = tmp_path / "x.mp3"
    assert run(voices, out, voice="ansi") == 1
    err = capsys.readouterr().err
    assert "UTF-8" in err and "ansi.yaml" in err and not out.exists()


@pytest.mark.skipif(sys.platform == "win32", reason="POSIX permissions")
def test_created_file_is_world_readable(voices, tmp_path):
    out = tmp_path / "x.mp3"
    assert run(voices, out) == 0
    assert out.stat().st_mode & 0o777 == 0o644


def test_voice_name_cannot_escape_folder(voices):
    with pytest.raises(word_audio.ToolError):
        word_audio.load_voice(voices, "../voices/en-test")


def test_default_voices_ship_with_repo():
    en = word_audio.load_voice(word_audio.DEFAULT_VOICES_DIR, "en-gb-default")
    pl = word_audio.load_voice(word_audio.DEFAULT_VOICES_DIR, "pl-default")
    assert en["languageCode"] == "en-GB"
    assert pl["languageCode"] == "pl-PL"
    assert en["audioEncoding"] == "MP3" and pl["audioEncoding"] == "MP3"
    assert en["speakingRate"] < 1 and pl["speakingRate"] < 1


# ---------------------------------------------------------------- request


def test_request_body_matches_voice_and_key_only_in_header(voices, tmp_path):
    post = FakePost()
    assert run(voices, tmp_path / "a.mp3", post=post) == 0
    url, kwargs = post.calls[0]
    assert KEY not in url
    assert kwargs["headers"] == {"X-Goog-Api-Key": KEY}
    assert kwargs["json"] == {
        "input": {"text": "sheep dog"},
        "voice": {"languageCode": "en-GB", "name": "en-GB-Chirp3-HD-Aoede"},
        "audioConfig": {"audioEncoding": "MP3", "speakingRate": 0.9},
    }


def test_mp3_is_default_encoding(voices):
    body = word_audio.build_request(word_audio.load_voice(voices, "pl-test"), "kot")
    assert body["audioConfig"] == {"audioEncoding": "MP3"}
    assert body["voice"]["languageCode"] == "pl-PL"


def test_effects_profile_string_becomes_list():
    voice = {"name": "x", "languageCode": "en-GB", "effectsProfileId": "handset-class-device"}
    body = word_audio.build_request(voice, "cat")
    assert body["audioConfig"]["effectsProfileId"] == ["handset-class-device"]


# ---------------------------------------------------------------- run flow


def test_creates_file_and_folders(voices, tmp_path, capsys):
    out = tmp_path / "audio" / "en" / "sheep_dog.mp3"
    assert run(voices, out) == 0
    assert out.read_bytes() == AUDIO
    assert "created" in capsys.readouterr().out
    assert list(out.parent.iterdir()) == [out]  # no temp files left


def test_language_follows_voice(voices, tmp_path):
    post = FakePost()
    run(voices, tmp_path / "en.mp3", post=post, voice="en-test")
    run(voices, tmp_path / "pl.mp3", post=post, voice="pl-test")
    assert [c[1]["json"]["voice"]["languageCode"] for c in post.calls] == ["en-GB", "pl-PL"]


@pytest.mark.parametrize("text", ["", "   "])
def test_empty_text_rejected(voices, tmp_path, capsys, text):
    out = tmp_path / "x.mp3"
    post = FakePost()
    assert run(voices, out, text=text, post=post) == 1
    assert not out.exists() and not post.calls
    assert "error" in capsys.readouterr().err


def test_existing_file_skipped(voices, tmp_path, capsys):
    out = tmp_path / "x.mp3"
    out.write_bytes(b"old")
    post = FakePost()
    assert run(voices, out, post=post) == 0
    assert out.read_bytes() == b"old" and not post.calls
    assert "skipped" in capsys.readouterr().out


def test_existing_file_skipped_even_without_key(voices, tmp_path):
    out = tmp_path / "x.mp3"
    out.write_bytes(b"old")
    assert run(voices, out, env={}) == 0


def test_force_replaces_file(voices, tmp_path, capsys):
    out = tmp_path / "x.mp3"
    out.write_bytes(b"old")
    assert run(voices, out, "--force") == 0
    assert out.read_bytes() == AUDIO
    assert "created" in capsys.readouterr().out


def test_unknown_voice_run(voices, tmp_path, capsys):
    out = tmp_path / "x.mp3"
    post = FakePost()
    assert run(voices, out, voice="en-us-robot", post=post) == 1
    assert not out.exists() and not post.calls
    assert "en-test" in capsys.readouterr().err


@pytest.mark.parametrize("env", [{}, {word_audio.API_KEY_ENV: "  "}])
def test_missing_key(voices, tmp_path, capsys, env):
    out = tmp_path / "x.mp3"
    post = FakePost()
    assert run(voices, out, env=env, post=post) == 1
    assert not out.exists() and not post.calls
    assert word_audio.API_KEY_ENV in capsys.readouterr().err


def test_service_error_new_file(voices, tmp_path, capsys):
    out = tmp_path / "x.mp3"
    resp = FakeResponse(400, {"error": {"message": f"bad voice (key {KEY})"}})
    assert run(voices, out, post=FakePost(resp)) == 1
    assert not out.exists()
    assert list(tmp_path.glob("*.tmp")) == [] and list(tmp_path.glob(".*")) == []
    err = capsys.readouterr().err
    assert "bad voice" in err and "400" in err and KEY not in err


def test_service_error_keeps_forced_file(voices, tmp_path, capsys):
    out = tmp_path / "x.mp3"
    out.write_bytes(b"old")
    assert run(voices, out, "--force", post=FakePost(FakeResponse(500, text="boom"))) == 1
    assert out.read_bytes() == b"old"
    assert KEY not in capsys.readouterr().err


def test_network_error_does_not_leak_key(voices, tmp_path, capsys):
    exc = requests.ConnectionError(f"failed for {KEY}")
    assert run(voices, tmp_path / "x.mp3", post=FakePost(exc=exc)) == 1
    assert KEY not in capsys.readouterr().err


def test_missing_audio_in_response(voices, tmp_path):
    out = tmp_path / "x.mp3"
    assert run(voices, out, post=FakePost(FakeResponse(200, {}))) == 1
    assert not out.exists()
