"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// exact-money.cjs
var require_exact_money = __commonJS({
  "exact-money.cjs"(exports2, module2) {
    "use strict";
    function toMicros2(value) {
      if (typeof value === "number") {
        if (!Number.isFinite(value)) throw new TypeError("Non-finite money");
        const scaled = value * 1e6, rounded = Math.round(scaled);
        if (!Number.isSafeInteger(rounded) || Math.abs(scaled - rounded) > 1e-4) throw new TypeError("Collector number is not representable in exact microcredits");
        return BigInt(rounded);
      }
      if (typeof value !== "string") throw new TypeError("Money must be native decimal text or a bounded collector number");
      const text = value.replaceAll(",", "");
      if (!/^-?\d+(?:\.\d{1,6})?$/.test(text)) throw new TypeError("Invalid native decimal money");
      const negative = text.startsWith("-"), [whole, fraction = ""] = text.replace(/^-/, "").split(".");
      return (negative ? -1n : 1n) * (BigInt(whole) * 1000000n + BigInt(fraction.padEnd(6, "0")));
    }
    function fromMicros2(value) {
      if (typeof value !== "bigint") throw new TypeError("Expected integer microcredits");
      const sign = value < 0n ? "-" : "", absolute = value < 0n ? -value : value;
      return `${sign}${absolute / 1000000n}.${String(absolute % 1000000n).padStart(6, "0")}`;
    }
    module2.exports = { toMicros: toMicros2, fromMicros: fromMicros2 };
  }
});

// study-analysis.cjs
var require_study_analysis = __commonJS({
  "study-analysis.cjs"(exports2, module2) {
    "use strict";
    var assert3 = require("node:assert/strict");
    var { toMicros: toMicros2, fromMicros: fromMicros2 } = require_exact_money();
    function quantile(sorted, p) {
      assert3(sorted.length > 0);
      const index = (sorted.length - 1) * p;
      const low = Math.floor(index);
      return sorted[low] + (index - low) * (sorted[Math.ceil(index)] - sorted[low]);
    }
    function seedRandom(seed) {
      let state = seed >>> 0 || 1;
      return () => {
        state ^= state << 13;
        state ^= state >>> 17;
        state ^= state << 5;
        return (state >>> 0) / 4294967296;
      };
    }
    function interval(values) {
      const sorted = values.sort((left, right) => left - right);
      return [quantile(sorted, 0.025), quantile(sorted, 0.975)];
    }
    function totals(roots) {
      let wager = 0n;
      let returned = 0n;
      let features = 0;
      for (const root of roots) {
        wager += toMicros2(root.wager);
        returned += toMicros2(root.returned);
        if (root.nativeFreeSpinSteps > 0) features += 1;
      }
      return { wager, returned, features, count: roots.length };
    }
    function bootstrap(clusters, draws, random) {
      const output = [];
      for (let draw = 0; draw < draws; draw += 1) {
        let returned = 0n;
        let wager = 0n;
        let features = 0;
        for (let i = 0; i < clusters.length; i += 1) {
          const cluster = clusters[Math.floor(random() * clusters.length)];
          wager += cluster.wager;
          returned += cluster.returned;
          features += cluster.features;
        }
        output.push({ returnPercent: 100 * Number(returned) / Number(wager), featuresPer100Credits: 1e8 * features / Number(wager) });
      }
      return output;
    }
    function replay(clusters, roundsPerWindow) {
      if (roundsPerWindow < 1) return null;
      const gains = [];
      const lossesFromPeak = [];
      for (const roots of clusters) {
        for (let start = 0; start + roundsPerWindow <= roots.length; start += roundsPerWindow) {
          let balance = 0n;
          let peak = 0n;
          let drawdown = 0n;
          for (const root of roots.slice(start, start + roundsPerWindow)) {
            balance += toMicros2(root.returned) - toMicros2(root.wager);
            if (balance > peak) peak = balance;
            if (peak - balance > drawdown) drawdown = peak - balance;
          }
          gains.push(Number(balance) / 1e6);
          lossesFromPeak.push(Number(drawdown) / 1e6);
        }
      }
      if (gains.length === 0) return null;
      gains.sort((a, b) => a - b);
      lossesFromPeak.sort((a, b) => a - b);
      return {
        roundsPerWindow,
        windows: gains.length,
        netCreditsP05: quantile(gains, 0.05),
        netCreditsMedian: quantile(gains, 0.5),
        netCreditsP95: quantile(gains, 0.95),
        lossWindowFraction: gains.filter((value) => value < 0).length / gains.length,
        medianDrawdownCredits: quantile(lossesFromPeak, 0.5)
      };
    }
    function summarizeMode(clusters, price, baseStake, budget, rng, draws) {
      assert3(clusters.length >= 2);
      assert3(clusters.every((roots2) => Array.isArray(roots2) && roots2.length > 0), "Every capture session must contain accepted roots");
      const roots = clusters.flat();
      assert3(roots.every((root) => toMicros2(root.wager) === price && toMicros2(root.returned) >= 0n));
      const { wager, returned, count: count2, features } = totals(roots);
      const payouts = roots.map((root) => Number(toMicros2(root.returned))).sort((a, b) => a - b);
      const max = payouts.at(-1);
      const topOnePercent = payouts.slice(-Math.ceil(count2 / 100)).reduce((sum, value) => sum + value, 0);
      const resamples = bootstrap(clusters.map(totals), draws, rng);
      assert3(price > 0n && budget >= price && budget % price === 0n, "Equal-spend windows must use the entire declared budget");
      const outlayReplay = replay(clusters, Number(budget / price));
      const summary = {
        acceptedRounds: count2,
        sessions: clusters.length,
        actualDebitCredits: fromMicros2(price),
        totalWagerCredits: fromMicros2(wager),
        totalReturnCredits: fromMicros2(returned),
        observedReturnPercent: 100 * Number(returned) / Number(wager),
        returnPercentInterval95: interval(resamples.map((draw) => draw.returnPercent)),
        organicOrPurchasedFeatureStarts: features,
        featureStartsPer100Rounds: 100 * features / count2,
        featureStartsPer100Credits: 1e8 * features / Number(wager),
        featureStartsPer100CreditsInterval95: interval(resamples.map((draw) => draw.featuresPer100Credits)),
        averageStakeCreditsPerFeature: features ? Number(wager) / (1e6 * features) : null,
        zeroReturnFraction: payouts.filter((value) => value === 0).length / count2,
        netLossFraction: payouts.filter((value) => value < Number(price)).length / count2,
        costRecoveryFraction: payouts.filter((value) => value >= Number(price)).length / count2,
        payoutMultiplesOfDebit: Object.fromEntries([0.05, 0.5, 0.95, 0.99].map((p) => [p, quantile(payouts, p) / Number(price)])),
        payoutMultiplesOfBase: Object.fromEntries([0.05, 0.5, 0.95, 0.99].map((p) => [p, quantile(payouts, p) / Number(baseStake)])),
        maxObservedBaseMultiplier: max / Number(baseStake),
        largestRoundShareOfReturn: returned ? max / Number(returned) : null,
        topOnePercentShareOfReturn: returned ? topOnePercent / Number(returned) : null,
        returnPercentWithoutLargestRound: count2 > 1 ? 100 * (Number(returned) - max) / Number(wager - price) : null,
        fixedOutlayReplay: { windowOutlayCredits: fromMicros2(budget), windows: 0, ...outlayReplay },
        fixedRoundReplay: replay(clusters, 100)
      };
      return { summary, resamples };
    }
    function compareModes(challenger, reference) {
      return {
        returnPercentagePoints: challenger.summary.observedReturnPercent - reference.summary.observedReturnPercent,
        returnInterval95: interval(challenger.resamples.map((draw, index) => draw.returnPercent - reference.resamples[index].returnPercent)),
        featureStartsPer100Credits: challenger.summary.featureStartsPer100Credits - reference.summary.featureStartsPer100Credits,
        featureStartsInterval95: interval(challenger.resamples.map((draw, index) => draw.featuresPer100Credits - reference.resamples[index].featuresPer100Credits))
      };
    }
    function analyzeStudy2(protocol, clustersByMode, { draws = 5e3, seed = 20261118 } = {}) {
      assert3(Number.isInteger(draws) && draws >= 100);
      const studyModes = ["standard", "ante", "bonus_buy", "super_bonus_buy", "bonus_buy_raining_wilds", "bonus_buy_sticky_wilds"].filter((mode) => Object.hasOwn(protocol.targets, mode));
      assert3(studyModes.includes("standard") && studyModes.length === Object.keys(protocol.targets).length, "Study modes must use distinct declared cohorts");
      assert3(!studyModes.includes("super_bonus_buy") || studyModes.includes("bonus_buy"), "Declare the regular purchase reference for a Super comparison");
      assert3(studyModes.includes("bonus_buy_raining_wilds") === studyModes.includes("bonus_buy_sticky_wilds"), "The two free-spin buys are counted together or not at all");
      assert3.deepEqual(Object.keys(protocol.actualWagers).sort(), [...studyModes].sort());
      assert3.deepEqual(Object.keys(clustersByMode).sort(), [...studyModes].sort());
      const results = /* @__PURE__ */ Object.create(null);
      const random = seedRandom(seed);
      const baseStake = toMicros2(protocol.baseStake);
      const purchaseBudget = toMicros2(protocol.fixedOutlayCredits ?? "20.00");
      const baseBudget = protocol.baseFixedOutlayCredits === void 0 ? purchaseBudget : toMicros2(protocol.baseFixedOutlayCredits);
      assert3(baseStake > 0n && baseBudget > 0n && purchaseBudget > 0n);
      for (const mode of studyModes) {
        const clusters = clustersByMode[mode];
        const expectedSessions = typeof protocol.sessionsPerMode === "number" ? protocol.sessionsPerMode : protocol.sessionsPerMode[mode];
        assert3.equal(clusters.length, expectedSessions, `Incomplete ${mode} sessions`);
        assert3.equal(clusters.reduce((sum, roots) => sum + roots.length, 0), protocol.targets[mode], `Incomplete ${mode} accepted rounds`);
        const budget = mode === "standard" || mode === "ante" ? baseBudget : purchaseBudget;
        results[mode] = summarizeMode(clusters, toMicros2(protocol.actualWagers[mode]), baseStake, budget, random, draws);
      }
      const { ante, standard, bonus_buy: regularBuy, super_bonus_buy: superBuy, bonus_buy_raining_wilds: rainingBuy, bonus_buy_sticky_wilds: stickyBuy } = results;
      return {
        methodology: {
          draws,
          seed,
          uncertainty: "95% percentile interval from whole-session resampling within each mode",
          replay: "Nonoverlapping session windows at fixed outlay, with observed net balances and drawdowns",
          scope: "The verified official demo configuration and the collected sessions. Resampling cannot represent rare events absent from the data."
        },
        modes: Object.fromEntries(studyModes.map((mode) => [mode, results[mode].summary])),
        ...ante ? { anteMinusStandard: compareModes(ante, standard) } : {},
        ...superBuy ? {
          superMinusRegularBuy: {
            ...compareModes(superBuy, regularBuy),
            medianReturnInDebitMultiples: superBuy.summary.payoutMultiplesOfDebit[0.5] - regularBuy.summary.payoutMultiplesOfDebit[0.5],
            breakEvenPercentagePoints: 100 * (superBuy.summary.costRecoveryFraction - regularBuy.summary.costRecoveryFraction)
          }
        } : {},
        ...stickyBuy ? {
          stickyMinusRainingWildsBuy: {
            ...compareModes(stickyBuy, rainingBuy),
            medianReturnInDebitMultiples: stickyBuy.summary.payoutMultiplesOfDebit[0.5] - rainingBuy.summary.payoutMultiplesOfDebit[0.5],
            breakEvenPercentagePoints: 100 * (stickyBuy.summary.costRecoveryFraction - rainingBuy.summary.costRecoveryFraction)
          }
        } : {}
      };
    }
    module2.exports = { analyzeStudy: analyzeStudy2 };
  }
});

// ../../slotaudit-node/src/lib/publicStudyContext.mjs
var publicStudyContext_exports = {};
__export(publicStudyContext_exports, {
  verifyPublicStudyContext: () => verifyPublicStudyContext
});
function keys(value, allowed) {
  (0, import_strict.default)(value && typeof value === "object" && !Array.isArray(value));
  import_strict.default.deepEqual(Object.keys(value).sort(), [...allowed].sort(), "Unexpected public study context fields");
}
function percentage(value) {
  (0, import_strict.default)(
    typeof value === "string" && /^(?:0|[1-9]\d{0,2})(?:\.\d{1,4})?$/.test(value) && Number(value) <= 100,
    "Provider RTP must be decimal percent text"
  );
}
function verifyPublicStudyContext(measurement, measuredModes) {
  (0, import_strict.default)(measuredModes.length > 0 && measuredModes.every((mode) => modes.has(mode)));
  keys(measurement, ["providerGameId", "rtp", ...measurement?.nativeVersion === void 0 ? [] : ["nativeVersion"]]);
  import_strict.default.match(measurement.providerGameId, /^vs[a-z0-9]+$/);
  if (measurement.nativeVersion !== void 0) import_strict.default.match(measurement.nativeVersion, /^\d{1,5}(?:\.\d{1,5}){0,3}$/);
  const rtp = measurement.rtp;
  switch (rtp?.basis) {
    case "native_by_mode":
      keys(rtp, ["basis", "percentByMode", "evidence"]);
      keys(rtp.percentByMode, measuredModes);
      for (const value of Object.values(rtp.percentByMode)) percentage(value);
      keys(rtp.evidence, ["kind", "sha256"]);
      (0, import_strict.default)(["native_configuration_lock", "native_rtp_disclosure"].includes(rtp.evidence.kind));
      import_strict.default.match(rtp.evidence.sha256, digestPattern);
      break;
    case "help_single_value":
      keys(rtp, ["basis", "percent", "helpEvidenceSha256"]);
      percentage(rtp.percent);
      import_strict.default.match(rtp.helpEvidenceSha256, digestPattern);
      break;
    case "help_range":
      keys(rtp, ["basis", "percentRange", "helpEvidenceSha256"]);
      (0, import_strict.default)(Array.isArray(rtp.percentRange) && rtp.percentRange.length === 2);
      for (const value of rtp.percentRange) percentage(value);
      (0, import_strict.default)(Number(rtp.percentRange[0]) <= Number(rtp.percentRange[1]), "Provider RTP range is reversed");
      import_strict.default.match(rtp.helpEvidenceSha256, digestPattern);
      break;
    case "unavailable":
      keys(rtp, ["basis"]);
      break;
    default:
      throw Error("Unsupported provider RTP evidence");
  }
}
var import_strict, digestPattern, modes;
var init_publicStudyContext = __esm({
  "../../slotaudit-node/src/lib/publicStudyContext.mjs"() {
    import_strict = __toESM(require("node:assert/strict"), 1);
    digestPattern = /^[a-f0-9]{64}$/;
    modes = /* @__PURE__ */ new Set(["standard", "ante", "bonus_buy", "super_bonus_buy", "bonus_buy_raining_wilds", "bonus_buy_sticky_wilds"]);
  }
});

// public-study-replay.cjs
var require_public_study_replay = __commonJS({
  "public-study-replay.cjs"(exports2, module2) {
    "use strict";
    var assert3 = require("node:assert/strict");
    var crypto2 = require("node:crypto");
    var fs2 = require("node:fs");
    var path2 = require("node:path");
    var { analyzeStudy: analyzeStudy2 } = require_study_analysis();
    var { verifyPublicStudyContext: verifyPublicStudyContext3 } = (init_publicStudyContext(), __toCommonJS(publicStudyContext_exports));
    var fields2 = ["mode", "session", "round", "debit_credits", "return_credits", "free_spin_steps"];
    var modes3 = ["standard", "ante", "bonus_buy", "super_bonus_buy", "bonus_buy_raining_wilds", "bonus_buy_sticky_wilds"];
    var sha2 = (bytes) => crypto2.createHash("sha256").update(bytes).digest("hex");
    function decodeRounds2(bytes, targets) {
      const text = bytes.toString("utf8");
      assert3(text.endsWith("\n"));
      const [columns, ...lines] = text.slice(0, -1).split("\n");
      assert3.equal(columns, fields2.join(","));
      const clusters = Object.fromEntries(Object.keys(targets).map((mode) => [mode, []]));
      const counts = Object.fromEntries(Object.keys(targets).map((mode) => [mode, 0]));
      let previousMode = -1;
      for (const line of lines) {
        const values = line.split(",");
        assert3.equal(values.length, fields2.length);
        const [mode, session, round, wager, returned, freeSpins] = values;
        assert3(Object.hasOwn(clusters, mode));
        const modeOrder = modes3.indexOf(mode);
        assert3(modeOrder >= 0 && modeOrder >= previousMode);
        previousMode = modeOrder;
        assert3(/^\d+\.\d{6}$/.test(wager) && /^\d+\.\d{6}$/.test(returned));
        assert3(/^[1-9]\d*$/.test(session) && /^[1-9]\d*$/.test(round) && /^(0|[1-9]\d*)$/.test(freeSpins));
        const group = clusters[mode];
        const sessionNumber = Number(session);
        assert3(sessionNumber === group.length || sessionNumber === group.length + 1);
        if (sessionNumber === group.length + 1) group.push([]);
        const rounds = group.at(-1);
        assert3.equal(Number(round), rounds.length + 1);
        const nativeFreeSpinSteps = Number(freeSpins);
        assert3(Number.isSafeInteger(nativeFreeSpinSteps));
        rounds.push({ mode, wager, returned, nativeFreeSpinSteps });
        counts[mode] += 1;
      }
      assert3.deepEqual(counts, targets);
      return clusters;
    }
    function verifyPublicStudy(directory) {
      const read = (name) => fs2.readFileSync(path2.join(directory, name));
      const manifest = JSON.parse(read("manifest.json"));
      assert3([1, 2, 3].includes(manifest.schemaVersion), "Unsupported study manifest version");
      assert3.equal(manifest.state, "VERIFIED_LOCAL_PUBLICATION_STAGE");
      assert3.equal(manifest.source, "official_provider_demo");
      assert3.equal(manifest.currency, "USD");
      assert3.deepEqual(manifest.fields, fields2);
      if (manifest.schemaVersion === 3) verifyPublicStudyContext3(manifest.measurement, Object.keys(manifest.cohorts.targets));
      const names = manifest.schemaVersion >= 2 ? ["rounds.csv", "analysis.json", "reproduce.cjs"] : ["rounds.csv", "analysis.json"];
      const files = Object.fromEntries(names.map((name) => [name, read(name)]));
      assert3.deepEqual(manifest.files, Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, { sha256: sha2(bytes), bytes: bytes.length }])), "Study download checksum or length changed");
      const expected = JSON.parse(files["analysis.json"]);
      const observations = decodeRounds2(files["rounds.csv"], manifest.cohorts.targets);
      assert3.deepEqual(expected, analyzeStudy2(manifest.cohorts, observations), "Recomputed results differ from the saved analysis");
      return {
        rows: Object.values(manifest.cohorts.targets).reduce((sum, value) => sum + value, 0),
        dataSha256: manifest.files["rounds.csv"].sha256,
        analysisSha256: manifest.files["analysis.json"].sha256
      };
    }
    module2.exports = { fields: fields2, modes: modes3, decodeRounds: decodeRounds2, verifyPublicStudy };
    if (require.main === module2) {
      try {
        assert3(process.argv.length <= 3, "Usage: node reproduce.cjs [download directory]");
        const result = verifyPublicStudy(path2.resolve(process.argv[2] ?? __dirname));
        console.log(JSON.stringify({ status: "STUDY_RESULTS_REPRODUCED", ...result }));
      } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
      }
    }
  }
});

// public-lab-study-replay.cjs
var assert2 = require("node:assert/strict");
var crypto = require("node:crypto");
var fs = require("node:fs");
var path = require("node:path");
var { analyzeStudy } = require_study_analysis();
var { toMicros, fromMicros } = require_exact_money();
var { fields, modes: modes2, decodeRounds } = require_public_study_replay();
var { verifyPublicStudyContext: verifyPublicStudyContext2 } = (init_publicStudyContext(), __toCommonJS(publicStudyContext_exports));
var sha = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
var money = /^\d+\.\d{6}$/;
var openKinds = ["standstill", "cut", "unanswered", "excluded_purchase", "interrupted", "overrun"];
var exactKeys = (value, allowed) => {
  assert2(value && typeof value === "object" && !Array.isArray(value));
  assert2.deepEqual(Object.keys(value).sort(), [...allowed].sort(), "Unexpected fields in the record of rounds outside the count");
};
var count = (value) => assert2(Number.isSafeInteger(value) && value >= 0);
function verifyRecord(record, cohorts) {
  exactKeys(record, ["maximumWinMultiplier", "openRounds", "settledNotAccepted", "sessionsExcludedInFull"]);
  const { maximumWinMultiplier, openRounds, settledNotAccepted, sessionsExcludedInFull } = record;
  assert2(Array.isArray(openRounds) && Array.isArray(settledNotAccepted) && Array.isArray(sessionsExcludedInFull));
  assert2(maximumWinMultiplier === null || Number.isSafeInteger(maximumWinMultiplier) && maximumWinMultiplier > 0);
  const placed = (row, keys2) => {
    exactKeys(row, keys2);
    assert2(Object.hasOwn(cohorts.targets, row.mode));
    assert2(row.session === null || Number.isSafeInteger(row.session) && row.session >= 1 && row.session <= cohorts.sessionsPerMode[row.mode]);
    count(row.afterRound);
    assert2(money.test(row.debitCredits) && toMicros(row.debitCredits) === toMicros(cohorts.actualWagers[row.mode]), "A round outside the count was not paid with the registered stake");
  };
  for (const row of openRounds) {
    placed(row, ["mode", "session", "afterRound", "kind", "debitCredits", "lowReturnCredits", "highReturnCredits", "freeSpinCounter", "freeSpinsAwarded"]);
    assert2(openKinds.includes(row.kind));
    assert2(money.test(row.lowReturnCredits));
    if (maximumWinMultiplier === null) assert2.equal(row.highReturnCredits, null, "A title without a stated maximum win gives no high bound");
    else {
      assert2(money.test(row.highReturnCredits));
      assert2.equal(toMicros(row.highReturnCredits), toMicros(cohorts.baseStake) * BigInt(maximumWinMultiplier), "The high bound is the maximum win of the title");
      assert2(toMicros(row.lowReturnCredits) <= toMicros(row.highReturnCredits));
    }
    for (const key of ["freeSpinCounter", "freeSpinsAwarded"]) assert2(row[key] === null || Number.isSafeInteger(row[key]) && row[key] >= 0);
  }
  for (const row of settledNotAccepted) {
    placed(row, ["mode", "session", "afterRound", "kind", "debitCredits", "returnCredits"]);
    assert2(["cut", "overrun"].includes(row.kind) && money.test(row.returnCredits));
  }
  for (const row of sessionsExcludedInFull) {
    exactKeys(row, ["mode", "settledRounds", "openRound", ...row.stakeCredits === void 0 ? [] : ["stakeCredits"]]);
    if (row.stakeCredits !== void 0) assert2(money.test(row.stakeCredits) && toMicros(row.stakeCredits) !== toMicros(cohorts.actualWagers[row.mode]), "A session at another stake names the registered stake");
    assert2(Object.hasOwn(cohorts.targets, row.mode) && typeof row.openRound === "boolean");
    count(row.settledRounds);
  }
}
function analyzeLabStudy(cohorts, clusters, record) {
  verifyRecord(record, cohorts);
  const analysis = analyzeStudy(cohorts, clusters);
  const byMode = {};
  for (const mode of Object.keys(analysis.modes)) {
    const open = record.openRounds.filter((row) => row.mode === mode);
    const settled = record.settledNotAccepted.filter((row) => row.mode === mode);
    if (open.length + settled.length === 0) continue;
    const total = (rows, key) => rows.reduce((sum, row) => sum + toMicros(row[key]), 0n);
    const wager = toMicros(analysis.modes[mode].totalWagerCredits);
    const returned = toMicros(analysis.modes[mode].totalReturnCredits);
    const allWager = wager + total(settled, "debitCredits") + total(open, "debitCredits");
    const known = returned + total(settled, "returnCredits");
    const percent = (extra) => 100 * Number(known + extra) / Number(allWager);
    const unbounded = record.maximumWinMultiplier === null;
    byMode[mode] = {
      acceptedRounds: analysis.modes[mode].acceptedRounds,
      acceptedReturnPercent: analysis.modes[mode].observedReturnPercent,
      openRounds: open.length,
      openDebitCredits: fromMicros(total(open, "debitCredits")),
      openLowReturnCredits: fromMicros(total(open, "lowReturnCredits")),
      openHighReturnCredits: unbounded ? null : fromMicros(total(open, "highReturnCredits")),
      settledNotAcceptedRounds: settled.length,
      settledNotAcceptedReturnCredits: fromMicros(total(settled, "returnCredits")),
      paidRoundsOnFile: analysis.modes[mode].acceptedRounds + open.length + settled.length,
      returnPercentOpenAtLow: percent(total(open, "lowReturnCredits")),
      returnPercentOpenAtHigh: unbounded ? null : percent(total(open, "highReturnCredits"))
    };
  }
  return {
    ...analysis,
    roundsOutsideTheCount: {
      statement: 'Every figure under "modes" counts the accepted rounds only. A round listed here was paid for and is on file, but it is not among them: an open round stopped before its result was final, a settled round was left out by its position and never by what it paid. Open rounds are not estimated. ' + (record.maximumWinMultiplier === null && record.openRounds.length ? "The title states no maximum win, so an open round has no high bound: the return of a mode is given with every open round at what it had returned when it stopped, and no upper figure is given." : "The return of a mode is given twice, with every open round at what it had returned when it stopped and at the maximum win of the title.") + (record.sessionsExcludedInFull.some((row) => row.stakeCredits !== void 0) ? " A session whose spins went out at another stake than the registered one is excluded in full for that stake, whatever it paid, and is listed with the stake." : ""),
      openRounds: record.openRounds.length,
      settledNotAccepted: record.settledNotAccepted.length,
      sessionsExcludedInFull: record.sessionsExcludedInFull.length,
      maximumWinMultiplier: record.maximumWinMultiplier,
      modes: byMode
    }
  };
}
function verifyPublicLabStudy(directory) {
  const read = (name) => fs.readFileSync(path.join(directory, name));
  const manifest = JSON.parse(read("manifest.json"));
  assert2.equal(manifest.schemaVersion, 4, "This script reproduces a fast-lab study manifest");
  assert2.equal(manifest.state, "VERIFIED_LOCAL_PUBLICATION_STAGE");
  assert2.equal(manifest.source, "official_provider_demo");
  assert2.equal(manifest.currency, "USD");
  assert2.deepEqual(manifest.fields, fields);
  const studyModes = Object.keys(manifest.cohorts.targets);
  assert2(studyModes.every((mode) => modes2.includes(mode)));
  verifyPublicStudyContext2(manifest.measurement, studyModes);
  const names = ["rounds.csv", "analysis.json", "reproduce.cjs"];
  const files = Object.fromEntries(names.map((name) => [name, read(name)]));
  assert2.deepEqual(manifest.files, Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, { sha256: sha(bytes), bytes: bytes.length }])), "Study download checksum or length changed");
  const expected = JSON.parse(files["analysis.json"]);
  const observations = decodeRounds(files["rounds.csv"], manifest.cohorts.targets);
  assert2.deepEqual(expected, analyzeLabStudy(manifest.cohorts, observations, manifest.roundsOutsideTheCount), "Recomputed results differ from the saved analysis");
  return {
    rows: Object.values(manifest.cohorts.targets).reduce((sum, value) => sum + value, 0),
    dataSha256: manifest.files["rounds.csv"].sha256,
    analysisSha256: manifest.files["analysis.json"].sha256
  };
}
module.exports = { analyzeLabStudy, verifyRecord, verifyPublicLabStudy };
if (require.main === module) {
  try {
    assert2(process.argv.length <= 3, "Usage: node reproduce.cjs [download directory]");
    const result = verifyPublicLabStudy(path.resolve(process.argv[2] ?? __dirname));
    console.log(JSON.stringify({ status: "STUDY_RESULTS_REPRODUCED", ...result }));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
