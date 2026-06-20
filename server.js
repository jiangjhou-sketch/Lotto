const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 4173);
const PUBLIC_DIR = __dirname;
const ANNOUNCEMENTS_FILE = path.join(__dirname, "announcements.json");
const ROC_OFFSET = 1911;

const GAMES = {
  lotto649: {
    name: "大樂透",
    family: "lotto",
    url: "https://twlottery.in/lottery649/list/2026",
    total: 49,
    pick: 6,
    drawCount: 7,
    special: true,
    unitCost: 50,
    fallback: [
      row("115000055", "2026-05-22", [12, 13, 16, 21, 28, 48], { special: 30 }),
      row("115000054", "2026-05-19", [4, 20, 22, 26, 38, 47], { special: 27 }),
      row("115000053", "2026-05-15", [16, 29, 30, 35, 42, 43], { special: 1 }),
      row("115000052", "2026-05-12", [6, 12, 18, 19, 32, 36], { special: 34 }),
      row("115000051", "2026-05-08", [10, 18, 25, 28, 39, 43], { special: 48 }),
      row("115000050", "2026-05-05", [4, 17, 23, 28, 33, 37], { special: 15 }),
      row("115000049", "2026-05-01", [7, 22, 27, 35, 43, 48], { special: 45 }),
      row("115000048", "2026-04-28", [6, 10, 14, 25, 26, 32], { special: 7 }),
      row("115000047", "2026-04-24", [7, 14, 16, 37, 39, 47], { special: 34 }),
      row("115000046", "2026-04-21", [1, 6, 17, 19, 20, 40], { special: 22 }),
    ],
  },
  superlotto638: {
    name: "威力彩",
    family: "lotto",
    url: "https://twlottery.in/lottery638/list/2026",
    total: 38,
    pick: 6,
    drawCount: 7,
    secondTotal: 8,
    unitCost: 100,
    fallback: [
      row("115000041", "2026-05-21", [6, 14, 22, 28, 35, 38], { second: 1 }),
      row("115000040", "2026-05-18", [6, 7, 14, 25, 29, 34], { second: 4 }),
      row("115000039", "2026-05-14", [6, 8, 9, 17, 21, 29], { second: 8 }),
      row("115000038", "2026-05-11", [15, 19, 23, 26, 31, 38], { second: 5 }),
      row("115000037", "2026-05-07", [3, 14, 15, 24, 34, 38], { second: 3 }),
      row("115000036", "2026-05-04", [9, 21, 29, 32, 36, 38], { second: 2 }),
      row("115000035", "2026-04-30", [1, 4, 13, 19, 27, 30], { second: 8 }),
      row("115000034", "2026-04-27", [6, 8, 27, 33, 35, 38], { second: 2 }),
      row("115000033", "2026-04-23", [10, 14, 15, 16, 27, 33], { second: 5 }),
      row("115000032", "2026-04-20", [7, 13, 19, 34, 35, 37], { second: 8 }),
    ],
  },
  daily539: {
    name: "今彩539",
    family: "lotto",
    url: "https://twlottery.in/lottery539/list/2026",
    total: 39,
    pick: 5,
    drawCount: 5,
    unitCost: 50,
    fallback: [
      row("115000126", "2026-05-23", [6, 15, 16, 24, 38]),
      row("115000125", "2026-05-22", [4, 8, 15, 16, 37]),
      row("115000124", "2026-05-21", [9, 25, 28, 34, 36]),
      row("115000123", "2026-05-20", [1, 20, 21, 23, 35]),
      row("115000122", "2026-05-19", [4, 6, 24, 31, 32]),
      row("115000121", "2026-05-18", [8, 15, 20, 32, 33]),
      row("115000120", "2026-05-16", [2, 11, 28, 32, 33]),
      row("115000119", "2026-05-15", [1, 13, 23, 25, 36]),
      row("115000118", "2026-05-14", [8, 18, 28, 35, 39]),
      row("115000117", "2026-05-13", [2, 6, 7, 9, 23]),
    ],
  },
  lotto49: {
    name: "49樂合彩",
    family: "lotto",
    url: "https://twlottery.in/lottery49/list/2026",
    total: 49,
    pick: 4,
    drawCount: 7,
    sourceName: "大樂透",
    unitCost: 50,
  },
  lotto39: {
    name: "39樂合彩",
    family: "lotto",
    url: "https://twlottery.in/lottery39/list/2026",
    total: 39,
    pick: 4,
    drawCount: 5,
    sourceName: "今彩539",
    unitCost: 50,
  },
  lotto38: {
    name: "38樂合彩",
    family: "lotto",
    url: "https://twlottery.in/lottery38/list/2026",
    total: 38,
    pick: 4,
    drawCount: 7,
    sourceName: "威力彩",
    unitCost: 100,
  },
  star3: {
    name: "3星彩",
    family: "digits",
    url: "https://twlottery.in/lottery3d/list/2026",
    total: 10,
    pick: 3,
    drawCount: 3,
    ordered: true,
    unitCost: 25,
    fallback: [
      row("115000033", "2026-02-07", [9, 4, 1]),
      row("115000032", "2026-02-06", [5, 0, 6]),
      row("115000031", "2026-02-05", [8, 8, 4]),
      row("115000030", "2026-02-04", [8, 6, 0]),
      row("115000029", "2026-02-03", [0, 6, 6]),
      row("115000028", "2026-02-02", [8, 9, 0]),
      row("115000027", "2026-01-31", [6, 6, 6]),
    ],
  },
  star4: {
    name: "4星彩",
    family: "digits",
    url: "https://twlottery.in/lottery4d/list/2026",
    total: 10,
    pick: 4,
    drawCount: 4,
    ordered: true,
    unitCost: 25,
    fallback: [
      row("115000096", "2026-04-18", [2, 0, 3, 6]),
      row("115000095", "2026-04-17", [3, 6, 0, 3]),
      row("115000094", "2026-04-16", [9, 8, 1, 9]),
      row("115000093", "2026-04-15", [1, 1, 8, 8]),
      row("115000092", "2026-04-14", [1, 2, 3, 6]),
      row("115000091", "2026-04-13", [6, 9, 1, 4]),
      row("115000090", "2026-04-11", [3, 5, 2, 9]),
    ],
  },
};

GAMES.lotto49.fallback = GAMES.lotto649.fallback;
GAMES.lotto39.fallback = GAMES.daily539.fallback;
GAMES.lotto38.fallback = GAMES.superlotto638.fallback;

const cache = new Map();

function row(draw, date, numbers, extra = {}) {
  return { draw, date, numbers, ...extra };
}

function send(res, status, type, body) {
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": type.includes("json") ? "no-store" : "public, max-age=60",
  });
  res.end(body);
}

function serveFile(req, res) {
  const safePath = req.url === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
  const filePath = path.join(PUBLIC_DIR, path.normalize(safePath).replace(/^(\.\.[/\\])+/, ""));
  if (!filePath.startsWith(PUBLIC_DIR)) return send(res, 403, "text/plain; charset=utf-8", "Forbidden");
  fs.readFile(filePath, (err, data) => {
    if (err) return send(res, 404, "text/plain; charset=utf-8", "Not found");
    const mime = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8",
      ".svg": "image/svg+xml",
    }[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    send(res, 200, mime, data);
  });
}

function stripHtml(html) {
  return html
    .replace(/&nbsp;/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

function parseApiRows(html, game) {
  const text = stripHtml(html);
  const dateRegex = /(\d{3})\/(\d{1,2})\/(\d{1,2})/g;
  const rows = [];
  let match;
  while ((match = dateRegex.exec(text)) && rows.length < 80) {
    const tail = text.slice(match.index, match.index + 260);
    const draw = (tail.match(/\b(1\d{8})\b/) || [])[1] || `${match[1]}${match[2].padStart(2, "0")}${match[3].padStart(2, "0")}`;
    const prizeIndex = tail.search(/頭獎[:：]/);
    if (prizeIndex < 0) continue;
    const afterPrize = tail.slice(prizeIndex).replace(/頭獎[:：]\??\d*/u, " ");
    const max = game.family === "digits" ? 9 : Math.max(game.total, game.secondTotal || 0);
    const nums = [...afterPrize.matchAll(/\b\d{1,2}\b/g)]
      .map((m) => Number(m[0]))
      .filter((n) => n >= 0 && n <= max);
    if (nums.length < game.drawCount) continue;
    const date = `${Number(match[1]) + ROC_OFFSET}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
    const drawNums = nums.slice(0, game.drawCount);
    const main = drawNums.slice(0, game.family === "digits" ? game.pick : Math.min(game.pick, game.drawCount)).sort((a, b) => a - b);
    const parsed = { draw, date, numbers: game.ordered ? drawNums.slice(0, game.pick) : main };
    if (game.special && drawNums[6] != null) parsed.special = drawNums[6];
    if (game.secondTotal && drawNums[6] != null) parsed.second = drawNums[6];
    rows.push(parsed);
  }
  return dedupe(rows);
}

function parseListedRows(html, game) {
  const text = stripHtml(html).replace(/\u00a0/g, " ");
  const compact = text.replace(/\n/g, " ").replace(/\s+/g, " ");
  const datePattern = /(\d{4})(?:[/-]|\s+)(\d{1,2})[/-](\d{1,2})(?:\s*\([^)]+\))?\s*((?:\d{1,2}\s*[,， ]+\s*){2,12}\d{1,2})/g;
  const rows = [];
  let match;
  while ((match = datePattern.exec(compact)) && rows.length < 100) {
    const nums = (match[4].match(/\d{1,2}/g) || []).map(Number);
    if (nums.length < game.drawCount) continue;
    const main = nums.slice(0, game.pick).filter((n) => n >= 0 && n <= game.total);
    if (main.length !== game.pick) continue;
    const date = `${match[1]}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
    const parsed = {
      draw: `${date.replaceAll("-", "")}-${rows.length + 1}`,
      date,
      numbers: game.ordered ? main : [...new Set(main)].sort((a, b) => a - b),
    };
    const bonus = nums[game.pick];
    if (game.special && bonus != null) parsed.special = bonus;
    if (game.secondTotal && bonus != null) parsed.second = bonus;
    rows.push(parsed);
  }
  return dedupe(rows);
}

function parseTwLotteryRows(html, game) {
  const rowPattern = /List_date__[^>]*>(\d{4})\.(\d{2})\.(\d{2})[^<]*<\/div><div class="List_period__[^"]*">(\d+)<!-- --> 期<\/div>[\s\S]*?<ul class="Ball_ballBox__[^"]*">([\s\S]*?)<\/ul>/g;
  const rows = [];
  let match;
  while ((match = rowPattern.exec(html)) && rows.length < 180) {
    const nums = [...match[5].matchAll(/<li class="([^"]*)">(\d{1,2})<\/li>/g)].map((m) => ({
      value: Number(m[2]),
      red: m[1].includes("Ball_redBall"),
    }));
    if (nums.length < game.pick) continue;
    const date = `${match[1]}-${match[2]}-${match[3]}`;
    const main = nums.slice(0, game.pick).map((n) => n.value);
    const parsed = {
      draw: match[4],
      date,
      numbers: game.ordered ? main : [...new Set(main)].sort((a, b) => a - b),
    };
    const bonus = nums.find((n) => n.red)?.value ?? nums[game.pick]?.value;
    if (game.special && bonus != null) parsed.special = bonus;
    if (game.secondTotal && bonus != null) parsed.second = bonus;
    rows.push(parsed);
  }
  return dedupe(rows);
}

function dedupe(rows) {
  const seen = new Set();
  return rows.filter((item) => {
    const key = `${item.draw}-${item.date}-${item.numbers.join(".")}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return item.numbers.length > 0;
  });
}

async function fetchLatest(gameKey) {
  const game = GAMES[gameKey];
  const cached = cache.get(gameKey);
  if (cached && Date.now() - cached.ts < 5 * 60 * 1000) return cached.data;

  let rows = game.fallback;
  let source = "fallback";
  let warning = null;
  try {
    const html = await fetchHistoryHtml(game.url);
    const twRows = parseTwLotteryRows(html, game);
    const listed = parseListedRows(html, game);
    const apiRows = parseApiRows(html, game);
    const parsed = [twRows, listed, apiRows].sort((a, b) => b.length - a.length)[0];
    if (parsed.length) {
      rows = parsed;
      source = game.url;
    } else {
      warning = "即時頁面格式與預期不同，暫用內建近期資料。";
    }
  } catch (error) {
    warning = `無法連線即時資料源，暫用內建近期資料：${error.message}`;
  }

  const data = {
    game: gameKey,
    name: game.name,
    meta: {
      family: game.family,
      total: game.total,
      pick: game.pick,
      drawCount: game.drawCount,
      secondTotal: game.secondTotal || null,
      special: Boolean(game.special),
      ordered: Boolean(game.ordered),
      sourceName: game.sourceName || game.name,
      unitCost: game.unitCost,
      source,
      fetchedAt: new Date().toISOString(),
      warning,
    },
    draws: rows,
  };
  cache.set(gameKey, { ts: Date.now(), data });
  return data;
}

async function fetchHistoryHtml(url) {
  const headers = {
    "User-Agent": "Mozilla/5.0 lottery analytics",
    "Accept-Language": "zh-TW,zh;q=0.9,en;q=0.8",
  };
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  let html = await response.text();
  if (url.includes("twlottery.in") && url.includes("/list/2026")) {
    const previousUrl = url.replace("/list/2026", "/list/2025");
    const previous = await fetch(previousUrl, { headers });
    if (previous.ok) html += await previous.text();
  }
  return html;
}

function chooseWeighted(items, count, weights, allowRepeat = false, rng = Math.random) {
  const picked = [];
  const pool = items.slice();
  while (picked.length < count && pool.length) {
    const total = pool.reduce((sum, n) => sum + Math.max(weights[n] || 0.01, 0.01), 0);
    let cursor = rng() * total;
    const index = pool.findIndex((n) => {
      cursor -= Math.max(weights[n] || 0.01, 0.01);
      return cursor <= 0;
    });
    const [value] = pool.splice(Math.max(index, 0), 1);
    picked.push(value);
    if (allowRepeat) pool.push(value);
  }
  return picked;
}

function analyzeLotto(data, options) {
  const rng = options.rng || Math.random;
  const { total, pick, secondTotal } = data.meta;
  const draws = data.draws.slice(0, options.periods);
  const freq = Object.fromEntries(Array.from({ length: total }, (_, i) => [i + 1, 0]));
  const recent = Object.fromEntries(Array.from({ length: total }, (_, i) => [i + 1, 0]));
  const gap = Object.fromEntries(Array.from({ length: total }, (_, i) => [i + 1, draws.length]));

  draws.forEach((draw, index) => {
    const decay = Math.pow(0.92, index);
    draw.numbers.forEach((n) => {
      if (freq[n] == null) return;
      freq[n] += 1;
      recent[n] += decay;
      if (gap[n] === draws.length) gap[n] = index;
    });
  });

  const maxFreq = Math.max(...Object.values(freq), 1);
  const maxRecent = Math.max(...Object.values(recent), 1);
  const maxGap = Math.max(...Object.values(gap), 1);
  const weights = {};
  for (let n = 1; n <= total; n += 1) {
    weights[n] = 0.46 * (freq[n] / maxFreq) + 0.34 * (recent[n] / maxRecent) + 0.2 * (gap[n] / maxGap);
    if (options.strategy === "hot") weights[n] *= 1 + freq[n] / maxFreq;
    if (options.strategy === "cold") weights[n] *= 1 + gap[n] / maxGap;
  }

  const candidates = [];
  const pool = Array.from({ length: total }, (_, i) => i + 1);
  const iterations = Math.max(3000, options.sets * 900);
  for (let i = 0; i < iterations; i += 1) {
    const numbers = chooseWeighted(pool, pick, weights, false, rng).sort((a, b) => a - b);
    const sum = numbers.reduce((a, b) => a + b, 0);
    const odd = numbers.filter((n) => n % 2).length;
    const low = numbers.filter((n) => n <= total / 2).length;
    const consecutive = numbers.filter((n, idx) => idx && n === numbers[idx - 1] + 1).length;
    const balance = 1 - Math.min(0.62, Math.abs(odd - pick / 2) * 0.1 + Math.abs(low - pick / 2) * 0.09 + consecutive * 0.07);
    const signal = numbers.reduce((sumScore, n) => sumScore + weights[n], 0) / pick;
    const sumCenter = (pick * (total + 1)) / 2;
    const sumScore = 1 - Math.min(0.4, Math.abs(sum - sumCenter) / sumCenter);
    candidates.push({ numbers, score: signal * 0.58 + balance * 0.28 + sumScore * 0.14 });
  }
  candidates.sort((a, b) => b.score - a.score);

  const secondWeights = {};
  if (secondTotal) {
    for (let n = 1; n <= secondTotal; n += 1) secondWeights[n] = 1;
    draws.forEach((draw, index) => {
      if (draw.second) secondWeights[draw.second] += Math.pow(0.9, index) * 1.8;
    });
  }

  const seen = new Set();
  const sets = [];
  for (const candidate of candidates) {
    const key = candidate.numbers.join("-");
    if (seen.has(key)) continue;
    seen.add(key);
    sets.push({
      numbers: candidate.numbers,
      second: secondTotal ? chooseWeighted(Array.from({ length: secondTotal }, (_, i) => i + 1), 1, secondWeights, false, rng)[0] : null,
      score: Math.round(candidate.score * 1000) / 10,
    });
    if (sets.length >= options.sets) break;
  }

  return {
    sampleSize: draws.length,
    hot: rank(freq, "desc"),
    cold: rank(freq, "asc"),
    overdue: rank(gap, "desc"),
    sets,
    confidence: confidence(draws.length, total, pick),
  };
}

function analyzeDigits(data, options) {
  const rng = options.rng || Math.random;
  const { pick } = data.meta;
  const draws = data.draws.slice(0, options.periods);
  const positionFreq = Array.from({ length: pick }, () => Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i, 0])));
  const globalFreq = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i, 0]));
  draws.forEach((draw, index) => {
    const decay = Math.pow(0.9, index);
    draw.numbers.forEach((n, pos) => {
      positionFreq[pos][n] += decay;
      globalFreq[n] += 1;
    });
  });

  const sets = [];
  const seen = new Set();
  const pool = Array.from({ length: 10 }, (_, i) => i);
  while (sets.length < options.sets) {
    const numbers = positionFreq.map((weights) => chooseWeighted(pool, 1, weights, true, rng)[0]);
    const key = numbers.join("");
    if (seen.has(key)) continue;
    seen.add(key);
    const signal = numbers.reduce((sum, n, idx) => sum + (positionFreq[idx][n] || 0), 0) / pick;
    const score = Math.min(98, 52 + signal * 8 + rng() * 8);
    sets.push({ numbers, score: Math.round(score * 10) / 10 });
  }

  return {
    sampleSize: draws.length,
    hot: rank(globalFreq, "desc"),
    cold: rank(globalFreq, "asc"),
    overdue: rank(globalFreq, "asc"),
    sets,
    confidence: confidence(draws.length, 10, pick),
  };
}

function rank(table, direction) {
  return Object.entries(table)
    .sort((a, b) => direction === "desc" ? b[1] - a[1] : a[1] - b[1])
    .slice(0, 10);
}

function confidence(periods, total, pick) {
  return Math.min(92, Math.round(48 + Math.log10(Math.max(2, periods)) * 18 + (pick / total) * 40));
}

function analyze(data, options) {
  const core = data.meta.family === "digits" ? analyzeDigits(data, options) : analyzeLotto(data, options);
  core.backtest = runBacktest(data, options);
  return core;
}

function runBacktest(data, options) {
  const trials = [];
  const maxTrials = Math.min(24, Math.max(0, data.draws.length - 6));
  for (let i = 0; i < maxTrials; i += 1) {
    const target = data.draws[i];
    const trainRows = data.draws.slice(i + 1, i + 1 + options.periods);
    if (trainRows.length < 5) continue;
    const scopedData = { ...data, draws: trainRows };
    const rng = seededRandom(`${data.game}-${target.draw}-${options.strategy}`);
    const result = data.meta.family === "digits"
      ? analyzeDigits(scopedData, { ...options, sets: Math.min(options.sets, 8), rng })
      : analyzeLotto(scopedData, { ...options, sets: Math.min(options.sets, 8), rng });
    const scored = result.sets.map((set) => scorePrediction(data, set, target));
    const best = scored.sort((a, b) => b.mainHits - a.mainHits || Number(b.bonusHit) - Number(a.bonusHit))[0];
    trials.push({
      draw: target.draw,
      date: target.date,
      actual: target.numbers,
      bestNumbers: best.numbers,
      mainHits: best.mainHits,
      bonusHit: best.bonusHit,
    });
  }
  const total = Math.max(1, trials.length);
  const rate = (predicate) => Math.round((trials.filter(predicate).length / total) * 1000) / 10;
  return {
    trials: trials.length,
    avgBestHits: Math.round((trials.reduce((sum, row) => sum + row.mainHits, 0) / total) * 10) / 10,
    hit2Rate: rate((row) => row.mainHits >= 2),
    hit3Rate: rate((row) => row.mainHits >= 3),
    hit4Rate: rate((row) => row.mainHits >= 4),
    exactRate: rate((row) => row.mainHits >= data.meta.pick && (!data.meta.secondTotal || row.bonusHit)),
    recent: trials.slice(0, 8),
  };
}

function scorePrediction(data, set, target) {
  if (data.meta.family === "digits") {
    const mainHits = set.numbers.reduce((sum, n, index) => sum + (target.numbers[index] === n ? 1 : 0), 0);
    return { numbers: set.numbers, mainHits, bonusHit: false };
  }
  const mainHits = set.numbers.filter((n) => target.numbers.includes(n)).length;
  const bonusHit = Boolean((set.second && target.second === set.second) || (set.special && target.special === set.special));
  return { numbers: set.numbers, mainHits, bonusHit };
}

function seededRandom(seed) {
  let value = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    value ^= seed.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function readAnnouncements() {
  try {
    return JSON.parse(fs.readFileSync(ANNOUNCEMENTS_FILE, "utf8"));
  } catch {
    return [];
  }
}

function writeAnnouncements(items) {
  fs.writeFileSync(ANNOUNCEMENTS_FILE, JSON.stringify(items.slice(0, 60), null, 2), "utf8");
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) req.destroy();
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

async function handleApi(req, res) {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname === "/api/announcements") {
    if (req.method === "GET") {
      send(res, 200, "application/json; charset=utf-8", JSON.stringify({ announcements: readAnnouncements() }));
      return;
    }
    if (req.method === "POST") {
      const payload = JSON.parse(await readRequestBody(req) || "{}");
      const item = {
        id: `${Date.now()}`,
        createdAt: new Date().toISOString(),
        game: payload.game,
        name: payload.name,
        draw: payload.draw,
        date: payload.date,
        note: String(payload.note || "").slice(0, 500),
        sets: Array.isArray(payload.sets) ? payload.sets.slice(0, 30) : [],
        backtest: payload.backtest || null,
      };
      const next = [item, ...readAnnouncements()];
      writeAnnouncements(next);
      send(res, 200, "application/json; charset=utf-8", JSON.stringify({ ok: true, announcement: item }));
      return;
    }
  }
  const gameKey = url.searchParams.get("game") || "lotto649";
  const game = GAMES[gameKey];
  if (!game) return send(res, 400, "application/json; charset=utf-8", JSON.stringify({ error: "Unknown game" }));

  const periods = clamp(Number(url.searchParams.get("periods") || 30), 5, 80);
  const sets = clamp(Number(url.searchParams.get("sets") || 8), 3, 30);
  const strategy = ["balanced", "hot", "cold"].includes(url.searchParams.get("strategy"))
    ? url.searchParams.get("strategy")
    : "balanced";
  const data = await fetchLatest(gameKey);
  const body = url.pathname.endsWith("/recommend")
    ? { ...data, options: { periods, sets, strategy }, analysis: analyze(data, { periods, sets, strategy }) }
    : data;
  send(res, 200, "application/json; charset=utf-8", JSON.stringify(body));
}

function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

http
  .createServer((req, res) => {
    if (req.url.startsWith("/api/latest") || req.url.startsWith("/api/recommend") || req.url.startsWith("/api/announcements")) {
      handleApi(req, res).catch((error) => {
        send(res, 500, "application/json; charset=utf-8", JSON.stringify({ error: error.message }));
      });
      return;
    }
    serveFile(req, res);
  })
  .listen(PORT, () => {
    console.log(`Lottery intelligence site: http://localhost:${PORT}`);
  });
