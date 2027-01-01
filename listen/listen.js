(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const audio = $("audio");
  const KEY = "eg_listen_articles_v1";
  let state = {current: null, position: 0, finished: [], positions: {}, rate: 1,
               loop: false, queue: [], translate: true};
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (s && typeof s === "object") state = Object.assign(state, s);
  } catch (e) {}
  if (!Array.isArray(state.finished)) state.finished = [];
  if (!Array.isArray(state.queue)) state.queue = [];
  if (!state.positions || typeof state.positions !== "object") state.positions = {};
  state.rate = Number(state.rate) === 0.75 ? 0.75 : 1;

  let articles = [], byId = new Map(), current = null;
  let pending = 0, needsSeek = false, readerId = null, readerData = null;
  let readerRequest = 0, lastSave = 0, started = false;
  let flatWords = [], paraEls = [], activeWord = -1, activePara = -1, activeZh = -1;
  let zhEls = [], animation = 0, manualUntil = 0, manual = false, initialLoad = true;
  const finished = id => state.finished.includes(id);
  const fmt = t => {
    t = Math.max(0, Math.floor(Number.isFinite(t) ? t : 0));
    return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
  };
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function status(msg) { $("status").textContent = msg || ""; }
  function position() {
    if (!current) return 0;
    return needsSeek ? pending : (Number.isFinite(audio.currentTime) ? audio.currentTime : 0);
  }
  function duration() {
    return Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (current ? current.duration : 0);
  }
  function save() {
    if (!current) return;
    if (!needsSeek && !audio.ended) state.position = Math.max(0, audio.currentTime || 0);
    else if (needsSeek) state.position = pending;
    state.current = current.id;
    state.positions[current.id] = state.position;
    writeState();
    lastSave = Date.now();
  }
  function writeState() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function applyRate() {
    audio.defaultPlaybackRate = state.rate;
    audio.playbackRate = state.rate;
    document.querySelectorAll("[data-speed]").forEach(b => {
      b.setAttribute("aria-pressed", String(Number(b.dataset.speed) === state.rate));
    });
  }

  // A full pass: start here, play other unheard articles, then previously heard ones.
  function makeQueue(startId) {
    const idx = articles.findIndex(a => a.id === startId);
    const rotated = articles.slice(idx).concat(articles.slice(0, idx));
    const rest = rotated.filter(a => a.id !== startId);
    return [startId, ...rest.filter(a => !finished(a.id)).map(a => a.id),
            ...rest.filter(a => finished(a.id)).map(a => a.id)];
  }

  let wordData = null, wordDataPromise = null, lookupWords = new Map();
  const cards = window.createWordCards({
    audio,
    reader: () => readerData,
    current: () => current ? current.id : null,
    data: () => wordData,
    promise: () => wordDataPromise,
    play: () => play(),
    jump: t => jump(t)
  });

  function load(id, pos) {
    const a = byId.get(id);
    if (!a) return;
    cards.dismissAll();
    current = a;
    pending = Math.max(0, Number(pos) || 0);
    if (pending >= a.duration - 1) pending = 0;
    needsSeek = true;
    state.current = id;
    state.position = pending;
    state.positions[id] = pending;
    audio.src = a.audio + "?v=" + encodeURIComponent(a.audio_version || "");
    audio.load();
    applyRate();
    writeState();
    renderNow();
    renderList();
    renderTime();
    updateMedia();
    openReader(id);
    if (!initialLoad) {
      // A newly selected article starts at the top of the reading area.
      if (!audio.paused || started) {
        const top = $("reader").getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * 0.8) window.scrollTo({top: scrollTopOf($("player")), behavior: reducedMotion() ? "auto" : "smooth"});
      }
    }
    initialLoad = false;
    highlight();
  }

  function resumePosition(id) {
    const p = Number(state.positions[id]) || 0;
    return p;
  }
  function play() {
    if (!current) return;
    started = true;
    applyRate();
    status("");
    let p;
    try { p = audio.play(); }
    catch (e) { status("無法播放，請再按一次播放。"); return; }
    if (p && p.catch) p.catch(e => {
      if (e && e.name === "AbortError") return;
      status(e && e.name === "NotAllowedError" ? "請再按一次播放鍵開始收聽。" : "播放失敗，請檢查網路後重試。");
    });
  }

  function switchTo(id, pos, autoplay) {
    save();
    load(id, pos === undefined ? resumePosition(id) : pos);
    if (autoplay) play();
  }

  function playAll() {
    if (!articles.length) return;
    const firstUnheard = articles.find(a => !finished(a.id));
    if (current && !audio.paused) {
      // Keep the current article playing and continue with the rest.
      state.queue = makeQueue(current.id);
      save();
      status("連續播放中，播完會自動接下一篇。");
      return;
    }
    let start = null, pos = 0;
    if (current && position() > 0.5 && !audio.ended) {
      start = current.id;
      pos = position();
    } else if (firstUnheard) {
      start = firstUnheard.id;
    } else {
      start = articles[0].id;
    }
    state.queue = makeQueue(start);
    if (current && current.id === start && !audio.ended && pos > 0) {
      save();
      play();
    } else {
      switchTo(start, pos, true);
    }
  }

  function step(delta, fromEnd) {
    if (!current || !articles.length) return;
    let qi = state.queue.indexOf(current.id);
    if (qi < 0) { state.queue = makeQueue(current.id); qi = 0; }
    let target = qi + delta;
    const wasPlaying = !audio.paused;
    if (target >= state.queue.length) {
      if (state.loop || !fromEnd) {
        target = 0;
        // Include articles added since this queue was created on the next pass.
        const known = new Set(state.queue);
        const added = articles.filter(a => !known.has(a.id)).map(a => a.id);
        if (added.length) state.queue = added.concat(state.queue);
      } else {
        state.position = 0;
        pending = 0;
        needsSeek = true;
        state.positions[current.id] = 0;
        writeState();
        try { audio.currentTime = 0; } catch (e) {}
        renderTime();
        renderList();
        status("全部文章都播完了。");
        return;
      }
    }
    if (target < 0) target = state.queue.length - 1;
    const id = state.queue[target];
    // Load and play synchronously so mobile browsers can continue in the background.
    if (fromEnd) load(id, 0);
    else switchTo(id, 0, false);
    if (fromEnd || wasPlaying) play();
  }

  function seek(t) {
    if (!current) return;
    const d = duration();
    t = Math.max(0, Math.min(t, d > 0 ? Math.max(0, d - 0.2) : t));
    state.position = t;
    if (needsSeek && audio.readyState < 1) pending = t;
    else {
      try { audio.currentTime = t; needsSeek = false; }
      catch (e) { pending = t; needsSeek = true; }
    }
    save();
    renderTime();
    mediaPosition();
    highlight();
  }

  function renderNow() {
    if (!current) return;
    $("nowMeta").textContent = `${current.topic} · ${current.voice_label} · ${current.date}`;
    $("nowTitle").textContent = current.title;
    $("nowZh").textContent = current.title_zh;
  }
  let dragging = false;
  function renderTime() {
    const p = position(), d = duration();
    $("curTime").textContent = fmt(p);
    $("durTime").textContent = fmt(d);
    if (!dragging) $("seek").value = d ? Math.round(p / d * 1000) : 0;
  }
  function renderPlay() {
    const playing = !audio.paused && !audio.ended;
    $("toggle").textContent = playing ? "⏸" : "▶";
    $("toggle").setAttribute("aria-label", playing ? "暫停" : "播放");
    if ("mediaSession" in navigator && current) {
      try { navigator.mediaSession.playbackState = playing ? "playing" : "paused"; } catch (e) {}
    }
  }
  function renderList() {
    const list = $("list");
    list.replaceChildren();
    const ordered = articles.filter(a => !finished(a.id)).concat(articles.filter(a => finished(a.id)));
    if (current) {
      ordered.splice(ordered.findIndex(a => a.id === current.id), 1);
      ordered.unshift(current);
    }
    for (const a of ordered) {
      const li = el("li");
      const b = el("button", "item" + (finished(a.id) ? " done" : "") + (current && current.id === a.id ? " active" : ""));
      b.type = "button";
      b.dataset.id = a.id;
      const top = el("div", "itemTop");
      top.append(el("span", "tag", a.topic), el("span", "tag", a.voice_label));
      let label = "未聽", cls = "badge";
      const p = Number(state.positions[a.id]) || 0;
      if (finished(a.id)) { label = "✓ 已聽完"; cls += " done"; }
      else if (p >= 1) { label = "聽到 " + fmt(p); cls += " progress"; }
      top.append(el("span", cls, label));
      const h = el("h3", "", a.title); h.lang = "en";
      const info = fmt(a.duration) + " · " + a.date + (current && current.id === a.id ? " · ♪ 目前播放項目" : "");
      b.append(top, h, el("div", "zhTitle", a.title_zh), el("div", "itemInfo", info));
      b.addEventListener("click", () => chooseArticle(a.id));
      li.append(b);
      list.append(li);
    }
    const n = articles.filter(a => !finished(a.id)).length;
    $("count").textContent = `共 ${articles.length} 篇 · 未聽完 ${n} 篇`;
  }

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function scrollTopOf(e) { return Math.max(0, e.getBoundingClientRect().top + window.scrollY - 8); }

  function chooseArticle(id) {
    manual = false; manualUntil = 0; updateFollow();
    if (!current || current.id !== id) {
      const pos = resumePosition(id);
      state.queue = makeQueue(id);
      switchTo(id, pos, true);
    } else if (audio.paused) {
      play();
    }
    window.scrollTo({top: scrollTopOf($("player")), behavior: reducedMotion() ? "auto" : "smooth"});
  }

  async function getJSON(url, options) {
    const r = await fetch(url, options);
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }
  async function loadTimings(a) {
    if (!a.timings) return null;
    try {
      return await getJSON(a.timings + "?v=" + encodeURIComponent(a.timings_version || ""));
    } catch (e) {
      // One retry for a brief mobile network failure.
      try { return await getJSON(a.timings + "?v=" + encodeURIComponent(a.timings_version || "") + "&retry=1"); }
      catch (_) { return null; }
    }
  }

  async function openReader(id) {
    const req = ++readerRequest;
    readerId = null; readerData = null;
    lookupWords = new Map();
    flatWords = []; paraEls = []; zhEls = [];
    activeWord = activePara = activeZh = -1;
    manual = false; manualUntil = 0; updateFollow();
    $("reader").hidden = true;
    try {
      const a = byId.get(id);
      const timingPromise = loadTimings(a);
      wordData = null;
      wordDataPromise = null;
      if (a.word_data) {
        const dp = getJSON(a.word_data + "?v=" + encodeURIComponent(a.word_data_version || "")).then(wd => {
          if (req === readerRequest && wd && wd.id === id) wordData = wd;
          return wd;
        }).catch(() => null);
        wordDataPromise = dp;
      }
      const d = await getJSON(a.data + "?v=" + encodeURIComponent((a.audio_version || "") + "-" + (a.timings_version || "")), {cache: "no-cache"});
      const timing = await timingPromise;
      if (req !== readerRequest) return;
      readerId = id; readerData = d;
      const synced = !!(timing && timing.id === id && timing.audio_version === a.audio_version
        && Array.isArray(timing.paragraphs) && timing.paragraphs.length === d.paragraphs.length
        && d.paragraphs.every((p, i) => Array.isArray(timing.paragraphs[i])
          && timing.paragraphs[i].length === p.en.trim().split(/\s+/).length));
      const box = $("paragraphs"); box.replaceChildren();
      const translations = $("translations"); translations.replaceChildren();

      d.paragraphs.forEach((p, i) => {
        const wrap = el("div", "para");
        const en = el("p", "en"); en.lang = "en";
        // Every word can be tapped, even if playback timing is unavailable.
        const pieces = p.en.trim().split(/(\s+)/);
        let wi = 0;
        for (const piece of pieces) {
          if (!piece) continue;
          if (/^\s+$/.test(piece)) { en.append(document.createTextNode(piece)); continue; }
          const w = el("span", "word", piece);
          w.tabIndex = 0;
          w.setAttribute("role", "button");
          w.setAttribute("aria-haspopup", "dialog");
          const item = {el: w, text: piece, para: i, wi: wi, start: synced ? timing.paragraphs[i][wi][0] : null};
          if (synced) {
            item.end = timing.paragraphs[i][wi][1];
            flatWords.push(item);
          }
          wi++;
          lookupWords.set(w, item);
          en.append(w);
        }
        wrap.append(en);
        wrap.dataset.index = i;
        paraEls.push(wrap);
        box.append(wrap);
        const zh = el("p", "zh", p.zh);
        zhEls.push(zh);
        translations.append(zh);
      });
      $("syncHint").textContent = synced ? "點選任一個英文字，查看意思並聽發音；單字卡內可選擇從該字播放。" :
        "這篇文章暫時無法逐字標示；點選英文字仍可查看意思並聽發音。";
      const notes = $("notes"); notes.replaceChildren();
      d.notes.forEach(n => {
        const li = el("li");
        const b = el("b", "", n.phrase); b.lang = "en";
        li.append(b, document.createTextNode("：" + n.note));
        notes.append(li);
      });
      const src = $("sources"); src.replaceChildren();
      if (Array.isArray(d.sources) && d.sources.length) {
        src.append(document.createTextNode("參考資料："));
        d.sources.forEach((u, i) => {
          if (/^https?:\/\//.test(u)) {
            const link = el("a", "", `來源 ${i + 1} `);
            link.href = u; link.target = "_blank"; link.rel = "noopener noreferrer";
            src.append(link);
          }
        });
      }
      $("reader").hidden = false;
      highlight();
      startAnimation();
    } catch (e) {
      if (req === readerRequest) status("文章載入失敗，請稍後再試。");
    }
  }

  function hasSelection() {
    const sel = window.getSelection && window.getSelection();
    return !!(sel && !sel.isCollapsed && String(sel).trim());
  }
  function jump(t) {
    manual = false; manualUntil = 0; updateFollow();
    seek(t);
    if (audio.paused || audio.ended) play();
    highlight();
  }

  let wordIndex = new Map();
  // Find the last word whose start is <= the media time.
  function findWord(t) {
    let lo = 0, hi = flatWords.length - 1, found = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (flatWords[mid].start <= t) { found = mid; lo = mid + 1; }
      else hi = mid - 1;
    }
    return found;
  }
  function updateFollow() {
    $("follow").hidden = !manual;
  }
  function followWord(force) {
    if (!readerData || $("reader").hidden) return;
    if (!force && (audio.paused || audio.ended)) return;
    if (manual) {
      if (Date.now() < manualUntil) return;
      // Stay manually paused while the user is reading translations or notes.
      if (readingExtras()) {
        const active = activeWord >= 0 ? flatWords[activeWord].el : null;
        if (!active) return;
        // Resume only after the user returns toward the English text themselves.
        return;
      }
      manual = false; updateFollow();
    }
    let target = activeWord >= 0 ? flatWords[activeWord].el : null;
    if (!target && activePara >= 0) target = paraEls[activePara];
    if (!target) {
      if (force) window.scrollTo({top: scrollTopOf($("player")), behavior: reducedMotion() ? "auto" : "smooth"});
      return;
    }
    const r = target.getBoundingClientRect();
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    if (force || r.top < vh * 0.12 || r.bottom > vh * 0.82) {
      const now = Date.now();
      if (!force && now - lastScroll < 450) return;
      lastScroll = now;
      window.scrollTo({top: Math.max(0, window.scrollY + r.top - vh * 0.38),
                       behavior: reducedMotion() ? "auto" : "smooth"});
    }
  }
  let lastScroll = 0;
  function readingExtras() {
    const t = $("translationBox").getBoundingClientRect();
    return t.top < window.innerHeight * 0.55;
  }

  function highlight() {
    if (!readerData || $("reader").hidden) return;
    // audio.currentTime is media time, so it remains valid at every playback rate.
    const t = position();
    let para = -1, word = -1;
    if (current && readerId === current.id) {
      for (let i = 0; i < readerData.paragraphs.length; i++) {
        if (t >= (readerData.paragraphs[i].start || 0)) para = i;
      }
      if (flatWords.length) {
        const idx = findWord(t);
        if (idx >= 0) {
          const w = flatWords[idx];
          // Keep the highlight during short gaps, but clear it between paragraphs.
          if (w.para === para && t <= w.end + 0.45) word = idx;
        }
      }
      if (audio.ended) word = -1;
    }
    const changed = word !== activeWord || para !== activePara;
    if (para !== activePara) {
      if (paraEls[activePara]) paraEls[activePara].classList.remove("current");
      if (zhEls[activePara]) zhEls[activePara].classList.remove("current");
      if (paraEls[para]) paraEls[para].classList.add("current");
      if (zhEls[para]) zhEls[para].classList.add("current");
      activePara = para;
    }
    if (word !== activeWord) {
      if (flatWords[activeWord]) flatWords[activeWord].el.classList.remove("speaking");
      if (flatWords[word]) flatWords[word].el.classList.add("speaking");
      activeWord = word;
    }
    if (changed || manual) {
      if (!manual || Date.now() >= manualUntil) followWord(false);
    }
  }

  function frame() {
    animation = 0;
    highlight();
    if (!audio.paused && !audio.ended) animation = requestAnimationFrame(frame);
  }
  function startAnimation() {
    if (!animation && !audio.paused && !audio.ended) animation = requestAnimationFrame(frame);
  }
  function userScrolled() {
    if (!started || audio.paused) return;
    manual = true;
    manualUntil = Date.now() + 5000;
    updateFollow();
  }
  window.addEventListener("wheel", userScrolled, {passive: true});
  window.addEventListener("touchmove", userScrolled, {passive: true});
  window.addEventListener("keydown", e => {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key)) userScrolled();
  });
  $("follow").addEventListener("click", () => {
    manual = false; manualUntil = 0; updateFollow();
    followWord(true);
  });

  $("paragraphs").addEventListener("click", e => {
    const w = e.target.closest && e.target.closest(".word");
    if (!w || hasSelection()) return;
    const item = lookupWords.get(w);
    if (item) cards.open(item);
  });
  $("paragraphs").addEventListener("keydown", e => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const w = e.target.closest && e.target.closest(".word");
    const item = w && lookupWords.get(w);
    if (!item) return;
    e.preventDefault();
    cards.open(item);
  });

  function playReader(restart) {
    if (!readerId) return;
    const id = readerId;
    const pos = restart ? 0 : (current && current.id === id ? position() : resumePosition(id));
    state.queue = makeQueue(id);
    if (current && current.id === id && !audio.ended) {
      if (restart || pos === 0) seek(0);
      save();
      play();
    } else switchTo(id, pos, true);
  }

  function mediaPosition() {
    if (!("mediaSession" in navigator) || !navigator.mediaSession.setPositionState || !current) return;
    const d = duration();
    if (!d || !Number.isFinite(d)) return;
    try {
      navigator.mediaSession.setPositionState({duration: d, playbackRate: state.rate,
        position: Math.max(0, Math.min(position(), d))});
    } catch (e) {}
  }
  function updateMedia() {
    if (!("mediaSession" in navigator) || !current) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: current.title,
        artist: current.title_zh + " · " + current.voice_label,
        album: "英文闖關｜邊做事邊聽",
        artwork: [{src: new URL("cover.png", location.href).href, sizes: "512x512", type: "image/png"}]
      });
    } catch (e) {}
    mediaPosition();
  }
  function setupMedia() {
    if (!("mediaSession" in navigator)) return;
    const actions = {
      play: () => { cards.dismissAll(); play(); },
      pause: () => { cards.cancelResume(); audio.pause(); },
      previoustrack: null,
      nexttrack: () => step(1, false),
      seekbackward: d => seek(position() - ((d && d.seekOffset) || 15)),
      seekforward: d => seek(position() + ((d && d.seekOffset) || 15)),
      seekto: d => { if (d && Number.isFinite(d.seekTime)) seek(d.seekTime); },
      stop: () => { cards.cancelResume(); audio.pause(); }
    };
    // Lock-screen next/previous should start playing, as users expect.
    actions.previoustrack = () => { step(-1, false); play(); };
    actions.nexttrack = () => { step(1, false); play(); };
    for (const [name, fn] of Object.entries(actions)) {
      try { navigator.mediaSession.setActionHandler(name, fn); } catch (e) {}
    }
  }

  audio.addEventListener("loadedmetadata", () => {
    if (needsSeek) {
      try { audio.currentTime = pending; } catch (e) {}
      if (pending === 0 || Math.abs(audio.currentTime - pending) < 0.1) needsSeek = false;
    }
    applyRate();
    renderTime();
    mediaPosition();
  });
  audio.addEventListener("seeked", () => {
    if (needsSeek && Math.abs(audio.currentTime - pending) < 0.5) needsSeek = false;
    renderTime();
  });
  audio.addEventListener("canplay", () => {
    if (needsSeek && audio.readyState >= 1) {
      audio.currentTime = pending;
      needsSeek = false;
    }
    applyRate();
  });
  audio.addEventListener("ended", () => {
    if (!current) return;
    if (!finished(current.id)) state.finished.push(current.id);
    state.position = 0;
    state.positions[current.id] = 0;
    writeState();
    step(1, true);
    renderList();
  });
  audio.addEventListener("play", () => { applyRate(); renderPlay(); });
  audio.addEventListener("playing", () => { renderPlay(); mediaPosition(); });
  audio.addEventListener("pause", () => { save(); renderPlay(); renderList(); mediaPosition(); });
  audio.addEventListener("timeupdate", () => {
    if (!current || audio.ended) return;
    renderTime();
    highlight();
    if (Date.now() - lastSave > 1000) { save(); mediaPosition(); }
  });
  audio.addEventListener("error", () => {
    if (current && audio.getAttribute("src")) status("音檔載入失敗，請檢查網路，或切換到下一篇。");
  });

  $("playAll").addEventListener("click", playAll);
  $("toggle").addEventListener("click", () => {
    if (!current) return;
    if (!audio.paused) audio.pause();
    else {
      // After the whole playlist finished, the normal play button starts a new full pass.
      play();
    }
  });
  $("prev").addEventListener("click", () => step(-1, false));
  $("next").addEventListener("click", () => step(1, false));
  $("back").addEventListener("click", () => seek(position() - 15));
  $("seek").addEventListener("input", () => {
    dragging = true;
    $("curTime").textContent = fmt(duration() * Number($("seek").value) / 1000);
  });
  $("seek").addEventListener("change", () => {
    dragging = false;
    seek(duration() * Number($("seek").value) / 1000);
  });
  $("loop").addEventListener("change", () => { state.loop = $("loop").checked; save(); });
  document.querySelectorAll("[data-speed]").forEach(b => b.addEventListener("click", () => {
    state.rate = Number(b.dataset.speed);
    applyRate(); save(); mediaPosition();
  }));
  $("restartHere").addEventListener("click", () => playReader(true));

  ["play", "playing", "pause", "loadedmetadata", "seeked", "canplay", "ratechange", "ended"].forEach(ev => {
    audio.addEventListener(ev, () => { highlight(); startAnimation(); });
  });
  audio.addEventListener("play", () => {
    manual = false; manualUntil = 0; updateFollow();
    setTimeout(() => { highlight(); followWord(false); }, 0);
  });
  // Reading translations or notes should not be interrupted by automatic scrolling.
  ["translationBox", "notesBox"].forEach(id => {
    $(id).addEventListener("click", e => {
      if (e.target.closest && e.target.closest("summary") && !audio.paused) {
        manual = true; manualUntil = Infinity; updateFollow();
      }
    });
  });

  window.addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") save();
    else { highlight(); startAnimation(); }
  });

  async function init() {
    try {
      const r = await fetch("manifest.json", {cache: "no-cache"});
      if (!r.ok) throw new Error("HTTP " + r.status);
      const m = await r.json();
      articles = (m.articles || []).filter(a => a && a.id && a.audio && a.data);
      byId = new Map(articles.map(a => [a.id, a]));
      if (!articles.length) { $("nowMeta").textContent = "目前還沒有文章"; throw new Error("empty"); }
      let id = byId.has(state.current) ? state.current : (articles.find(a => !finished(a.id)) || articles[0]).id;
      const restored = id === state.current;
      state.queue = state.queue.filter((x, i, arr) => byId.has(x) && arr.indexOf(x) === i);
      if (!restored || !state.queue.includes(id)) state.queue = makeQueue(id);
      else {
        // Put newly published unheard articles next in line.
        const known = new Set(state.queue);
        const added = articles.filter(a => !known.has(a.id)).map(a => a.id);
        if (added.length) state.queue.splice(state.queue.indexOf(id) + 1, 0, ...added);
      }
      $("loop").checked = !!state.loop;
      setupMedia();
      const pos = restored ? Number(state.position) || 0 : 0;
      load(id, pos);
      renderPlay();
      if (pos > 0) status("已記住上次聽到的位置，按播放即可繼續。");
      } catch (e) {
      if (articles.length === 0) {
        $("nowMeta").textContent = "暫時無法載入文章";
        status("請重新整理頁面再試一次。");
      }
      for (const id of ["playAll", "toggle", "prev", "next", "back"]) $(id).disabled = !current;
      console.error(e);
    }
  }
  init();
})();
