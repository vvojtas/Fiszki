import sys
from pathlib import Path

import pytest
import yaml

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import check_datasets  # noqa: E402


def card(deck, n, en, pl, key, media_deck=None, **over):
    media_deck = media_deck or deck
    c = {
        "id": f"{deck}-{n}",
        "key": key,
        "en": en,
        "pl": pl,
        "image": f"media/{media_deck}/images/{key}.svg",
        "audio_en": f"media/{media_deck}/audio/en/{key.split('.')[0]}.mp3",
        "audio_pl": f"media/{media_deck}/audio/pl/{key.split('.')[1]}.mp3",
    }
    c.update(over)
    return c


def deck(deck_id, cards, **over):
    d = {"id": deck_id, "name": "Tiger 1, unit 1", "date": "2026-12-20", "source": "szkoła", "cards": cards}
    d.update(over)
    return d


@pytest.fixture
def ds(tmp_path):
    d = tmp_path / "datasets"
    d.mkdir()
    return d


def write(ds, name, data, make_media=True):
    (ds / f"{name}.yaml").write_text(yaml.safe_dump(data, allow_unicode=True, sort_keys=False), encoding="utf-8")
    if make_media and isinstance(data, dict):
        for c in data.get("cards") or []:
            if not isinstance(c, dict):
                continue
            for f in check_datasets.LINK_FIELDS:
                v = c.get(f)
                if isinstance(v, str) and ".." not in v and "\\" not in v and not v.startswith("/"):
                    p = ds / v
                    # A link like "C:/x.svg" replaces ds on Windows: never write outside the test folder.
                    if not p.resolve().is_relative_to(ds.resolve()):
                        continue
                    p.parent.mkdir(parents=True, exist_ok=True)
                    p.write_bytes(b"x")


def check(ds, capsys):
    code = check_datasets.run(["--datasets-dir", str(ds)])
    return code, capsys.readouterr().out


def lion(deck_id="tig-1", n=1, media_deck=None, **over):
    c = card(deck_id, n, "lion", "lew", "lion.lew", media_deck=media_deck)
    c.update(over)
    return c


# ---------------------------------------------------------------- deck level


def test_valid_deck(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion(), card("tig-1", 2, "eraser", "gumka", "eraser.gumka")]))
    code, out = check(ds, capsys)
    assert code == 0
    assert "ok: checked 1 deck(s), 2 card(s)" in out


def test_help_shows_datasets_dir(capsys):
    with pytest.raises(SystemExit) as exc:
        check_datasets.run(["--help"])
    assert exc.value.code == 0
    assert "--datasets-dir" in capsys.readouterr().out


def test_file_name_and_id_differ(ds, capsys):
    write(ds, "tig-1", deck("tig-2", [card("tig-2", 1, "lion", "lew", "lion.lew")]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-1.yaml: deck id 'tig-2' does not match the file name 'tig-1'" in out


def test_bad_deck_id(ds, capsys):
    write(ds, "Tig_1", deck("Tig_1", [lion("Tig_1")]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "deck id 'Tig_1' may use only lowercase ASCII letters, digits and hyphens" in out


def test_new_source_value_is_only_a_note(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion()], source="wakacje"))
    code, out = check(ds, capsys)
    assert code == 0
    assert "note: tig-1.yaml: source 'wakacje' is not one of the known sources (szkoła, dodatkowe)" in out


def test_dodatkowe_source_has_no_note(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion()], source="dodatkowe"))
    code, out = check(ds, capsys)
    assert code == 0
    assert "note:" not in out


def test_empty_source(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion()], source="  "))
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-1.yaml: source is empty" in out


def test_missing_date(ds, capsys):
    d = deck("tig-1", [lion()])
    del d["date"]
    write(ds, "tig-1", d)
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-1.yaml: missing field 'date'" in out


@pytest.mark.parametrize("value", ["20-12-2026", "2026-13-01", "yesterday"])
def test_bad_date(ds, capsys, value):
    write(ds, "tig-1", deck("tig-1", [lion()], date=value))
    code, out = check(ds, capsys)
    assert code == 1
    assert "must be a calendar date written YYYY-MM-DD" in out


def test_unquoted_yaml_date_is_accepted(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion()]))
    p = ds / "tig-1.yaml"
    p.write_text(p.read_text(encoding="utf-8").replace("date: '2026-12-20'", "date: 2026-12-20"), encoding="utf-8")
    assert "date: 2026-12-20\n" in p.read_text(encoding="utf-8")
    code, _ = check(ds, capsys)
    assert code == 0


def test_empty_cards(ds, capsys):
    write(ds, "tig-1", deck("tig-1", []))
    code, out = check(ds, capsys)
    assert code == 1
    assert "cards must be a non-empty list" in out


def test_unknown_deck_field(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion()], title="x"))
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-1.yaml: unknown field 'title'" in out


def test_invalid_yaml_reported_and_others_checked(ds, capsys):
    (ds / "bad-1.yaml").write_text("id: bad-1\ncards: [unclosed\n", encoding="utf-8")
    write(ds, "tig-1", deck("tig-1", [lion()], source=""))
    code, out = check(ds, capsys)
    assert code == 1
    assert "bad-1.yaml: is not valid YAML" in out
    assert "tig-1.yaml: source is empty" in out


def test_polish_letters_round_trip(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [card("tig-1", 1, "turtle", "żółw", "turtle.zolw")], name="Zwierzęta"))
    code, _ = check(ds, capsys)
    assert code == 0


# ---------------------------------------------------------------- card level


def test_missing_recording_link(ds, capsys):
    c = lion()
    del c["audio_pl"]
    write(ds, "tig-1", deck("tig-1", [c]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-1.yaml: tig-1-1: missing field 'audio_pl'" in out


def test_misspelled_card_field(ds, capsys):
    c = lion()
    c["audio_eng"] = c.pop("audio_en")
    write(ds, "tig-1", deck("tig-1", [c]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-1.yaml: tig-1-1: unknown field 'audio_eng'" in out
    assert "tig-1.yaml: tig-1-1: missing field 'audio_en'" in out


def test_empty_label(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion(en=" ")]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-1-1: 'en' must be a non-empty word or phrase" in out


def test_card_id_from_another_deck(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion(id="tig-2-1")]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-2-1: card id does not start with the deck id 'tig-1'" in out


@pytest.mark.parametrize("bad", ["tig-1-0", "tig-1-a", "tig-1-01"])
def test_card_id_needs_positive_number(ds, capsys, bad):
    write(ds, "tig-1", deck("tig-1", [lion(id=bad)]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "card id must be 'tig-1-' followed by a positive number" in out


def test_duplicate_card_id(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion(n=3), card("tig-1", 3, "eraser", "gumka", "eraser.gumka")]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-1.yaml: tig-1-3: duplicate card id 'tig-1-3'" in out


def test_two_english_words_for_one_polish_word(ds, capsys):
    gumka = "media/tig-1/audio/pl/gumka.mp3"
    write(
        ds,
        "tig-1",
        deck(
            "tig-1",
            [
                card("tig-1", 1, "eraser", "gumka", "eraser.gumka"),
                card("tig-1", 2, "rubber", "gumka", "rubber.gumka", audio_pl=gumka),
            ],
        ),
    )
    code, _ = check(ds, capsys)
    assert code == 0


@pytest.mark.parametrize("key", ["turtle.żółw", "Lion.lew", "lion", "lion.lew.x", "sheep dog.owczarek", "-a.b"])
def test_bad_key(ds, capsys, key):
    write(ds, "tig-1", deck("tig-1", [lion(key=key, image="media/tig-1/i.svg", audio_en="media/tig-1/e.mp3", audio_pl="media/tig-1/p.mp3")]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "may use only lowercase ASCII letters, digits, hyphens and one dot" in out


def test_same_key_twice_in_deck(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion(n=1), lion(n=2)]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-1.yaml: tig-1-2: key 'lion.lew' is used by more than one card in this deck" in out


# ---------------------------------------------------------------- cross-deck and media


def test_pair_reused_in_later_deck(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion()]))
    write(ds, "lion-2", deck("lion-2", [lion("lion-2", 4, media_deck="tig-1")]), make_media=False)
    code, out = check(ds, capsys)
    assert code == 0, out
    assert not (ds / "media" / "lion-2").exists()


def test_labels_drifted_apart(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion()]))
    write(ds, "lion-2", deck("lion-2", [lion("lion-2", 4, media_deck="tig-1", pl="lwica")]), make_media=False)
    code, out = check(ds, capsys)
    assert code == 1
    line = next(l for l in out.splitlines() if "same labels" in l)
    assert "lion-2-4" in line and "tig-1-1" in line and "'lwica'" in line and "'lew'" in line and "pl " in line


def test_missing_media_file(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion()]), make_media=False)
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-1.yaml: tig-1-1: audio_en: file 'media/tig-1/audio/en/lion.mp3' does not exist" in out


def test_link_leaves_datasets_folder(ds, capsys):
    (ds.parent / "secret.png").write_bytes(b"x")
    write(ds, "tig-1", deck("tig-1", [lion(image="../secret.png")]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "image: link '../secret.png' must stay inside the datasets folder" in out


@pytest.mark.parametrize("link", ["media\\tig-1\\x.svg", "/etc/passwd", "C:/x.svg"])
def test_link_must_be_relative_forward_slashes(ds, capsys, link):
    write(ds, "tig-1", deck("tig-1", [lion(image=link)]))
    code, out = check(ds, capsys)
    assert code == 1
    assert "image: link" in out


def test_card_may_share_another_pairs_picture(ds, capsys):
    write(
        ds,
        "tig-1",
        deck(
            "tig-1",
            [
                card("tig-1", 1, "eraser", "gumka", "eraser.gumka"),
                card("tig-1", 2, "rubber", "gumka", "rubber.gumka", image="media/tig-1/images/eraser.gumka.svg"),
            ],
        ),
    )
    code, _ = check(ds, capsys)
    assert code == 0


# ---------------------------------------------------------------- reporting


def test_several_problems_in_two_decks(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion()]), make_media=False)
    write(ds, "tig-2", deck("tig-2", [card("tig-2", 1, "cat", "kot", "cat.kot")], source=""))
    code, out = check(ds, capsys)
    assert code == 1
    assert "tig-1.yaml: tig-1-1: audio_en:" in out
    assert "tig-2.yaml: source is empty" in out
    assert out.strip().splitlines()[-1].startswith("failed:")


def test_empty_folder_is_clean(ds, capsys):
    code, out = check(ds, capsys)
    assert code == 0
    assert "ok: checked 0 deck(s), 0 card(s)" in out


def test_missing_folder(tmp_path, capsys):
    code, out = check(tmp_path / "nope", capsys)
    assert code == 1
    assert "datasets folder not found" in out


def test_repository_datasets_folder_passes(capsys):
    code = check_datasets.run([])
    assert code == 0, capsys.readouterr().out


# ---------------------------------------------------------------- review fixes


def test_impossible_date_is_reported_and_others_checked(ds, capsys):
    (ds / "bad-1.yaml").write_text("id: bad-1\nname: x\ndate: 2026-02-30\nsource: szkoła\ncards: []\n", encoding="utf-8")
    write(ds, "tig-1", deck("tig-1", [lion()], source=""))
    code, out = check(ds, capsys)
    assert code == 1
    assert "bad-1.yaml: is not valid YAML:" in out and "date" in out
    assert "tig-1.yaml: source is empty" in out


@pytest.mark.parametrize("word", ["on", "off", "yes", "no", "y", "n", "true", "10"])
def test_unquoted_yaml_keyword_label_explained(ds, capsys, word):
    write(ds, "tig-1", deck("tig-1", [lion()]))
    p = ds / "tig-1.yaml"
    p.write_text(p.read_text(encoding="utf-8").replace("en: lion", f"en: {word}"), encoding="utf-8")
    code, out = check(ds, capsys)
    if word in ("y", "n"):  # PyYAML keeps y/n as text
        assert code == 0, out
        return
    assert code == 1
    assert "tig-1-1: 'en' was read as" in out and "put the label in double quotes" in out


def test_quoted_keyword_label_is_fine(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [card("tig-1", 1, "on", "na", "on.na")]))
    assert '"on"' in (ds / "tig-1.yaml").read_text(encoding="utf-8") or "'on'" in (ds / "tig-1.yaml").read_text(encoding="utf-8")
    code, out = check(ds, capsys)
    assert code == 0, out


def test_empty_source_value_reported_once(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion()]))
    p = ds / "tig-1.yaml"
    p.write_text(p.read_text(encoding="utf-8").replace("source: szkoła", "source:"), encoding="utf-8")
    code, out = check(ds, capsys)
    assert code == 1
    assert out.count("source") == 1 and "missing field 'source'" in out


def test_link_case_must_match_file_on_disk(ds, capsys):
    write(ds, "tig-1", deck("tig-1", [lion()]))
    real = ds / "media/tig-1/audio/en/lion.mp3"
    real.rename(real.with_name("Lion.mp3"))
    code, out = check(ds, capsys)
    assert code == 1
    assert "audio_en:" in out
    # case-insensitive file systems (Windows) report the case mismatch, others a missing file
    assert "Lion.mp3" in out or "does not exist" in out


def test_case_mismatch_helper_finds_real_name(ds):
    (ds / "media/tig-1/audio/en").mkdir(parents=True)
    (ds / "media/tig-1/audio/en/Lion.mp3").write_bytes(b"x")
    assert check_datasets._case_mismatch(ds, ("media", "tig-1", "audio", "en", "lion.mp3")) == "media/tig-1/audio/en/Lion.mp3"
    assert check_datasets._case_mismatch(ds, ("media", "tig-1", "audio", "en", "Lion.mp3")) is None
