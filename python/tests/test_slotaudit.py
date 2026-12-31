import csv
import json
from collections import Counter
from pathlib import Path
from statistics import median

import pytest

import slotaudit

ROOT = Path(__file__).resolve().parents[2]

# What the live study pages print for "the middle 100-spin stretch", read on slotaudit.com on 2026-12-19, for the two Dog House studies on 2026-12-20
# for The Dog House Megaways, Starlight Princess and Big Bass Splash 1000 on 2026-12-21, and for the nine studies of 2026-12-23 on that day.
PAGE_MIDDLE_100 = {
    ("big-bass-bonanza-50000-standard-spins", "standard"): 74,
    ("big-bass-splash-1000-standard-v-ante-v-two-bonus-buys", "standard"): 64,
    ("big-bass-splash-1000-standard-v-ante-v-two-bonus-buys", "ante"): 70,
    ("big-bass-splash-50000-spins-1000-bonus-buys", "standard"): 58,
    ("big-bass-trophy-catch-standard-v-ante-v-two-bonus-buys", "standard"): 60,
    ("big-bass-trophy-catch-standard-v-ante-v-two-bonus-buys", "ante"): 64,
    ("bigger-bass-bonanza-100000-standard-spins", "standard"): 61,
    ("bigger-bass-splash-standard-v-ante-v-two-bonus-buys", "standard"): 58,
    ("bigger-bass-splash-standard-v-ante-v-two-bonus-buys", "ante"): 64,
    ("gates-of-olympus-1000-standard-v-ante", "standard"): 62,
    ("gates-of-olympus-1000-standard-v-ante", "ante"): 61,
    ("gates-of-olympus-standard-v-ante-v-bonus-buy", "standard"): 62,
    ("gates-of-olympus-standard-v-ante-v-bonus-buy", "ante"): 58,
    ("gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys", "standard"): 55,
    ("gates-of-olympus-super-scatter-standard-v-ante-v-two-bonus-buys", "ante"): 51,
    ("starlight-princess-1000-standard-v-ante-v-bonus-buy", "standard"): 63,
    ("starlight-princess-1000-standard-v-ante-v-bonus-buy", "ante"): 58,
    ("starlight-princess-standard-v-ante-v-bonus-buy", "standard"): 64,
    ("starlight-princess-standard-v-ante-v-bonus-buy", "ante"): 58,
    ("sugar-rush-1000-spins-v-two-bonus-buys", "standard"): 65,
    ("sugar-rush-50000-spins-1000-bonus-buys", "standard"): 66,
    ("sweet-bonanza-1000-standard-v-ante-v-two-bonus-buys", "standard"): 79,
    ("sweet-bonanza-1000-standard-v-ante-v-two-bonus-buys", "ante"): 69,
    ("sweet-rush-bonanza-standard-v-ante-v-two-bonus-buys", "standard"): 70,
    ("sweet-rush-bonanza-standard-v-ante-v-two-bonus-buys", "ante"): 80,
    ("the-dog-house-100000-standard-spins", "standard"): 55,
    ("the-dog-house-dog-or-alive-50000-spins-1000-bonus-buys", "standard"): 55,
    ("the-dog-house-megaways-50000-spins-2000-bonus-buys", "standard"): 64,
    ("wild-west-gold-50000-spins-1000-bonus-buys", "standard"): 54,
    ("wolf-gold-100000-standard-spins", "standard"): 86,
    ("wolf-gold-4-pack-50000-spins-1000-bonus-buys", "standard"): 78,
    ("zeus-vs-hades-50000-hades-spins-v-two-bonus-buys", "standard"): 37,
    ("sweet-bonanza-standard-v-ante-v-bonus-buy", "standard"): 78,
    ("sweet-bonanza-standard-v-ante-v-bonus-buy", "ante"): 65,
    ("sugar-rush-super-scatter-standard-v-ante-v-two-bonus-buys", "standard"): 60,
    ("sugar-rush-super-scatter-standard-v-ante-v-two-bonus-buys", "ante"): 60,
    ("john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys", "standard"): 65,
    ("gravity-bonanza-50000-spins-1000-bonus-buys", "standard"): 54,
    ("sweet-bonanza-xmas-50000-spins-1000-bonus-buys", "standard"): 80,
    ("buffalo-king-megaways-50000-spins-1000-bonus-buys", "standard"): 72,
    ("madame-destiny-megaways-50000-spins-1000-bonus-buys", "standard"): 79,
    ("fruit-party-50000-spins-1000-bonus-buys", "standard"): 60,
    ("big-bass-bonanza-1000-50000-spins-counted-twice", "standard"): 68,
    ("big-bass-bonanza-1000-50000-spins-counted-twice/repeat", "standard"): 55,
    ("curse-of-the-werewolf-megaways-50000-spins-1000-bonus-buys", "standard"): 70,
    ("the-dog-house-multihold-50000-spins-1000-bonus-buys", "standard"): 51,
    ("jokers-jewels-50000-spins", "standard"): 84,
    ("buffalo-king-50000-spins-1000-bonus-buys", "standard"): 64,
    ("christmas-big-bass-bonanza-50000-spins-1000-bonus-buys", "standard"): 78,
}
MEGAWAYS = "the-dog-house-megaways-50000-spins-2000-bonus-buys"
# The RTP the studio's own game page prints for the whole game, for the studies whose demo states none per mode.
STUDIO_FIGURE = {
    "bigger-bass-bonanza-100000-standard-spins": "96.71",
    "buffalo-king-50000-spins-1000-bonus-buys": "96.06",
    "curse-of-the-werewolf-megaways-50000-spins-1000-bonus-buys": "96.50",
    "fruit-party-50000-spins-1000-bonus-buys": "96.50",
    "john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys": "96.50",
    "jokers-jewels-50000-spins": "96.50",
    "sweet-bonanza-standard-v-ante-v-bonus-buy": "96.48",
    "sweet-bonanza-xmas-50000-spins-1000-bonus-buys": "96.48",
    "the-dog-house-100000-standard-spins": "96.51",
    MEGAWAYS: "96.55",
    "wild-west-gold-50000-spins-1000-bonus-buys": "96.51",
    "wolf-gold-100000-standard-spins": "96.01",
}

COUNTS = sorted(p.parent.relative_to(ROOT / "studies").as_posix() for p in (ROOT / "studies").rglob("rounds.csv"))


def summary():
    with (ROOT / "summary.csv").open(encoding="utf-8") as file:
        return list(csv.DictReader(file))


def test_reads_this_checkout():
    assert Path(slotaudit.data_location()) == ROOT


def test_every_study_is_listed_once():
    # A study folder can hold a second table (other-bonuses.csv); only rounds.csv makes it a study. A second count of a slot is <study>/repeat.
    studies = slotaudit.studies()
    assert sorted(study["slug"] for study in studies) == COUNTS
    assert {study["page"] for study in studies} == {f"https://slotaudit.com/studies/{p.name}" for p in (ROOT / "studies").iterdir() if p.is_dir()}
    assert all(study["path"] == f"studies/{study['slug']}/rounds.csv" for study in studies)


def test_every_way_of_spinning_has_its_page_figure():
    # A new study goes red here until what its page prints is in the table above.
    assert {(row["study"], row["mode"]) for row in summary() if row["middle_100_spin_return_percent"]} == set(PAGE_MIDDLE_100)


@pytest.mark.parametrize("slug,mode", sorted(PAGE_MIDDLE_100))
def test_middle_stretch_matches_the_study_page(slug, mode):
    rounds = slotaudit.load_rounds(slug, mode=mode)
    middle = slotaudit.middle_stretch(rounds, 100)
    # The pages round half away from zero to whole percent.
    assert int(middle + 0.5) == PAGE_MIDDLE_100[(slug, mode)]


@pytest.mark.parametrize("slug", COUNTS)
def test_return_matches_analysis_json(slug):
    analysis = json.loads((ROOT / "studies" / slug / "analysis.json").read_text(encoding="utf-8"))
    for mode, figures in analysis["modes"].items():
        rounds = slotaudit.load_rounds(slug, mode=mode)
        assert len(rounds) == figures["acceptedRounds"]
        assert slotaudit.return_percent(rounds) == pytest.approx(figures["observedReturnPercent"], abs=1e-6)


def test_stated_rtp_is_the_manifest_figure():
    assert slotaudit.stated_rtp("big-bass-bonanza-50000-standard-spins") == {"standard": 96.71}


def test_every_demo_without_an_rtp_per_mode_has_a_studio_figure():
    assert {study["slug"] for study in slotaudit.studies() if not slotaudit.stated_rtp(study["slug"])} == set(STUDIO_FIGURE)


@pytest.mark.parametrize("slug", sorted(STUDIO_FIGURE))
def test_the_studio_figure_stands_in_the_standard_row_only(slug):
    rows = [(row["mode"], row["stated_rtp_percent"], row["stated_rtp_source"]) for row in summary() if row["study"] == slug]
    assert rows == [(mode, STUDIO_FIGURE[slug], "studio") if mode == "standard" else (mode, "", "") for mode in slotaudit.modes(slug)]


def test_two_buys_at_one_price_load_as_two_modes():
    analysis = json.loads((ROOT / "studies" / MEGAWAYS / "analysis.json").read_text(encoding="utf-8"))
    assert slotaudit.modes(MEGAWAYS) == ["standard", "bonus_buy_raining_wilds", "bonus_buy_sticky_wilds"]
    raining = slotaudit.load_rounds(MEGAWAYS, mode="bonus_buy_raining_wilds")
    sticky = slotaudit.load_rounds(MEGAWAYS, mode="bonus_buy_sticky_wilds")
    assert len(raining) == len(sticky) == 1000
    assert {r.cost for r in raining} == {r.cost for r in sticky} == {20.0}
    gap = slotaudit.return_percent(sticky) - slotaudit.return_percent(raining)
    assert gap == pytest.approx(analysis["stickyMinusRainingWildsBuy"]["returnPercentagePoints"], abs=1e-9)


def test_open_rounds_without_a_maximum_win_have_no_upper_bound():
    analysis = json.loads((ROOT / "studies" / MEGAWAYS / "analysis.json").read_text(encoding="utf-8"))
    manifest = json.loads((ROOT / "studies" / MEGAWAYS / "manifest.json").read_text(encoding="utf-8"))
    outside = analysis["roundsOutsideTheCount"]
    assert outside["maximumWinMultiplier"] is None and outside["openRounds"] == 3
    for mode, figures in outside["modes"].items():
        assert figures["openHighReturnCredits"] is None and figures["returnPercentOpenAtHigh"] is None
        rounds = slotaudit.load_rounds(MEGAWAYS, mode=mode)
        low = 100 * (sum(r.paid for r in rounds) + float(figures["openLowReturnCredits"])) / (sum(r.cost for r in rounds) + float(figures["openDebitCredits"]))
        assert low == pytest.approx(figures["returnPercentOpenAtLow"], abs=1e-9)
    assert all(item["highReturnCredits"] is None for item in manifest["roundsOutsideTheCount"]["openRounds"])


def other_bonuses(slug):
    with (ROOT / "studies" / slug / "other-bonuses.csv").open(encoding="utf-8") as file:
        return list(csv.DictReader(file))


@pytest.mark.parametrize("slug", sorted(p.parent.name for p in (ROOT / "studies").glob("*/other-bonuses.csv")))
def test_every_other_bonus_is_one_counted_round_with_that_return(slug):
    rounds = {(r.mode, r.session, r.round): r for r in slotaudit.load_rounds(slug)}
    bet = min(r.cost for r in rounds.values())
    rows = other_bonuses(slug)
    keys = [(row["mode"], int(row["session"]), int(row["round"])) for row in rows]
    assert len(set(keys)) == len(rows) > 0
    for key, row in zip(keys, rows):
        assert float(row["round_return_x_bet"]) == pytest.approx(rounds[key].paid / bet, abs=1e-9)


def test_the_growing_symbols_are_the_ones_on_the_study_page():
    slug = "john-hunter-and-the-book-of-tut-50000-spins-1000-bonus-buys"
    with (ROOT / "studies" / slug / "expanding-symbols.csv").open(encoding="utf-8") as file:
        rows = list(csv.DictReader(file))
    rounds = {(r.mode, r.session, r.round): r for r in slotaudit.load_rounds(slug) if r.free_spin_steps}
    assert [(row["mode"], int(row["session"]), int(row["round"])) for row in rows] == list(rounds)
    assert all(int(row["free_spins"]) == r.free_spin_steps for row, r in zip(rows, rounds.values()))
    paid = {}
    for row in rows:
        paid.setdefault(row["expanding_symbol"], []).append(float(row["free_spins_return_x_bet"]))
    assert (len(paid), len(paid["Q"]), len(paid["John Hunter"])) == (9, 208, 63)
    assert {symbol: median(paid[symbol]) for symbol in ("K", "10", "John Hunter")} == {"K": 79, "10": 74.5, "John Hunter": 17}
    extra = Counter((row["mode"], int(row["free_spins"]) // 10 - 1) for row in rows)
    assert sum(n for (mode, more), n in extra.items() if mode == "standard" and more) == 49
    assert sum(n for (mode, more), n in extra.items() if mode == "bonus_buy" and more) == 88


def beside_the_rounds(slug, file):
    with (ROOT / "studies" / slug / file).open(encoding="utf-8") as lines:
        return list(csv.DictReader(lines))


def test_the_black_holes_are_the_ones_on_the_study_page():
    slug = "gravity-bonanza-50000-spins-1000-bonus-buys"
    rows = beside_the_rounds(slug, "collecting-symbols.csv")
    rounds = [r for r in slotaudit.load_rounds(slug) if r.free_spin_steps]
    assert [(row["mode"], int(row["session"]), int(row["round"]), int(row["free_spins"])) for row in rows] == [(r.mode, r.session, r.round, r.free_spin_steps) for r in rounds]
    low = [row for row in rows if float(row["before_last_free_spin_x_bet"]) < 10]
    assert (len(low), sum(row["collector_on_last_free_spin"] == "1" for row in low), sum(float(row["collector_on_last_free_spin_x_bet"]) == 0 for row in low)) == (318, 318, 82)


def test_the_multipliers_that_did_nothing_are_the_ones_on_the_study_page():
    rows = beside_the_rounds("sweet-bonanza-xmas-50000-spins-1000-bonus-buys", "empty-multipliers.csv")
    landed = [(int(value), float(row["win_before_multipliers_x_bet"]) == 0) for row in rows for value in row["multipliers"].split("+") if value]
    assert (len(landed), sum(empty for _, empty in landed)) == (17556, 9858)
    assert (sum(value >= 10 for value, _ in landed), sum(value >= 10 and empty for value, empty in landed)) == (3975, 2236)


def test_the_ways_are_the_ones_on_the_study_page():
    rows = beside_the_rounds("buffalo-king-megaways-50000-spins-1000-bonus-buys", "ways-and-wins.csv")
    spins = [(int(row["ways"]), float(row["won_x_bet"]) > 0) for row in rows if row["mode"] == "standard" and row["free_spin"] == "0"]
    assert (len(spins), max(int(row["ways"]) for row in rows)) == (50000, 98784)
    won = [[hit for ways, hit in spins if low < ways <= high] for low, high in ((0, 5000), (5000, 20000), (20000, 50000))]
    assert [round(100 * sum(hits) / len(hits), 1) for hits in won] == [21.0, 27.5, 38.9]


def test_the_wheels_and_respins_are_the_ones_on_the_study_pages():
    pack = other_bonuses("wolf-gold-4-pack-50000-spins-1000-bonus-buys")
    assert Counter(row["wheel_stop"] for row in pack if row["started_by"] == "bought") == {
        "Super bonus": 304, "Bonus": 274, "Minor": 258, "Mini": 56, "Major": 55, "Midi": 48, "Grand": 5}
    assert Counter(row["started_by"] for row in pack) == {"bought": 1000, "scatters": 276, "moons": 261}
    assert Counter(row["started_by"] for row in other_bonuses("wolf-gold-100000-standard-spins")) == {"moons": 457, "during free spins": 14}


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
