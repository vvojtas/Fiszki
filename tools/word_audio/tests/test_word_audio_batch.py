import base64
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import word_audio  # noqa: E402
import word_audio_batch  # noqa: E402

KEY = "secret-test-key-123"
AUDIO = b"ID3-fake-mp3-bytes"


class FakeResponse:
    def __init__(self, status_code=200, payload=None):
        self.status_code = status_code
        self._payload = payload
        self.text = ""

    def json(self):
        return self._payload


class FakePost:
    def __init__(self, fail_texts=()):
        self.calls = []
        self.fail_texts = set(fail_texts)

    def __call__(self, url, **kwargs):
        self.calls.append(kwargs)
        if kwargs["json"]["input"]["text"] in self.fail_texts:
            return FakeResponse(400, {"error": {"message": f"Invalid request for key {KEY}"}})
        return FakeResponse(payload={"audioContent": base64.b64encode(AUDIO).decode()})


@pytest.fixture
def voices(tmp_path):
    d = tmp_path / "voices"
    d.mkdir()
    (d / "en-test.yaml").write_text("name: en-GB-Chirp3-HD-Aoede\nlanguageCode: en-GB\n", encoding="utf-8")
    (d / "pl-test.yaml").write_text("name: pl-PL-Chirp3-HD-Aoede\nlanguageCode: pl-PL\n", encoding="utf-8")
    return d


@pytest.fixture
def work(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    return tmp_path


def write_csv(path, rows, header="phrase,voice,output_file", bom=False):
    text = "\n".join([header, *rows]) + "\n"
    path.write_bytes(("\ufeff" if bom else "").encode() + text.encode("utf-8"))
    return path


def run(csv_path, voices, *extra, env=None, post=None):
    post = post or FakePost()
    env = {word_audio.API_KEY_ENV: KEY} if env is None else env
    code = word_audio_batch.run(["--csv", str(csv_path), "--voices-dir", str(voices), *extra], env=env, post=post)
    return code, post


def lines(capsys):
    return capsys.readouterr().out.strip().splitlines()


def test_two_rows_two_languages(work, voices, capsys):
    csv_path = write_csv(work / "b.csv", ["lion,en-test,media/en/lion.mp3", "lew,pl-test,media/pl/lew.mp3"])
    code, post = run(csv_path, voices)
    assert code == 0
    assert (work / "media/en/lion.mp3").read_bytes() == AUDIO
    assert (work / "media/pl/lew.mp3").read_bytes() == AUDIO
    assert [c["json"]["voice"]["languageCode"] for c in post.calls] == ["en-GB", "pl-PL"]
    assert lines(capsys) == [
        "created: row 1: media/en/lion.mp3",
        "created: row 2: media/pl/lew.mp3",
        "summary: created 2, skipped 0, failed 0",
    ]


def test_excel_bom_and_polish_letters(work, voices, capsys):
    csv_path = write_csv(work / "b.csv", ["żółw,pl-test,media/pl/zolw.mp3"], bom=True)
    code, post = run(csv_path, voices)
    assert code == 0
    assert post.calls[0]["json"]["input"]["text"] == "żółw"


def test_rerun_skips_everything(work, voices, capsys):
    csv_path = write_csv(work / "b.csv", ["lion,en-test,a.mp3", "lew,pl-test,b.mp3"])
    (work / "a.mp3").write_bytes(b"old")
    (work / "b.mp3").write_bytes(b"old")
    code, post = run(csv_path, voices, env={})
    assert code == 0
    assert post.calls == []
    assert lines(capsys) == [
        "skipped: row 1: a.mp3: already exists",
        "skipped: row 2: b.mp3: already exists",
        "summary: created 0, skipped 2, failed 0",
    ]
    assert (work / "a.mp3").read_bytes() == b"old"


def test_force_replaces(work, voices, capsys):
    csv_path = write_csv(work / "b.csv", ["lion,en-test,a.mp3"])
    (work / "a.mp3").write_bytes(b"old")
    code, _ = run(csv_path, voices, "--force")
    assert code == 0
    assert (work / "a.mp3").read_bytes() == AUDIO


def test_unknown_voice_in_row_2_of_3(work, voices, capsys):
    csv_path = write_csv(work / "b.csv", ["lion,en-test,1.mp3", "cat,en-us-robot,2.mp3", "lew,pl-test,3.mp3"])
    code, post = run(csv_path, voices)
    assert code == 1
    out = lines(capsys)
    assert out[0] == "created: row 1: 1.mp3"
    assert out[1].startswith("failed: row 2: 2.mp3: unknown voice 'en-us-robot'")
    assert "en-test" in out[1] and "pl-test" in out[1]
    assert out[2] == "created: row 3: 3.mp3"
    assert out[3] == "summary: created 2, skipped 0, failed 1"
    assert not (work / "2.mp3").exists()


def test_empty_phrase(work, voices, capsys):
    csv_path = write_csv(work / "b.csv", ["  ,en-test,1.mp3"])
    code, post = run(csv_path, voices)
    assert code == 1
    assert lines(capsys)[0] == "failed: row 1: 1.mp3: phrase is empty"
    assert post.calls == []
    assert not (work / "1.mp3").exists()


def test_mixed_results_in_row_order(work, voices, capsys):
    (work / "old.mp3").write_bytes(b"old")
    csv_path = write_csv(work / "b.csv", ["lion,en-test,new.mp3", "lew,pl-test,old.mp3", "cat,en-us-robot,bad.mp3"])
    code, _ = run(csv_path, voices)
    assert code == 1
    out = lines(capsys)
    assert out[0] == "created: row 1: new.mp3"
    assert out[1] == "skipped: row 2: old.mp3: already exists"
    assert out[2].startswith("failed: row 3: bad.mp3: unknown voice 'en-us-robot'")
    assert out[3] == "summary: created 1, skipped 1, failed 1"


def test_service_error_explained_without_key(work, voices, capsys):
    csv_path = write_csv(work / "b.csv", ["a,en-test,1.mp3", "b,en-test,2.mp3", "c,en-test,3.mp3", "boom,en-test,4.mp3"])
    code, _ = run(csv_path, voices, post=FakePost(fail_texts={"boom"}))
    assert code == 1
    out = capsys.readouterr().out
    failed = [l for l in out.splitlines() if l.startswith("failed: row 4: 4.mp3:")]
    assert failed and "Invalid request" in failed[0]
    assert KEY not in out
    assert not (work / "4.mp3").exists()


def test_missing_column(work, voices, capsys):
    csv_path = write_csv(work / "b.csv", ["lion,en-test"], header="phrase,voice")
    code, post = run(csv_path, voices)
    assert code == 1
    out = lines(capsys)
    assert len(out) == 1
    assert out[0].startswith("error:") and "output_file" in out[0]
    assert post.calls == []


def test_missing_key_with_work_to_do(work, voices, capsys):
    (work / "a.mp3").write_bytes(b"old")
    csv_path = write_csv(work / "b.csv", ["lion,en-test,a.mp3", "lew,pl-test,b.mp3"])
    code, post = run(csv_path, voices, env={})
    assert code == 1
    out = lines(capsys)
    assert out == [f"error: environment variable {word_audio.API_KEY_ENV} is not set; no audio was requested"]
    assert post.calls == []
    assert not (work / "b.mp3").exists()


def test_missing_csv_file(work, voices, capsys):
    code, _ = run(work / "nope.csv", voices)
    assert code == 1
    assert lines(capsys)[0].startswith("error: CSV file")


def test_phrase_with_comma_quoted(work, voices, capsys):
    csv_path = write_csv(work / "b.csv", ['"well, done",en-test,1.mp3'])
    code, post = run(csv_path, voices)
    assert code == 0
    assert post.calls[0]["json"]["input"]["text"] == "well, done"


def test_voice_loaded_once(work, voices, capsys, monkeypatch):
    calls = []
    real = word_audio_batch.load_voice
    monkeypatch.setattr(word_audio_batch, "load_voice", lambda d, n: calls.append(n) or real(d, n))
    csv_path = write_csv(work / "b.csv", ["a,en-test,1.mp3", "b,en-test,2.mp3"])
    run(csv_path, voices)
    assert calls == ["en-test"]
