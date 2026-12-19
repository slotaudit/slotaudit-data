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
    function toMicros(value) {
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
    function fromMicros(value) {
      if (typeof value !== "bigint") throw new TypeError("Expected integer microcredits");
      const sign = value < 0n ? "-" : "", absolute = value < 0n ? -value : value;
      return `${sign}${absolute / 1000000n}.${String(absolute % 1000000n).padStart(6, "0")}`;
    }
    module2.exports = { toMicros, fromMicros };
  }
});

// study-analysis.cjs
var require_study_analysis = __commonJS({
  "study-analysis.cjs"(exports2, module2) {
    "use strict";
    var assert3 = require("node:assert/strict");
    var { toMicros, fromMicros } = require_exact_money();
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
        wager += toMicros(root.wager);
        returned += toMicros(root.returned);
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
            balance += toMicros(root.returned) - toMicros(root.wager);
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
      assert3(roots.every((root) => toMicros(root.wager) === price && toMicros(root.returned) >= 0n));
      const { wager, returned, count, features } = totals(roots);
      const payouts = roots.map((root) => Number(toMicros(root.returned))).sort((a, b) => a - b);
      const max = payouts.at(-1);
      const topOnePercent = payouts.slice(-Math.ceil(count / 100)).reduce((sum, value) => sum + value, 0);
      const resamples = bootstrap(clusters.map(totals), draws, rng);
      assert3(price > 0n && budget >= price && budget % price === 0n, "Equal-spend windows must use the entire declared budget");
      const outlayReplay = replay(clusters, Number(budget / price));
      const summary = {
        acceptedRounds: count,
        sessions: clusters.length,
        actualDebitCredits: fromMicros(price),
        totalWagerCredits: fromMicros(wager),
        totalReturnCredits: fromMicros(returned),
        observedReturnPercent: 100 * Number(returned) / Number(wager),
        returnPercentInterval95: interval(resamples.map((draw) => draw.returnPercent)),
        organicOrPurchasedFeatureStarts: features,
        featureStartsPer100Rounds: 100 * features / count,
        featureStartsPer100Credits: 1e8 * features / Number(wager),
        featureStartsPer100CreditsInterval95: interval(resamples.map((draw) => draw.featuresPer100Credits)),
        averageStakeCreditsPerFeature: features ? Number(wager) / (1e6 * features) : null,
        zeroReturnFraction: payouts.filter((value) => value === 0).length / count,
        netLossFraction: payouts.filter((value) => value < Number(price)).length / count,
        costRecoveryFraction: payouts.filter((value) => value >= Number(price)).length / count,
        payoutMultiplesOfDebit: Object.fromEntries([0.05, 0.5, 0.95, 0.99].map((p) => [p, quantile(payouts, p) / Number(price)])),
        payoutMultiplesOfBase: Object.fromEntries([0.05, 0.5, 0.95, 0.99].map((p) => [p, quantile(payouts, p) / Number(baseStake)])),
        maxObservedBaseMultiplier: max / Number(baseStake),
        largestRoundShareOfReturn: returned ? max / Number(returned) : null,
        topOnePercentShareOfReturn: returned ? topOnePercent / Number(returned) : null,
        returnPercentWithoutLargestRound: count > 1 ? 100 * (Number(returned) - max) / Number(wager - price) : null,
        fixedOutlayReplay: { windowOutlayCredits: fromMicros(budget), windows: 0, ...outlayReplay },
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
      const studyModes = ["standard", "ante", "bonus_buy", "super_bonus_buy"].filter((mode) => Object.hasOwn(protocol.targets, mode));
      assert3(studyModes.includes("standard") && studyModes.length === Object.keys(protocol.targets).length, "Study modes must use distinct declared cohorts");
      assert3(!studyModes.includes("super_bonus_buy") || studyModes.includes("bonus_buy"), "Declare the regular purchase reference for a Super comparison");
      assert3.deepEqual(Object.keys(protocol.actualWagers).sort(), [...studyModes].sort());
      assert3.deepEqual(Object.keys(clustersByMode).sort(), [...studyModes].sort());
      const results = /* @__PURE__ */ Object.create(null);
      const random = seedRandom(seed);
      const baseStake = toMicros(protocol.baseStake);
      const purchaseBudget = toMicros(protocol.fixedOutlayCredits ?? "20.00");
      const baseBudget = protocol.baseFixedOutlayCredits === void 0 ? purchaseBudget : toMicros(protocol.baseFixedOutlayCredits);
      assert3(baseStake > 0n && baseBudget > 0n && purchaseBudget > 0n);
      for (const mode of studyModes) {
        const clusters = clustersByMode[mode];
        const expectedSessions = typeof protocol.sessionsPerMode === "number" ? protocol.sessionsPerMode : protocol.sessionsPerMode[mode];
        assert3.equal(clusters.length, expectedSessions, `Incomplete ${mode} sessions`);
        assert3.equal(clusters.reduce((sum, roots) => sum + roots.length, 0), protocol.targets[mode], `Incomplete ${mode} accepted rounds`);
        const budget = mode === "standard" || mode === "ante" ? baseBudget : purchaseBudget;
        results[mode] = summarizeMode(clusters, toMicros(protocol.actualWagers[mode]), baseStake, budget, random, draws);
      }
      const { ante, standard, bonus_buy: regularBuy, super_bonus_buy: superBuy } = results;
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
    modes = /* @__PURE__ */ new Set(["standard", "ante", "bonus_buy", "super_bonus_buy"]);
  }
});

// public-study-replay.cjs
var assert2 = require("node:assert/strict");
var crypto = require("node:crypto");
var fs = require("node:fs");
var path = require("node:path");
var { analyzeStudy } = require_study_analysis();
var { verifyPublicStudyContext: verifyPublicStudyContext2 } = (init_publicStudyContext(), __toCommonJS(publicStudyContext_exports));
var fields = ["mode", "session", "round", "debit_credits", "return_credits", "free_spin_steps"];
var modes2 = ["standard", "ante", "bonus_buy", "super_bonus_buy"];
var sha = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
function decodeRounds(bytes, targets) {
  const text = bytes.toString("utf8");
  assert2(text.endsWith("\n"));
  const [columns, ...lines] = text.slice(0, -1).split("\n");
  assert2.equal(columns, fields.join(","));
  const clusters = Object.fromEntries(Object.keys(targets).map((mode) => [mode, []]));
  const counts = Object.fromEntries(Object.keys(targets).map((mode) => [mode, 0]));
  let previousMode = -1;
  for (const line of lines) {
    const values = line.split(",");
    assert2.equal(values.length, fields.length);
    const [mode, session, round, wager, returned, freeSpins] = values;
    assert2(Object.hasOwn(clusters, mode));
    const modeOrder = modes2.indexOf(mode);
    assert2(modeOrder >= 0 && modeOrder >= previousMode);
    previousMode = modeOrder;
    assert2(/^\d+\.\d{6}$/.test(wager) && /^\d+\.\d{6}$/.test(returned));
    assert2(/^[1-9]\d*$/.test(session) && /^[1-9]\d*$/.test(round) && /^(0|[1-9]\d*)$/.test(freeSpins));
    const group = clusters[mode];
    const sessionNumber = Number(session);
    assert2(sessionNumber === group.length || sessionNumber === group.length + 1);
    if (sessionNumber === group.length + 1) group.push([]);
    const rounds = group.at(-1);
    assert2.equal(Number(round), rounds.length + 1);
    const nativeFreeSpinSteps = Number(freeSpins);
    assert2(Number.isSafeInteger(nativeFreeSpinSteps));
    rounds.push({ mode, wager, returned, nativeFreeSpinSteps });
    counts[mode] += 1;
  }
  assert2.deepEqual(counts, targets);
  return clusters;
}
function verifyPublicStudy(directory) {
  const read = (name) => fs.readFileSync(path.join(directory, name));
  const manifest = JSON.parse(read("manifest.json"));
  assert2([1, 2, 3].includes(manifest.schemaVersion), "Unsupported study manifest version");
  assert2.equal(manifest.state, "VERIFIED_LOCAL_PUBLICATION_STAGE");
  assert2.equal(manifest.source, "official_provider_demo");
  assert2.equal(manifest.currency, "USD");
  assert2.deepEqual(manifest.fields, fields);
  if (manifest.schemaVersion === 3) verifyPublicStudyContext2(manifest.measurement, Object.keys(manifest.cohorts.targets));
  const names = manifest.schemaVersion >= 2 ? ["rounds.csv", "analysis.json", "reproduce.cjs"] : ["rounds.csv", "analysis.json"];
  const files = Object.fromEntries(names.map((name) => [name, read(name)]));
  assert2.deepEqual(manifest.files, Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, { sha256: sha(bytes), bytes: bytes.length }])), "Study download checksum or length changed");
  const expected = JSON.parse(files["analysis.json"]);
  const observations = decodeRounds(files["rounds.csv"], manifest.cohorts.targets);
  assert2.deepEqual(expected, analyzeStudy(manifest.cohorts, observations), "Recomputed results differ from the saved analysis");
  return {
    rows: Object.values(manifest.cohorts.targets).reduce((sum, value) => sum + value, 0),
    dataSha256: manifest.files["rounds.csv"].sha256,
    analysisSha256: manifest.files["analysis.json"].sha256
  };
}
module.exports = { fields, modes: modes2, decodeRounds, verifyPublicStudy };
if (require.main === module) {
  try {
    assert2(process.argv.length <= 3, "Usage: node reproduce.cjs [download directory]");
    const result = verifyPublicStudy(path.resolve(process.argv[2] ?? __dirname));
    console.log(JSON.stringify({ status: "STUDY_RESULTS_REPRODUCED", ...result }));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
