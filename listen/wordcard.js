window.createWordCards = function (api) {
  "use strict";
  const $ = id => document.getElementById(id);
  const dialog = $("wordCard"), savedDialog = $("savedDialog"), voice = $("wordAudio");
  const KEY = "eg_listen_saved_words_v1";
  let active = null, speechId = 0, savedResume = null;
  const SILENCE = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAAA";

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function keyOf(s) {
    return String(s || "").replace(/[’‘]/g, "'").toLowerCase()
      .replace(/^[ .,!?;:"“”()\[\]{}—–…-]+|[ .,!?;:"“”()\[\]{}—–…-]+$/g, "");
  }
  function getSaved() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(v) ? v.filter(x => x && typeof x.word === "string") : [];
    } catch (e) { return []; }
  }
  function putSaved(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); }
    catch (e) { $("wcSpeechStatus").textContent = "無法儲存收藏，請確認瀏覽器是否允許儲存資料。"; return false; }
    updateCount();
    return true;
  }
  function updateCount() { $("savedCount").textContent = String(getSaved().length); }
  function favKey(e) { return (e.lemma || e.word || "") + "|" + (e.pos || "") + "|" + (e.zh || ""); }
  function openDialog(d) {
    if (d.open) return;
    if (typeof d.showModal === "function") d.showModal();
    else d.setAttribute("open", "");
  }
  function closeDialog(d) {
    if (!d.open) return;
    if (typeof d.close === "function") d.close();
    else d.removeAttribute("open");
  }
  function stopSpeech() {
    speechId++;
    voice.onerror = null;
    try { voice.pause(); } catch (e) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  }
  function unlock() {
    try {
      voice.src = SILENCE;
      const p = voice.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }
  function pronounce(entry, slow) {
    stopSpeech();
    const id = speechId;
    let tried = false;
    $("wcSpeechStatus").textContent = "";
    const spoken = entry.word;
    function fallback() {
      if (id !== speechId || tried) return;
      tried = true;
      voice.onerror = null;
      try { voice.pause(); } catch (e) {}
      if (!("speechSynthesis" in window) || !window.SpeechSynthesisUtterance) {
        $("wcSpeechStatus").textContent = "這個瀏覽器暫時無法播放發音。";
        return;
      }
      try {
        const u = new SpeechSynthesisUtterance(spoken);
        u.lang = "en-US";
        u.rate = slow ? 0.6 : 0.95;
        const voices = window.speechSynthesis.getVoices() || [];
        const v = voices.find(x => x.lang === "en-US") || voices.find(x => /^en[-_]/i.test(x.lang));
        if (v) u.voice = v;
        u.onerror = ev => {
          if (id === speechId && ev.error !== "canceled" && ev.error !== "interrupted")
            $("wcSpeechStatus").textContent = "發音播放失敗，請再按一次發音按鈕。";
        };
        window.speechSynthesis.speak(u);
      } catch (e) {
        $("wcSpeechStatus").textContent = "發音播放失敗，請再按一次發音按鈕。";
      }
    }
    const src = slow ? (entry.slow || entry.audio) : entry.audio;
    if (!src) { fallback(); return; }
    try {
      voice.src = src;
      voice.defaultPlaybackRate = 1;
      voice.playbackRate = slow && !entry.slow ? 0.7 : 1;
      voice.onerror = fallback;
      const p = voice.play();
      if (p && p.catch) p.catch(err => {
        if (id !== speechId) return;
        if (err && err.name === "NotAllowedError") {
          $("wcSpeechStatus").textContent = "請按發音按鈕收聽。";
          return;
        }
        fallback();
      });
    } catch (e) { fallback(); }
  }

  function basic(item) {
    const key = keyOf(item.text);
    return {type: "basic", word: key || item.text, lemma: key || item.text};
  }
  function entryFor(data, item) {
    try {
      const idx = data.paragraphs[item.para][item.wi];
      const e = data.entries[idx];
      if (e && e.word === keyOf(item.text)) return e;
    } catch (_) {}
    return null;
  }
  function renderSavedButton() {
    if (!active) return;
    const k = favKey(active.entry);
    const saved = getSaved().some(x => x.key === k);
    $("wcSave").textContent = saved ? "⭐ 已收藏" : "☆ 收藏";
    $("wcSave").setAttribute("aria-pressed", String(saved));
  }
  function render() {
    const c = active, e = c.entry;
    $("wcWord").textContent = c.display;
    const meta = [];
    if (e.lemma) meta.push("原形：" + e.lemma);
    if (e.pos) meta.push(e.pos);
    else if (e.type === "function") meta.push("功能詞");
    $("wcMeta").textContent = meta.join(" · ");
    $("wcIpa").textContent = e.ipa || "";
    $("wcMeaningLabel").textContent = e.type === "detail" ? "本句中的意思" : "簡要說明";
    if (e.zh) $("wcZh").textContent = e.zh;
    else if (c.loading) $("wcZh").textContent = "正在載入單字說明…";
    else $("wcZh").textContent = "這個字暫時沒有詳細解釋，可以參考下方的段落翻譯。";
    const context = $("wcContext");
    context.replaceChildren();
    if (c.context) {
      c.context.forEach((w, i) => {
        if (i) context.append(document.createTextNode(" "));
        if (i === c.contextIndex) context.append(el("mark", "", w));
        else context.append(document.createTextNode(w));
      });
    }
    context.hidden = !c.context;
    const showTranslation = e.type !== "detail" && !!c.translation;
    $("wcContextZh").hidden = !showTranslation;
    $("wcContextZh").textContent = showTranslation ? c.translation : "";
    $("wcExampleBox").hidden = !(e.example && e.example_zh);
    $("wcExample").textContent = e.example || "";
    $("wcExampleZh").textContent = e.example_zh || "";
    $("wcPlayHere").hidden = !c.item || typeof c.item.start !== "number";
    renderSavedButton();
  }

  function open(item) {
    if (active) close({resume: false});
    const audio = api.audio;
    const wasPlaying = !audio.paused && !audio.ended;
    if (wasPlaying) audio.pause();
    const d = api.reader();
    const p = d.paragraphs[item.para];
    const words = p.en.trim().split(/\s+/);
    const ends = i => /[.!?]["'”’)]*$/.test(words[i]);
    let lo = item.wi, hi = item.wi;
    while (lo > 0 && !ends(lo - 1)) lo--;
    while (hi < words.length - 1 && !ends(hi)) hi++;
    const display = item.text.replace(/^[ .,!?;:"“”‘()\[\]{}—–…-]+|[ .,!?;:"“”’()\[\]{}—–…-]+$/g, "") || item.text;
    const ready = entryFor(api.data(), item);
    const sameSaved = null;
    active = {item, entry: ready || basic(item), display, resume: wasPlaying,
              article: api.current(), previousFocus: item.el, loading: !ready && !!api.promise(),
              context: words.slice(lo, hi + 1), contextIndex: item.wi - lo, translation: p.zh};
    const c = active;
    item.el.classList.add("looked-up");
    render();
    openDialog(dialog);
    dialog.scrollTop = 0;
    $("wcClose").focus({preventScroll: true});
    // Start audio during the tap itself so iOS allows playback.
    if (ready) pronounce(ready, false);
    else if (api.promise()) {
      const promise = api.promise();
      unlock();
      c.loading = true;
      render();
      promise.then(() => {
        if (active !== c) return;
        c.loading = false;
        c.entry = entryFor(api.data(), item) || basic(item);
        render();
        pronounce(c.entry, false);
      });
    } else pronounce(c.entry, false);
  }

  function openSaved(entry) {
    if (active) close({resume: false});
    const resume = savedResume || {playing: false};
    savedResume = null;
    closeDialog(savedDialog);
    active = {entry, display: entry.word, resume: resume.playing, article: resume.article || api.current(),
              previousFocus: $("showSaved"), loading: false, context: entry.context || null,
              contextIndex: entry.contextIndex, translation: ""};
    render();
    openDialog(dialog);
    dialog.scrollTop = 0;
    pronounce(entry, false);
  }

  function close(options = {}) {
    if (!active) return null;
    const c = active;
    active = null;
    stopSpeech();
    if (c.item && c.item.el) c.item.el.classList.remove("looked-up");
    closeDialog(dialog);
    if (c.previousFocus && document.contains(c.previousFocus)) {
      try { c.previousFocus.focus({preventScroll: true}); } catch (_) {}
    }
    if (options.resume !== false && c.resume && api.current() === c.article) api.play();
    return c;
  }

  $("wcClose").addEventListener("click", () => close());
  dialog.addEventListener("cancel", e => { e.preventDefault(); close(); });
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });
  $("wcNormal").addEventListener("click", () => { if (active) pronounce(active.entry, false); });
  $("wcSlow").addEventListener("click", () => { if (active) pronounce(active.entry, true); });
  $("wcPlayHere").addEventListener("click", () => {
    if (!active || !active.item) return;
    const c = close({resume: false});
    if (api.current() === c.article) api.jump(c.item.start);
  });
  $("wcSave").addEventListener("click", () => {
    if (!active || active.loading) return;
    const e = active.entry, list = getSaved(), k = favKey(e);
    const i = list.findIndex(x => x.key === k);
    if (i >= 0) list.splice(i, 1);
    else list.unshift({key: k, word: e.word, lemma: e.lemma || e.word, ipa: e.ipa || "",
      pos: e.pos || "", zh: e.zh || "", example: e.example || "", example_zh: e.example_zh || "",
      type: e.type, audio: e.audio || null, slow: e.slow || null, speak: e.speak || null,
      context: active.context, contextIndex: active.contextIndex});
    putSaved(list);
    renderSavedButton();
  });

  function renderList() {
    const ul = $("savedList"); ul.replaceChildren();
    const list = getSaved();
    if (!list.length) {
      ul.append(el("li", "hint", "還沒有收藏的單字。點選文章中的英文字，再按「收藏」即可加入。"));
      return;
    }
    for (const e of list) {
      const li = el("li", "savedItem");
      const b = el("button", "savedOpen");
      b.type = "button";
      const title = el("b", "", e.word); title.lang = "en";
      b.append(title, el("span", "", "  " + (e.ipa ? e.ipa + "  " : "") + (e.zh || "")));
      b.addEventListener("click", () => openSaved(e));
      const del = el("button", "savedDelete", "刪除");
      del.type = "button";
      del.setAttribute("aria-label", "刪除收藏：" + e.word);
      del.addEventListener("click", () => {
        putSaved(getSaved().filter(x => x.key !== e.key));
        renderList();
      });
      li.append(b, del); ul.append(li);
    }
  }
  $("showSaved").addEventListener("click", () => {
    const playing = !api.audio.paused && !api.audio.ended;
    if (playing) api.audio.pause();
    savedResume = {playing, article: api.current()};
    renderList();
    openDialog(savedDialog);
  });
  function closeSaved(options = {}) {
    if (!savedDialog.open) return;
    closeDialog(savedDialog);
    const r = savedResume; savedResume = null;
    if (options.resume !== false && r && r.playing && api.current() === r.article) api.play();
  }
  $("savedClose").addEventListener("click", () => closeSaved());
  savedDialog.addEventListener("cancel", e => { e.preventDefault(); closeSaved(); });
  savedDialog.addEventListener("click", e => {
    if (e.target !== savedDialog) return;
    const r = savedDialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeSaved();
  });
  window.addEventListener("storage", e => { if (e.key === KEY) { updateCount(); renderSavedButton(); } });
  updateCount();

  return {
    open, close,
    isOpen: () => !!active || savedDialog.open,
    cancelResume() {
      if (active) active.resume = false;
      if (savedResume) savedResume.playing = false;
    },
    dismissAll() {
      close({resume: false});
      closeSaved({resume: false});
    }
  };
};
