/* 英文闖關 v1 */
"use strict";
const EXAM = new Date("2026-11-29T09:00:00+08:00");
const XP_GOAL = 3000, DAY_GOAL = 100, ROUND = 10;
const SRS_DAYS = [0, 1, 2, 4, 7, 15, 30];
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const today = () => ymd(new Date());
const yesterday = () => { const y = new Date(); y.setDate(y.getDate() - 1); return ymd(y); };
const words = t => (t.match(/[A-Za-z][A-Za-z'-]*/g) || []);
const norm = w => String(w || "").toLowerCase().replace(/[^a-z'-]/g, "");

/* ---------- 存檔 ---------- */
function loadState() {
  try { return JSON.parse(localStorage.getItem("eg_state") || "{}") || {}; } catch (e) { return {}; }
}
const S = Object.assign({ xp: 0, days: {}, streak: 0, lastDay: "", best: {}, srs: {}, slow: false, cover: true, totals: { listen: 0, fill: 0 } }, loadState());
if (!S.srs || typeof S.srs !== "object") S.srs = {};
if (!S.best || typeof S.best !== "object") S.best = {};
if (!S.days || typeof S.days !== "object") S.days = {};
if (!S.totals || typeof S.totals !== "object") S.totals = { listen: 0, fill: 0 };
S.totals.listen = S.totals.listen || 0; S.totals.fill = S.totals.fill || 0;
const save = () => localStorage.setItem("eg_state", JSON.stringify(S));
function touchDay() {
  const t = today();
  if (S.lastDay === t) return;
  S.streak = (S.lastDay === yesterday()) ? S.streak + 1 : 1;
  S.lastDay = t; save();
}
function addXP(n, ev) {
  if (n <= 0) return;
  touchDay();
  S.xp += n; S.days[today()] = (S.days[today()] || 0) + n; save();
  if (G) G.xpGained += n;
  if (ev) { const f = document.createElement("div"); f.className = "xpfly"; f.textContent = "+" + n + " XP";
    f.style.left = (ev.clientX || innerWidth / 2) + "px"; f.style.top = (ev.clientY || innerHeight / 2) + "px";
    document.body.appendChild(f); setTimeout(() => f.remove(), 1000); }
  renderTop();
}
function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove("on"), 1800); }

/* ---------- 音效 ---------- */
let AC;
function beep(ok) {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const notes = ok ? [660, 880] : [220, 160];
    notes.forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = ok ? "triangle" : "sawtooth"; o.frequency.value = f;
      g.gain.setValueAtTime(.12, AC.currentTime + i * .12); g.gain.exponentialRampToValueAtTime(.001, AC.currentTime + i * .12 + .2);
      o.connect(g).connect(AC.destination); o.start(AC.currentTime + i * .12); o.stop(AC.currentTime + i * .12 + .22); });
  } catch (e) {}
}
function speak(w) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(w); u.lang = "en-US"; u.rate = S.slow ? .7 : .9; speechSynthesis.speak(u); } catch (e) {} }

/* ---------- 頂部 ---------- */
function renderTop() {
  $("#tXP").textContent = S.xp;
  $("#tLv").textContent = "Lv." + (Math.floor(S.xp / 200) + 1);
  const alive = S.lastDay === today() || S.lastDay === yesterday();
  $("#tStreak").textContent = alive ? S.streak : 0;
  const td = S.days[today()] || 0;
  $("#tToday").textContent = td; $("#tRing").style.setProperty("--p", Math.min(100, td / DAY_GOAL * 100));
}

/* ---------- 資料 ---------- */
let LEVELS = [], CACHE = {};
const STATIC = !!window.EG_STATIC;
const SHARE_ALIAS = { "wsj-whatsnews-20261201": "share/buffett.html", "berkshire-tribute-20261201": "share/buffett-tribute.html", "musk-godcoded-optimus-20261202": "share/musk-optimus.html" };
function siteBase() {
  const path = location.pathname.replace(/index\.html$/, "");
  const dir = path.endsWith("/") ? path : path.replace(/\/[^/]*$/, "/");
  return location.origin + dir;
}
function sharePath(id) { return SHARE_ALIAS[id] || ("l/" + encodeURIComponent(id) + ".html"); }
function shareUrl(id) { return siteBase() + sharePath(id); }
function copyShare(id, ev) {
  if (ev) ev.preventDefault();
  const url = shareUrl(id);
  const go = () => { toast("連結已複製，可以傳給朋友"); };
  if (navigator.share) { navigator.share({ title: "英文闖關", url }).catch(() => {}); return false; }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(go).catch(() => toast(url));
  else toast(url);
  return false;
}
async function api(path, body) {
  if (STATIC) {
    if (path === "/api/levels") {
      const r = await fetch("levels/index.json");
      if (!r.ok) throw new Error("找不到關卡列表");
      return r.json();
    }
    const m = path.match(/^\/api\/level\/([\w-]+)$/);
    if (m) {
      const r = await fetch("levels/" + encodeURIComponent(m[1]) + ".json");
      if (!r.ok) throw new Error("找不到關卡");
      return r.json();
    }
    if (path === "/api/save_vocab") return { ok: true };
    return { ok: false, error: "網路版不能用這個功能" };
  }
  const r = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {});
  return r.json();
}
async function getLevel(id) { if (!CACHE[id]) CACHE[id] = await api("/api/level/" + id); return CACHE[id]; }
const srsKey = (lid, w) => lid + "|" + w;
function vocabStats(lv) {
  let mastered = 0, due = 0, now = Date.now();
  (lv.vocab || []).forEach(v => { const c = S.srs[srsKey(lv.id, v.word)]; if (c && c.box >= 3) mastered++; if (c && c.due <= now) due++; });
  return { mastered, due };
}
const starsOf = pct => pct >= .9 ? 3 : pct >= .7 ? 2 : pct >= .5 ? 1 : 0;
const starStr = n => "⭐".repeat(n) + "☆".repeat(3 - n);

/* ---------- 首頁 ---------- */
/* ---- 領域（domain）：圖示 + 顏色；順序就是晶片的順序 ---- */
const DOMAINS = [["商業財經", "💼", "#f59e0b"], ["投資市場", "📈", "#22c55e"], ["科技AI", "🤖", "#38bdf8"], ["量子與資安", "⚛️", "#a78bfa"],
  ["太空能源", "🚀", "#fb7185"], ["日常職場", "🧑‍💼", "#2dd4bf"], ["時事國際", "🌍", "#818cf8"]];
const DOMAIN_OTHER = ["其他", "✨", "#94a3b8"];
const domInfo = name => DOMAINS.find(d => d[0] === name) || DOMAIN_OTHER;
const domainOf = L => (DOMAINS.some(d => d[0] === L.domain) ? L.domain : DOMAIN_OTHER[0]);
function domainFilter() {
  const v = S.domainFilter;
  return (v && v !== "all" && (DOMAINS.some(d => d[0] === v) || v === DOMAIN_OTHER[0])) ? v : "all";
}
const TOEIC_OPTS = [["all", "全部", ""], ["750", "750", "t750"], ["850", "850", "t850"], ["990", "990", "t990"], ["專業", "專業", "tpro"]];
const TOEIC_CLS = { "750": "t750", "850": "t850", "990": "t990", "專業": "tpro" };
let HOME = [];

async function renderHome() {
  renderTop();
  LEVELS = await api("/api/levels");
  const days = Math.max(0, Math.ceil((EXAM - new Date()) / 864e5));
  $("#countdown").textContent = days > 0 ? `⏳ 距離考試 ${days} 天（11/29）` : "📝 考試加油！";
  const p = Math.min(1, S.xp / XP_GOAL);
  $("#gBar").style.width = (p * 100) + "%";
  $("#gNow").textContent = Math.round(600 + 150 * p);
  $("#gNow").parentElement.title = "練習進度：" + S.xp + " / " + XP_GOAL + " XP（不是分數預測）";
  $("#sListen").textContent = S.totals.listen; $("#sFill").textContent = S.totals.fill;
  const lvs = await Promise.all(LEVELS.map(L => getLevel(L.id)));
  let mastered = 0, due = 0;
  HOME = LEVELS.map((L, i) => {
    const lv = lvs[i], vs = vocabStats(lv), cnt = {};
    mastered += vs.mastered; due += vs.due;
    (lv.vocab || []).forEach(v => { const t = toeicOf(v); if (t) cnt[t] = (cnt[t] || 0) + 1; });
    return { L, lv, vs, cnt, dom: domainOf(L) };
  });
  $("#sWords").textContent = mastered; $("#sDue").textContent = due;
  drawHome();
  quickToeicStatus();
}

/* 首頁：篩選列（領域 + 多益程度）＋關卡格子。只重畫這一塊，不重新抓資料，畫面不會跳。 */
function drawHome() {
  const want = toeicFilter(), dom = domainFilter();
  const passT = x => want === "all" || (x.cnt[want] || 0) > 0;
  const byT = HOME.filter(passT);
  const domCnt = {}; byT.forEach(x => { domCnt[x.dom] = (domCnt[x.dom] || 0) + 1; });
  const names = [...DOMAINS.map(d => d[0]), ...(HOME.some(x => x.dom === DOMAIN_OTHER[0]) ? [DOMAIN_OTHER[0]] : [])];
  const tile = (k, ic, col, lab, n) =>
    `<button type="button" class="dchip${dom === k ? " on" : ""}${n === 0 && k !== "all" ? " zero" : ""}" data-dom="${esc(k)}" style="--dc:${col}"><span class="di">${ic}</span><span class="dn">${esc(lab)}</span><span class="dcnt">${n}</span></button>`;
  $("#homeFilters").innerHTML =
    `<div class="domRow">${tile("all", "🗺️", "#a78bfa", "全部", byT.length)}${names.map(n => { const d = domInfo(n); return tile(n, d[1], d[2], n, domCnt[n] || 0); }).join("")}</div>
     <div class="toeicRow"><span class="toeicLab">📚 多益程度</span><div class="lvfilter" id="homeLv">${TOEIC_OPTS.map(([k, lab, cls]) =>
       `<button type="button" class="lvfchip ${cls}${want === k ? " on" : ""}" data-hlv="${k}">${lab}</button>`).join("")}</div></div>`;
  $("#homeFilters").querySelectorAll("[data-dom]").forEach(b => b.onclick = () => {
    S.domainFilter = (b.dataset.dom === dom && dom !== "all") ? "all" : b.dataset.dom; save(); drawHome();
  });
  $("#homeFilters").querySelectorAll("[data-hlv]").forEach(b => b.onclick = () => { S.toeicFilter = b.dataset.hlv; save(); drawHome(); });

  const grid = $("#levelGrid"); grid.innerHTML = "";
  const groups = [["video", "🎬 影片關卡", "聽真人說話"], ["article", "📰 文章關卡", "讀新聞學單字"]];
  let shown = 0;
  for (const [type, label, sub] of groups) {
    const all = HOME.filter(x => (x.L.type || "video") === type);
    const list = all.filter(x => passT(x) && (dom === "all" || x.dom === dom));
    if (!list.length) continue;
    shown += list.length;
    const head = document.createElement("div"); head.className = "groupHead";
    head.innerHTML = `<span class="gLabel">${label}</span><span class="gSub">${sub}・${list.length} 關</span>`;
    grid.appendChild(head);
    const box = document.createElement("div"); box.className = "grid"; grid.appendChild(box);
    for (const x of list) box.appendChild(levelCard(x.L, x.lv, all.indexOf(x), x.vs, x.cnt));
  }
  if (!shown) {
    const e = document.createElement("div"); e.className = "lvempty";
    e.innerHTML = `🔍 這個組合目前沒有關卡<br><button class="btn ghost" id="resetF" style="margin-top:10px">🔄 看全部</button>`;
    grid.appendChild(e);
    $("#resetF").onclick = () => { S.domainFilter = "all"; S.toeicFilter = "all"; save(); drawHome(); };
  }
}

/* 首頁「多益練習」快捷：有進度的頁面打一個點（同一個網址底下的 localStorage） */
const TOEIC_KEYS = { "toeic/index.html": "toeic-practice-local-v1", "toeic/plan.html": "toeic-retake-plan-v1", "toeic/week1.html": "toeic-week1-v1", "toeic/mock1.html": "toeic-mock1-v1", "toeic/listening2.html": "toeic_listening2_v1", "toeic/listening3.html": "toeic_listening3_v1", "toeic/listening4.html": "toeic_listening4_v1", "toeic/listening5.html": "toeic_listening5_v1", "toeic/listening6.html": "toeic_listening6_v1" };
const LISTEN_KEYS = ["toeic_listening2_v1", "toeic_listening3_v1", "toeic_listening4_v1", "toeic_listening5_v1", "toeic_listening6_v1"];
function quickToeicStatus() {
  document.querySelectorAll("[data-tk]").forEach(a => {
    let has = false;
    try { has = a.dataset.tk === "listening" ? LISTEN_KEYS.some(k => !!localStorage.getItem(k)) : !!localStorage.getItem(TOEIC_KEYS[a.dataset.tk]); } catch (e) {}
    a.classList.toggle("has", has);
  });
}
function renderToeic() { quickToeicStatus(); }

function levelCard(L, lv, i, vs, cnt) {
  const b = S.best[L.id] || {}, art = (L.type === "article");
  const st = starsOf(Math.max(b.listen || 0, b.fill || 0));
  const dm = domInfo(domainOf(L));
  const badge = `<span class="srcBadge">${esc(L.source || "")}</span>${L.date ? `<span class="dateBadge">📅 ${esc(L.date)}</span>` : ""}`;
  const domBadge = `<span class="domBadge" style="--dc:${dm[2]}">${dm[1]} ${esc(dm[0])}</span>`;
  const tmini = Object.keys(TOEIC_CLS).filter(k => cnt && cnt[k]).map(k => `<span class="toelv ${TOEIC_CLS[k]}">${k} ${cnt[k]}</span>`).join(" ");
  const el = document.createElement("div"); el.className = "lv" + (art ? " art" : "") + (art && L.has_text ? " uni" : ""); el.style.setProperty("--dc", dm[2]);
  const top = art
    ? `<div class="thumb artThumb"><div class="num">${esc(L.emoji || "📰")} 文章 ${i + 1}</div><div class="lvStars">${starStr(st)}</div>
         <div class="artBig">${esc(L.emoji || "📰")}</div><div class="badges">${domBadge}${badge}</div></div>`
    : `<div class="thumb" style="background-image:url(https://i.ytimg.com/vi/${esc(L.video_id)}/hqdefault.jpg)">
         <div class="num">${esc(L.emoji || "🎬")} 第 ${i + 1} 關</div><div class="lvStars">${starStr(st)}</div><div class="badges">${domBadge}${badge}</div></div>`;
  const modes = [];
  const uni = art && L.has_text;
  if (uni) modes.push(`<button class="btn m4" data-m="read">🎧 聽讀（文章＋語音＋翻譯＋文法）</button>`);
  else modes.push(`<button class="btn m1" data-m="listen">🎧 聽力</button>`);
  if (!uni) modes.push(`<button class="btn m2" data-m="fill">✏️ 填空</button>`,
    `<button class="btn m3" data-m="vocab">🃏 單字${vs.due ? `<span class="badge">${vs.due}</span>` : ""}</button>`);
  const link = art ? (L.url ? `<a class="srcLink" href="${esc(L.url)}" target="_blank" rel="noopener">🔗 全文請看原文 ↗</a>` : (L.has_text ? "" : `<span class="srcLink">📄 全文請看原文（${esc(L.source || "")}）</span>`)) : "";
  el.innerHTML = `${top}
    <div class="lvBody">
      <div class="lvT">${esc(L.title)}</div><div class="lvS">${esc(L.subtitle || L.title_zh || "")}</div>
      ${tmini ? `<div class="lvToeic" title="這一關的單字，各個多益程度各有幾個">${tmini}</div>` : ""}
      <div class="meters">
        <div>🎧 ${Math.round((b.listen || 0) * 100)}%<div class="bar"><div class="fill" style="width:${(b.listen || 0) * 100}%"></div></div></div>
        <div>✏️ ${Math.round((b.fill || 0) * 100)}%<div class="bar"><div class="fill" style="width:${(b.fill || 0) * 100}%"></div></div></div>
        <div>🃏 ${vs.mastered}/${L.n_vocab}<div class="bar"><div class="fill" style="width:${L.n_vocab ? vs.mastered / L.n_vocab * 100 : 0}%"></div></div></div>
      </div>
      <div class="modes n${modes.length}">${modes.join("")}</div>${link}
      <a class="srcLink shareLink" href="${esc(sharePath(L.id))}" onclick="return copyShare('${esc(L.id)}', event)">📤 分享這關</a></div>`;
  el.querySelectorAll("button[data-m]").forEach(btn => btn.onclick = () => startGame(L.id, btn.dataset.m));
  return el;
}

/* ---------- 路由 ---------- */
function go(v) {
  document.querySelectorAll(".view").forEach(e => e.classList.remove("on"));
  $("#v-" + v).classList.add("on");
  if (v !== "game") stopClip();
  document.querySelectorAll("#tabs [data-tab]").forEach(t => t.classList.toggle("on", t.dataset.tab === (v === "toeic" ? "toeic" : "home")));
  if (v === "home") renderHome();
  if (v === "add") renderAdd();
  if (v === "toeic") renderToeic();
  scrollTo(0, 0);
}

/* ---------- YouTube 播放器 ---------- */
let YTP = null, apiReady = false, ytReady = false, curVid = null, clipTimer = null, curClip = null;
window.onYouTubeIframeAPIReady = () => { apiReady = true; if (curVid && !YTP) makePlayer(curVid); };
function makePlayer(vid) {
  ytReady = false;
  YTP = new YT.Player("player", {
    width: "100%", height: "100%", videoId: vid,
    playerVars: { rel: 0, modestbranding: 1, cc_load_policy: 0, iv_load_policy: 3, playsinline: 1, controls: 1, origin: location.origin },
    events: {
      onReady: () => { ytReady = true; },
      onError: e => { $("#vmsg").innerHTML = `⚠️ 這部影片不能在這裡播放（錯誤 ${e.data}）。<a href="https://www.youtube.com/watch?v=${esc(curVid)}${curClip ? "&t=" + Math.floor(curClip[0]) + "s" : ""}" target="_blank">到 YouTube 開 ↗</a>`; },
      onStateChange: e => { const p = $("#cover .pulse"); if (p) p.classList.toggle("playing", e.data === 1); if (e.data === 1) { $("#vmsg").textContent = ""; try { YTP.unloadModule("captions"); YTP.unloadModule("cc"); } catch (x) {} applyRate(); } }
    }
  });
}
function loadVideo(vid) {
  $("#vmsg").textContent = "";
  if (vid === curVid && YTP) return;
  curVid = vid;
  if (YTP && ytReady) YTP.cueVideoById(vid);
  else if (!YTP && apiReady) makePlayer(vid);
}
function applyRate() { try { YTP.setPlaybackRate(S.slow ? 0.75 : 1); } catch (e) {} }
function playClip(start, end) {
  curClip = [start, end];
  if (!ytReady) { $("#vmsg").textContent = "⏳ 播放器載入中…"; setTimeout(() => playClip(start, end), 600); return; }
  $("#vmsg").textContent = "";
  clearInterval(clipTimer);
  const s = Math.max(0, start - 0.35), e = end + 0.45;
  YTP.seekTo(s, true); YTP.playVideo(); applyRate();
  setTimeout(() => { try { if (YTP.getPlayerState() !== 1 && YTP.getPlayerState() !== 3 && curClip && curClip[0] === start) {
    $("#vmsg").textContent = "📱 沒聲音？先點一下影片畫面，再按 🔊 播放"; $("#cover").classList.add("off"); } } catch (x) {} }, 2500);
  clipTimer = setInterval(() => {
    let t = 0; try { t = YTP.getCurrentTime(); } catch (x) {}
    if (t >= e || t < s - 2) { if (t >= e) YTP.pauseVideo(); clearInterval(clipTimer); }
  }, 100);
}
let curSay = null, VOICE = null;
function pickVoice() {
  try { const vs = speechSynthesis.getVoices().filter(v => /^en[-_]US/i.test(v.lang));
    VOICE = vs.find(v => /natural|online/i.test(v.name)) || vs.find(v => /google|aria|jenny|samantha/i.test(v.name)) || vs[0] || null; } catch (e) {}
}
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function sayText(t) {
  if (!window.speechSynthesis) { $("#vmsg").textContent = "⚠️ 這個瀏覽器不支援朗讀，請改用 Chrome / Edge / Safari"; return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; if (VOICE) u.voice = VOICE; u.rate = S.slow ? 0.75 : 0.95;
  const b = $("#bPlay"); b.classList.add("talking"); u.onend = u.onerror = () => b.classList.remove("talking");
  speechSynthesis.speak(u);
}
function tStart(s) { const a = +s.start || 0, b = +s.end || 0; return Math.min(a, b); }
function tEnd(s) { const a = +s.start || 0, b = +s.end || 0; return Math.max(a, b); }
function playWindow(sents, i, target) {
  target = target || 30;
  const tol = 5, maxGap = 4, n = sents.length;
  let lo = i, hi = i;
  const dur = (a, b) => tEnd(sents[b]) - tStart(sents[a]);
  const canL = a => a > 0 && (tStart(sents[a]) - tEnd(sents[a - 1]) <= maxGap);
  const canR = b => b < n - 1 && (tStart(sents[b + 1]) - tEnd(sents[b]) <= maxGap);
  for (;;) {
    const cur = dur(lo, hi);
    const cands = [];
    if (canL(lo)) cands.push(["L", dur(lo - 1, hi)]);
    if (canR(hi)) cands.push(["R", dur(lo, hi + 1)]);
    if (!cands.length) break;
    const score = d => Math.abs(d - target);
    const within = cands.filter(c => c[1] <= target + tol);
    const pool = (within.length ? within : cands).slice().sort((a, b) => score(a[1]) - score(b[1]) || a[1] - b[1]);
    const pick = pool[0];
    if (cur >= target - 1 && score(pick[1]) >= score(cur)) break;
    if (pick[1] > target + tol && score(pick[1]) >= score(cur)) break;
    if (pick[0] === "L") lo--; else hi++;
  }
  return [Math.round(tStart(sents[lo]) * 100) / 100, Math.round(tEnd(sents[hi]) * 100) / 100];
}
function clipRange(s) {
  if (s.play_start != null && s.play_end != null) return [s.play_start, s.play_end];
  const sents = (G && G.lv && G.lv.sentences) || [];
  const i = sents.findIndex(x => x === s || x.id === s.id);
  if (i < 0) return [s.start, s.end];
  return playWindow(sents, i);
}
function playSent(s) {
  if (!s) return;
  if (G && G.lv.type === "article") { curClip = null; curSay = s.en; sayText(s.en); }
  else { const r = clipRange(s); playClip(r[0], r[1]); }
}
function replay() { if (G && G.lv.type === "article") { if (curSay) sayText(curSay); } else if (curClip) playClip(curClip[0], curClip[1]); }
function stopClip() { try { if (typeof uniStop === "function") uniStop(); } catch (e) {} clearInterval(clipTimer); try { YTP && YTP.pauseVideo(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} }
function toggleSlow() { S.slow = !S.slow; save(); $("#bSlow").classList.toggle("on", S.slow); applyRate(); }
function toggleCover() { S.cover = !S.cover; save(); $("#cover").classList.toggle("off", !S.cover); $("#bCover").classList.toggle("on", S.cover); }

/* ---------- 遊戲共用 ---------- */
let G = null;
function setProgress() {
  $("#qBar").style.width = (G.i / G.items.length * 100) + "%";
  $("#combo").textContent = G.combo >= 2 ? "🔥 x" + G.combo : "";
}
function quitGame() { G = null; go("home"); }
async function startGame(lid, mode) {
  let lv;
  try { lv = await getLevel(lid); } catch (e) { toast("找不到這一關"); G = null; go("home"); return; }
  if (!lv || lv.error || !lv.id || !Array.isArray(lv.sentences)) { toast("找不到這一關"); G = null; go("home"); return; }
  if (!["listen", "fill", "vocab", "read"].includes(mode)) mode = "listen";
  if (mode === "read" && !lv.paragraphs) mode = "listen";
  // 有全文的原創文章：聽力＋閱讀合一成「聽讀」；quiz=true 才進選句子的聽力測驗
  if (lv.type === "article" && Array.isArray(lv.paragraphs) && lv.paragraphs.length && ["listen", "read", "fill", "vocab"].includes(mode)) mode = "read";
  renderTop();
  G = { lv, mode, i: 0, right: 0, combo: 0, xpGained: 0, items: [] };
  $("#gTitle").textContent = { listen: "🎧 聽力挑戰", fill: "✏️ 填空", vocab: "🃏 單字卡", read: "🎧 聽讀" }[mode] + "｜" + lv.title;
  const art = lv.type === "article";
  $("#v-game").classList.toggle("article", art);
  $("#v-game").classList.toggle("reading", mode === "read");
  $("#v-game").classList.toggle("vocab", mode === "vocab");
  $("#bSlow").classList.toggle("on", S.slow); $("#cover").classList.toggle("off", !S.cover); $("#bCover").classList.toggle("on", S.cover);
  if (!art) loadVideo(lv.video_id); else stopClip();
  setScene(lv, null);
  if (mode === "read") { go("game"); $("#qBar").style.width = "0"; renderRead(); return; }
  const sent = id => lv.sentences[id];
  if (mode === "listen") G.items = shuffle(lv.listening).slice(0, ROUND).map(x => sent(x.sid)).filter(Boolean);
  if (mode === "fill") G.items = shuffle(lv.fill).slice(0, ROUND).map(x => ({ s: sent(x.sid), answer: x.answer })).filter(x => x.s);
  if (mode === "vocab") G.items = buildDeck(lv);
  if (!G.items.length) {
    if (mode === "vocab" && toeicFilter() !== "all") { go("game"); setProgress(); qVocabEmpty(); return; }
    toast(mode === "vocab" ? "🎉 今天的單字都複習完了！" : "這關沒有題目"); G = null; return;
  }
  go("game"); setProgress(); nextQ();
}
function nextQ() {
  if (G.i >= G.items.length) return finish();
  setProgress();
  ({ listen: qListen, fill: qFill, vocab: qVocab })[G.mode]();
}
function answer(ok, ev, xp) {
  beep(ok);
  if (ok) { G.right++; G.combo++; addXP((xp || 10) + Math.min(10, (G.combo - 1) * 2), ev); }
  else G.combo = 0;
  setProgress();
}
function finish() {
  stopClip();
  const lv = G.lv, mode = G.mode;
  const pct = G.right / G.items.length;
  if (mode !== "vocab") {
    S.best[lv.id] = S.best[lv.id] || {};
    const first = !(S.best[lv.id][mode] >= pct);
    S.best[lv.id][mode] = Math.max(S.best[lv.id][mode] || 0, pct);
    if (pct === 1) addXP(30);
    save();
    const n = starsOf(pct);
    $("#rStars").innerHTML = [0, 1, 2].map(i => `<span class="s" style="animation-delay:${i * .2}s">${i < n ? "⭐" : "☆"}</span>`).join("");
    $("#rScore").textContent = `${G.right} / ${G.items.length}`;
    $("#rMsg").textContent = pct === 1 ? "💯 全對！+30 XP 獎勵" : n === 3 ? "太強了！" : n === 2 ? "很不錯，再一次拿三星！" : n === 1 ? "有進步，再挑戰一次 💪" : "多聽幾次，打開 🐢 慢速試試";
    if (first && pct > 0) $("#rMsg").textContent += "　🏅 新紀錄";
  } else {
    const vs = vocabStats(lv);
    $("#rStars").innerHTML = `<span class="s">🃏</span>`;
    $("#rScore").textContent = `記得 ${G.right} / ${G.items.length}`;
    $("#rMsg").textContent = `這關已熟記 ${vs.mastered} / ${lv.vocab.length} 個單字`;
  }
  $("#rXP").textContent = "+" + G.xpGained + " XP";
  $("#rAgain").onclick = () => startGame(lv.id, mode);
  go("result");
}

/* ---------- 🖼 情境圖（選用） ---------- */
function sceneList(lv) {
  if (Array.isArray(lv.scene_images)) return lv.scene_images.filter(x => x && x.src);
  if (lv.scene_image) return [{ src: lv.scene_image, alt: lv.scene_alt || "", from_para: 0 }];
  return [];
}
function sceneFig(im, eager) {
  return `<figure class="scene"><img src="${esc(im.src)}" alt="${esc(im.alt || "")}" width="1280" height="720" decoding="async" loading="${eager ? "eager" : "lazy"}"></figure>`;
}
function setScene(lv, s) {
  const box = $("#sceneBox"); if (!box) return;
  const list = sceneList(lv);
  if (!list.length || !s) { box.innerHTML = ""; box.dataset.src = ""; return; }
  const p = s.p == null ? 0 : s.p;
  let im = list[0];
  for (const x of list) if ((x.from_para || 0) <= p) im = x;
  if (box.dataset.src === im.src) return;   // 同一張圖就不重畫，避免閃一下
  box.dataset.src = im.src; box.innerHTML = sceneFig(im, true);
}

/* ---------- 🎧 聽力 ---------- */
function distractors(lv, correct, n) {
  const len = words(correct.en).length;
  const art = lv.type === "article";
  const pool = lv.sentences.filter(s => s.id !== correct.id && s.en !== correct.en && words(s.en).length >= 4 && words(s.en).length <= (art ? 60 : 18) && (art || !/\d/.test(s.en)));
  pool.sort((a, b) => Math.abs(words(a.en).length - len) - Math.abs(words(b.en).length - len) + (Math.random() - .5) * 6);
  const out = [], seen = new Set([correct.en.toLowerCase()]);
  for (const s of pool) { if (seen.has(s.en.toLowerCase())) continue; seen.add(s.en.toLowerCase()); out.push(s); if (out.length >= n) break; }
  return out;
}
function qListen() {
  const s = G.items[G.i];
  const opts = shuffle([s, ...distractors(G.lv, s, 3)]);
  setScene(G.lv, s);
  const prompt = (G.lv.type === "article") ? "👂 你聽到的是哪一句？" : "👂 聽聽這段（約 30 秒），哪一句有出現？";
  $("#qCol").innerHTML = `<div class="qLabel">第 ${G.i + 1} / ${G.items.length} 題　${prompt}</div>
    <div class="opts">${opts.map((o, k) => `<button class="btn opt" data-id="${o.id}"><span class="k">${"ABCD"[k]}</span>${esc(o.en)}</button>`).join("")}</div><div id="fb"></div>`;
  let done = false;
  $("#qCol").querySelectorAll(".opt").forEach(b => b.onclick = ev => {
    if (done) return; done = true;
    const ok = +b.dataset.id === s.id;
    const chosen = opts.find(o => +o.id === +b.dataset.id);
    $("#qCol").querySelectorAll(".opt").forEach(x => { if (+x.dataset.id === s.id) x.classList.add("ok"); x.disabled = true; });
    if (!ok) b.classList.add("bad");
    answer(ok, ev);
    if (ok) S.totals.listen++; save();
    showFeedback(ok, s, "", { kind: "listen", chosen: ok ? null : chosen, correct: s.en, item: s });
  });
  playSent(s);
}
function itemExplain(x) {
  if (!x) return "";
  return x.explain || x.explanation || x.why || x["詳解"] || x.rationale || x.analysis || "";
}
function sentGrammar(s) {
  return s && (s.grammar || s.grammar_zh) || "";
}
function zhLine(s) {
  const zh = s && (s.zh || s.meaning || s.translation);
  const g = sentGrammar(s);
  return (zh ? `<div class="zh">🇹🇼 ${esc(zh)}</div>` : "") + (g ? `<div class="exgram">📝 ${esc(g)}</div>` : "");
}
/* ---------- 📝 字幕與文法詳解（答題後的詳解卡） ---------- */
const GRAMMAR_RULES = [
  { re: /\b(i|you|we|they|he|she|it)\s+(do|does|did)\s+(not\s+)?(believe|think|know|want|need|like|love|hope|agree|feel|see|have|say|mean|understand|expect|remember)\b/i,
    name: "do / does / did + 動詞原形（強調）", feel: "語氣是「確實、真的」，像在強調自己的看法或反駁別人的懷疑。",
    diff: "一般說法不加 do：I believe… 只是陳述；加上 do 變成 I do believe…，重音落在 do，表示「我確實相信」。否定句和疑問句的 do 不算強調。",
    ex: "I do believe it. ＝ 我確實相信。　↔　I believe it. ＝ 我相信。" },
  { re: /\b(will|shall|['’]ll)\s+(not\s+)?be\s+\w+ing\b/i,
    name: "will be + V-ing（未來進行式）", feel: "畫面是「到了未來某個時候，事情正在進行或一路發展下去」，語氣比 will + 原形動詞柔和、自然。",
    diff: "will + V 像是宣布一個結果或決定；will be + V-ing 描述過程正在展開。口語和財經訪談裡常用來說「照趨勢會一路持續下去」，例如通膨會慢慢降下來。",
    ex: "Inflation will be coming down. ＝ 通膨將會（一路）下降。　結構：will be + coming" },
  { re: /\bthe\s+(more|less|better|worse|bigger|smaller|higher|lower|faster|harder|greater|\w+er)\b[^,.?!]{0,40},\s*the\s+(more|less|better|worse|bigger|smaller|higher|lower|faster|harder|greater|\w+er)\b/i,
    name: "the + 比較級…, the + 比較級…", feel: "「越……，就越……」，兩邊一起變動，像蹺蹺板一樣連動。",
    diff: "和一般比較級 + than 不同：這裡沒有 than，而是兩個變化互相牽動。",
    ex: "The more you practice, the better you get. ＝ 練習越多，就變得越好。" },
  { re: /\b(have|has)\s+been\s+\w+ing\b/i,
    name: "have / has been + V-ing（現在完成進行式）", feel: "動作從過去開始，一直持續到現在，強調「一直在做」。",
    diff: "現在完成式 have + 過去分詞著重結果；加上 been + V-ing 則著重過程持續了多久。",
    ex: "We have been waiting for an hour. ＝ 我們已經等了一個小時。" },
  { re: /\b(have|has)\s+(also\s+|already\s+|just\s+|never\s+|not\s+)?(\w+ed|been|done|made|seen|gone|taken|given|found|come|become|built|written|shown|known|left|felt|put|said|thought|gotten|got|had)\b/i,
    name: "have / has + 過去分詞（現在完成式）", feel: "把過去發生的事和「現在」連起來：到目前為止的結果、經驗或變化。",
    diff: "過去式只說過去某時發生的事；現在完成式強調這件事對現在仍有影響。常搭配 already、just、since、for、ever、never。",
    ex: "Prices have risen since March. ＝ 從三月以來價格已經上漲。" },
  { re: /\bhad\s+(already\s+|just\s+|never\s+)?(\w+ed|been|done|made|seen|gone|taken|given|found|come|become)\b/i,
    name: "had + 過去分詞（過去完成式）", feel: "「過去的過去」：在過去某個時間點之前，事情已經完成了。",
    diff: "常用來交代兩件過去的事哪一件先發生。",
    ex: "The market had fallen before the news came out. ＝ 消息出來之前，市場已經下跌了。" },
  { re: /\b(will|can|could|should|must|may|might|would|to)\s+(not\s+)?be\s+(\w+ed|done|made|seen|given|taken|built|known|shown|found|held|paid|sold|told|written)\b|\b(is|are|was|were|been|being|am)\s+(not\s+|also\s+)?(\w+ed|done|made|seen|given|taken|built|known|shown|found|held|paid|sold|told|written|born)\b/i,
    name: "be + 過去分詞（被動語態）", feel: "主詞是「被做」的一方，重點放在承受動作的人或事物，而不是誰做的。",
    diff: "主動：The company built the factory. 被動：The factory was built (by the company). 不知道或不想說出動作者時很常用。",
    ex: "The office will be renovated. ＝ 辦公室將會被整修。　結構：be 動詞 + 過去分詞" },
  { re: /\bif\b[^.?!]*\b(would|could|might)\b/i,
    name: "if 條件句（假設語氣）", feel: "談「如果……就會……」的假設情況，常用 would / could，語氣比較委婉或不太可能發生。",
    diff: "和真實條件不同：if + 過去式，主要子句用 would + 原形動詞，表示與現在事實相反或只是想像。",
    ex: "If I had more time, I would travel. ＝ 如果我有更多時間，我就會去旅行。" },
  { re: /\bif\b/i,
    name: "if 條件句", feel: "提出條件：「如果……」。",
    diff: "談未來時，if 子句用現在式，主要子句用 will：If it rains, we will stay home.（if 子句不用 will）。",
    ex: "If the Fed cuts rates, markets will react. ＝ 如果聯準會降息，市場將會有反應。" },
  { re: /\b(going to|gonna)\s+\w+/i,
    name: "be going to + 原形動詞", feel: "表示已經有的計畫，或從眼前跡象看得出「即將發生」。",
    diff: "will 常用於當場決定或一般預測；be going to 比較像「早就打算好」或「跡象顯示」。",
    ex: "Look at those clouds! It's going to rain. ＝ 看那些雲！快要下雨了。" },
  { re: /\b(will|shall)\s+(not\s+)?[a-z]+\b|['’]ll\s+(not\s+)?[a-z]+\b/i,
    name: "will / 'll + 原形動詞（未來式）", feel: "談未來、做預測，或當場做出的決定。",
    diff: "will 後面一律接原形動詞。想描述「未來某時正在進行的過程」時，可以改用 will be + V-ing。",
    ex: "We will announce the results tomorrow. ＝ 我們明天會公布結果。" },
  { re: /\b(should|must|might|may|could|would|can)\s+have\s+\w+/i,
    name: "情態動詞 + have + 過去分詞", feel: "回頭評論或推測過去的事：「本來應該／可能已經……」。",
    diff: "should have + 過去分詞常帶有「其實沒做到」的遺憾或責備。",
    ex: "You should have told me. ＝ 你早該告訴我的。" },
  { re: /\b(should|must|might|may|could|would|can|cannot|can't)\s+(not\s+)?[a-z]+\b/i,
    name: "情態動詞 + 原形動詞", feel: "表達能力、可能、建議、義務或推測，替動詞加上說話者的態度。",
    diff: "情態動詞後面一律接原形動詞，不加 to，也不加 -s。",
    ex: "It could happen again. ＝ 這可能會再次發生。" },
  { re: /\b(am|is|are|was|were|['’]m|['’]re)\s+(not\s+|still\s+|also\s+)?\w+ing\b/i,
    name: "be + V-ing（進行式）", feel: "動作正在進行，或目前正在發展中的情況。",
    diff: "現在簡單式談習慣或事實；進行式強調「此刻正在」。",
    ex: "The economy is growing. ＝ 經濟正在成長。" },
  { re: /\b(which|who|whom|whose)\b/i,
    name: "關係子句（which / who）", feel: "用一個子句補充或限定前面的名詞，把兩個句子合成一句。",
    diff: "有逗號的關係子句是補充說明；沒有逗號的是限定「哪一個」。",
    ex: "The model, which was never released, … ＝ 那個從未發布的模型……" },
  { re: /\bso that\b/i, name: "so that + 子句（目的）", feel: "說明做某件事的目的：「以便、好讓……」。",
    diff: "so that 後面接受詞 + 動詞的完整子句；in order to 後面則接原形動詞。", ex: "Speak slowly so that everyone can follow. ＝ 說慢一點，好讓大家都能跟上。" },
  { re: /\bin order to\b/i, name: "in order to + 原形動詞（目的）", feel: "「為了要……」，比單用 to 更正式。", diff: "後面一定接原形動詞。", ex: "We cut costs in order to survive. ＝ 我們削減成本以求生存。" },
  { re: /\b(although|even though|even if)\b/i, name: "although / even though + 子句（讓步）", feel: "「雖然／即使……」，先承認一件事，再提出相反的情況。",
    diff: "although 後面是完整子句；despite 後面則接名詞或 V-ing。", ex: "Although it rained, we went out. ＝ 雖然下雨，我們還是出門了。" },
  { re: /\b(despite|in spite of)\b/i, name: "despite / in spite of + 名詞或 V-ing", feel: "「儘管……」，表示情況和預期相反。", diff: "後面不加完整子句；要用子句時改用 although。", ex: "Despite the rain, we went out. ＝ 儘管下雨，我們還是出門了。" },
  { re: /\bunless\b/i, name: "unless + 子句", feel: "「除非……」，相當於 if … not。", diff: "unless 本身已有否定意思，子句裡不再加 not。", ex: "Unless you hurry, you'll be late. ＝ 除非你快一點，否則會遲到。" },
  { re: /\bkeep(s|ing|t)?\s+(on\s+)?\w+ing\b/i, name: "keep + V-ing", feel: "「持續做……、一直……」。", diff: "後面用 V-ing，不用原形動詞。", ex: "Keep practicing every day. ＝ 每天持續練習。" },
  { re: /\bused to\s+\w+/i, name: "used to + 原形動詞", feel: "過去的習慣或狀態，暗示現在已經不同了。", diff: "be used to + V-ing 則是「習慣於……」，意思不同。", ex: "I used to live in Taipei. ＝ 我以前住在台北。" },
  { re: /\b(have|has|had)\s+to\s+\w+/i, name: "have to + 原形動詞", feel: "「必須、不得不」，常指外在要求。", diff: "must 比較像說話者自己的判斷；have to 比較像規定或情勢所迫。", ex: "We have to submit the report today. ＝ 我們今天必須交報告。" },
  { re: /\bthere\s+(is|are|was|were|will be|['’]s)\b/i, name: "there is / there are", feel: "表示「有……存在」。", diff: "單數用 there is，複數用 there are；口語裡 there's 也常接複數。", ex: "There are many reasons. ＝ 有很多原因。" },
  { re: /\b(more\s+\w+\s+than|\w+er\s+than|less\s+\w+\s+than)\b/i, name: "比較級 + than", feel: "比較兩者的程度或數量：「比……更……」。", diff: "短的形容詞加 -er，長的形容詞前面加 more。", ex: "This model is faster than the old one. ＝ 這個模型比舊的快。" },
  { re: /\b(the\s+)?(best|worst|most|least|biggest|highest|lowest)\b/i, name: "最高級", feel: "「最……」，在一群之中排第一。", diff: "最高級前面通常加 the，並常用 in / of 說明比較的範圍。", ex: "This is the most important indicator. ＝ 這是最重要的指標。" },
  { re: /\bnot only\b/i, name: "not only … but (also) …", feel: "「不但……而且……」，加強語氣地把兩件事並列。", diff: "not only 放句首時，後面的子句要倒裝。", ex: "It is not only cheap but also fast. ＝ 它不但便宜而且快。" },
  { re: /\btoo\s+\w+\s+to\b/i, name: "too + 形容詞 + to + 原形動詞", feel: "「太……以致於不能……」。", diff: "和 enough to（足夠……可以……）意思相反。", ex: "It's too late to change. ＝ 太遲了，無法改變。" },
];
function grammarPoints(s) {
  const en = (s && s.en) || "", out = [];
  for (const r of GRAMMAR_RULES) {
    if (!r.re.test(en)) continue;
    // will + V 與 will be + V-ing 同時出現時，只留比較精確的未來進行式
    if (r.name.startsWith("will / 'll") && out.some(x => x.name.startsWith("will be"))) continue;
    if (r.name === "if 條件句" && out.some(x => x.name.startsWith("if 條件句（"))) continue;
    if (r.name.startsWith("情態動詞 + 原形") && out.some(x => x.name.startsWith("情態動詞 + have"))) continue;
    if (r.name.startsWith("will / 'll") && out.some(x => x.name.startsWith("be + 過去分詞"))) continue;
    if (r.name.startsWith("have / has + 過去分詞") && out.some(x => x.name.startsWith("have / has been"))) continue;
    if (r.name.startsWith("情態動詞 + 原形") && out.some(x => x.name.startsWith("if 條件句"))) continue;
    if (r.name.startsWith("be + V-ing") && out.some(x => x.name.startsWith("will be"))) continue;
    out.push(r);
    if (out.length >= 3) break;
  }
  return out;
}
function grammarCardHTML(s) {
  const note = sentGrammar(s);
  const pts = grammarPoints(s);
  if (!note && !pts.length) return "";
  const pills = note ? note.split(/[；;]\s*/).map(x => x.trim()).filter(Boolean) : [];
  return `<div class="gcard"><div class="gcTitle">📝 字幕與文法詳解</div>
    ${pills.length ? `<div class="gcNote">${pills.map(p => `<div class="gcPill">${esc(p)}</div>`).join("")}</div>` : ""}
    ${pts.map(p => `<div class="gcItem"><div class="gcName">${esc(p.name)}</div>
      <div class="gcRow"><span class="gcLab">💬 感覺</span><span>${esc(p.feel)}</span></div>
      <div class="gcRow"><span class="gcLab">🔍 差別／時機</span><span>${esc(p.diff)}</span></div>
      <div class="gcRow"><span class="gcLab">✏️ 例句／結構</span><span>${esc(p.ex)}</span></div></div>`).join("")}
  </div>`;
}

/* ---------- 🔤 重點單字詳解 ---------- */
function stemForms(w) {
  w = String(w || "").toLowerCase().replace(/[^a-z'\- ]/g, "").trim();
  const out = new Set([w]);
  const add = x => { if (x && x.length >= 2) out.add(x); };
  if (w.endsWith("ies")) add(w.slice(0, -3) + "y");
  if (w.endsWith("es")) { add(w.slice(0, -2)); add(w.slice(0, -1)); }
  if (w.endsWith("s") && !w.endsWith("ss")) add(w.slice(0, -1));
  if (w.endsWith("ied")) add(w.slice(0, -3) + "y");
  if (w.endsWith("ed")) { const b = w.slice(0, -2); add(b); add(w.slice(0, -1)); if (b.length > 2 && b[b.length - 1] === b[b.length - 2]) add(b.slice(0, -1)); }
  if (w.endsWith("ing")) { const b = w.slice(0, -3); add(b); add(b + "e"); if (b.length > 2 && b[b.length - 1] === b[b.length - 2]) add(b.slice(0, -1)); }
  if (w.endsWith("ly")) add(w.slice(0, -2));
  return out;
}
function findVocabFor(lv, ans, sid) {
  const vocab = (lv && lv.vocab) || [];
  const a = String(ans || "").toLowerCase().trim();
  if (!a) return null;
  let hit = vocab.find(v => String(v.word).toLowerCase() === a);
  if (hit) return hit;
  const af = stemForms(a);
  const cands = vocab.filter(v => { const wf = stemForms(v.word); for (const x of stemForms(v.word)) if (af.has(x)) return true; for (const x of af) if (wf.has(x)) return true; return false; });
  if (cands.length) return cands.find(v => v.sid === sid) || cands[0];
  // 片語：答案是片語的一部分，或單字出現在答案裡
  hit = vocab.find(v => { const w = String(v.word).toLowerCase(); return w.includes(" ") && (w.split(" ").includes(a) || a.includes(w)); });
  return hit || null;
}
function vocabCardHTML(lv, v) {
  if (!v) return "";
  const syn = typeof wordSynHTML === "function" ? wordSynHTML(v.word, v) : "";
  return `<div class="vcard"><div class="gcTitle">🔤 重點單字詳解</div>
    <div class="vcHead"><button type="button" class="vcWord" data-sayw="${esc(v.word)}">🔊 ${esc(v.word)}</button>${v.pos ? `<span class="vcPos">${esc(v.pos)}</span>` : ""}${v.zh ? `<span class="vcZh">${esc(v.zh)}</span>` : ""}</div>
    ${v.usage ? `<div class="vcRow"><span class="gcLab">💡 用法</span><span>${esc(v.usage)}</span></div>` : ""}
    ${syn ? `<div class="vcSyn">${syn}</div>` : ""}
    ${v.example ? `<div class="vcEx"><span class="gcLab">✍️ 例句</span><div>${highlight(v.example, v.word)}</div>${v.example_zh ? `<div class="vcExZh">${esc(v.example_zh)}</div>` : ""}</div>` : ""}
  </div>`;
}
function bindFeedbackExtras(root) {
  if (!root) return;
  root.querySelectorAll("[data-sayw]").forEach(b => b.onclick = ev => { ev.stopPropagation(); speak(b.dataset.sayw); });
  if (typeof bindSynChips === "function") bindSynChips(root);
}
function studyHTML(s, info) {
  const lv = G && G.lv;
  let v = null;
  if (lv) {
    if (info && info.kind === "fill" && info.correct) v = findVocabFor(lv, info.correct, s && s.id);
    if (!v && s) { const vs = (lv.vocab || []).filter(x => x.sid === s.id); v = vs[0] || null; }
  }
  return grammarCardHTML(s) + vocabCardHTML(lv, v);
}

function showFeedback(ok, s, extra, info) {
  info = info || {};
  let detail = "";
  if (!ok) {
    const canned = itemExplain(s) || itemExplain(info.item) || itemExplain(G && G.items[G.i]);
    const correctTxt = info.correct || (s && s.en) || "";
    let whyRight = "";
    if (info.kind === "fill") {
      whyRight = `空格要填的字是「${esc(info.correct || "")}」，會出現在這句裡。` + (s && s.zh ? `整句中文意思是「${esc(s.zh)}」。` : "下面是完整的原句，請再對一次。");
    } else {
      whyRight = "這是剛才聽到的片段裡，題目要你辨認的那一句。" + (s && s.zh ? `中文意思是「${esc(s.zh)}」。` : "請再聽一次，對照這句英文。");
    }
    let whyWrong = "";
    if (info.kind === "fill") {
      const typed = info.chosen || "";
      if (!typed) whyWrong = "你沒有填對這個空格。";
      else {
        const d = lev(norm(typed), norm(info.correct || ""));
        whyWrong = `你的答案是「${esc(typed)}」，不是正確答案「${esc(info.correct || "")}」。` + (d <= 2 ? "拼法很接近，再記一次正確的寫法。" : "請再聽一次空格附近的發音。");
      }
    } else if (info.chosen) {
      const c = info.chosen;
      whyWrong = `你選的是「${esc(c.en)}」。這句不是剛才那段裡要選的那一句。` + (c.zh ? `它的意思是「${esc(c.zh)}」。` : "它可能來自同一部影片的其他地方，或只是意思相近的干擾項。");
    }
    detail = `<div class="explain"><div class="exTitle">📘 詳解</div>
      ${canned ? `<div class="row">${esc(canned)}</div>` : ""}
      <div class="row"><span class="lab">正確答案</span><div>${esc(correctTxt)}</div>${info.kind === "fill" && s ? `<div class="orig">${esc(s.en)}</div>` : ""}${s && s.zh ? `<div class="zh">🇹🇼 ${esc(s.zh)}</div>` : ""}</div>
      <div class="row rightwhy"><span class="lab">為什麼對</span><div>${whyRight}</div></div>
      ${whyWrong ? `<div class="row wrongwhy"><span class="lab">為什麼這題選錯</span><div>${whyWrong}</div></div>` : ""}
    </div>`;
  }
  const study = studyHTML(s, info);
  const okBody = `<div class="fbSent">${info.kind === "fill" && info.correct ? highlight(s.en, info.correct) : esc(s.en)}</div>${s.zh ? `<div class="zh">🇹🇼 ${esc(s.zh)}</div>` : ""}`;
  $("#fb").innerHTML = `<div class="feedback"><div class="head">${ok ? "✅ 答對！" : "❌ 答錯了"}</div>
    ${extra || ""}${ok ? okBody : detail}</div>
    ${study}
    <button class="btn primary next" id="bNext">下一題 →</button>`;
  bindFeedbackExtras($("#fb"));
  $("#bNext").onclick = () => { G.i++; nextQ(); };
  $("#bNext").focus();
  if (!ok) setTimeout(replay, 400);
}

/* ---------- ✏️ 填空 ---------- */
function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
const FILL_BANK = ["market", "growth", "policy", "demand", "report", "company", "increase", "expect", "change", "risk", "price", "future", "result", "support", "develop", "provide"];
let FILL_SPELL = false;   // 預設是選擇題模式；拼字模式要自己切換
function fillChoices(lv, ans) {
  const a = norm(ans), seen = new Set([a]), pool = [];
  const add = w => { const k = norm(w); if (!w || !k || seen.has(k)) return; seen.add(k); pool.push(String(w).trim()); };
  shuffle((lv.fill || []).map(f => f.answer)).forEach(add);
  shuffle((lv.vocab || []).map(v => v.word)).forEach(add);
  // 長度接近的優先，選項看起來比較像
  pool.sort((x, y) => Math.abs(x.length - ans.length) - Math.abs(y.length - ans.length));
  const pick = pool.slice(0, 3);
  for (const w of FILL_BANK) { if (pick.length >= 3) break; const k = norm(w); if (seen.has(k)) continue; seen.add(k); pick.push(w); }
  return shuffle([ans, ...pick]);
}
function qFill() {
  const it = G.items[G.i], s = it.s, ans = it.answer;
  const re = new RegExp("\\b" + ans.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
  const parts = s.en.split(re);
  const blankHTML = `<span class="blank" id="blank">${"_ ".repeat(Math.min(ans.length, 14)).trim()}</span>`;
  const html = parts.length > 1 ? esc(parts[0]) + blankHTML + esc(parts.slice(1).join(ans)) : esc(s.en) + " " + blankHTML;
  $("#qCol").innerHTML = `<div class="qLabel">第 ${G.i + 1} / ${G.items.length} 題　✏️ 聽聽看，空格是哪個字？</div>
    <div class="sentence">${html}</div>
    <div id="fArea"></div>
    <div class="fModeRow"><button type="button" class="btn sm ghost fMode" id="fMode"></button></div><div id="fb"></div>`;
  let done = false;
  const finish = (val, ev, btn) => {
    if (done) return;
    const v = norm(val), a = norm(ans);
    if (!v) return;
    done = true;
    const dist = lev(v, a);
    const ok = dist === 0 || (FILL_SPELL && a.length >= 6 && dist === 1);
    $("#blank").textContent = ans; $("#blank").style.color = ok ? "var(--ok)" : "var(--bad)";
    $("#qCol").querySelectorAll(".fopt").forEach(b => { b.disabled = true; if (norm(b.dataset.w) === a) b.classList.add("ok"); });
    if (btn && !ok) btn.classList.add("bad");
    const fi = $("#fIn"); if (fi) fi.disabled = true;
    answer(ok, ev, 15);
    if (ok) S.totals.fill++; save();
    showFeedback(ok, s, ok && dist === 1 ? `<div>✍️ 小拼錯：正確是 <b>${esc(ans)}</b>（你打 ${esc(val)}）</div>` : "", { kind: "fill", chosen: val, correct: ans, item: it });
  };
  const renderArea = () => {
    const area = $("#fArea"), mb = $("#fMode");
    if (FILL_SPELL) {
      mb.textContent = "👆 切換選擇模式";
      area.innerHTML = `<div class="hint">💡 ${esc(ans[0])}${"＿".repeat(ans.length - 1)}（${ans.length} 個字母）</div>
        <div class="fillRow"><input id="fIn" autocomplete="off" spellcheck="false" placeholder="打字…"><button class="btn primary" id="fGo">確定</button></div>`;
      $("#fIn").onkeydown = e => { if (e.key === "Enter") finish(e.target.value, e); };
      $("#fGo").onclick = e => finish($("#fIn").value, e);
      setTimeout(() => $("#fIn") && !done && $("#fIn").focus(), 50);
    } else {
      mb.textContent = "⌨️ 切換拼字模式";
      const opts = fillChoices(G.lv, ans);
      area.innerHTML = `<div class="opts fopts">${opts.map((w, k) => `<button class="btn opt fopt" data-w="${esc(w)}"><span class="k">${"ABCD"[k]}</span>${esc(w)}</button>`).join("")}</div>`;
      area.querySelectorAll(".fopt").forEach(b => b.onclick = e => finish(b.dataset.w, e, b));
    }
    mb.style.visibility = done ? "hidden" : "visible";
  };
  $("#fMode").onclick = () => { if (done) return; FILL_SPELL = !FILL_SPELL; renderArea(); };
  renderArea();
  playSent(s);
}

/* ---------- 🃏 單字卡（間隔重複） ---------- */
function toeicFilter() {
  const v = S.toeicFilter;
  return (v === "750" || v === "850" || v === "990" || v === "專業") ? v : "all";
}
function toeicOf(v) {
  return (typeof lookupToeic === "function" && lookupToeic(v.word, v)) || v.toeic || "";
}
function lvFilterHTML() {
  const cur = toeicFilter();
  const opts = [["all", "全部", ""], ["750", "750", "t750"], ["850", "850", "t850"], ["990", "990", "t990"], ["專業", "專業", "tpro"]];
  return `<div class="lvfilter" id="lvFilter">` + opts.map(([k, lab, cls]) =>
    `<button type="button" class="lvfchip ${cls}${cur === k ? " on" : ""}" data-lv="${k}">${lab}</button>`
  ).join("") + `</div>`;
}
function bindLvFilter() {
  const box = $("#lvFilter");
  if (!box) return;
  box.onclick = ev => ev.stopPropagation();
  box.querySelectorAll("[data-lv]").forEach(b => b.onclick = ev => {
    ev.stopPropagation();
    const next = b.dataset.lv;
    if (next === toeicFilter()) return;
    S.toeicFilter = next; save();
    if (G && G.mode === "vocab") {
      G.items = buildDeck(G.lv);
      G.i = 0; G.right = 0; G.combo = 0;
      setProgress();
      if (!G.items.length) qVocabEmpty();
      else qVocab();
    }
  });
}
function qVocabEmpty() {
  const allDone = toeicFilter() === "all";
  $("#qCol").innerHTML = lvFilterHTML() + `<div class="qLabel">${allDone ? "今天的單字都複習完了" : "這個程度目前沒有可練習的單字"}</div>
    <div class="lvempty">${allDone ? "🎉 明天再來，或回首頁選別關。" : "換一個程度，或選「全部」看看。"}</div>`;
  bindLvFilter();
}
function buildDeck(lv) {
  const now = Date.now(), due = [], fresh = [], want = toeicFilter();
  (lv.vocab || []).forEach(v => {
    if (want !== "all" && toeicOf(v) !== want) return;
    const c = S.srs[srsKey(lv.id, v.word)];
    if (!c) fresh.push(v); else if (c.due <= now) due.push(v);
  });
  due.sort((a, b) => S.srs[srsKey(lv.id, a.word)].box - S.srs[srsKey(lv.id, b.word)].box);
  return [...due, ...fresh.slice(0, Math.max(0, 15 - due.length))].slice(0, 20);
}
function highlight(text, w) {
  const base = w.split(" ")[0].toLowerCase().replace(/e$/, "").slice(0, 5);
  return esc(text).replace(new RegExp("\\b(" + base.replace(/[^a-z]/g, "") + "[a-z'-]*)", "i"), "<mark>$1</mark>");
}
function qVocab() {
  const v = G.items[G.i], lv = G.lv, s = lv.sentences[v.sid] || { en: "", start: 0, end: 0 };
  const key = srsKey(lv.id, v.word), c = S.srs[key] || { box: 0, due: 0, seen: 0 };
  const boxes = [1, 2, 3, 4, 5, 6].map(i => `<i class="${c.box >= i ? "on" : ""}"></i>`).join("");
  $("#qCol").innerHTML = lvFilterHTML() + `<div class="qLabel">第 ${G.i + 1} / ${G.items.length} 張　${c.seen ? "🔁 複習" : "🆕 新單字"}　點卡片翻面</div>
    <div class="flash" id="card"><div class="flashIn">
      <div class="face front">${typeof wordVisualHTML==="function"?wordVisualHTML(v.word,v.pos,v.visual):""}<div class="word">${esc(v.word)}</div><div class="posrow">${typeof toeicBadgeHTML==="function"?toeicBadgeHTML(v.word,v):""}${v.pos ? `<div class="pos">${esc(v.pos)}</div>` : ""}</div><div class="boxes">${boxes}</div>
        <div style="margin-top:12px;opacity:.8">🤔 想一下中文意思…</div></div>
      <div class="face back">${typeof wordVisualHTML==="function"?wordVisualHTML(v.word,v.pos,v.visual):""}
        <div class="posrow">${typeof toeicBadgeHTML==="function"?toeicBadgeHTML(v.word,v):""}</div>
        ${v.zh ? `<div class="meaning">${esc(v.zh)}</div>` :
        `<div class="meaning">❓ 還沒有中文</div><div class="edit" onclick="event.stopPropagation()"><input id="zhIn" placeholder="輸入中文意思"><button class="btn sm" id="zhSave">💾</button>
          <a class="btn sm" target="_blank" href="https://dictionary.cambridge.org/zht/詞典/英語-漢語-繁體/${encodeURIComponent(v.word)}">🔎 查</a></div>`}
        ${typeof wordSynHTML==="function"?wordSynHTML(v.word,v):""}
        ${v.usage ? `<div class="usage"><span class="tag">💡 用法</span>${esc(v.usage)}</div>` : ""}
        ${s.en ? `<div class="exBox"><span class="tag">${lv.type === "article" ? "📰 原文" : "🎬 影片原句"}</span><div class="ex">“${highlight(s.en, v.word)}”</div>${s.zh ? `<div class="exzh">${esc(s.zh)}</div>` : ""}${sentGrammar(s) ? `<div class="exgram">📝 ${esc(sentGrammar(s))}</div>` : ""}</div>` : ""}
        ${v.example ? `<div class="exBox mine"><span class="tag">✍️ 自編例句</span><div class="ex">${highlight(v.example, v.word)}</div>${v.example_zh ? `<div class="exzh">${esc(v.example_zh)}</div>` : ""}</div>` : ""}
      </div></div></div>
    <div class="ctrl" style="grid-template-columns:1fr 1fr;margin-top:12px">
      <button class="btn" id="vSay">🗣️ 念單字</button><button class="btn" id="vClip">${lv.type === "article" ? "🔊" : "🎬"} 聽原句</button></div>
    <div class="rate" id="rate" style="visibility:hidden">
      <button class="btn b1" data-r="0">❌ 不記得</button><button class="btn b2" data-r="1">🤔 有點印象</button><button class="btn b3" data-r="2">✅ 記得</button></div>`;
  const card = $("#card");
  bindLvFilter();
  if (typeof bindSynChips==="function") bindSynChips(card);
  card.onclick = () => { card.classList.toggle("flip"); $("#rate").style.visibility = "visible"; };
  $("#vSay").onclick = () => speak(v.word);
  $("#vClip").onclick = () => s.en ? playSent(s) : speak(v.example || v.word);
  if ($("#zhSave")) $("#zhSave").onclick = async () => {
    const zh = $("#zhIn").value.trim(); if (!zh) return;
    v.zh = zh; await api("/api/save_vocab", { level: lv.id, word: v.word, zh }); toast("💾 已存");
    card.querySelector(".back .meaning").textContent = zh; card.querySelector(".edit").remove();
  };
  $("#rate").querySelectorAll("button").forEach(b => b.onclick = ev => {
    const r = +b.dataset.r, now = Date.now();
    c.seen = (c.seen || 0) + 1;
    if (r === 0) { c.box = 0; c.due = now; G.items.splice(Math.min(G.items.length, G.i + 4), 0, v); beep(false); G.combo = 0; }
    else if (r === 1) { c.box = Math.max(1, c.box - 1); c.due = now + 10 * 60e3; addXP(3, ev); }
    else { c.box = Math.min(6, c.box + 1); c.due = now + SRS_DAYS[c.box] * 864e5 - 3600e3; answer(true, ev, 5); }
    S.srs[key] = c; save();
    G.i++; nextQ();
  });
  speak(v.word);
}

/* ---------- 🎧 聽讀（聽力＋閱讀＋跟讀＋情境圖，合一畫面） ---------- */
const UNI = { run: 0, idx: -1, last: -1, playing: false, blind: false, notes: false };
function uniOrder(lv) { return [].concat(...lv.paragraphs); }
function uniBtnPlay() {
  const b = $("#uPlay"); if (!b || !G) return;
  const ord = uniOrder(G.lv), pos = Math.max(0, ord.indexOf(UNI.idx)) + 1;
  b.textContent = UNI.playing ? `⏸ 暫停 ${pos}/${ord.length}` : "▶ 整篇播放";
  b.classList.toggle("on", UNI.playing);
}
function uniHalt() { UNI.run++; UNI.playing = false; uniBtnPlay(); }
function uniStop() {   // 離開畫面／重畫時：全部停掉並清除標示
  UNI.run++; UNI.playing = false; UNI.idx = -1; UNI.last = -1;
  try { speechSynthesis.cancel(); } catch (e) {}
  document.querySelectorAll(".sen.playing").forEach(e => e.classList.remove("playing"));
  uniBtnPlay();
}
function uniMark(i) {
  UNI.idx = i;
  document.querySelectorAll(".sen.playing").forEach(e => e.classList.remove("playing"));
  const el = document.querySelector(`.sen[data-id="${i}"]`); if (!el) return;
  el.classList.add("playing");
  const bar = $("#uBar"), top = (bar ? bar.getBoundingClientRect().bottom : 60) + 12, r = el.getBoundingClientRect();
  if (r.top < top || r.bottom > innerHeight - 24) el.scrollIntoView({ behavior: "smooth", block: "center" });
}
function uniSpeak(i, done) {
  const s = G && G.lv.sentences[i]; if (!s) { if (done) done(); return; }
  const my = UNI.run;
  uniMark(i); UNI.last = i; uniBtnPlay();
  if (!window.speechSynthesis) { toast("這個瀏覽器不支援朗讀，請改用 Chrome / Edge / Safari"); uniHalt(); return; }
  try { speechSynthesis.cancel(); } catch (e) {}
  setTimeout(() => {
    if (my !== UNI.run) return;
    const u = new SpeechSynthesisUtterance(s.en); u.lang = "en-US"; if (VOICE) u.voice = VOICE; u.rate = S.slow ? 0.75 : 0.95;
    u.onend = u.onerror = () => { if (my === UNI.run && done) done(); };
    speechSynthesis.speak(u);
  }, 60);
}
function uniPlayAll(from) {
  const ord = uniOrder(G.lv);
  UNI.run++; const my = UNI.run; UNI.playing = true;
  const step = k => {
    if (my !== UNI.run) return;
    if (k >= ord.length) { UNI.playing = false; UNI.last = -1; uniBtnPlay(); document.querySelectorAll(".sen.playing").forEach(e => e.classList.remove("playing")); toast("🎉 整篇播完了"); return; }
    uniSpeak(ord[k], () => setTimeout(() => step(k + 1), 350));
  };
  step(Math.max(0, ord.indexOf(from)));
}
function uniRefreshBar() {
  const sp = $("#uSpeed"), bl = $("#uBlind"), nt = $("#uNotes");
  if (sp) { sp.textContent = S.slow ? "🐢 0.75x" : "🐇 1.0x"; sp.classList.toggle("on", S.slow); }
  if (bl) { bl.textContent = UNI.blind ? "👁 顯示英文" : "🙈 遮英文"; bl.classList.toggle("on", UNI.blind); }
  if (nt) nt.classList.toggle("on", UNI.notes);
  const a = $("#uArticle"); if (a) a.classList.toggle("blind", UNI.blind);
  const h = $("#uHint"); if (h) h.style.display = UNI.blind ? "block" : "none";
}
function renderRead() {
  const lv = G.lv, seen = new Set();
  uniStop(); UNI.blind = false; UNI.notes = false;
  document.documentElement.style.setProperty("--tb", ($("#topbar") ? $("#topbar").offsetHeight : 52) + "px");
  const head = `<div class="readHead"><div class="rhT">${esc(lv.title)}</div><div class="rhZ">${esc(lv.title_zh || "")}</div>
    <div class="badges"><span class="srcBadge">${esc(lv.source || "")}</span>${lv.author ? `<span class="dateBadge">✍️ ${esc(lv.author)}</span>` : ""}<span class="dateBadge">📅 ${esc(lv.date || "")}</span>
    ${lv.url ? `<a class="srcBadge link" href="${esc(lv.url)}" target="_blank" rel="noopener">🔗 原文</a>` : ""}</div></div>`;
  const bar = `<div class="uBar" id="uBar"><div class="uRow">
      <button class="btn uPlay" id="uPlay">▶ 整篇播放</button>
      <button class="btn uTg" id="uSpeed"></button>
      <button class="btn uTg" id="uBlind"></button>
      <button class="btn uTg uIcon" id="uNotes" title="全部展開／收合中文與筆記">📝</button></div>
    <div class="uHint" id="uHint">🙈 盲聽中：看圖、聽聲音猜情境；點句子可單句重播</div></div>
    <div class="readTip">👆 點句子：聽發音＋看中文與筆記　🟨 點黃色單字：單字卡</div>`;
  const sc = sceneList(lv);
  const body = lv.paragraphs.map((p, pi) => sc.filter(x => (x.from_para || 0) === pi).map(x => sceneFig(x, pi === 0)).join("") + "<p>" + p.map(id => {
    const s = lv.sentences[id], words = lv.vocab.map((v, k) => [v, k]).filter(([v]) => v.sid === id);
    const h = markVocabIdx(s.en, words), g = sentGrammar(s);
    return `<span class="sen" data-id="${id}">${h}</span><span class="senZh" id="zh${id}"><span class="zhL">🇹🇼 ${esc(s.zh || "（沒有翻譯）")} <button class="mini" data-say="${id}">🔊</button></span>${g ? `<span class="zhL exgram">📝 ${esc(g)}</span>` : ""}</span> `;
  }).join("") + "</p>").join("");
  $("#qCol").innerHTML = head + bar + `<div class="article" id="uArticle">${body}</div>
    <button class="btn primary next" id="readDone">✅ 讀完了 +20 XP</button>`;
  uniRefreshBar();
  $("#uPlay").onclick = () => { if (UNI.playing) { uniHalt(); try { speechSynthesis.cancel(); } catch (e) {} } else uniPlayAll(UNI.last >= 0 ? UNI.last : uniOrder(lv)[0]); };
  $("#uSpeed").onclick = () => { S.slow = !S.slow; save(); uniRefreshBar(); if (UNI.playing && UNI.idx >= 0) uniPlayAll(UNI.idx); };
  $("#uBlind").onclick = () => { UNI.blind = !UNI.blind; uniRefreshBar(); };
  $("#uNotes").onclick = () => {
    UNI.notes = !UNI.notes;
    $("#qCol").querySelectorAll(".senZh").forEach(z => z.classList.toggle("on", UNI.notes));
    $("#qCol").querySelectorAll(".sen").forEach(z => z.classList.toggle("open", UNI.notes));
    uniRefreshBar();
  };
  $("#qCol").querySelectorAll(".sen").forEach(el => el.onclick = ev => {
    if (!UNI.blind && ev.target.classList.contains("vw")) return;
    const id = +el.dataset.id, z = $("#zh" + id);
    if (!UNI.blind) { z.classList.toggle("on"); el.classList.toggle("open"); }
    if (!seen.has(id)) { seen.add(id); $("#qBar").style.width = (seen.size / lv.sentences.length * 100) + "%"; }
    uniHalt(); uniSpeak(id);
  });
  $("#qCol").querySelectorAll("[data-say]").forEach(b => b.onclick = ev => { ev.stopPropagation(); uniHalt(); uniSpeak(+b.dataset.say); });
  $("#qCol").querySelectorAll(".vw").forEach(b => b.onclick = ev => { if (UNI.blind) return; ev.stopPropagation(); showWord(lv.vocab[+b.dataset.k]); });
  $("#readDone").onclick = ev => {
    const key = "read_" + lv.id + "_" + today();
    if (!S[key]) { S[key] = 1; addXP(20, ev); toast("🎧 聽讀完成！+20 XP"); } else toast("今天已經讀過這篇了 👍");
    uniStop(); save(); G = null; go("home");
  };
}
function markVocabIdx(text, words) {
  let h = esc(text);
  for (const [v, k] of words) {
    const toks = v.word.split(" ").filter(t => !/^(one's|someone|something)$/i.test(t))
      .map(t => t.toLowerCase().replace(/(.{3,})ey$/, "$1").replace(/(.{3,})e$/, "$1").replace(/[^a-z-]/g, ""));
    if (!toks.length || !toks[0]) continue;
    const re = new RegExp("\\b(" + toks.join("[\\w’'-]*[\\s-]+") + "[\\w-]*)", "i");
    h = h.replace(re, `<b class="vw" data-k="${k}">$1</b>`);
  }
  return h;
}
function showWord(v) {
  if (!v) return;
  $("#popIn").innerHTML = `${typeof wordVisualHTML==="function"?wordVisualHTML(v.word,v.pos,v.visual):""}<div class="word" style="font-size:36px">${esc(v.word)}</div><div class="posrow">${typeof toeicBadgeHTML==="function"?toeicBadgeHTML(v.word,v):""}${v.pos ? `<div class="pos">${esc(v.pos)}</div>` : ""}</div>
    <div class="meaning" style="font-size:26px;margin:10px 0">${esc(v.zh || "❓")}</div>
    ${typeof wordSynHTML==="function"?wordSynHTML(v.word,v):""}
        ${v.usage ? `<div class="usage"><span class="tag">💡 用法</span>${esc(v.usage)}</div>` : ""}
    ${v.example ? `<div class="exBox mine"><span class="tag">✍️ 自編例句</span><div class="ex">${esc(v.example)}</div><div class="exzh">${esc(v.example_zh || "")}</div></div>` : ""}
    <div class="rBtns" style="margin-top:12px"><button class="btn" onclick="speak('${esc(v.word).replace(/'/g, "")}')">🗣️ 念</button><button class="btn primary" onclick="$('#pop').classList.remove('on')">好 👌</button></div>`;
  if (typeof bindSynChips==="function") bindSynChips($("#popIn"));
  $("#pop").classList.add("on"); speak(v.word);
}

/* ---------- ➕ 新增關卡 ---------- */
async function renderAdd() {
  const ls = await api("/api/levels");
  const auto = ls.filter(l => l.auto);
  $("#autoList").innerHTML = auto.length ? auto.map(l => `<div class="autoItem"><img src="https://i.ytimg.com/vi/${esc(l.video_id)}/mqdefault.jpg">
    <div class="t"><b>${esc(l.title)}</b><br><small>🎧 ${l.n_listen}　✏️ ${l.n_fill}　🃏 ${l.n_vocab}</small></div>
    <button class="btn sm ghost" data-del="${esc(l.id)}">🗑️</button></div>`).join("") : `<div class="sub">還沒有，貼一個連結試試 👆</div>`;
  $("#autoList").querySelectorAll("[data-del]").forEach(b => b.onclick = async () => {
    if (!confirm("刪除這個關卡？")) return;
    await api("/api/delete_level", { level: b.dataset.del }); delete CACHE[b.dataset.del]; renderAdd();
  });
}
async function addLevel() {
  const url = $("#addUrl").value.trim(); if (!url) return;
  const out = $("#addOut"), btn = $("#addBtn");
  btn.disabled = true;
  out.innerHTML = `<div class="loading"><span class="dot">⏳</span> 抓字幕、出題中…（約 5–20 秒）</div>`;
  try {
    const r = await api("/api/add_level", { url });
    if (r.ok) {
      delete CACHE[r.id];
      out.innerHTML = `<div class="okbox">${r.exists ? "📦 這關已經有了" : "🎉 新關卡完成！"}<br><b>${esc(r.title)}</b><br>
        ${r.exists ? "" : `🎧 ${r.n_listen} 題　✏️ ${r.n_fill} 題　🃏 ${r.n_vocab} 個單字（中文可在卡片背面填）<br><small>字幕：${esc(r.source && r.source.used)}</small><br>`}
        <button class="btn primary" style="margin-top:10px" onclick="startGame('${esc(r.id)}','listen')">🎧 馬上玩</button></div>`;
      $("#addUrl").value = ""; renderAdd();
    } else out.innerHTML = `<div class="errbox">😵 ${esc(r.error || "失敗")}</div>`;
  } catch (e) { out.innerHTML = `<div class="errbox">😵 伺服器沒有回應，請重開「英文遊戲」</div>`; }
  btn.disabled = false;
}

document.addEventListener("keydown", e => {
  if (!$("#v-game").classList.contains("on") || e.target.tagName === "INPUT") return;
  if (e.key === " ") { e.preventDefault(); replay(); }
  const k = "1234abcd".indexOf(e.key.toLowerCase());
  if (k >= 0 && G && G.mode === "listen") { const b = $("#qCol").querySelectorAll(".opt")[k % 4]; if (b) b.click(); }
});
if (STATIC) document.querySelectorAll(".onlyLocal").forEach(e => e.remove());

/* 深層連結：?level=<id>&mode=listen  或  #level=<id>  或舊的  #play=<id>:listen */
const LEVEL_ID_RE = /^[A-Za-z0-9_-]+$/;
function levelLink() {
  const q = new URLSearchParams(location.search);
  const h = (location.hash || "").replace(/^#/, "");
  let id = (q.get("level") || q.get("l") || "").trim();
  let mode = (q.get("mode") || "").trim();
  let m = h.match(/^(?:level|play)=([A-Za-z0-9_-]+)(?::(listen|fill|vocab|read))?$/);
  if (m) { id = m[1]; if (m[2]) mode = m[2]; }
  if (!LEVEL_ID_RE.test(id)) return null;
  if (!["listen", "fill", "vocab", "read"].includes(mode)) mode = "listen";
  return { id, mode };
}
async function boot() {
  renderTop();
  if (!levelLink() && location.hash === "#toeic") { go("toeic"); return; }
  const link = levelLink();
  if (!link) { go("home"); return; }
  try {
    await startGame(link.id, link.mode);
    if (!G) go("home");
  } catch (e) {
    toast("找不到這一關");
    go("home");
  }
}
boot();
