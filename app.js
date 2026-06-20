const state = {
  data: null,
  analysis: null,
};

const $ = (selector) => document.querySelector(selector);
const pad = (n) => String(n).padStart(2, "0");
const clamp = (value, min, max) => Math.max(min, Math.min(max, Number(value) || min));

function refreshIcons() {
  if (window.lucide) window.lucide.createIcons();
}

function ball(n, alt = false) {
  return `<span class="ball${alt ? " alt" : ""}">${pad(n)}</span>`;
}

function digit(n) {
  return `<span class="digit">${n}</span>`;
}

function setStatus(text, live = false) {
  const pill = $("#statusPill");
  pill.textContent = text;
  pill.classList.toggle("live", live);
}

function query() {
  return new URLSearchParams({
    game: $("#gameSelect").value,
    strategy: $("#strategySelect").value,
    periods: $("#periodInput").value,
    sets: $("#setInput").value,
    t: Date.now(),
  });
}

async function loadData() {
  setStatus("同步中");
  const response = await fetch(`/api/recommend?${query()}`);
  if (!response.ok) throw new Error("資料讀取失敗");
  const payload = await response.json();
  state.data = payload;
  state.analysis = payload.analysis;
  render();
}

function render() {
  updateActiveGameChip();
  renderLatest();
  renderRecommendations();
  renderStats();
  renderMetrics();
  renderHistory();
  renderModelDetails();
  renderBacktest();
  setStatus(state.data.meta.source === "fallback" ? "備援資料" : "即時資料", state.data.meta.source !== "fallback");
  refreshIcons();
}

function renderLatest() {
  const latest = state.data.draws[0];
  $("#gameTitle").textContent = state.data.name;
  $("#drawDate").textContent = latest ? `${latest.date} · ${latest.draw}` : "--";
  $("#latestBalls").innerHTML = latest ? renderNumbers(latest, true) : "";
  $("#drawMeta").innerHTML = latest
    ? [
        `<span>資料基準：${state.data.meta.sourceName}</span>`,
        `<span>範圍：最近 ${state.analysis.sampleSize} 期</span>`,
        `<span>更新：${new Date(state.data.meta.fetchedAt).toLocaleString("zh-TW")}</span>`,
      ].join("")
    : "";
  $("#warningText").textContent =
    state.data.meta.warning || "彩券開獎屬隨機事件，系統輸出為統計輔助與投注前整理，不代表保證中獎。";
}

function renderNumbers(draw, includeBonus = false) {
  const renderer = state.data.meta.family === "digits" ? digit : ball;
  let html = draw.numbers.map((n) => renderer(n)).join("");
  if (includeBonus && draw.second) html += ball(draw.second, true);
  if (includeBonus && draw.special) html += ball(draw.special, true);
  return html;
}

function renderRecommendations() {
  $("#topCount").textContent = `Top ${state.analysis.sets.length}`;
  $("#recommendations").innerHTML = state.analysis.sets
    .map((set, index) => {
      const numbers = set.numbers.map((n) => (state.data.meta.family === "digits" ? digit(n) : ball(n))).join("");
      const second = set.second ? ball(set.second, true) : "";
      return `
        <div class="ticket-row">
          <div class="rank">#${index + 1}</div>
          <div class="balls">${numbers}${second}</div>
          <div class="score">${set.score.toFixed(1)}分</div>
        </div>`;
    })
    .join("");
}

function renderStats() {
  renderList("#hotList", state.analysis.hot, state.data.meta.family === "digits" ? "分" : "次");
  renderList("#coldList", state.analysis.cold, state.data.meta.family === "digits" ? "分" : "次");
  renderList("#overdueList", state.analysis.overdue, state.data.meta.family === "digits" ? "分" : "期");
}

function renderList(selector, list, suffix) {
  $(selector).innerHTML = list
    .map(([num, value]) => `<span class="mini-pill">${pad(num)} <b>${Number(value).toFixed(value % 1 ? 1 : 0)}</b>${suffix}</span>`)
    .join("");
}

function renderMetrics() {
  const requested = Number($("#periodInput").value);
  $("#confidenceValue").textContent = `${state.analysis.confidence}%`;
  $("#sampleValue").textContent = `${state.analysis.sampleSize}/${requested}`;
  $("#sampleLabel").textContent = state.analysis.sampleSize >= requested ? "已用/設定期數" : "資料不足/設定期數";
  $("#costValue").textContent = `NT$${state.analysis.sets.length * state.data.meta.unitCost}`;
}

function renderHistory() {
  const rows = state.data.draws.slice(0, Number($("#periodSlider").value));
  $("#historyCount").textContent = `${rows.length} 期`;
  $("#historyBody").innerHTML = rows
    .map((draw) => {
      const sum = draw.numbers.reduce((a, b) => a + b, 0);
      const odd = draw.numbers.filter((n) => n % 2).length;
      const even = draw.numbers.length - odd;
      return `
        <tr>
          <td>${draw.date}</td>
          <td>${draw.draw}</td>
          <td><div class="balls compact">${renderNumbers(draw, true)}</div></td>
          <td>${sum}</td>
          <td>${odd}:${even}</td>
        </tr>`;
    })
    .join("");
}

function renderModelDetails() {
  const hotNums = state.analysis.hot.slice(0, 6).map(([n]) => Number(n));
  const coldNums = state.analysis.cold.slice(0, 6).map(([n]) => Number(n));
  const overdueNums = state.analysis.overdue.slice(0, 6).map(([n]) => Number(n));
  $("#modelSummary").innerHTML = [
    metricCard("高頻核心", hotNums.map(pad).join("、") || "--"),
    metricCard("冷門觀察", coldNums.map(pad).join("、") || "--"),
    metricCard("遺漏候選", overdueNums.map(pad).join("、") || "--"),
    metricCard("資料來源", state.data.meta.source === "fallback" ? "內建備援" : "即時網頁"),
  ].join("");

  $("#modelRows").innerHTML = state.analysis.sets
    .map((set, index) => {
      const sum = set.numbers.reduce((a, b) => a + b, 0);
      const odd = set.numbers.filter((n) => n % 2).length;
      const low = set.numbers.filter((n) => n <= state.data.meta.total / 2).length;
      const overlapHot = set.numbers.filter((n) => hotNums.includes(n)).length;
      const overlapCold = set.numbers.filter((n) => coldNums.includes(n)).length;
      const overlapOverdue = set.numbers.filter((n) => overdueNums.includes(n)).length;
      return `
        <div class="model-row">
          <div class="model-row-head">
            <strong>#${index + 1} · ${set.score.toFixed(1)}分</strong>
            <span>${set.numbers.map(pad).join(" ")}${set.second ? ` + ${pad(set.second)}` : ""}</span>
          </div>
          <div class="bar-line"><span style="width:${Math.min(100, set.score)}%"></span></div>
          <div class="model-factors">
            <span>和值 ${sum}</span>
            <span>奇偶 ${odd}:${set.numbers.length - odd}</span>
            <span>大小 ${low}:${set.numbers.length - low}</span>
            <span>熱號 ${overlapHot}</span>
            <span>冷號 ${overlapCold}</span>
            <span>遺漏 ${overlapOverdue}</span>
          </div>
        </div>`;
    })
    .join("");
}

function metricCard(label, value) {
  return `<div><span>${label}</span><strong>${value}</strong></div>`;
}

function renderBacktest() {
  const backtest = state.analysis.backtest;
  if (!backtest) return;
  $("#backtestTrials").textContent = `${backtest.trials} 期回測`;
  $("#backtestSummary").innerHTML = [
    metricCard("平均最佳命中", `${backtest.avgBestHits} 顆`),
    metricCard(">=2 顆命中率", `${backtest.hit2Rate}%`),
    metricCard(">=3 顆命中率", `${backtest.hit3Rate}%`),
    metricCard(">=4 顆命中率", `${backtest.hit4Rate}%`),
    metricCard("完整命中率", `${backtest.exactRate}%`),
  ].join("");
  $("#backtestRows").innerHTML = backtest.recent
    .map((row) => `
      <div class="backtest-row">
        <div>
          <strong>${row.date}</strong>
          <span>${row.draw}</span>
        </div>
        <div class="balls compact">${row.actual.map((n) => state.data.meta.family === "digits" ? digit(n) : ball(n)).join("")}</div>
        <div class="backtest-hit">最佳命中 ${row.mainHits} 顆${row.bonusHit ? " + 特別/第二區" : ""}</div>
      </div>`)
    .join("");
}

async function loadAnnouncements() {
  const response = await fetch("/api/announcements");
  if (!response.ok) return;
  const payload = await response.json();
  renderAnnouncements(payload.announcements || []);
}

function renderAnnouncements(items) {
  $("#announcements").innerHTML = items.length
    ? items.map((item) => `
      <div class="announcement-card">
        <div class="announcement-head">
          <strong>${item.name || item.game}</strong>
          <span>${new Date(item.createdAt).toLocaleString("zh-TW")}</span>
        </div>
        <p>${item.date || ""} ${item.draw || ""}</p>
        <div class="announcement-sets">
          ${(item.sets || []).slice(0, 6).map((set, index) => `<span>#${index + 1} ${set.numbers.map(pad).join(" ")}${set.second ? ` + ${pad(set.second)}` : ""}</span>`).join("")}
        </div>
        <p>${item.note || "未填寫備註"}</p>
        ${item.backtest ? `<small>回測：${item.backtest.trials}期，>=3顆 ${item.backtest.hit3Rate}% ，完整命中 ${item.backtest.exactRate}%</small>` : ""}
      </div>`).join("")
    : `<div class="empty-note">尚未公告推薦號碼。</div>`;
}

async function publishCurrentRecommendation() {
  if (!state.data || !state.analysis) return;
  const latest = state.data.draws[0];
  const payload = {
    game: state.data.game,
    name: state.data.name,
    draw: latest?.draw,
    date: latest?.date,
    note: $("#publishNote").value,
    sets: state.analysis.sets,
    backtest: state.analysis.backtest,
  };
  const response = await fetch("/api/announcements", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error("公告發布失敗");
  $("#publishNote").value = "";
  await loadAnnouncements();
  $("#matchResult").textContent = "本期推薦號碼已公告到網站公告區。";
}

function checkTicket() {
  if (!state.data?.draws?.length) return;
  const latest = state.data.draws[0];
  const entered = ($("#ticketInput").value.match(/\d+/g) || []).map(Number);
  const hits = entered.filter((n) => latest.numbers.includes(n));
  const secondHit = latest.second != null && entered.includes(latest.second);
  const specialHit = latest.special != null && entered.includes(latest.special);
  const bonus = secondHit ? "，第二區命中" : specialHit ? "，特別號命中" : "";
  $("#matchResult").textContent = `主號命中 ${hits.length} 個：${hits.map(pad).join("、") || "無"}${bonus}。`;
}

async function copyRecommendations() {
  const lines = state.analysis.sets.map((set, index) => {
    const main = set.numbers.map(pad).join(" ");
    return `${index + 1}. ${main}${set.second ? ` + ${pad(set.second)}` : ""}`;
  });
  await navigator.clipboard.writeText(`${state.data.name} 推薦號碼\n${lines.join("\n")}`);
  $("#matchResult").textContent = "推薦號碼已複製到剪貼簿。";
}

async function captureDashboard() {
  const node = $("#captureArea");
  const rect = node.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(rect.width * scale);
  canvas.height = Math.round(rect.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  ctx.fillStyle = "#050817";
  ctx.fillRect(0, 0, rect.width, rect.height);
  ctx.fillStyle = "#e8edf7";
  ctx.font = "700 26px Segoe UI, sans-serif";
  ctx.fillText("台灣彩券大數據分析預測系統", 28, 42);
  ctx.font = "15px Segoe UI, sans-serif";
  ctx.fillStyle = "#9aa7bd";
  ctx.fillText(`${state.data.name} · ${new Date().toLocaleString("zh-TW")}`, 28, 70);

  const cssText = [...document.styleSheets]
    .map((sheet) => {
      try {
        return [...sheet.cssRules].map((rule) => rule.cssText).join("\n");
      } catch {
        return "";
      }
    })
    .join("\n");
  const clone = node.cloneNode(true);
  const style = document.createElement("style");
  style.textContent = cssText;
  clone.prepend(style);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${rect.width}" height="${rect.height}">
      <foreignObject width="100%" height="100%">
        ${new XMLSerializer().serializeToString(clone)}
      </foreignObject>
    </svg>`;
  const image = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = reject;
    image.src = url;
  });
  ctx.drawImage(image, 0, 0, rect.width, rect.height);
  URL.revokeObjectURL(url);
  const link = document.createElement("a");
  link.download = `lottery-analysis-${Date.now()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function syncLabels() {
  const period = clamp($("#periodInput").value, 5, 80);
  const sets = clamp($("#setInput").value, 3, 30);
  $("#periodInput").value = period;
  $("#periodSlider").value = period;
  $("#periodValue").textContent = period;
  $("#setInput").value = sets;
  $("#setSlider").value = sets;
  $("#setValue").textContent = sets;
}

function syncFromSlider(sliderId, inputId) {
  $(inputId).value = $(sliderId).value;
  syncLabels();
}

function syncFromInput(inputId, sliderId, min, max) {
  $(inputId).value = clamp($(inputId).value, min, max);
  $(sliderId).value = $(inputId).value;
  syncLabels();
}

function previewInput(inputId, sliderId, labelId, min, max) {
  const raw = Number($(inputId).value);
  if (!Number.isFinite(raw)) return;
  $(labelId).textContent = $(inputId).value;
  if (raw >= min && raw <= max) $(sliderId).value = raw;
}

function updateActiveGameChip() {
  document.querySelectorAll("#gameChips button").forEach((button) => {
    button.classList.toggle("active", button.dataset.game === $("#gameSelect").value);
  });
}

function updateTime() {
  $("#serverTime").textContent = `本機時間 ${new Date().toLocaleString("zh-TW")}`;
}

["gameSelect", "strategySelect"].forEach((id) => {
  $(`#${id}`).addEventListener("change", () => loadData().catch((error) => setStatus(error.message)));
});

$("#periodSlider").addEventListener("input", () => syncFromSlider("#periodSlider", "#periodInput"));
$("#setSlider").addEventListener("input", () => syncFromSlider("#setSlider", "#setInput"));
$("#periodSlider").addEventListener("change", () => loadData().catch((error) => setStatus(error.message)));
$("#setSlider").addEventListener("change", () => loadData().catch((error) => setStatus(error.message)));
$("#periodInput").addEventListener("change", () => {
  syncFromInput("#periodInput", "#periodSlider", 5, 80);
  loadData().catch((error) => setStatus(error.message));
});
$("#setInput").addEventListener("change", () => {
  syncFromInput("#setInput", "#setSlider", 3, 30);
  loadData().catch((error) => setStatus(error.message));
});
$("#periodInput").addEventListener("input", () => previewInput("#periodInput", "#periodSlider", "#periodValue", 5, 80));
$("#setInput").addEventListener("input", () => previewInput("#setInput", "#setSlider", "#setValue", 3, 30));
$("#periodInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    syncFromInput("#periodInput", "#periodSlider", 5, 80);
    loadData().catch((error) => setStatus(error.message));
  }
});
$("#setInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    syncFromInput("#setInput", "#setSlider", 3, 30);
    loadData().catch((error) => setStatus(error.message));
  }
});

document.querySelectorAll("#gameChips button").forEach((button) => {
  button.addEventListener("click", () => {
    $("#gameSelect").value = button.dataset.game;
    updateActiveGameChip();
    loadData().catch((error) => setStatus(error.message));
  });
});

$("#refreshBtn").addEventListener("click", () => loadData().catch((error) => setStatus(error.message)));
$("#generateBtn").addEventListener("click", () => loadData().catch((error) => setStatus(error.message)));
$("#checkBtn").addEventListener("click", checkTicket);
$("#copyBtn").addEventListener("click", () => copyRecommendations().catch(() => ($("#matchResult").textContent = "剪貼簿權限不可用。")));
$("#captureBtn").addEventListener("click", () => captureDashboard().catch(() => ($("#matchResult").textContent = "截圖產生失敗，請改用瀏覽器截圖。")));
$("#publishBtn").addEventListener("click", () => publishCurrentRecommendation().catch((error) => ($("#matchResult").textContent = error.message)));

syncLabels();
updateTime();
setInterval(updateTime, 1000);
loadData().catch((error) => setStatus(error.message));
loadAnnouncements().catch(() => {});
refreshIcons();
