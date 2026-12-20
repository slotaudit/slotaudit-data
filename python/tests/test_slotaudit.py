import csv
import json
from pathlib import Path

import pytest

import slotaudit

ROOT = Path(__file__).resolve().parents[2]

# What the live study pages print for "the middle 100-spin stretch", read on slotaudit.com on 2026-12-19 and, for the two Dog House studies, 2026-12-20.
PAGE_MIDDLE_100 = {
    ("big-bass-bonanza-50000-standard-spins", "standard"): 74,
    ("gates-of-olympus-1000-standard-v-ante", "standard"): 62,
    ("gates-of-olympus-1000-standard-v-ante", "ante"): 61,
    ("gates-of-olympus-standard-v-ante-v-bonus-buy", "standard"): 62,
    ("gates-of-olympus-standard-v-ante-v-bonus-buy", "ante"): 58,
    ("gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys", "standard"): 55,
    ("gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys", "ante"): 51,
    ("starlight-princess-1000-standard-v-ante-v-bonus-buy", "standard"): 63,
    ("starlight-princess-1000-standard-v-ante-v-bonus-buy", "ante"): 58,
    ("sugar-rush-1000-spins-v-two-bonus-buys", "standard"): 65,
    ("sugar-rush-50000-spins-1000-bonus-buys", "standard"): 66,
    ("sweet-bonanza-1000-standard-v-ante-v-two-bonus-buys", "standard"): 79,
    ("sweet-bonanza-1000-standard-v-ante-v-two-bonus-buys", "ante"): 69,
    ("the-dog-house-100000-standard-spins", "standard"): 55,
    ("the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys", "standard"): 55,
}


def test_reads_this_checkout():
    assert Path(slotaudit.data_location()) == ROOT


def test_every_study_is_listed():
    slugs = {study["slug"] for study in slotaudit.studies()}
    assert slugs == {p.name for p in (ROOT / "studies").iterdir() if p.is_dir()}


@pytest.mark.parametrize("slug,mode", sorted(PAGE_MIDDLE_100))
def test_middle_stretch_matches_the_study_page(slug, mode):
    rounds = slotaudit.load_rounds(slug, mode=mode)
    middle = slotaudit.middle_stretch(rounds, 100)
    # The pages round half away from zero to whole percent.
    assert int(middle + 0.5) == PAGE_MIDDLE_100[(slug, mode)]


@pytest.mark.parametrize("slug", sorted(p.name for p in (ROOT / "studies").iterdir() if p.is_dir()))
def test_return_matches_analysis_json(slug):
    analysis = json.loads((ROOT / "studies" / slug / "analysis.json").read_text(encoding="utf-8"))
    for mode, figures in analysis["modes"].items():
        rounds = slotaudit.load_rounds(slug, mode=mode)
        assert len(rounds) == figures["acceptedRounds"]
        assert slotaudit.return_percent(rounds) == pytest.approx(figures["observedReturnPercent"], abs=1e-6)


def test_stated_rtp_is_the_manifest_figure():
    assert slotaudit.stated_rtp("big-bass-bonanza-50000-standard-spins") == {"standard": 96.71}


def test_a_demo_without_an_rtp_gives_none_and_the_summary_names_the_studio():
    slug = "the-dog-house-100000-standard-spins"
    assert slotaudit.stated_rtp(slug) == {}
    rows = [row for row in csv.DictReader((ROOT / "summary.csv").open(encoding="utf-8")) if row["study"] == slug]
    assert [(row["stated_rtp_percent"], row["stated_rtp_source"]) for row in rows] == [("96.51", "studio")]


@pytest.mark.parametrize("slug", sorted(p.name for p in (ROOT / "studies").iterdir() if p.is_dir()))
def test_modes_are_the_modes_of_the_rounds(slug):
    assert slotaudit.modes(slug) == list(dict.fromkeys(r.mode for r in slotaudit.load_rounds(slug)))


def test_unknown_mode_says_which_exist():
    with pytest.raises(ValueError, match="modes: standard"):
        slotaudit.load_rounds("big-bass-bonanza-50000-standard-spins", mode="ante")


def test_stretches_refuse_mixed_modes():
    rounds = slotaudit.load_rounds("gates-of-olympus-standard-v-ante-v-bonus-buy")
    with pytest.raises(ValueError, match="one mode"):
        slotaudit.stretch_returns(rounds)


def test_simulation_is_repeatable_and_centred_on_the_count():
    rounds = slotaudit.load_rounds("big-bass-bonanza-50000-standard-spins", mode="standard")
    first = slotaudit.simulate_sessions(rounds, spins=100, sessions=2000, seed=7)
    assert first == slotaudit.simulate_sessions(rounds, spins=100, sessions=2000, seed=7)
    mean = sum(first) / len(first)
    assert abs(mean - slotaudit.return_percent(rounds)) < 5
    assert slotaudit.quantile(first, 0.5) < mean  # most sessions do worse than the average: volatility


def test_quantile_interpolates():
    assert slotaudit.quantile([0.0, 10.0], 0.5) == 5.0
    assert slotaudit.quantile([1.0, 2.0, 3.0], 0.5) == 2.0
