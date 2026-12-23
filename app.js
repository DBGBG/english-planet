/* 英语小星球 · 应用逻辑
 * 纯原生 JavaScript，无第三方依赖，可离线运行。
 * 学习记录只保存在本机浏览器的 localStorage 中。
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'english-planet-v1';
  const DAY_MS = 86400000;
  const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const STAGE_MAP = Object.fromEntries(STAGES.map((s) => [s.id, s]));
  const UNIT_MAP = Object.fromEntries(UNITS.map((u) => [u.id, u]));
  const TOTAL_WORDS = UNITS.reduce((sum, u) => sum + u.words.length, 0);
  const LETTER_UNITS = UNITS.filter((u) => u.kind === 'letters');
  const LETTER_TOTAL = LETTER_UNITS.reduce((sum, u) => sum + u.words.length, 0);
  const PHONICS_UNITS = UNITS.filter((u) => u.kind === 'phonics');
  const PHONICS_TOTAL = PHONICS_UNITS.reduce((sum, u) => sum + u.words.length, 0);
  const WORD_TOTAL = TOTAL_WORDS - LETTER_TOTAL - PHONICS_TOTAL;
  const WORD_MAP = {};
  UNITS.forEach((u) => u.words.forEach((w) => { WORD_MAP[`${u.id}:${w.id}`] = w; }));

  const COLORS_CONFETTI = ['#FFD75E', '#FF7B6B', '#6C63FF', '#35C97A', '#3B9EFF', '#FF7FB6', '#9B6BFF', '#FF9F43'];
  /* 语音识别偶尔会把同音词写出来，这里按“听起来对”放行 */
  const SPEECH_ALTS = {
    one: ['won', '1'], two: ['to', 'too', '2'], three: ['3'], four: ['for', 'fore', '4'],
    five: ['5'], six: ['6'], seven: ['7'], eight: ['ate', '8'], nine: ['9'], ten: ['10'],
    red: ['read'], blue: ['blew'], pear: ['pair', 'pare'], eye: ['i'], see: ['sea'], sun: ['son'], six: ['sicks']
  };
  /* 读字母时，语音识别常把字母名写成同音词，按字母逐个放宽 */
  const LETTER_SPEECH_ALTS = {
    A: ['ay', 'eh', 'ey'], B: ['be', 'bee'], C: ['see', 'sea'], D: ['dee'],
    E: ['ee'], F: ['ef', 'eff'], G: ['gee'], H: ['aitch', 'haitch'],
    I: ['eye', 'ai', 'aye'], J: ['jay'], K: ['kay'], L: ['el', 'ell'],
    M: ['em'], N: ['en'], O: ['oh'], P: ['pea', 'pee'], Q: ['cue', 'queue'],
    R: ['are', 'ar'], S: ['ess'], T: ['tea', 'tee'], U: ['you', 'yu', 'ew'],
    V: ['vee'], W: ['double u', 'double you', 'double-u'], X: ['ex'],
    Y: ['why', 'wye'], Z: ['zee', 'zed']
  };

  const isLetterWord = (word) => !!word && word.kind === 'letter';
  const isLetterUnit = (unit) => !!unit && unit.kind === 'letters';
  const isPhonicsWord = (word) => !!word && word.kind === 'phonics';
  const isPhonicsUnit = (unit) => !!unit && unit.kind === 'phonics';
  const stageDesc = (unit, stage) => {
    if (isLetterUnit(unit)) {
      switch (stage.id) {
        case 'learn': return '听发音，认大小写和字母音';
        case 'listen': return '听发音，选字母';
        case 'match': return '字母和例词配对';
        case 'speak': return '大声跟读，勇敢开口';
        default: return stage.desc;
      }
    }
    if (isPhonicsUnit(unit)) {
      switch (stage.id) {
        case 'learn': return '听发音，拼一拼 CVC 词';
        case 'listen': return '听发音，选拼读词';
        case 'match': return '拼读词和图片配对';
        case 'speak': return '大声拼读，勇敢开口';
        default: return stage.desc;
      }
    }
    return stage.desc;
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function chunk(list, size) {
    const out = [];
    for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
    return out;
  }
  const pad2 = (n) => String(n).padStart(2, '0');
  const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const todayKey = () => dateKey(new Date());
  function addDays(date, delta) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta);
  }
  const wordOf = (unitId, wordId) => WORD_MAP[`${unitId}:${wordId}`];

  /* =====================================================
     学习状态
     ===================================================== */
  function emptyUnitProgress() {
    const stages = {};
    STAGES.forEach((st) => { stages[st.id] = false; });
    return { stages, best: { listen: 0, match: 0 }, bestStars: 0, lastPlayed: 0, dialogueDone: false };
  }

  function defaultState() {
    const units = {};
    UNITS.forEach((u) => { units[u.id] = emptyUnitProgress(); });
    return {
      version: 1,
      childName: '小小探险家',
      stars: 0,
      units,
      daily: {},
      goalDays: [],
      bonus: {},
      settings: { dailyGoal: 1, rate: 'normal', sound: true, voiceURI: '' },
      createdAt: Date.now()
    };
  }

  function normalizeState(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== 'object') return base;
    const s = {
      ...base,
      ...raw,
      settings: { ...base.settings, ...(raw.settings && typeof raw.settings === 'object' ? raw.settings : {}) },
      units: {},
      daily: {},
      goalDays: Array.isArray(raw.goalDays) ? raw.goalDays.filter((x) => typeof x === 'string') : [],
      bonus: raw.bonus && typeof raw.bonus === 'object' ? { ...raw.bonus } : {}
    };
    s.stars = Math.max(0, Number(s.stars) || 0);
    s.childName = String(s.childName || '').trim().slice(0, 12) || base.childName;
    s.settings.dailyGoal = [1, 2, 3].includes(Number(s.settings.dailyGoal)) ? Number(s.settings.dailyGoal) : 1;
    s.settings.rate = s.settings.rate === 'slow' ? 'slow' : 'normal';
    s.settings.sound = s.settings.sound !== false;
    s.settings.voiceURI = typeof s.settings.voiceURI === 'string' ? s.settings.voiceURI : '';

    UNITS.forEach((u) => {
      const rawU = raw.units && raw.units[u.id] && typeof raw.units[u.id] === 'object' ? raw.units[u.id] : {};
      const n = u.words.length;
      const stages = {};
      STAGES.forEach((st) => { stages[st.id] = !!(rawU.stages && rawU.stages[st.id]); });
      const best = {
        listen: Math.min(n, Math.max(0, Number(rawU.best && rawU.best.listen) || 0)),
        match: Math.min(n, Math.max(0, Number(rawU.best && rawU.best.match) || 0))
      };
      let bestStars = Math.min(3, Math.max(0, Number(rawU.bestStars) || 0));
      if (bestStars > 0 && !STAGES.every((st) => stages[st.id])) bestStars = 0;
      s.units[u.id] = { stages, best, bestStars, lastPlayed: Number(rawU.lastPlayed) || 0, dialogueDone: !!rawU.dialogueDone };
    });

    if (raw.daily && typeof raw.daily === 'object') {
      Object.entries(raw.daily).forEach(([key, val]) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(key) && val && typeof val === 'object') {
          s.daily[key] = { sessions: Math.max(0, Number(val.sessions) || 0), stars: Math.max(0, Number(val.stars) || 0) };
        }
      });
    }
    return s;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? normalizeState(JSON.parse(raw)) : defaultState();
    } catch (err) {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* 隐私模式或空间不足时静默降级 */ }
  }

  function ensureDaily(key = todayKey()) {
    if (!state.daily[key]) state.daily[key] = { sessions: 0, stars: 0 };
    return state.daily[key];
  }

  function pruneDaily() {
    const cutoff = dateKey(addDays(new Date(), -60));
    Object.keys(state.daily).forEach((key) => { if (key < cutoff) delete state.daily[key]; });
  }

  function stageDoneCount(unitId) {
    const us = state.units[unitId];
    return us ? STAGES.filter((s) => us.stages[s.id]).length : 0;
  }
  function isUnitComplete(unitId) { return stageDoneCount(unitId) === STAGES.length; }

  function getStreak() {
    const goals = new Set(state.goalDays);
    let cursor = new Date();
    if (!goals.has(dateKey(cursor))) cursor = addDays(cursor, -1);
    let streak = 0;
    while (goals.has(dateKey(cursor))) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }
    return streak;
  }

  function isGoalMetToday() {
    const key = todayKey();
    return state.goalDays.includes(key) || ensureDaily(key).sessions >= state.settings.dailyGoal;
  }

  /* 今日探险次数达到目标时，标记日期并额外奖励 3 颗星（每天只奖励一次） */
  function markGoalIfNeeded() {
    const key = todayKey();
    const day = ensureDaily(key);
    if (!state.goalDays.includes(key) && day.sessions >= state.settings.dailyGoal) {
      state.goalDays.push(key);
      state.stars += 3;
      day.stars += 3;
      if (state.goalDays.length > 420) state.goalDays = state.goalDays.slice(-420);
      return true;
    }
    return false;
  }

  function computeRawMastery(unitId) {
    const us = state.units[unitId];
    if (!us || !STAGES.every((s) => us.stages[s.id])) return 0;
    const total = UNIT_MAP[unitId].words.length * 2;
    const correct = (us.best.listen || 0) + (us.best.match || 0);
    const ratio = total ? correct / total : 0;
    if (ratio >= 0.9) return 3;
    if (ratio >= 0.7) return 2;
    return 1;
  }

  function nextIncompleteStage(unitId, afterStage = null) {
    const us = state.units[unitId];
    if (!us) return null;
    if (!afterStage) {
      const first = STAGES.find((s) => !us.stages[s.id]);
      return first ? first.id : null;
    }
    const idx = STAGES.findIndex((s) => s.id === afterStage);
    for (let step = 1; step < STAGES.length; step++) {
      const st = STAGES[(idx + step) % STAGES.length];
      if (!us.stages[st.id]) return st.id;
    }
    return null;
  }

  function getRecommended() {
    const incomplete = UNITS.filter((u) => !isUnitComplete(u.id));
    let unit;
    let stage;
    let allDone = false;
    if (incomplete.length) {
      const started = incomplete
        .filter((u) => stageDoneCount(u.id) > 0)
        .sort((a, b) => state.units[b.id].lastPlayed - state.units[a.id].lastPlayed);
      unit = started[0] || incomplete[0];
      stage = nextIncompleteStage(unit.id) || 'learn';
    } else {
      allDone = true;
      const recent = UNITS.slice().sort((a, b) => state.units[b.id].lastPlayed - state.units[a.id].lastPlayed);
      unit = recent[0] || UNITS[0];
      stage = 'learn';
    }
    const hasProgress = UNITS.some((u) => stageDoneCount(u.id) > 0);
    return { unit, stage, allDone, hasProgress };
  }

  function dialogueDoneCount() {
    return UNITS.filter((u) => state.units[u.id] && state.units[u.id].dialogueDone).length;
  }

  /* 徽章：满足条件时发放并返回新解锁的徽章 */
  function bonusUnlocked(id) {
    switch (id) {
      case 'alphabet': return LETTER_UNITS.length > 0 && LETTER_UNITS.every((u) => isUnitComplete(u.id));
      case 'phonics': return PHONICS_UNITS.length > 0 && PHONICS_UNITS.every((u) => isUnitComplete(u.id));
      case 'dialogues': return dialogueDoneCount() >= 5;
      case 'first-day': return state.goalDays.length > 0;
      case 'speaker': return UNITS.some((u) => state.units[u.id].stages.speak);
      case 'streak3': return getStreak() >= 3;
      case 'perfect': return UNITS.some((u) => state.units[u.id].bestStars >= 3);
      default: return false;
    }
  }
  function evaluateBonuses() {
    const newly = [];
    BONUS_STICKERS.forEach((b) => {
      if (!state.bonus[b.id] && bonusUnlocked(b.id)) {
        state.bonus[b.id] = Date.now();
        newly.push({ id: b.id, emoji: b.emoji, name: b.name, desc: b.desc, type: 'bonus' });
      }
    });
    return newly;
  }
  function getUnitSticker(unit) {
    return { id: `unit-${unit.id}`, emoji: unit.sticker, name: unit.stickerName, desc: `点亮「${unit.name}」全部 4 关`, type: 'unit' };
  }
  function getStickerCount() {
    let count = BONUS_STICKERS.filter((b) => !!state.bonus[b.id]).length;
    UNITS.forEach((u) => { if (isUnitComplete(u.id)) count += 1; });
    return count;
  }

  /* =====================================================
     浏览器能力：朗读、音效、彩纸、提示
     ===================================================== */
  const speech = {
    supported: typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined',
    getVoices() {
      if (!this.supported) return [];
      try { return window.speechSynthesis.getVoices() || []; } catch (err) { return []; }
    },
    getEnglishVoices() {
      return this.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang || ''));
    },
    pickEnglishVoice(preferredURI) {
      const voices = this.getVoices();
      const wanted = preferredURI !== undefined ? preferredURI : state.settings.voiceURI;
      if (wanted) {
        const found = voices.find((v) => v.voiceURI === wanted);
        if (found) return found;
      }
      const english = this.getEnglishVoices();
      return english.find((v) => /^en-US/i.test(v.lang) && /natural|online|google|zira|aria|jenny|guy|samantha/i.test(v.name))
        || english.find((v) => /^en-US/i.test(v.lang))
        || english[0]
        || null;
    },
    speak(text, opts = {}) {
      if (!this.supported) {
        showToast('这个浏览器暂时不能朗读，换用 Chrome 或 Edge 试试吧', '🔈');
        return false;
      }
      const { lang = 'en-US', rate = null, voiceURI = undefined, pitch = 1.08, onend = null } = opts;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(String(text));
        if (typeof onend === 'function') {
          let finished = false;
          const done = () => { if (finished) return; finished = true; onend(); };
          utter.onend = done;
          utter.onerror = done;
        }
        if (lang.startsWith('en')) {
          const voice = this.pickEnglishVoice(voiceURI);
          if (voice) { utter.voice = voice; utter.lang = voice.lang || 'en-US'; } else { utter.lang = 'en-US'; }
          utter.rate = rate != null ? rate : (state.settings.rate === 'slow' ? 0.72 : 0.92);
          utter.pitch = pitch;
        } else {
          const zh = this.getVoices().find((v) => /^zh/i.test(v.lang));
          if (zh) utter.voice = zh;
          utter.lang = 'zh-CN';
          utter.rate = 0.95;
        }
        window.speechSynthesis.speak(utter);
        return true;
      } catch (err) {
        return false;
      }
    },
    stop() {
      if (!this.supported) return;
      try { window.speechSynthesis.cancel(); } catch (err) { /* ignore */ }
    }
  };

  const sfx = {
    ctx: null,
    ensure() {
      if (!state.settings.sound) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        if (!this.ctx) this.ctx = new AC();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return this.ctx;
      } catch (err) { return null; }
    },
    tone(freq, delay, dur, type = 'sine', vol = 0.07, endFreq = null) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
    },
    correct() {
      this.tone(659.25, 0, 0.14, 'sine', 0.08);
      this.tone(880, 0.08, 0.18, 'sine', 0.08);
      this.tone(1318.5, 0.17, 0.22, 'triangle', 0.045);
    },
    wrong() { this.tone(392, 0, 0.16, 'sine', 0.05, 311.13); },
    star() { [784, 987.77, 1174.66].forEach((f, i) => this.tone(f, i * 0.055, 0.16, 'triangle', 0.06)); },
    finish() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => this.tone(f, i * 0.1, 0.28, 'triangle', 0.065));
      this.tone(261.63, 0, 0.55, 'sine', 0.045);
    },
    click() { this.tone(680, 0, 0.045, 'sine', 0.03); }
  };

  function showToast(message, icon = '💡') {
    const root = $('#toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span class="toast-ico" aria-hidden="true">${esc(icon)}</span><span>${esc(message)}</span>`;
    root.appendChild(el);
    while (root.children.length > 3) root.firstElementChild.remove();
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 280);
    }, 2600);
  }

  function launchConfetti(count = 72) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = $('#confetti-root');
    if (!root) return;
    root.innerHTML = '';
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      const round = Math.random() < 0.35;
      const w = 7 + Math.random() * 8;
      const h = round ? w : 10 + Math.random() * 10;
      piece.style.setProperty('--x', `${(Math.random() * 100).toFixed(1)}vw`);
      piece.style.setProperty('--w', `${w.toFixed(1)}px`);
      piece.style.setProperty('--h', `${h.toFixed(1)}px`);
      piece.style.setProperty('--c', COLORS_CONFETTI[Math.floor(Math.random() * COLORS_CONFETTI.length)]);
      piece.style.setProperty('--r', round ? '50%' : '3px');
      piece.style.setProperty('--dur', `${(2.4 + Math.random() * 1.4).toFixed(2)}s`);
      piece.style.setProperty('--delay', `${(Math.random() * 0.45).toFixed(2)}s`);
      piece.style.setProperty('--drift', `${(Math.random() * 220 - 110).toFixed(0)}px`);
      piece.style.setProperty('--spin', `${(Math.random() * 900 - 450).toFixed(0)}deg`);
      frag.appendChild(piece);
    }
    root.appendChild(frag);
    setTimeout(() => { root.innerHTML = ''; }, 4400);
  }

  function clearConfetti() {
    const root = $('#confetti-root');
    if (root) root.innerHTML = '';
  }

  function wordVisual(word, size = 'xl', mode = '') {
    if (isLetterWord(word)) {
      if (mode === 'example') {
        return `<span class="word-emoji ${size}" aria-hidden="true">${esc(word.emoji || '⭐')}</span>`;
      }
      return `<span class="word-letter ${size}" style="--letter-color:${esc(word.color || '#5B54E8')}" aria-hidden="true"><span class="wl-up">${esc(word.en)}</span><span class="wl-low">${esc(word.lower || String(word.en).toLowerCase())}</span></span>`;
    }
    if (word.visual === 'swatch') {
      return `<span class="word-swatch ${size}" style="--swatch:${esc(word.color)}" aria-hidden="true"></span>`;
    }
    if (word.visual === 'number') {
      return `<span class="word-number ${size}" style="--num-color:${esc(word.color)}" aria-hidden="true">${esc(word.num)}</span>`;
    }
    return `<span class="word-emoji ${size}" aria-hidden="true">${esc(word.emoji || '⭐')}</span>`;
  }

  /* 字母显示成大小写一对：标题用 A a，语音只读字母本身 */
  function wordHeading(word) {
    return isLetterWord(word) ? `${word.en} ${word.lower || String(word.en).toLowerCase()}` : word.en;
  }
  function wordHeadingHTML(word) {
    if (isLetterWord(word)) {
      return `<span class="wh-up">${esc(word.en)}</span><span class="wh-low">${esc(word.lower || String(word.en).toLowerCase())}</span>`;
    }
    return esc(word.en);
  }
  function exampleBoxHTML(word) {
    if (!isLetterWord(word)) return '';
    return `
      <button type="button" class="example-box" data-action="speak-example" aria-label="听例词：${esc(word.exampleEn)}">
        <span class="example-emoji" aria-hidden="true">${esc(word.emoji || '⭐')}</span>
        <span class="example-text"><strong>${esc(word.exampleEn)}</strong><small>${esc(word.exampleZh)}</small></span>
        <span class="sentence-play" aria-hidden="true">▶</span>
      </button>`;
  }

  /* 字母名和字母音分开呈现：字母名是 A /eɪ/，字母音是它在例词里的发音 /æ/ */
  function letterSoundBoxHTML(word) {
    if (!isLetterWord(word)) return '';
    const low = word.lower || String(word.en).toLowerCase();
    return `
      <div class="letter-sounds" aria-label="字母名 ${esc(word.en)} ${esc(word.phonetic)}，字母音 ${esc(word.sound || '')}">
        <div class="ls-pill is-name"><small>字母名</small><strong>${esc(word.en)}</strong><span>${esc(word.phonetic)}</span></div>
        <button type="button" class="ls-pill is-sound" data-action="speak-example" aria-label="听例词 ${esc(word.exampleEn)}，字母音 ${esc(word.sound || '')}">
          <small>字母音</small><strong>${esc(low)}</strong><span>${esc(word.sound || '')}</span><em aria-hidden="true">🔊 ${esc(word.exampleEn)}</em>
        </button>
      </div>`;
  }

  function wordChunksHTML(word) {
    if (!isPhonicsWord(word)) return '';
    return `<span class="chunk-onset">${esc(word.onset || '')}</span><span class="chunk-rime">${esc(word.rime || '')}</span>`;
  }

  function wordLabelHTML(word) {
    return isPhonicsWord(word) ? wordChunksHTML(word) : esc(wordHeading(word));
  }

  /* 拼读拆解：彩色字母块 + 每个字母对应的音 + 整词慢读 */
  function phonicsBoxHTML(word) {
    if (!isPhonicsWord(word)) return '';
    const chars = String(word.en).split('');
    const onsetLen = String(word.onset || '').length;
    const phonemes = Array.isArray(word.phonemes) ? word.phonemes : [];
    const tiles = chars.map((ch, i) => {
      const isOnset = i < onsetLen;
      return `
        <span class="ph-tile ${isOnset ? 'is-onset' : 'is-rime'}">
          <b>${esc(ch)}</b>
          <small>${esc(phonemes[i] || '')}</small>
        </span>`;
    }).join('');
    return `
      <div class="phonics-box" aria-label="${esc(word.onset)} 加 ${esc(word.rime)} 拼成 ${esc(word.en)}">
        <div class="phonics-tiles">${tiles}</div>
        <div class="phonics-eq">
          <span class="ph-eq" aria-hidden="true">=</span>
          <span class="ph-result"><strong>${esc(word.en)}</strong><small>${esc(word.zh)}</small></span>
          <button type="button" class="ph-slow-btn" data-action="speak-slow" aria-label="慢慢读 ${esc(word.en)}"><span aria-hidden="true">🐢</span> 慢慢读</button>
        </div>
      </div>`;
  }

  /* 运行期状态 */
  const app = { view: 'home', modal: null, lesson: null, result: null, enter: false };
  const dialoguePlayer = { token: 0, active: false, unitId: null, timer: null };
  let activeRecognition = null;

  /* =====================================================
     顶部页面：导航、首页
     ===================================================== */
  function getGreeting() {
    const h = new Date().getHours();
    if (h < 5) return '晚上好';
    if (h < 11) return '早上好';
    if (h < 13) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  }

  function renderHeader(active) {
    const streak = getStreak();
    const initial = esc(Array.from(state.childName.trim() || '小')[0]);
    const nav = [
      ['home', '🗺️', '探险地图'],
      ['stickers', '🎖️', '贴纸册'],
      ['parent', '👪', '家长中心']
    ];
    return `
      <header class="site-header">
        <div class="container header-inner">
          <button class="brand" data-action="go-home" aria-label="英语小星球，回到首页">
            <svg class="brand-mark" viewBox="0 0 240 240" aria-hidden="true"><use href="#bobo"></use></svg>
            <span class="brand-text">
              <span class="brand-name">英语小星球</span>
              <span class="brand-tag">快乐启蒙 · 每天 10 分钟</span>
            </span>
          </button>
          <nav class="main-nav" aria-label="主导航">
            ${nav.map(([view, icon, label]) => `<button class="nav-link ${active === view ? 'is-active' : ''}" data-action="nav" data-view="${view}" ${active === view ? 'aria-current="page"' : ''}><span aria-hidden="true">${icon}</span>${label}</button>`).join('')}
          </nav>
          <div class="header-stats">
            <span class="stat-pill streak" title="连续达成每日目标的天数"><span class="stat-ico" aria-hidden="true">🔥</span><b>${streak}</b> 天</span>
            <span class="stat-pill stars" title="我的星星"><span class="stat-ico" aria-hidden="true">⭐</span><b>${state.stars}</b></span>
            <button class="avatar-btn" data-action="nav" data-view="parent" aria-label="打开家长中心" title="家长中心">${initial}</button>
          </div>
        </div>
      </header>`;
  }

  function renderBottomNav(active) {
    const nav = [
      ['home', '🗺️', '探险地图'],
      ['stickers', '🎖️', '贴纸册'],
      ['parent', '👪', '家长中心']
    ];
    return `
      <nav class="bottom-nav" aria-label="底部导航">
        ${nav.map(([view, icon, label]) => `<button class="bottom-link ${active === view ? 'is-active' : ''}" data-action="nav" data-view="${view}" ${active === view ? 'aria-current="page"' : ''}><span class="ico" aria-hidden="true">${icon}</span>${label}</button>`).join('')}
      </nav>`;
  }

  function renderWeekCard() {
    const goals = new Set(state.goalDays);
    const cells = [];
    for (let offset = -6; offset <= 0; offset++) {
      const d = addDays(new Date(), offset);
      const key = dateKey(d);
      const met = goals.has(key);
      const day = state.daily[key] || { sessions: 0 };
      const isToday = offset === 0;
      const bubbleContent = met ? '⭐' : (day.sessions > 0 ? `<span style="font-size:13px">${day.sessions}</span>` : '');
      const stateText = met ? '已达成' : (day.sessions > 0 ? `${day.sessions} 次` : '—');
      cells.push(`
        <div class="week-day ${met ? 'is-done' : ''} ${isToday ? 'is-today' : ''}">
          <span class="day-label">${isToday ? '今天' : WEEKDAYS[d.getDay()]}</span>
          <div class="day-bubble" aria-label="${key} ${met ? '已达成目标' : day.sessions > 0 ? `完成 ${day.sessions} 次探险` : '还没有探险'}">${bubbleContent}</div>
          <span class="day-count">${stateText}</span>
        </div>`);
    }
    const streak = getStreak();
    const goal = state.settings.dailyGoal;
    let note;
    if (streak > 0) {
      note = isGoalMetToday()
        ? `连续坚持 ${streak} 天啦，今天也稳稳达成！`
        : `已经连续坚持 ${streak} 天，今天完成目标就能把火苗续上！`;
    } else {
      note = goal === 1 ? '今天完成 1 次小探险，就能点亮第一颗坚持星！' : `今天完成 ${goal} 次小探险，就能点亮第一颗坚持星！`;
    }
    return `
      <section class="card week-card" aria-label="最近 7 天探险日历">
        <div class="section-row">
          <div><p class="eyebrow dark">探险日历</p><h2>最近 7 天</h2></div>
          <span class="streak-badge">🔥 连续坚持 ${streak} 天</span>
        </div>
        <div class="week-strip">${cells.join('')}</div>
        <p class="week-note">${esc(note)}</p>
      </section>`;
  }

  function renderUnitCard(unit) {
    const us = state.units[unit.id];
    const done = stageDoneCount(unit.id);
    const complete = done === STAGES.length;
    const buttonLabel = complete ? '再玩一次' : done > 0 ? '继续探险' : '开始探险';
    const style = `--u-color:${unit.color};--u-dark:${unit.dark};--u-soft:${unit.soft};--u-border:${unit.border}`;
    return `
      <article class="unit-card ${complete ? 'is-complete' : ''}" style="${style}">
        <div class="unit-card-top">
          <div class="unit-icon-wrap">
            <span class="unit-icon" role="img" aria-label="${esc(unit.name)}">${unit.icon}</span>
            ${complete ? '<span class="unit-done-badge" title="已点亮">✓</span>' : ''}
          </div>
          <div class="unit-stars" aria-label="掌握度 ${us.bestStars} / 3 颗星">
            ${[1, 2, 3].map((i) => `<span class="mini-star ${i <= us.bestStars ? 'on' : ''}" aria-hidden="true">★</span>`).join('')}
          </div>
        </div>
        <div class="unit-title-row"><h3>${esc(unit.name)}</h3><span class="unit-en">${esc(unit.en)}</span></div>
        <p class="unit-blurb">${esc(unit.blurb)}</p>
        <div class="unit-progress">
          <div class="unit-dots" aria-hidden="true">${STAGES.map((s) => `<span class="unit-step ${us.stages[s.id] ? 'done' : ''}" title="${s.name}">${us.stages[s.id] ? '✓' : s.icon}</span>`).join('')}</div>
          <span class="unit-meta">${done}/4 关</span>
        </div>
        <div class="unit-bar" aria-hidden="true"><span style="width:${done / STAGES.length * 100}%"></span></div>
        <button class="unit-btn" data-action="open-unit" data-unit="${unit.id}" aria-label="${buttonLabel}：${esc(unit.name)}">${buttonLabel} <span aria-hidden="true">→</span></button>
      </article>`;
  }

  function renderHome() {
    const rec = getRecommended();
    const goal = state.settings.dailyGoal;
    const day = ensureDaily();
    const sessions = day.sessions;
    const goalMet = isGoalMetToday();
    const goalPct = goalMet ? 100 : Math.min(100, Math.round(sessions / goal * 100));
    const streak = getStreak();
    const tip = TIPS[Math.floor(Date.now() / DAY_MS) % TIPS.length];
    const stickerCount = getStickerCount();
    const totalStickers = UNITS.length + BONUS_STICKERS.length;
    const ctaText = rec.allDone ? '再去复习' : rec.hasProgress ? '继续探险' : '开始探险';
    const ctaSub = rec.allDone
      ? `所有星球都点亮啦，今天复习：${rec.unit.name} · ${STAGE_MAP[rec.stage].name}`
      : `${rec.hasProgress ? '下一站' : '第一站'}：${rec.unit.name} · ${STAGE_MAP[rec.stage].name}`;
    const left = Math.max(0, goal - sessions);
    let goalNote;
    if (goalMet) goalNote = `今天已经探险 ${sessions} 次啦，真了不起！`;
    else if (left <= 1) goalNote = '再完成 1 次小探险，就能达成今天的目标啦！';
    else goalNote = `再完成 ${left} 次小探险，就能达成今天的目标啦！`;
    const greeting = getGreeting();
    const entering = app.enter ? 'screen-enter' : '';
    return `
      <div class="top-shell" data-view="home">
        ${renderHeader('home')}
        <main id="main" class="container page ${entering}">
          <section class="hero" aria-labelledby="hero-title">
            <div class="hero-copy">
              <p class="eyebrow">✨ 今日探险任务</p>
              <h1 id="hero-title">${greeting}，${esc(state.childName)}！</h1>
              <p class="hero-lead">${goalMet ? '今天的小目标已经达成，给自己鼓鼓掌吧！' : '和啵啵一起，把英语玩起来！'}</p>
              <p class="hero-desc">每天 10 分钟，听一听、拼一拼、连一连、演一演、说一说。没有考试，也没有倒计时，只有一步一步的小惊喜。</p>
              <div class="goal-box ${goalMet ? 'is-done' : ''}">
                <div class="goal-top"><span>今日目标</span><strong>${goalMet ? '已达成 ✓' : `${Math.min(sessions, goal)} / ${goal} 次探险`}</strong></div>
                <div class="goal-track" role="progressbar" aria-label="今日目标进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${goalPct}"><div class="goal-fill" style="width:${goalPct}%"></div></div>
                <p>${esc(goalNote)}</p>
              </div>
              <div class="hero-actions">
                <button class="btn btn-sun btn-lg btn-hero" data-action="quick-start" data-unit="${rec.unit.id}" data-stage="${rec.stage}">
                  <span class="btn-hero-main"><span aria-hidden="true">${rec.allDone ? '🔄' : '▶'}</span>${ctaText}</span>
                  <small>${esc(ctaSub)}</small>
                </button>
                <button class="btn btn-ghost btn-lg" data-action="nav" data-view="stickers"><span aria-hidden="true">🎖️</span> 贴纸册 ${stickerCount}/${totalStickers}</button>
              </div>
            </div>
            <div class="hero-art" aria-hidden="true">
              <span class="hero-spark s1">✦</span>
              <span class="hero-spark s2">✦</span>
              <span class="hero-spark s3">✧</span>
              <div class="hero-orbit"></div>
              <svg class="hero-mascot" viewBox="0 0 240 240"><use href="#bobo"></use></svg>
              <div class="hero-bubble">Hi! 今天也要开心说英语哦～</div>
            </div>
          </section>

          <div class="home-extras">
            ${renderWeekCard()}
            <section class="card tip-card" aria-label="啵啵的小提醒">
              <div class="tip-art" aria-hidden="true">💡</div>
              <div>
                <p class="eyebrow dark">啵啵的小提醒</p>
                <h2>${esc(tip.title)}</h2>
                <p>${esc(tip.body)}</p>
              </div>
            </section>
          </div>

          <section class="units-section" aria-labelledby="units-title">
            <div class="section-heading">
              <div><p class="eyebrow dark">学习地图</p><h2 id="units-title">选一颗星球，开始探险</h2></div>
              <p class="section-sub">${UNITS.length} 颗主题星球 · ${LETTER_TOTAL} 个字母 + ${PHONICS_TOTAL} 个拼读词 + ${WORD_TOTAL} 个常用词</p>
            </div>
            <div class="unit-grid">${UNITS.map(renderUnitCard).join('')}</div>
          </section>
        </main>
        ${renderBottomNav('home')}
      </div>`;
  }

  /* =====================================================
     贴纸册
     ===================================================== */
  function renderStickerCard(s) {
    return `
      <button class="sticker-card ${s.unlocked ? 'is-unlocked' : 'is-locked'}" style="--s-color:${s.color};--s-soft:${s.soft};--s-dark:${s.dark}"
        data-action="${s.unlocked ? 'play-sticker' : 'locked-sticker'}"
        ${s.unlocked ? '' : `data-locked-msg="${esc(s.lockedMsg)}"`}
        aria-label="${esc(s.name)}，${s.unlocked ? '已解锁' : `未解锁。${esc(s.unlockedHint)}`}">
        <span class="sticker-disc">
          <span class="sticker-emoji" aria-hidden="true">${s.emoji}</span>
          ${s.unlocked ? '' : '<span class="sticker-lock" aria-hidden="true">🔒</span>'}
        </span>
        <span class="sticker-name">${esc(s.name)}</span>
        <span class="sticker-desc">${esc(s.descText)}</span>
        <span class="sticker-state">${s.unlocked ? '已收集 ✓' : '未解锁'}</span>
      </button>`;
  }

  function renderStickers() {
    const unlocked = getStickerCount();
    const total = UNITS.length + BONUS_STICKERS.length;
    const entering = app.enter ? 'screen-enter' : '';
    const unitCards = UNITS.map((u) => {
      const isUnlocked = isUnitComplete(u.id);
      const descText = `点亮「${u.name}」全部 4 关`;
      return renderStickerCard({
        unlocked: isUnlocked, color: u.color, soft: u.soft, dark: u.dark,
        emoji: u.sticker, name: u.stickerName, descText,
        lockedMsg: `完成「${u.name}」全部 4 关，就能解锁这枚徽章啦！`,
        unlockedHint: descText
      });
    }).join('');
    const bonusCards = BONUS_STICKERS.map((b) => {
      const isUnlocked = !!state.bonus[b.id];
      return renderStickerCard({
        unlocked: isUnlocked, color: b.color, soft: b.soft, dark: b.dark,
        emoji: b.emoji, name: b.name, descText: b.desc,
        lockedMsg: `解锁条件：${b.desc}`,
        unlockedHint: b.desc
      });
    }).join('');
    return `
      <div class="top-shell" data-view="stickers">
        ${renderHeader('stickers')}
        <main id="main" class="container page ${entering}">
          <section class="page-hero stickers-hero">
            <div>
              <p class="eyebrow">🎖️ 我的收藏</p>
              <h1>贴纸册</h1>
              <p>每点亮一颗星球的全部 4 关，就能收集一枚专属徽章；坚持和勇敢也会带来小惊喜。点一点已收集的贴纸，它会发光哦！</p>
            </div>
            <div class="collection-count" aria-label="已收集 ${unlocked} / ${total} 枚"><span>${unlocked}<small> / ${total}</small></span><small>枚徽章已收集</small></div>
          </section>

          <section class="sticker-section" aria-labelledby="unit-stickers-title">
            <h2 id="unit-stickers-title"><span aria-hidden="true">🪐</span> 星球徽章</h2>
            <div class="sticker-grid">${unitCards}</div>
          </section>

          <section class="sticker-section" aria-labelledby="bonus-stickers-title">
            <h2 id="bonus-stickers-title"><span aria-hidden="true">✨</span> 成长惊喜</h2>
            <div class="sticker-grid">${bonusCards}</div>
          </section>
        </main>
        ${renderBottomNav('stickers')}
      </div>`;
  }

  /* =====================================================
     家长中心
     ===================================================== */
  function getLastSevenDays() {
    const out = [];
    for (let offset = -6; offset <= 0; offset++) {
      const d = addDays(new Date(), offset);
      const key = dateKey(d);
      const day = state.daily[key] || { sessions: 0, stars: 0 };
      out.push({ key, date: d, label: offset === 0 ? '今天' : WEEKDAYS[d.getDay()], sessions: day.sessions || 0, stars: day.stars || 0, isToday: offset === 0 });
    }
    return out;
  }

  function sortedEnglishVoices() {
    return speech.getEnglishVoices().slice().sort((a, b) => {
      const aUS = /^en-US/i.test(a.lang) ? 0 : 1;
      const bUS = /^en-US/i.test(b.lang) ? 0 : 1;
      return aUS - bUS || String(a.name).localeCompare(String(b.name));
    });
  }

  function voiceOptionsHTML() {
    const voices = sortedEnglishVoices();
    if (!voices.length) return '<option value="">系统默认发音</option>';
    const preferred = speech.pickEnglishVoice();
    const selectedURI = state.settings.voiceURI && voices.some((v) => v.voiceURI === state.settings.voiceURI)
      ? state.settings.voiceURI
      : (preferred && preferred.voiceURI) || voices[0].voiceURI;
    return voices.map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === selectedURI ? 'selected' : ''}>${esc(v.name)} · ${esc(v.lang)}</option>`).join('');
  }

  function populateVoiceSelect() {
    const sel = $('#setting-voice');
    if (!sel) return;
    const current = sel.value || state.settings.voiceURI;
    const voices = sortedEnglishVoices();
    if (!voices.length) { sel.innerHTML = '<option value="">系统默认发音</option>'; return; }
    const preferred = speech.pickEnglishVoice();
    const chosen = voices.some((v) => v.voiceURI === current) ? current : (preferred && preferred.voiceURI) || voices[0].voiceURI;
    sel.innerHTML = voices.map((v) => `<option value="${esc(v.voiceURI)}">${esc(v.name)} · ${esc(v.lang)}</option>`).join('');
    sel.value = chosen;
  }

  function segButtons(group, options, current) {
    return options.map(([value, label]) => {
      const active = String(current) === String(value);
      return `<button type="button" class="seg-btn ${active ? 'is-active' : ''}" data-action="pick-option" data-group="${group}" data-value="${esc(value)}" aria-pressed="${active}">${label}</button>`;
    }).join('');
  }

  function renderParent() {
    const week = getLastSevenDays();
    const weekSessions = week.reduce((sum, d) => sum + d.sessions, 0);
    const weekStars = week.reduce((sum, d) => sum + d.stars, 0);
    const doneUnits = UNITS.filter((u) => isUnitComplete(u.id)).length;
    const streak = getStreak();
    const entering = app.enter ? 'screen-enter' : '';
    const maxSessions = Math.max(1, ...week.map((d) => d.sessions));
    const bars = week.map((d) => {
      const pct = d.sessions === 0 ? 8 : Math.max(16, Math.round(d.sessions / maxSessions * 100));
      return `
        <div class="bar-col ${d.isToday ? 'is-today' : ''} ${d.sessions === 0 ? 'is-empty' : ''}" title="${d.key}：${d.sessions} 次探险">
          <span class="bar-value">${d.sessions > 0 ? d.sessions : ''}</span>
          <div class="bar-track"><div class="bar-fill" style="height:${pct}%"></div></div>
          <span class="bar-label">${d.label}</span>
        </div>`;
    }).join('');
    const chartLabel = `最近 7 天探险次数：${week.map((d) => `${d.label} ${d.sessions} 次`).join('，')}`;
    const unitRows = UNITS.map((u) => {
      const done = stageDoneCount(u.id);
      const stars = state.units[u.id].bestStars;
      const dlgDone = !!state.units[u.id].dialogueDone;
      return `
        <div class="unit-report-row">
          <span class="u-emoji" style="background:${u.soft}" aria-hidden="true">${u.icon}</span>
          <div class="u-report-info">
            <div><strong>${esc(u.name)}</strong><span>${done}/4 关${dlgDone ? ' · 💬 小对话 ✓' : ''}</span></div>
            <div class="u-report-bar" aria-hidden="true"><span style="width:${done / 4 * 100}%;background:${u.color}"></span></div>
          </div>
          <span class="u-report-stars" aria-label="掌握度 ${stars} / 3 颗星">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
        </div>`;
    }).join('');
    const voicesAvailable = sortedEnglishVoices().length > 0;
    return `
      <div class="top-shell" data-view="parent">
        ${renderHeader('parent')}
        <main id="main" class="container page parent-page ${entering}">
          <section class="page-hero parent-hero">
            <div>
              <p class="eyebrow">👪 家长中心</p>
              <h1>陪孩子慢慢爱上英语</h1>
              <p>这里可以看到孩子的学习足迹，也可以调整每日目标和发音设置。所有数据只保存在这台设备上，不收集孩子的姓名、声音或任何学习数据。</p>
            </div>
            <div class="parent-hero-art" aria-hidden="true">🌱</div>
          </section>

          <section class="report-grid" aria-label="学习概览">
            <div class="report-card"><span class="report-ico" style="--r-soft:#EEF2FF" aria-hidden="true">🗺️</span><div class="report-meta"><span class="report-value">${weekSessions}<small>次</small></span><span class="report-label">本周探险</span></div></div>
            <div class="report-card"><span class="report-ico" style="--r-soft:#FFF6DA" aria-hidden="true">⭐</span><div class="report-meta"><span class="report-value">${weekStars}<small>颗</small></span><span class="report-label">本周收获星星</span></div></div>
            <div class="report-card"><span class="report-ico" style="--r-soft:#E9FBF3" aria-hidden="true">🌍</span><div class="report-meta"><span class="report-value">${doneUnits}<small>/ ${UNITS.length} 颗</small></span><span class="report-label">已点亮星球</span></div></div>
            <div class="report-card"><span class="report-ico" style="--r-soft:#FFF0EA" aria-hidden="true">🔥</span><div class="report-meta"><span class="report-value">${streak}<small>天</small></span><span class="report-label">连续达成目标</span></div></div>
            <div class="report-card"><span class="report-ico" style="--r-soft:#EAF4FF" aria-hidden="true">💬</span><div class="report-meta"><span class="report-value">${dialogueDoneCount()}<small>/ ${UNITS.length} 个</small></span><span class="report-label">小对话完成</span></div></div>
          </section>

          <div class="parent-columns">
            <section class="card chart-card" aria-labelledby="chart-title">
              <div class="card-heading">
                <div><p class="eyebrow dark">本周足迹</p><h2 id="chart-title">最近 7 天探险次数</h2></div>
                <span class="soft-tag">共 ${weekSessions} 次</span>
              </div>
              <div class="bar-chart" role="img" aria-label="${esc(chartLabel)}">${bars}</div>
            </section>
            <section class="card units-report" aria-labelledby="unit-report-title">
              <div class="card-heading">
                <div><p class="eyebrow dark">星球进度</p><h2 id="unit-report-title">每颗星球的足迹</h2></div>
              </div>
              ${unitRows}
            </section>
          </div>

          <section class="card settings-card" aria-labelledby="settings-title">
            <div class="card-heading">
              <div><p class="eyebrow dark">学习设置</p><h2 id="settings-title">让英语小星球更适合孩子</h2></div>
            </div>
            <div class="settings-grid">
              <label class="field">
                <span class="field-label">孩子的昵称</span>
                <input id="setting-name" class="text-input" type="text" maxlength="12" value="${esc(state.childName)}" placeholder="例如：乐乐" autocomplete="off">
                <small>会显示在首页的问候语里，最多 12 个字。</small>
              </label>
              <div class="field">
                <span class="field-label">每日目标</span>
                <div class="segmented" role="group" aria-label="每日目标">${segButtons('goal', [['1', '1 次探险'], ['2', '2 次探险'], ['3', '3 次探险']], state.settings.dailyGoal)}</div>
                <small>每完成一个关卡算 1 次探险，建议从 1 次开始，重在坚持。</small>
              </div>
              <div class="field">
                <span class="field-label">英语发音速度</span>
                <div class="segmented" role="group" aria-label="英语发音速度">${segButtons('rate', [['slow', '🐢 慢速'], ['normal', '🐰 正常']], state.settings.rate)}</div>
                <small>孩子刚开始学，慢速更容易听清楚每个音节。</small>
              </div>
              <div class="field">
                <span class="field-label">英语发音人声</span>
                <select id="setting-voice" class="select-input" aria-label="英语发音人声">${voiceOptionsHTML()}</select>
                <small>${voicesAvailable ? '点「试听一句」听一听，选一个孩子喜欢的声音。' : '当前设备还没有加载到英语语音包，将使用系统默认发音。'}</small>
              </div>
              <div class="field">
                <span class="field-label">游戏音效</span>
                <div class="segmented" role="group" aria-label="游戏音效">${segButtons('sound', [['on', '🔊 开启'], ['off', '🔇 关闭']], state.settings.sound ? 'on' : 'off')}</div>
                <small>答对的小铃声和完成庆祝音，关闭后更安静。</small>
              </div>
              <div class="field">
                <span class="field-label">试听发音</span>
                <button type="button" class="btn btn-ghost" data-action="preview-voice" style="align-self:flex-start">🔊 试听一句</button>
                <small>会按照上面选好的速度和声音朗读，记得先点一下再听。</small>
              </div>
            </div>
            <div class="settings-actions">
              <button class="btn btn-primary btn-lg" data-action="save-settings">保存设置</button>
              <button class="btn btn-ghost" data-action="nav" data-view="home">返回探险地图</button>
            </div>
          </section>

          <section class="card tips-parent" aria-labelledby="parent-tips-title">
            <div class="card-heading">
              <div><p class="eyebrow dark">陪学小锦囊</p><h2 id="parent-tips-title">三个让兴趣长大的小方法</h2></div>
            </div>
            <div class="tips-grid">
              <div class="parent-tip"><span class="num">01</span><strong>每天一小步，不贪多</strong><p>完成 1 次探险就及时夸奖，让学习停在“还想再玩一点”的时候，明天会更期待。</p></div>
              <div class="parent-tip"><span class="num">02</span><strong>先听再读，不急着纠正</strong><p>遇到读不准的音，先点小喇叭听标准发音，再鼓励孩子慢慢跟读；敢开口比读得准更重要。</p></div>
              <div class="parent-tip"><span class="num">03</span><strong>小对话演起来，拼读拆开来</strong><p>和孩子分角色演一演每颗星球的小对话；遇到拼读词，一起拆成 c + at = cat，英语就活起来啦。</p></div>
            </div>
          </section>

          <section class="card reset-card" aria-label="重新开始">
            <div>
              <h2>重新开始</h2>
              <p>清空星星、贴纸、学习进度和每日记录，但保留孩子的昵称与设置。这个操作无法撤销。</p>
            </div>
            <button class="btn btn-danger-soft" data-action="ask-reset">清空学习记录</button>
          </section>
          <p class="privacy-note">🔒 英语小星球不会收集孩子的姓名、声音或学习数据，所有记录都只保存在这台设备的浏览器里。清除浏览器数据后，学习记录也会被清空。</p>
        </main>
        ${renderBottomNav('parent')}
      </div>`;
  }

  /* =====================================================
     弹窗：单元选择 / 离开确认 / 清空确认
     ===================================================== */
  function renderUnitModal(unitId) {
    const unit = UNIT_MAP[unitId];
    if (!unit) return '';
    const us = state.units[unit.id];
    const done = stageDoneCount(unit.id);
    const complete = done === STAGES.length;
    const nextStage = nextIncompleteStage(unit.id);
    const stars = us.bestStars;
    const rows = STAGES.map((st, i) => {
      const isDone = !!us.stages[st.id];
      const isCurrent = !complete && st.id === nextStage;
      const goLabel = isDone ? '再玩一次' : isCurrent ? '开始' : '去挑战';
      return `
        <button type="button" class="stage-row ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}" data-action="start-stage" data-unit="${unit.id}" data-stage="${st.id}">
          <span class="stage-num" aria-hidden="true">${isDone ? '✓' : i + 1}</span>
          <span class="stage-icon" aria-hidden="true">${st.icon}</span>
          <span class="stage-info"><strong>${esc(st.name)}</strong><small>${esc(stageDesc(unit, st))}${isDone ? ' · 已完成' : ''}</small></span>
          <span class="stage-go">${goLabel} <span aria-hidden="true">→</span></span>
        </button>`;
    }).join('');
    const masteryNote = complete
      ? (stars >= 3
        ? '太厉害了，这颗星球已经拿到 3 颗星！'
        : '再玩一次「听一听」和「连一连」，一次答对更多，就能拿到 3 颗星哦！')
      : `完成全部 4 关就能解锁「${unit.stickerName}」，听一听和连一连一次答对越多，掌握度星星越多。`;
    const dlg = unit.dialogue;
    const dialogueEntry = dlg ? `
      <button type="button" class="dialogue-entry ${us.dialogueDone ? 'is-done' : ''}" data-action="open-dialogue" data-unit="${unit.id}">
        <span class="de-emoji" aria-hidden="true">💬</span>
        <span class="de-text">
          <span class="de-top"><strong>小对话 · ${esc(dlg.title)}</strong><em>${us.dialogueDone ? '已演过 ✓' : '+2⭐'}</em></span>
          <small>${esc(dlg.scene)} · 听读 / 角色扮演</small>
        </span>
        <span class="de-go" aria-hidden="true">→</span>
      </button>` : '';
    const wordNoun = isLetterUnit(unit) ? '字母' : isPhonicsUnit(unit) ? '拼读词' : '单词';
    const style = `--u-color:${unit.color};--u-dark:${unit.dark};--u-soft:${unit.soft};--u-border:${unit.border}`;
    return `
      <div class="modal-backdrop" data-backdrop="unit">
        <div class="modal unit-modal" role="dialog" aria-modal="true" aria-labelledby="unit-modal-title" style="${style}">
          <button type="button" class="modal-close" data-action="close-modal" aria-label="关闭弹窗">✕</button>
          <div class="modal-head">
            <span class="unit-icon-wrap lg" aria-hidden="true"><span class="unit-icon">${unit.icon}</span></span>
            <div>
              <h2 id="unit-modal-title">${esc(unit.name)} <span class="unit-en">${esc(unit.en)}</span></h2>
              <p class="modal-blurb">${esc(unit.blurb)} · ${unit.words.length} 个${wordNoun}</p>
            </div>
          </div>
          <div class="modal-stars-row">
            <div class="big-stars" aria-label="掌握度 ${stars} / 3 颗星">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'on' : ''}" aria-hidden="true">★</span>`).join('')}</div>
            <span class="mastery-note">${esc(masteryNote)}</span>
          </div>
          <div class="stage-list">${rows}</div>
          ${dialogueEntry}
          <button type="button" class="btn btn-ghost btn-block" data-action="close-modal">先看看别的星球</button>
        </div>
      </div>`;
  }

  function renderConfirmExit() {
    return `
      <div class="modal-backdrop" data-backdrop="confirm-exit">
        <div class="modal confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-exit-title" aria-describedby="confirm-exit-desc">
          <div class="confirm-emoji" aria-hidden="true">🚀</div>
          <h2 id="confirm-exit-title">要离开这一关吗？</h2>
          <p id="confirm-exit-desc">现在离开的话，这一关的星星还不会保存。已经完成的关卡会好好留着，随时可以回来接着玩。</p>
          <div class="confirm-actions">
            <button type="button" class="btn btn-ghost btn-lg" data-action="confirm-exit">离开</button>
            <button type="button" class="btn btn-primary btn-lg" data-action="close-modal">继续探险</button>
          </div>
        </div>
      </div>`;
  }

  function renderConfirmReset() {
    return `
      <div class="modal-backdrop" data-backdrop="confirm-reset">
        <div class="modal confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-reset-title" aria-describedby="confirm-reset-desc">
          <div class="confirm-emoji" aria-hidden="true">🧹</div>
          <h2 id="confirm-reset-title">确定清空学习记录吗？</h2>
          <p id="confirm-reset-desc">星星、贴纸、闯关进度和每日记录都会清空，孩子的昵称和设置会保留。这个操作没有办法撤销哦。</p>
          <div class="confirm-actions">
            <button type="button" class="btn btn-ghost btn-lg" data-action="close-modal">先不清空</button>
            <button type="button" class="btn btn-danger btn-lg" data-action="confirm-reset">确定清空</button>
          </div>
        </div>
      </div>`;
  }

  /* =====================================================
     单元小对话：听读 + 角色扮演
     ===================================================== */
  function speakerName(who) {
    if (who === 'bobo') return '啵啵';
    const name = state.childName && state.childName.trim();
    return name || '小探险家';
  }

  function setDialogueHighlight(index) {
    const root = $('#modal-root');
    if (!root) return;
    root.querySelectorAll('.is-speaking').forEach((el) => el.classList.remove('is-speaking'));
    if (index === null || index === undefined) return;
    root.querySelectorAll(`[data-line="${index}"]`).forEach((el) => el.classList.add('is-speaking'));
  }

  function syncDialoguePlayButton() {
    const btn = document.querySelector('#modal-root [data-action="dialogue-play-all"]');
    if (!btn) return;
    const playing = !!(app.modal && app.modal.type === 'dialogue' && app.modal.playing);
    btn.classList.toggle('is-playing', playing);
    btn.innerHTML = playing
      ? '<span aria-hidden="true">⏹</span> 停止连播'
      : '<span aria-hidden="true">▶</span> 连播全部';
    btn.setAttribute('aria-label', playing ? '停止连播' : '连播全部对话');
  }

  function finishDialoguePlayback(sequence) {
    dialoguePlayer.active = false;
    dialoguePlayer.unitId = null;
    if (dialoguePlayer.timer) { clearTimeout(dialoguePlayer.timer); dialoguePlayer.timer = null; }
    if (app.modal && app.modal.type === 'dialogue') {
      app.modal.speaking = null;
      if (sequence) app.modal.playing = false;
    }
    setDialogueHighlight(null);
    if (sequence) syncDialoguePlayButton();
  }

  function stopDialoguePlay() {
    dialoguePlayer.token += 1;
    if (dialoguePlayer.timer) { clearTimeout(dialoguePlayer.timer); dialoguePlayer.timer = null; }
    const wasActive = dialoguePlayer.active;
    const wasPlaying = !!(app.modal && app.modal.type === 'dialogue' && app.modal.playing);
    dialoguePlayer.active = false;
    dialoguePlayer.unitId = null;
    if (wasActive) speech.stop();
    if (app.modal && app.modal.type === 'dialogue') {
      app.modal.speaking = null;
      app.modal.playing = false;
    }
    setDialogueHighlight(null);
    if (wasPlaying) syncDialoguePlayButton();
  }

  /* 朗读小对话：sequence=true 时逐句连播，token 用来取消过期的播放回调 */
  function speakDialogueAt(unitId, startIndex, sequence) {
    const unit = UNIT_MAP[unitId];
    const lines = unit && unit.dialogue && unit.dialogue.lines;
    if (!lines || !lines.length) return;
    if (dialoguePlayer.timer) { clearTimeout(dialoguePlayer.timer); dialoguePlayer.timer = null; }
    const token = ++dialoguePlayer.token;
    dialoguePlayer.active = true;
    dialoguePlayer.unitId = unitId;
    const isCurrent = () => token === dialoguePlayer.token
      && !!app.modal && app.modal.type === 'dialogue' && app.modal.unitId === unitId;

    const say = (i) => {
      dialoguePlayer.timer = null;
      if (!isCurrent()) return;
      if (i >= lines.length) { finishDialoguePlayback(!!sequence); return; }
      app.modal.speaking = i;
      setDialogueHighlight(i);
      const started = speech.speak(lines[i].en, {
        onend: () => {
          if (token !== dialoguePlayer.token || !isCurrent()) return;
          if (sequence && i + 1 < lines.length) {
            dialoguePlayer.timer = setTimeout(() => say(i + 1), 480);
          } else {
            finishDialoguePlayback(!!sequence);
          }
        }
      });
      if (!started) finishDialoguePlayback(true);
    };
    say(Math.max(0, Math.min(lines.length - 1, Number(startIndex) || 0)));
  }

  function renderDialogueModal(m) {
    const unit = UNIT_MAP[m.unitId];
    const dlg = unit && unit.dialogue;
    if (!dlg || !Array.isArray(dlg.lines) || !dlg.lines.length) return '';
    const lines = dlg.lines;
    const mode = m.mode === 'play' || m.mode === 'done' ? m.mode : 'read';
    const index = Math.max(0, Math.min(lines.length - 1, Number(m.index) || 0));
    const us = state.units[unit.id];
    const done = !!(us && us.dialogueDone);
    const style = `--u-color:${unit.color};--u-dark:${unit.dark};--u-soft:${unit.soft};--u-border:${unit.border}`;
    const head = `
      <div class="modal-head dialogue-head">
        <span class="unit-icon-wrap lg" aria-hidden="true"><span class="unit-icon">${unit.icon}</span></span>
        <div>
          <p class="dialogue-eyebrow">💬 ${esc(unit.name)} · 小对话</p>
          <h2 id="dialogue-modal-title">${esc(dlg.title)}</h2>
          <p class="modal-blurb">${esc(dlg.scene)} · ${esc(dlg.goal)}${done ? ' · <b class="dlg-done-tag">已演过 ✓</b>' : ''}</p>
        </div>
      </div>`;
    const tabs = mode === 'done' ? '' : `
      <div class="dialogue-tabs" role="group" aria-label="小对话玩法">
        <button type="button" class="dialogue-tab ${mode === 'read' ? 'is-active' : ''}" data-action="dialogue-mode" data-mode="read" aria-pressed="${mode === 'read'}"><span aria-hidden="true">📖</span> 听一听</button>
        <button type="button" class="dialogue-tab ${mode === 'play' ? 'is-active' : ''}" data-action="dialogue-mode" data-mode="play" aria-pressed="${mode === 'play'}"><span aria-hidden="true">🎭</span> 演一演</button>
      </div>`;
    let body = '';
    if (mode === 'read') {
      const rows = lines.map((ln, i) => `
        <button type="button" class="dlg-line is-${ln.who}" data-action="dialogue-line" data-index="${i}" data-line="${i}" aria-label="听第 ${i + 1} 句，${esc(speakerName(ln.who))}说：${esc(ln.en)}">
          <span class="dlg-avatar is-${ln.who}" aria-hidden="true">${ln.who === 'bobo' ? '🪐' : '🧒'}</span>
          <span class="dlg-bubble">
            <span class="dlg-who">${esc(speakerName(ln.who))}</span>
            <span class="dlg-en">${esc(ln.en)}</span>
            <span class="dlg-zh">${esc(ln.zh)}</span>
          </span>
          <span class="dlg-play" aria-hidden="true">🔊</span>
        </button>`).join('');
      body = `
        <div class="dialogue-lines">${rows}</div>
        <div class="dialogue-actions">
          <button type="button" class="btn btn-ghost" data-action="dialogue-play-all" aria-label="连播全部对话"><span aria-hidden="true">▶</span> 连播全部</button>
          <button type="button" class="btn btn-primary btn-lg" data-action="dialogue-mode" data-mode="play"><span aria-hidden="true">🎭</span> 演一演</button>
        </div>
        <p class="dialogue-tip">点任意一句听听怎么读，也可以「连播全部」；听熟了就和家长一起「演一演」吧！</p>`;
    } else if (mode === 'play') {
      const ln = lines[index];
      const isBobo = ln.who === 'bobo';
      const kidName = speakerName('kid');
      const dots = lines.map((_, i) => `<span class="rp-dot ${i === index ? 'is-current' : i < index ? 'is-done' : ''}"></span>`).join('');
      const nextLabel = index >= lines.length - 1
        ? (isBobo ? '🎉 演完啦' : '✓ 我读好啦，演完啦')
        : (isBobo ? '下一句 →' : '我读好啦，下一句 →');
      body = `
        <div class="roleplay-stage">
          <div class="roleplay-top">
            <span class="roleplay-step">第 ${index + 1} / ${lines.length} 句</span>
            <div class="roleplay-dots" aria-hidden="true">${dots}</div>
          </div>
          <div class="roleplay-bubble is-${ln.who}" data-line="${index}">
            <span class="rp-speaker">
              <span class="rp-avatar is-${ln.who}" aria-hidden="true">${isBobo ? '🪐' : '🧒'}</span>
              <span class="rp-who"><strong>${esc(isBobo ? '啵啵' : kidName)}</strong><small>${isBobo ? '先听啵啵读' : '轮到你啦'}</small></span>
            </span>
            <strong class="rp-en">${esc(ln.en)}</strong>
            <span class="rp-zh">${esc(ln.zh)}</span>
          </div>
          <p class="roleplay-hint" role="status" aria-live="polite">${isBobo
            ? '听一听啵啵怎么说，听完点「下一句」。'
            : `轮到 ${esc(kidName)} 啦！先点「🔊 听这句」跟着读一遍，读好了就点「我读好啦」继续。`}</p>
        </div>
        <div class="dialogue-actions roleplay-actions">
          <button type="button" class="btn btn-ghost" data-action="dialogue-step-line"><span aria-hidden="true">🔊</span> 听这句</button>
          <button type="button" class="btn btn-ghost" data-action="dialogue-prev" ${index === 0 ? 'disabled' : ''}><span aria-hidden="true">←</span> 上一句</button>
          <button type="button" class="btn btn-primary btn-lg roleplay-next" data-action="dialogue-next">${nextLabel}</button>
        </div>
        <p class="dialogue-tip">${isBobo ? '啵啵的台词由家长（或点读）来演，孩子认真听就好。' : '孩子读的时候，多夸夸「敢开口」；读不准也没关系，点「听这句」再跟一遍。'}</p>`;
    } else {
      const rw = m.reward || {};
      const rewards = [
        rw.first ? '<span class="done-reward is-star">⭐ +2 颗星</span>' : '<span class="done-reward is-soft">已经领过奖励，这次是温故知新 ✨</span>',
        rw.goalBonus ? '<span class="done-reward is-goal">🎯 今日目标达成 +3⭐</span>' : ''
      ].filter(Boolean).join('');
      const newStickersHTML = Array.isArray(rw.newStickers) && rw.newStickers.length
        ? `<div class="new-stickers"><p>🎉 新收集的贴纸</p><div class="new-sticker-list">${rw.newStickers.map((s) => `<span class="new-sticker"><span aria-hidden="true">${s.emoji}</span>${esc(s.name)}</span>`).join('')}</div></div>`
        : '';
      body = `
        <div class="roleplay-done">
          <span class="done-emoji" aria-hidden="true">🎭</span>
          <h2 class="done-title">${rw.first ? '小对话演完啦，真棒！' : '又演了一遍，越来越熟练啦！'}</h2>
          <p class="done-sub">你和啵啵一起演完了「${esc(dlg.title)}」。${rw.first ? '对话里的句子已经装进小脑袋啦！' : '多演几遍，这些句子就会变成你自己的英语哦。'}</p>
          <div class="done-rewards">${rewards}</div>
          ${newStickersHTML}
          <div class="dialogue-actions done-actions">
            <button type="button" class="btn btn-ghost" data-action="dialogue-mode" data-mode="play"><span aria-hidden="true">🎭</span> 再演一次</button>
            <button type="button" class="btn btn-ghost" data-action="dialogue-mode" data-mode="read"><span aria-hidden="true">📖</span> 回去听读</button>
          </div>
          <button type="button" class="btn btn-primary btn-lg btn-block" data-action="close-modal">完成，回到星球 →</button>
        </div>`;
    }
    return `
      <div class="modal-backdrop" data-backdrop="dialogue">
        <div class="modal dialogue-modal" role="dialog" aria-modal="true" aria-labelledby="dialogue-modal-title" style="${style}">
          <button type="button" class="modal-close" data-action="close-modal" aria-label="关闭小对话">✕</button>
          ${head}
          ${tabs}
          ${body}
        </div>
      </div>`;
  }

  /* 第一次演完小对话：+2⭐（不计入探险次数），并检查成长徽章 */
  function completeDialogue(unitId) {
    const unit = UNIT_MAP[unitId];
    if (!unit || !unit.dialogue) return;
    const us = state.units[unit.id];
    const first = !us.dialogueDone;
    let goalBonus = 0;
    let newStickers = [];
    if (first) {
      us.dialogueDone = true;
      us.lastPlayed = Date.now();
      const day = ensureDaily();
      state.stars += 2;
      day.stars += 2;
      const goalJustMet = markGoalIfNeeded();
      goalBonus = goalJustMet ? 3 : 0;
      newStickers = evaluateBonuses();
      pruneDaily();
      saveState();
    }
    app.modal = {
      type: 'dialogue', unitId: unit.id, mode: 'done', index: 0,
      speaking: null, playing: false,
      reward: { first, stars: first ? 2 : 0, goalBonus, newStickers }
    };
    if (first) render();
    renderModal();
    if (first) {
      sfx.finish();
      launchConfetti();
    }
  }

  function renderModal() {
    const root = $('#modal-root');
    if (!root) return;
    const m = app.modal;
    let html = '';
    if (m && m.type === 'unit') html = renderUnitModal(m.unitId);
    else if (m && m.type === 'dialogue') html = renderDialogueModal(m);
    else if (m && m.type === 'confirm-exit') html = renderConfirmExit();
    else if (m && m.type === 'confirm-reset') html = renderConfirmReset();
    root.innerHTML = html;
    document.body.classList.toggle('modal-open', !!html);
    if (html) {
      const focusEl = root.querySelector('.modal .btn-primary, .modal .stage-row.is-current, .modal .modal-close, .modal button');
      if (focusEl) {
        try { focusEl.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
      }
    }
  }

  function openModal(modal) {
    stopDialoguePlay();
    app.modal = modal;
    renderModal();
  }

  function closeModal() {
    if (!app.modal) return;
    const wasDialogue = app.modal.type === 'dialogue';
    stopDialoguePlay();
    app.modal = null;
    renderModal();
    if (wasDialogue) render();
  }

  /* =====================================================
     闯关：公共工具
     ===================================================== */
  const DEFAULT_SPEAK_MSG = '准备好了就点一下麦克风，大声读出上面的单词吧！';
  const LETTER_SPEAK_MSG = '准备好了就点一下麦克风，大声读出上面的字母吧！';
  const PHONICS_SPEAK_MSG = '准备好了就点一下麦克风，大声拼读上面的单词吧！';

  function getSpeechRecognition() {
    try { return window.SpeechRecognition || window.webkitSpeechRecognition || null; } catch (err) { return null; }
  }

  function later(l, fn, ms) {
    const id = setTimeout(() => {
      l.timers = l.timers.filter((t) => t !== id);
      if (app.lesson !== l) return;
      fn();
    }, ms);
    l.timers.push(id);
    return id;
  }

  function clearLessonTimers(l) {
    if (!l) return;
    l.timers.forEach((id) => clearTimeout(id));
    l.timers = [];
  }

  function cancelRecognition() {
    const rec = activeRecognition;
    activeRecognition = null;
    if (!rec) return;
    try { rec.onresult = null; rec.onerror = null; rec.onend = null; rec.abort(); }
    catch (err) { try { rec.stop(); } catch (e) { /* ignore */ } }
  }

  function cleanupLesson() {
    if (activeRecognition) cancelRecognition();
    if (app.lesson) clearLessonTimers(app.lesson);
    speech.stop();
  }

  function speakWord(word) {
    if (!word) return false;
    return speech.speak(word.en);
  }

  function getCurrentWord(l) {
    if (!l) return null;
    if (l.stageId === 'learn') return l.words[l.index];
    if (l.stageId === 'listen') {
      const q = l.listen.questions[l.listen.index];
      return q ? wordOf(l.unitId, q.wordId) : null;
    }
    if (l.stageId === 'match') return l.match.selectedWord ? wordOf(l.unitId, l.match.selectedWord) : null;
    if (l.stageId === 'speak') return l.words[l.speak.index];
    return null;
  }

  function scrollLessonTop() {
    try { window.scrollTo(0, 0); } catch (err) { /* ignore */ }
  }

  function normalizeSpeech(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function speechMatches(transcripts, word) {
    const target = normalizeSpeech(word.en);
    const extra = isLetterWord(word)
      ? (LETTER_SPEECH_ALTS[String(word.en).toUpperCase()] || [])
      : (SPEECH_ALTS[word.en] || []);
    const alts = [target, ...extra.map(normalizeSpeech)];
    for (const raw of transcripts) {
      const text = normalizeSpeech(raw);
      if (!text) continue;
      const tokens = text.split(' ');
      for (const alt of alts) {
        if (!alt) continue;
        if (alt.includes(' ')) { if (text.includes(alt)) return true; }
        else if (tokens.includes(alt)) return true;
      }
    }
    return false;
  }

  /* =====================================================
     闯关：语音识别（开口说）
     ===================================================== */
  function startRecognition() {
    const l = app.lesson;
    if (!l || l.stageId !== 'speak' || l.result) return;
    const S = l.speak;
    if (S.locked || S.listening) return;
    const SR = getSpeechRecognition();
    if (!SR) {
      S.status = 'unsupported';
      S.message = '这个浏览器暂时不支持语音识别，可以先听发音跟读，再点「我读好啦」继续。';
      render();
      return;
    }
    cancelRecognition();
    speech.stop();
    let rec;
    try { rec = new SR(); } catch (err) {
      S.status = 'error';
      S.message = '麦克风暂时打不开，先听发音跟读，再点「我读好啦」继续吧。';
      render();
      return;
    }
    const word = l.words[S.index];
    const currentIndex = S.index;
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 4;
    activeRecognition = rec;
    S.listening = true;
    S.status = 'listening';
    S.message = '正在听你读… 读完会自动判断哦～';
    render();

    const isStale = () => app.lesson !== l || l.speak !== S || S.index !== currentIndex || !!l.result;
    const release = () => {
      if (activeRecognition === rec) activeRecognition = null;
      S.listening = false;
    };

    rec.onresult = (event) => {
      if (isStale()) { if (activeRecognition === rec) activeRecognition = null; return; }
      release();
      const transcripts = [];
      try {
        const res = event.results;
        for (let i = 0; i < res.length; i++) {
          const item = res[i];
          if (!item) continue;
          for (let j = 0; j < item.length; j++) {
            if (item[j] && item[j].transcript) transcripts.push(String(item[j].transcript));
          }
        }
      } catch (err) { /* ignore */ }
      if (speechMatches(transcripts, word)) {
        S.status = 'success';
        S.locked = true;
        S.passed.add(word.id);
        if (!S.retriedThisWord) S.recognized += 1;
        const praise = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
        S.message = `${praise} 我听到你读「${word.en}」啦，真清楚！`;
        sfx.correct();
        render();
        later(l, () => { if (app.lesson === l && l.speak === S && S.index === currentIndex) advanceSpeak(l); }, 1250);
      } else {
        S.status = 'retry';
        S.retriedThisWord = true;
        const heard = transcripts[0] ? transcripts[0].trim().slice(0, 24) : '';
        S.message = heard
          ? `差一点点！我听到的是「${heard}」，再听一遍标准发音，鼓起勇气再读一次吧～`
          : '差一点点！再听一遍标准发音，大声读出来试试吧～';
        render();
      }
    };

    rec.onerror = (event) => {
      if (activeRecognition === rec) activeRecognition = null;
      if (isStale()) return;
      S.listening = false;
      const reason = event && event.error;
      if (reason === 'aborted') { S.status = 'idle'; S.message = ''; }
      else if (reason === 'not-allowed' || reason === 'service-not-allowed') {
        S.status = 'denied';
        S.message = '没有拿到麦克风权限，没关系！可以先听发音跟读，再点「我读好啦」继续。';
      } else if (reason === 'no-speech') {
        S.status = 'retry';
        S.retriedThisWord = true;
        S.message = '没有听到声音哦，靠近麦克风大声读出来试试～';
      } else if (reason === 'network') {
        S.status = 'retry';
        S.message = '语音识别暂时连不上，先听发音跟读，再点「我读好啦」继续吧。';
      } else {
        S.status = 'retry';
        S.message = '麦克风好像没准备好，先听发音跟读，再点「我读好啦」继续吧。';
      }
      if (app.lesson === l && l.speak === S) render();
    };

    rec.onend = () => {
      if (activeRecognition === rec) activeRecognition = null;
      if (isStale()) return;
      if (S.listening) {
        S.listening = false;
        if (S.status === 'listening') {
          S.status = 'retry';
          S.retriedThisWord = true;
          S.message = '没有听到声音哦，靠近麦克风大声读出来试试～';
        }
        render();
      }
    };

    try { rec.start(); }
    catch (err) {
      release();
      S.status = 'error';
      S.message = '麦克风暂时打不开，先听发音跟读，再点「我读好啦」继续吧。';
      render();
    }
  }

  function toggleMic() {
    const l = app.lesson;
    if (!l || l.stageId !== 'speak' || l.result) return;
    const S = l.speak;
    if (S.locked) return;
    if (S.listening) {
      cancelRecognition();
      S.listening = false;
      S.status = 'idle';
      S.message = '';
      render();
      return;
    }
    startRecognition();
  }

  function advanceSpeak(l) {
    if (!l || app.lesson !== l || l.result) return;
    const S = l.speak;
    S.locked = false;
    S.listening = false;
    S.status = 'idle';
    S.message = '';
    S.retriedThisWord = false;
    if (S.index >= l.words.length - 1) {
      finishStage(l, 'speak', { firstTryRecognized: S.recognized });
      return;
    }
    S.index += 1;
    render();
    scrollLessonTop();
    speakWord(l.words[S.index]);
  }

  function passSpeak() {
    const l = app.lesson;
    if (!l || l.stageId !== 'speak' || l.result) return;
    const S = l.speak;
    if (S.locked) return;
    if (activeRecognition) cancelRecognition();
    S.listening = false;
    S.passed.add(l.words[S.index].id);
    advanceSpeak(l);
  }

  /* =====================================================
     闯关：各关卡渲染
     ===================================================== */
  function soundToggleHTML() {
    const on = state.settings.sound;
    return `<button type="button" class="icon-btn" data-action="toggle-sound" aria-label="${on ? '关闭游戏音效' : '开启游戏音效'}" title="游戏音效">${on ? '🔊' : '🔇'}</button>`;
  }

  function renderFocusBar(l, unit, stage) {
    let dots = '';
    let text = '';
    if (l.stageId === 'match') {
      const S = l.match;
      dots = S.rounds.map((_, i) => `<span class="focus-dot ${i === S.index ? 'is-current' : i < S.index ? 'is-done' : ''}"></span>`).join('');
      text = `第 ${S.index + 1} / ${S.rounds.length} 轮`;
    } else {
      const total = l.words.length;
      const cur = l.stageId === 'listen' ? l.listen.index : l.stageId === 'speak' ? l.speak.index : l.index;
      const passed = l.stageId === 'speak' ? l.speak.passed : null;
      dots = l.words.map((w, i) => {
        const cls = i === cur ? 'is-current' : (i < cur || (passed && passed.has(w.id))) ? 'is-done' : '';
        return `<span class="focus-dot ${cls}"></span>`;
      }).join('');
      text = `${cur + 1} / ${total}`;
    }
    return `
      <header class="focus-bar">
        <div class="focus-inner">
          <button type="button" class="icon-btn back-btn" data-action="exit-lesson" aria-label="退出本关">←<span>退出</span></button>
          <div class="focus-title">
            <span class="focus-unit-icon" aria-hidden="true">${unit.icon}</span>
            <div><strong>${esc(unit.name)} · ${esc(stage.name)}</strong><small>${esc(unit.en)} · ${esc(stageDesc(unit, stage))}</small></div>
          </div>
          <div class="focus-progress">
            <div class="focus-dots" aria-hidden="true">${dots}</div>
            <span class="focus-progress-text">${text}</span>
          </div>
          ${soundToggleHTML()}
        </div>
      </header>`;
  }

  function stageHeading(stage, title, desc) {
    const num = STAGES.findIndex((s) => s.id === stage.id) + 1;
    return `
      <div class="stage-heading">
        <span class="stage-pill">${stage.icon} 第 ${num} 关 · ${esc(stage.name)}</span>
        <h1>${title}</h1>
        <p>${desc}</p>
      </div>`;
  }

  function renderLearn(l, unit, stage) {
    const word = l.words[l.index];
    const n = l.words.length;
    const isLast = l.index === n - 1;
    const letterUnit = isLetterUnit(unit);
    const phonicsUnit = isPhonicsUnit(unit);
    const dots = l.words.map((_, i) => `<span class="pager-dot ${i === l.index ? 'is-active' : i < l.index ? 'is-passed' : ''}"></span>`).join('');
    const headingTitle = letterUnit ? '听一听，认字母' : phonicsUnit ? '听一听，拼一拼' : '听一听，认一认';
    const headingDesc = letterUnit
      ? `点一点大字母或小喇叭，听听字母「${esc(word.en)}」的名字和它在单词里的发音，再看看它的例词。记不住也没关系，多听几遍就好！`
      : phonicsUnit
        ? `点一点大图或小喇叭，听听「${esc(word.en)}」怎么读；再看看下面的字母块，试着把它拼出来。记不住也没关系，多听几遍就好！`
        : `点一点大图或小喇叭，听听「${esc(unit.en)}」的发音。记不住也没关系，多听几遍就好！`;
    const hint = isLast ? '都听完啦！点「学完啦」就能拿到这一关的小星星。'
      : phonicsUnit ? '点一点大图、拼读块和例句都可以再听一遍，准备好了就点「下一个」。'
        : '点一点大图和例句都可以再听一遍，准备好了就点「下一个」。';
    return `
      <main class="lesson-main">
        <div class="learn-wrap">
          ${stageHeading(stage, headingTitle, headingDesc)}
          <article class="flash-card">
            <span class="flash-deco a" aria-hidden="true">✦</span>
            <span class="flash-deco b" aria-hidden="true">✧</span>
            <span class="flash-deco c" aria-hidden="true">✧</span>
            <span class="flash-deco d" aria-hidden="true">✦</span>
            <button type="button" class="flash-visual-btn" data-action="replay-audio" aria-label="播放 ${esc(word.en)} 的发音">
              ${wordVisual(word, 'xl')}
              <span class="visual-speaker" aria-hidden="true">🔊</span>
            </button>
            <div class="flash-word-row">
              <h2 class="flash-word ${letterUnit ? 'is-letter' : ''}">${wordHeadingHTML(word)}</h2>
              <button type="button" class="mini-speak" data-action="speak-current" aria-label="再听一遍 ${esc(word.en)}">🔊</button>
            </div>
            <div class="flash-phonetic"><span>${esc(word.phonetic)}</span><span class="dot" aria-hidden="true">·</span><span class="flash-zh">${esc(word.zh)}</span></div>
            ${phonicsBoxHTML(word)}
            ${letterSoundBoxHTML(word)}
            ${exampleBoxHTML(word)}
            <button type="button" class="sentence-box" data-action="speak-sentence" aria-label="听例句：${esc(word.sentence)}">
              <span class="sentence-icon" aria-hidden="true">💬</span>
              <span class="sentence-text"><strong>${esc(word.sentence)}</strong><small>${esc(word.sentenceZh)}</small></span>
              <span class="sentence-play" aria-hidden="true">▶</span>
            </button>
          </article>
          <div class="learn-controls">
            <button type="button" class="btn btn-ghost" data-action="learn-prev" ${l.index === 0 ? 'disabled' : ''}><span aria-hidden="true">←</span> 上一个</button>
            <div class="pager-dots" aria-hidden="true">${dots}</div>
            <button type="button" class="btn ${isLast ? 'btn-sun' : 'btn-primary'}" data-action="${isLast ? 'learn-finish' : 'learn-next'}">${isLast ? '学完啦 🎉' : '下一个 →'}</button>
          </div>
          <p class="learn-hint">${hint}</p>
        </div>
      </main>`;
  }

  function renderListen(l, unit, stage) {
    const S = l.listen;
    const q = S.questions[S.index];
    const word = wordOf(unit.id, q.wordId);
    const letterUnit = isLetterUnit(unit);
    const phonicsUnit = isPhonicsUnit(unit);
    const fb = S.feedback;
    const fbClass = fb ? (fb.type === 'correct' ? 'is-correct' : 'is-wrong') : '';
    const fbHTML = fb
      ? `<span class="fb-emoji" aria-hidden="true">${fb.emoji}</span><span>${fb.html}</span>`
      : letterUnit
        ? '<span class="fb-emoji" aria-hidden="true">👂</span><span>点左边的小喇叭，听一听是哪个字母吧！</span>'
        : phonicsUnit
          ? '<span class="fb-emoji" aria-hidden="true">👂</span><span>点左边的小喇叭，听一听是哪个拼读词吧！</span>'
          : '<span class="fb-emoji" aria-hidden="true">👂</span><span>点左边的小喇叭，听一听是哪个单词吧！</span>';
    const options = q.options.map((id, idx) => {
      const w = wordOf(unit.id, id);
      const isCorrect = q.solved && id === q.wordId;
      const isWrong = !isCorrect && q.wrong.includes(id);
      const cls = isCorrect ? 'is-correct' : isWrong ? 'is-wrong' : '';
      const disabled = S.locked || q.solved || isWrong;
      const optionAria = letterUnit ? `字母选项：${wordHeading(w)}` : phonicsUnit ? `拼读词选项：${esc(w.en)}` : `图片选项：${esc(w.zh)}`;
      return `
        <button type="button" class="option-card ${letterUnit ? 'is-letter' : ''} ${phonicsUnit ? 'is-phonics' : ''} ${cls}" data-action="listen-answer" data-word="${id}" ${disabled ? 'disabled' : ''} aria-label="${esc(optionAria)}${isWrong ? '，不是这个' : ''}">
          <span class="option-art">${wordVisual(w, 'lg')}</span>
          <span class="option-label">${wordLabelHTML(w)}</span>
          ${isCorrect ? '<span class="option-check" aria-hidden="true">✓</span>' : ''}
          ${isWrong ? '<span class="option-cross" aria-hidden="true">✕</span>' : ''}
        </button>`;
    }).join('');
    const promptMain = q.solved ? wordLabelHTML(word) : (letterUnit ? 'Which letter?' : phonicsUnit ? 'Which word?' : 'What is it?');
    const headDesc = letterUnit
      ? '听一听啵啵读的是哪个字母，在下面选出对应的字母。没听清可以多点几次小喇叭哦。'
      : phonicsUnit
        ? '听一听啵啵拼的是哪个词，在下面选出对应的图片。没听清可以多点几次小喇叭哦。'
        : '听一听啵啵读的是哪个单词，在下面选出对应的图片。没听清可以多点几次小喇叭哦。';
    const promptSmall = letterUnit ? '听一听，选出正确的字母' : phonicsUnit ? '听一听，选出正确的拼读词' : '听一听，选出正确的图片';
    const optionGroupLabel = letterUnit ? '字母选项' : phonicsUnit ? '拼读词选项' : '图片选项';
    const foot = letterUnit
      ? '选错了也没关系，错误的字母会变灰，再听一遍就能找到答案啦。'
      : phonicsUnit
        ? '选错了也没关系，错误的选项会变灰，再听一遍就能找到答案啦。'
        : '选错了也没关系，错误的图片会变灰，再听一遍就能找到答案啦。';
    return `
      <main class="lesson-main">
        <div class="quiz-wrap">
          ${stageHeading(stage, '小耳朵竖起来', headDesc)}
          <div class="quiz-prompt">
            <button type="button" class="big-speaker" data-action="replay-audio" aria-label="再听一遍 ${esc(word.en)}">🔊<span class="speaker-ring" aria-hidden="true"></span></button>
            <div>
              <p class="prompt-small">${promptSmall}</p>
              <p class="prompt-main">${promptMain}</p>
            </div>
          </div>
          <div class="feedback-bar ${fbClass}" role="status" aria-live="polite">${fbHTML}</div>
          <div class="option-grid" role="group" aria-label="${optionGroupLabel}">${options}</div>
          <p class="quiz-foot">${foot}</p>
        </div>
      </main>`;
  }

  function renderMatch(l, unit, stage) {
    const S = l.match;
    const round = S.rounds[S.index];
    const wOf = (id) => wordOf(unit.id, id);
    const letterUnit = isLetterUnit(unit);
    const phonicsUnit = isPhonicsUnit(unit);
    const matchedCount = round.filter((id) => S.matched.has(id)).length;
    const chips = S.rounds.map((_, i) => `<span class="round-chip ${i === S.index ? 'active' : i < S.index ? 'done' : ''}">第 ${i + 1} 轮</span>`).join('');
    const hintDefault = letterUnit ? '先点左边的字母，再点右边对应的例词图片。'
      : phonicsUnit ? '先点左边的拼读词，拼一拼，再点右边对应的图片。' : '先点左边的单词，再点右边对应的图片。';
    const hintPic = letterUnit ? '已选中图片，点左边对应的字母吧！'
      : phonicsUnit ? '已选中图片，点左边对应的拼读词吧！' : '已选中图片，点左边对应的单词吧！';
    let hint = hintDefault;
    if (S.wrongWord) hint = '哎呀，它们不是一对，再试一次吧～';
    else if (S.selectedWord) hint = letterUnit
      ? `已选中字母「${wordHeading(wOf(S.selectedWord))}」，再点它的例词图片吧！`
      : `已选中「${wOf(S.selectedWord).en}」，再点它的图片吧！`;
    else if (S.selectedPic) hint = hintPic;
    else if (S.lastMatched) {
      const w = wOf(S.lastMatched);
      hint = letterUnit
        ? `配对成功！${w.en} 的例词是 ${w.exampleEn}（${w.exampleZh}）🎉`
        : `配对成功！${w.en} = ${w.zh} 🎉`;
    }
    const words = S.wordOrder.map((id) => {
      const w = wOf(id);
      const isMatched = S.matched.has(id);
      const isSelected = S.selectedWord === id;
      const isWrong = S.wrongWord === id;
      const wordLabel = letterUnit ? `字母 ${wordHeading(w)}` : phonicsUnit ? `拼读词 ${esc(w.en)}` : `单词 ${esc(w.en)}`;
      return `
        <button type="button" class="match-word ${letterUnit ? 'is-letter' : ''} ${phonicsUnit ? 'is-phonics' : ''} ${isSelected ? 'is-selected' : ''} ${isMatched ? 'is-matched' : ''} ${isWrong ? 'is-wrong' : ''}" data-action="match-word" data-word="${id}" ${isMatched || S.locked ? 'disabled' : ''} aria-pressed="${isSelected}" aria-label="${esc(wordLabel)}${isMatched ? '，已配对' : ''}">
          <span class="match-word-text">${letterUnit
            ? `<span class="mw-up">${esc(w.en)}</span><span class="mw-low">${esc(w.lower || String(w.en).toLowerCase())}</span>`
            : phonicsUnit ? wordChunksHTML(w) : esc(w.en)}</span>
          <span class="match-word-icon" aria-hidden="true">${isMatched ? '✓' : '🔊'}</span>
        </button>`;
    }).join('');
    const pics = S.picOrder.map((id) => {
      const w = wOf(id);
      const isMatched = S.matched.has(id);
      const isWrong = S.wrongPic === id;
      const isSelected = S.selectedPic === id;
      const picLabel = letterUnit ? `例词图片 ${w.exampleEn}（${w.exampleZh}）` : `图片：${esc(w.zh)}`;
      return `
        <button type="button" class="match-pic ${letterUnit ? 'has-word' : ''} ${isSelected ? 'is-selected' : ''} ${isWrong ? 'is-wrong' : ''} ${isMatched ? 'is-matched' : ''}" data-action="match-pic" data-word="${id}" ${isMatched || S.locked ? 'disabled' : ''} aria-pressed="${isSelected}" aria-label="${isMatched ? '已配对' : esc(picLabel)}">
          <span class="pic-art">${wordVisual(w, 'lg', letterUnit ? 'example' : '')}</span>
          ${letterUnit ? `<span class="pic-word">${esc(w.exampleEn)}</span>` : ''}
          ${isMatched ? '<span class="pic-check" aria-hidden="true">✓</span>' : ''}
        </button>`;
    }).join('');
    const headingTitle = letterUnit ? '字母和例词连一连' : phonicsUnit ? '拼读词和图片连一连' : '单词和图片连一连';
    const headingDesc = letterUnit
      ? '每一轮有 4 对字母和例词图片。先点一个字母，再点它开头的例词图片，配对成功就会亮起来！'
      : phonicsUnit
        ? '每一轮有 4 对拼读词和图片。先点一个拼读词，拼一拼，再点它对应的图片，配对成功就会亮起来！'
        : '每一轮有 4 对单词和图片。先点一个单词，再点它对应的图片，配对成功就会亮起来！';
    return `
      <main class="lesson-main">
        <div class="match-wrap">
          ${stageHeading(stage, headingTitle, headingDesc)}
          <div class="match-status">
            <span>本轮已配对 ${matchedCount} / ${round.length}</span>
            <div class="match-rounds" aria-label="共 ${S.rounds.length} 轮">${chips}</div>
          </div>
          <div class="match-board">
            <div>
              <p class="match-col-title">${letterUnit ? '字母 <span>Letter</span>' : phonicsUnit ? '拼读词 <span>Word</span>' : '单词 <span>Word</span>'}</p>
              <div class="match-words">${words}</div>
            </div>
            <div class="match-pictures">
              <p class="match-col-title">${letterUnit ? '例词 <span>Picture</span>' : '图片 <span>Picture</span>'}</p>
              <div class="match-pic-grid">${pics}</div>
            </div>
          </div>
          <p class="match-hint" role="status" aria-live="polite">${esc(hint)}</p>
        </div>
      </main>`;
  }

  function renderSpeak(l, unit, stage) {
    const S = l.speak;
    const word = l.words[S.index];
    const n = l.words.length;
    const isLast = S.index === n - 1;
    const letterUnit = isLetterUnit(unit);
    const phonicsUnit = isPhonicsUnit(unit);
    const SR = getSpeechRecognition();
    let msg = S.message;
    if (!msg && SR) msg = S.listening ? '正在听你读… 读完会自动判断哦～' : (letterUnit ? LETTER_SPEAK_MSG : phonicsUnit ? PHONICS_SPEAK_MSG : DEFAULT_SPEAK_MSG);
    const dots = l.words.map((w, i) => `<span class="speak-dot ${i === S.index ? 'is-current' : S.passed.has(w.id) ? 'is-passed' : ''}"></span>`).join('');
    const panel = SR
      ? `
        <button type="button" class="mic-btn ${S.listening ? 'is-listening' : ''} ${S.status === 'success' ? 'is-success' : ''}" data-action="speak-mic" ${S.locked ? 'disabled' : ''} aria-label="${S.listening ? '正在听你读' : '点我开始读'}" aria-pressed="${S.listening}">
          <span class="mic-icon" aria-hidden="true">${S.status === 'success' ? '⭐' : '🎤'}</span>
          ${S.listening ? '<span class="mic-ring" aria-hidden="true"></span>' : ''}
        </button>
        <p class="mic-label" role="status" aria-live="polite">${esc(msg)}</p>`
      : `
        <div class="mic-fallback">
          <span aria-hidden="true">🎤</span>
          <p>这个浏览器暂时不支持语音识别，不过没关系！可以点小喇叭听标准发音，跟着大声读，读完点「我读好啦」继续。</p>
        </div>`;
    const headingTitle = phonicsUnit ? '拼一拼，大声读出来' : '大声跟读，勇敢开口';
    const headingDesc = letterUnit
      ? '先听啵啵读一遍字母，再点麦克风大声读出来。读得不够像也没关系，敢开口就是最棒的！'
      : phonicsUnit
        ? '先听啵啵读一遍，再看看字母块自己拼一拼，然后点麦克风大声读出来。读得不够像也没关系，敢开口就是最棒的！'
        : '先听啵啵读一遍，再点麦克风大声读出来。读得不够像也没关系，敢开口就是最棒的！';
    return `
      <main class="lesson-main">
        <div class="speak-wrap">
          ${stageHeading(stage, headingTitle, headingDesc)}
          <article class="flash-card speak-card">
            <span class="flash-deco a" aria-hidden="true">✦</span>
            <span class="flash-deco b" aria-hidden="true">✧</span>
            <span class="flash-deco c" aria-hidden="true">✧</span>
            <span class="flash-deco d" aria-hidden="true">✦</span>
            <div class="speak-progress-dots" aria-hidden="true">${dots}</div>
            <div class="flash-visual-static">${wordVisual(word, 'xl')}</div>
            <div class="flash-word-row">
              <h2 class="flash-word ${letterUnit ? 'is-letter' : ''}">${wordHeadingHTML(word)}</h2>
              <button type="button" class="mini-speak" data-action="speak-current" aria-label="听标准发音 ${esc(word.en)}">🔊</button>
            </div>
            <div class="flash-phonetic"><span>${esc(word.phonetic)}</span><span class="dot" aria-hidden="true">·</span><span class="flash-zh">${esc(word.zh)}</span></div>
            ${phonicsBoxHTML(word)}
            ${letterSoundBoxHTML(word)}
            ${exampleBoxHTML(word)}
            <button type="button" class="sentence-box" data-action="speak-sentence" aria-label="听例句：${esc(word.sentence)}">
              <span class="sentence-icon" aria-hidden="true">💬</span>
              <span class="sentence-text"><strong>${esc(word.sentence)}</strong><small>${esc(word.sentenceZh)}</small></span>
              <span class="sentence-play" aria-hidden="true">▶</span>
            </button>
          </article>
          <div class="speak-panel">
            ${panel}
            <div class="speak-actions">
              <button type="button" class="btn btn-ghost btn-lg" data-action="replay-audio"><span aria-hidden="true">🔊</span> 听标准发音</button>
              <button type="button" class="btn btn-primary btn-lg" data-action="speak-next" ${S.locked ? 'disabled' : ''}>${isLast ? '我读好啦，完成本关 ✓' : '我读好啦，下一个 →'}</button>
            </div>
          </div>
          <p class="speak-tip">小提示：麦克风只用来帮孩子练发音，不会录音上传。读得不够像也没关系，点「我读好啦」一样可以继续哦～</p>
        </div>
      </main>`;
  }

  function renderResult(l, unit, stage) {
    const r = l.result;
    const n = l.words.length;
    const letterUnit = isLetterUnit(unit);
    const phonicsUnit = isPhonicsUnit(unit);
    const noun = letterUnit ? '字母' : phonicsUnit ? '拼读词' : '单词';
    const dlgDone = !!(state.units[unit.id] && state.units[unit.id].dialogueDone);
    const titleMap = {
      learn: '学完啦，真棒！',
      listen: r.firstTryCorrect >= n ? '好耳朵，全对！' : '好耳朵，真厉害！',
      match: r.firstTryCorrect >= n ? '配对全对，超棒！' : '配对小达人！',
      speak: '勇敢开口啦！'
    };
    let sub = '';
    if (stage.id === 'learn') sub = `你认真听完了「${unit.name}」的 ${n} 个${noun}，每一个都听过、看过啦。`;
    else if (stage.id === 'listen') sub = `一共 ${r.total} 题，你一次就听对了 ${r.firstTryCorrect} 题！选错也没关系，你的小耳朵越来越灵啦。`;
    else if (stage.id === 'match') sub = letterUnit
      ? `一共 ${r.total} 对，你一次就配对成功 ${r.firstTryCorrect} 对！字母和例词已经成为好朋友啦。`
      : `一共 ${r.total} 对，你一次就配对成功 ${r.firstTryCorrect} 对！${phonicsUnit ? '拼读词和图片' : '单词和图片'}已经成为好朋友啦。`;
    else sub = r.firstTryCorrect > 0
      ? `你跟着啵啵读完了 ${n} 个${noun}，其中 ${r.firstTryCorrect} 个被麦克风听懂啦！敢大声开口，你就是最棒的。`
      : `你跟着啵啵读完了 ${n} 个${noun}，敢大声开口就是最棒的！下次可以试试点麦克风读一读哦。`;
    const chips = [
      `<span class="reward-chip star-chip">⭐ +${r.totalStars} 颗星</span>`,
      r.goalJustMet ? '<span class="reward-chip goal-chip">🎯 今日目标达成 +3⭐</span>'
        : r.goalMetToday ? '<span class="reward-chip goal-chip">🎯 今日目标已达成</span>' : ''
    ].filter(Boolean).join('');
    let mastery = '';
    if (r.allStagesDone) {
      const starsHTML = [1, 2, 3].map((i) => `<span class="${i <= r.newMastery ? 'on' : ''}" aria-hidden="true">★</span>`).join('');
      mastery = `
        <div class="unit-mastery ${r.masteryUp ? 'is-new' : ''}">
          <div class="mastery-stars" role="img" aria-label="掌握度 ${r.newMastery} / 3 颗星">${starsHTML}</div>
          <p>「${esc(unit.name)}」掌握度 ${r.newMastery} / 3 星${r.masteryUp ? ' · 提升了！' : ''}</p>
        </div>`;
    } else {
      mastery = `<p class="result-remaining">「${esc(unit.name)}」已经完成 ${r.doneCount} / 4 关，还剩 ${r.stagesLeft} 关就全部点亮啦！</p>`;
    }
    const statsHTML = r.stats.map((s) => `
      <div class="result-stat">
        <span class="result-stat-ico" aria-hidden="true">${s.icon}</span>
        <div><small>${esc(s.label)}</small><strong>${s.value}</strong></div>
      </div>`).join('');
    const newStickersHTML = r.newStickers.length
      ? `<div class="new-stickers"><p>🎉 新收集的贴纸</p><div class="new-sticker-list">${r.newStickers.map((s) => `<span class="new-sticker"><span aria-hidden="true">${s.emoji}</span>${esc(s.name)}</span>`).join('')}</div></div>`
      : '';
    let nextBtn = '';
    if (r.next) {
      const nextUnit = UNIT_MAP[r.next.unitId];
      const nextStage = STAGE_MAP[r.next.stageId];
      const label = r.next.unitId === unit.id
        ? `下一关：${nextStage.name} ${nextStage.icon}`
        : `下一颗星球：${nextUnit.name} ${nextUnit.icon}`;
      nextBtn = `<button type="button" class="btn btn-sun btn-lg btn-block" data-action="start-stage" data-unit="${r.next.unitId}" data-stage="${r.next.stageId}">${esc(label)} <span aria-hidden="true">→</span></button>`;
    } else {
      nextBtn = '<button type="button" class="btn btn-sun btn-lg btn-block" data-action="go-home">全部点亮啦，回探险地图看看 🗺️</button>';
    }
    return `
      <main class="result-page">
        <div class="result-page-inner">
          <section class="result-card" aria-labelledby="result-title">
            <div class="result-mascot-wrap" aria-hidden="true">
              <svg class="result-mascot" viewBox="0 0 240 240"><use href="#bobo"></use></svg>
              <span class="result-star s1">✦</span>
              <span class="result-star s2">★</span>
              <span class="result-star s3">✧</span>
            </div>
            <p class="result-eyebrow">${stage.icon} ${esc(unit.name)} · ${esc(stage.name)} 完成</p>
            <h1 id="result-title">${esc(titleMap[stage.id] || '太棒啦！')}</h1>
            <p class="result-sub">${esc(sub)}</p>
            <div class="reward-chips">${chips}</div>
            ${mastery}
            <div class="result-stats">${statsHTML}</div>
            ${newStickersHTML}
            <div class="result-actions">
              ${nextBtn}
              <div class="result-actions-row">
                ${unit.dialogue ? `<button type="button" class="btn btn-ghost" data-action="open-dialogue" data-unit="${unit.id}">💬 演小对话${dlgDone ? ' ✓' : ''}</button>` : ''}
                <button type="button" class="btn btn-ghost" data-action="retry-stage">🔄 再玩一次</button>
                <button type="button" class="btn btn-ghost" data-action="go-home">🗺️ 回到地图</button>
              </div>
            </div>
          </section>
        </div>
      </main>`;
  }

  function renderLesson() {
    const l = app.lesson;
    if (!l) return renderHome();
    const unit = UNIT_MAP[l.unitId];
    const stage = STAGE_MAP[l.stageId];
    if (!unit || !stage) return renderHome();
    const vars = `--u-color:${unit.color};--u-dark:${unit.dark};--u-soft:${unit.soft};--u-border:${unit.border}`;
    if (l.result) {
      return `<div class="lesson-shell result-shell" data-view="lesson" style="${vars}">${renderResult(l, unit, stage)}</div>`;
    }
    let body = '';
    if (l.stageId === 'learn') body = renderLearn(l, unit, stage);
    else if (l.stageId === 'listen') body = renderListen(l, unit, stage);
    else if (l.stageId === 'match') body = renderMatch(l, unit, stage);
    else if (l.stageId === 'speak') body = renderSpeak(l, unit, stage);
    return `<div class="lesson-shell" data-view="lesson" style="${vars}">${renderFocusBar(l, unit, stage)}${body}</div>`;
  }

  /* =====================================================
     闯关：交互逻辑
     ===================================================== */
  function startStage(unitId, stageId) {
    const unit = UNIT_MAP[unitId];
    const stage = STAGE_MAP[stageId];
    if (!unit || !stage) { navigate('home'); return; }
    clearConfetti();
    stopDialoguePlay();
    cleanupLesson();
    app.modal = null;
    renderModal();
    const words = unit.words;
    const l = { unitId: unit.id, stageId: stage.id, words, index: 0, timers: [], finished: false, result: null };
    if (stageId === 'listen') {
      l.listen = {
        questions: shuffle(words).map((w) => {
          const others = shuffle(words.filter((x) => x.id !== w.id)).slice(0, 3);
          return { wordId: w.id, options: shuffle([w, ...others]).map((x) => x.id), solved: false, firstTry: true, wrong: [] };
        }),
        index: 0, locked: false, feedback: null, firstTryCorrect: 0
      };
    } else if (stageId === 'match') {
      const rounds = chunk(shuffle(words).map((w) => w.id), 4);
      l.match = {
        rounds, index: 0, matched: new Set(), mistake: new Set(),
        selectedWord: null, selectedPic: null, wrongWord: null, wrongPic: null, lastMatched: null,
        locked: false, firstTryCorrect: 0,
        wordOrder: shuffle(rounds[0]), picOrder: shuffle(rounds[0])
      };
    } else if (stageId === 'speak') {
      l.speak = { index: 0, recognized: 0, passed: new Set(), listening: false, status: 'idle', message: '', retriedThisWord: false, locked: false };
    }
    app.view = 'lesson';
    app.lesson = l;
    app.result = null;
    app.enter = false;
    render();
    scrollLessonTop();
    /* 在点击的同步调用链里首次朗读，避免浏览器拦截自动播放 */
    if (stageId === 'learn') speakWord(l.words[l.index]);
    else if (stageId === 'listen') speakWord(wordOf(l.unitId, l.listen.questions[0].wordId));
    else if (stageId === 'speak') speakWord(l.words[l.index]);
  }

  function goLearn(delta) {
    const l = app.lesson;
    if (!l || l.stageId !== 'learn' || l.result) return;
    const next = Math.min(l.words.length - 1, Math.max(0, l.index + delta));
    if (next === l.index) return;
    l.index = next;
    render();
    scrollLessonTop();
    speakWord(l.words[l.index]);
  }

  function playAudioForCurrent(btn) {
    const l = app.lesson;
    if (!l || l.result) return;
    const word = getCurrentWord(l);
    if (!word) return;
    if (btn && btn.classList && btn.classList.contains('big-speaker')) {
      btn.classList.remove('is-pop');
      void btn.offsetWidth;
      btn.classList.add('is-pop');
    }
    speakWord(word);
  }

  function answerListen(btn) {
    const l = app.lesson;
    if (!l || l.stageId !== 'listen' || l.result) return;
    const S = l.listen;
    if (S.locked) return;
    const q = S.questions[S.index];
    if (!q || q.solved) return;
    const pickedId = btn.dataset.word;
    const word = wordOf(l.unitId, q.wordId);
    const letterUnit = isLetterUnit(UNIT_MAP[l.unitId]);
    const phonicsUnit = isPhonicsUnit(UNIT_MAP[l.unitId]);
    const qIndex = S.index;
    if (pickedId === q.wordId) {
      q.solved = true;
      if (q.firstTry) S.firstTryCorrect += 1;
      S.locked = true;
      S.feedback = { type: 'correct', emoji: '🎉', html: letterUnit
        ? `答对啦！<strong>${esc(word.en)}</strong> 读作 ${esc(word.phonetic)}`
        : phonicsUnit
          ? `答对啦！<strong class="fb-chunks">${wordChunksHTML(word)}</strong> 读作 ${esc(word.phonetic)}，就是「${esc(word.zh)}」`
          : `答对啦！<strong>${esc(word.en)}</strong> 就是「${esc(word.zh)}」` };
      sfx.correct();
      render();
      speakWord(word);
      later(l, () => {
        if (S.index !== qIndex) return;
        if (S.index >= S.questions.length - 1) {
          finishStage(l, 'listen', { firstTryCorrect: S.firstTryCorrect });
        } else {
          S.index += 1;
          S.locked = false;
          S.feedback = null;
          render();
          scrollLessonTop();
          speakWord(wordOf(l.unitId, S.questions[S.index].wordId));
        }
      }, 1250);
    } else {
      q.firstTry = false;
      if (!q.wrong.includes(pickedId)) q.wrong.push(pickedId);
      const picked = wordOf(l.unitId, pickedId);
      S.feedback = { type: 'wrong', emoji: '💛', html: letterUnit
        ? `不是 ${esc(wordHeading(picked))} 哦，再听一遍，仔细看看字母～`
        : `不是「${esc(picked.zh)}」哦，再听一遍，仔细看看图片～` };
      sfx.wrong();
      render();
      later(l, () => {
        if (S.index !== qIndex || q.solved) return;
        speakWord(word);
        const sp = $('.big-speaker');
        if (sp) { sp.classList.remove('is-pop'); void sp.offsetWidth; sp.classList.add('is-pop'); }
      }, 700);
    }
  }

  function resolveMatch(l, wordId, picId) {
    const S = l.match;
    if (wordId === picId) {
      S.matched.add(wordId);
      if (!S.mistake.has(wordId)) S.firstTryCorrect += 1;
      S.selectedWord = null;
      S.selectedPic = null;
      S.lastMatched = wordId;
      const w = wordOf(l.unitId, wordId);
      sfx.correct();
      speakWord(w);
      const round = S.rounds[S.index];
      const roundDone = round.every((id) => S.matched.has(id));
      if (roundDone) {
        S.locked = true;
        render();
        if (S.index >= S.rounds.length - 1) {
          later(l, () => finishStage(l, 'match', { firstTryCorrect: S.firstTryCorrect }), 850);
        } else {
          later(l, () => {
            S.index += 1;
            S.matched = new Set();
            S.mistake = new Set();
            S.selectedWord = null;
            S.selectedPic = null;
            S.wrongWord = null;
            S.wrongPic = null;
            S.lastMatched = null;
            S.locked = false;
            S.wordOrder = shuffle(S.rounds[S.index]);
            S.picOrder = shuffle(S.rounds[S.index]);
            render();
            scrollLessonTop();
          }, 900);
        }
      } else {
        render();
      }
    } else {
      S.mistake.add(wordId);
      S.mistake.add(picId);
      S.wrongWord = wordId;
      S.wrongPic = picId;
      S.selectedWord = null;
      S.selectedPic = null;
      S.lastMatched = null;
      S.locked = true;
      sfx.wrong();
      render();
      later(l, () => {
        S.wrongWord = null;
        S.wrongPic = null;
        S.locked = false;
        render();
      }, 580);
    }
  }

  function handleMatchPick(kind, wordId) {
    const l = app.lesson;
    if (!l || l.stageId !== 'match' || l.result) return;
    const S = l.match;
    if (S.locked) return;
    if (!S.rounds[S.index].includes(wordId) || S.matched.has(wordId)) return;
    S.wrongWord = null;
    S.wrongPic = null;
    if (kind === 'word') {
      if (S.selectedPic) { resolveMatch(l, wordId, S.selectedPic); return; }
      if (S.selectedWord === wordId) { S.selectedWord = null; render(); return; }
      S.selectedWord = wordId;
      S.lastMatched = null;
      render();
      speakWord(wordOf(l.unitId, wordId));
      return;
    }
    if (S.selectedWord) { resolveMatch(l, S.selectedWord, wordId); return; }
    if (S.selectedPic === wordId) { S.selectedPic = null; render(); return; }
    S.selectedPic = wordId;
    S.lastMatched = null;
    render();
  }

  /* 关卡结算：星星、每日目标、贴纸、徽章、掌握度 */
  function finishStage(l, stageId, data = {}) {
    if (!l || l.finished || l.result) return;
    l.finished = true;
    if (activeRecognition) cancelRecognition();
    clearLessonTimers(l);
    speech.stop();
    const unit = UNIT_MAP[l.unitId];
    const us = state.units[unit.id];
    const n = unit.words.length;
    const wasStageDone = !!us.stages[stageId];
    const wasComplete = isUnitComplete(unit.id);
    const prevStars = us.bestStars;
    us.stages[stageId] = true;
    us.lastPlayed = Date.now();

    let baseStars = 2;
    let firstTryCorrect = 0;
    let stats = [];
    if (stageId === 'learn') {
      baseStars = 2;
      const letterUnit = isLetterUnit(unit);
      const phonicsUnit = isPhonicsUnit(unit);
      stats = [
        { icon: '📚', label: letterUnit ? '学习字母' : phonicsUnit ? '学习拼读词' : '学习单词', value: `${n} <span>个</span>` },
        { icon: '🎧', label: '听的发音', value: letterUnit ? '每个字母 <span>都能反复听</span>' : phonicsUnit ? '每个拼读词 <span>都能反复听</span>' : '每个词 <span>都能反复听</span>' }
      ];
    } else if (stageId === 'listen') {
      firstTryCorrect = Math.max(0, Math.min(n, Number(data.firstTryCorrect) || 0));
      us.best.listen = Math.max(us.best.listen, firstTryCorrect);
      baseStars = 2 + firstTryCorrect;
      const pct = n ? Math.round(firstTryCorrect / n * 100) : 0;
      stats = [
        { icon: '✅', label: '一次就听对', value: `${firstTryCorrect} / ${n} <span>题</span>` },
        { icon: '🎯', label: '一次通过率', value: `${pct}<span>%</span>` }
      ];
    } else if (stageId === 'match') {
      firstTryCorrect = Math.max(0, Math.min(n, Number(data.firstTryCorrect) || 0));
      us.best.match = Math.max(us.best.match, firstTryCorrect);
      baseStars = 2 + firstTryCorrect;
      const pct = n ? Math.round(firstTryCorrect / n * 100) : 0;
      stats = [
        { icon: '🧩', label: '一次就配对', value: `${firstTryCorrect} / ${n} <span>对</span>` },
        { icon: '🎯', label: '一次通过率', value: `${pct}<span>%</span>` }
      ];
    } else if (stageId === 'speak') {
      firstTryCorrect = Math.max(0, Math.min(n, Number(data.firstTryRecognized) || 0));
      baseStars = 2 + firstTryCorrect;
      stats = [
        { icon: '🎤', label: '开口读完', value: `${n} / ${n} <span>个</span>` },
        { icon: '👂', label: '麦克风听懂', value: `${firstTryCorrect} / ${n} <span>个</span>` }
      ];
    }

    const day = ensureDaily();
    day.sessions += 1;
    state.stars += baseStars;
    day.stars += baseStars;

    const rawAfter = computeRawMastery(unit.id);
    const newMastery = Math.max(prevStars, rawAfter);
    us.bestStars = newMastery;
    const masteryUp = newMastery > prevStars;

    const allStagesDone = isUnitComplete(unit.id);
    const firstComplete = !wasComplete && allStagesDone;
    const newStickers = [];
    if (firstComplete) newStickers.push(getUnitSticker(unit));

    const goalJustMet = markGoalIfNeeded();
    evaluateBonuses().forEach((b) => newStickers.push(b));
    pruneDaily();
    saveState();

    const doneCount = stageDoneCount(unit.id);
    let next = null;
    const sameUnitNext = nextIncompleteStage(unit.id, stageId);
    if (sameUnitNext) next = { unitId: unit.id, stageId: sameUnitNext };
    else {
      for (const u of UNITS) {
        const s = nextIncompleteStage(u.id);
        if (s) { next = { unitId: u.id, stageId: s }; break; }
      }
    }

    stats.push({ icon: '⭐', label: '本关奖励', value: `+${baseStars} <span>颗</span>` });
    stats.push({ icon: '🌟', label: '累计星星', value: `${state.stars} <span>颗</span>` });

    l.result = {
      stageId,
      baseStars,
      bonusStars: goalJustMet ? 3 : 0,
      totalStars: baseStars + (goalJustMet ? 3 : 0),
      goalJustMet,
      goalMetToday: isGoalMetToday(),
      allStagesDone,
      masteryUp,
      prevMastery: prevStars,
      newMastery,
      firstComplete,
      newStickers,
      stats,
      doneCount,
      stagesLeft: STAGES.length - doneCount,
      next,
      firstTryCorrect,
      total: n,
      wasStageDone
    };
    render();
    scrollLessonTop();
    sfx.finish();
    launchConfetti();
  }

  /* =====================================================
     设置、贴纸册与弹窗交互
     ===================================================== */
  function toggleSound() {
    state.settings.sound = !state.settings.sound;
    saveState();
    $$('[data-action="toggle-sound"]').forEach((b) => {
      b.textContent = state.settings.sound ? '🔊' : '🔇';
      b.setAttribute('aria-label', state.settings.sound ? '关闭游戏音效' : '开启游戏音效');
    });
    if (state.settings.sound) sfx.click();
    showToast(state.settings.sound ? '游戏音效已开启' : '游戏音效已关闭', state.settings.sound ? '🔊' : '🔇');
  }

  function playSticker(btn) {
    btn.classList.remove('is-bopping');
    void btn.offsetWidth;
    btn.classList.add('is-bopping');
    sfx.star();
    const name = btn.querySelector('.sticker-name');
    showToast(`「${name ? name.textContent : '贴纸'}」闪闪发光！`, '✨');
    setTimeout(() => btn.classList.remove('is-bopping'), 600);
  }

  function pickOption(btn) {
    const wrap = btn.parentElement;
    if (!wrap) return;
    wrap.querySelectorAll('.seg-btn').forEach((b) => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function previewVoice() {
    const rateEl = $('.seg-btn.is-active[data-group="rate"]');
    const voiceEl = $('#setting-voice');
    const rate = rateEl && rateEl.dataset.value === 'slow' ? 0.72 : 0.92;
    const voiceURI = voiceEl ? voiceEl.value : state.settings.voiceURI;
    const ok = speech.speak("Hello! I am Bobo. Let's learn English together!", { rate, voiceURI });
    if (ok) showToast('正在试听，听一听喜不喜欢这个声音～', '🔊');
  }

  function saveSettingsFromForm() {
    const nameInput = $('#setting-name');
    const name = nameInput ? nameInput.value.trim().slice(0, 12) : '';
    if (name) state.childName = name;
    const goalEl = $('.seg-btn.is-active[data-group="goal"]');
    const rateEl = $('.seg-btn.is-active[data-group="rate"]');
    const soundEl = $('.seg-btn.is-active[data-group="sound"]');
    const voiceEl = $('#setting-voice');
    const prevGoal = state.settings.dailyGoal;
    if (goalEl && ['1', '2', '3'].includes(goalEl.dataset.value)) state.settings.dailyGoal = Number(goalEl.dataset.value);
    if (rateEl) state.settings.rate = rateEl.dataset.value === 'slow' ? 'slow' : 'normal';
    if (soundEl) state.settings.sound = soundEl.dataset.value !== 'off';
    if (voiceEl) state.settings.voiceURI = voiceEl.value || '';

    const goalJustMet = markGoalIfNeeded();
    const newly = evaluateBonuses();
    pruneDaily();
    saveState();
    render();
    showToast('设置已保存', '✅');
    if (goalJustMet) showToast('今日目标已达成，额外奖励 +3⭐ 已计入星星', '🎯');
    else if (prevGoal !== state.settings.dailyGoal) showToast(`每日目标已调整为 ${state.settings.dailyGoal} 次探险`, '🎯');
    if (newly.length) showToast(`解锁新徽章：${newly.map((b) => b.name).join('、')}`, '🎖️');
  }

  function resetProgress() {
    const keepName = state.childName;
    const keepSettings = { ...state.settings };
    stopDialoguePlay();
    cleanupLesson();
    state = defaultState();
    state.childName = keepName;
    state.settings = keepSettings;
    app.lesson = null;
    app.result = null;
    app.modal = null;
    saveState();
    navigate('home');
    showToast('学习记录已清空，可以重新出发啦！', '🧹');
  }

  /* =====================================================
     路由、事件委托与启动
     ===================================================== */
  function render() {
    const root = $('#app');
    if (!root) return;
    let html = '';
    if (app.view === 'lesson' && app.lesson) html = renderLesson();
    else if (app.view === 'stickers') html = renderStickers();
    else if (app.view === 'parent') html = renderParent();
    else html = renderHome();
    root.innerHTML = html;
    document.body.dataset.view = app.view === 'lesson' && app.lesson ? 'lesson' : (app.view || 'home');
  }

  function navigate(view) {
    if (!['home', 'stickers', 'parent'].includes(view)) view = 'home';
    clearConfetti();
    stopDialoguePlay();
    cleanupLesson();
    app.modal = null;
    app.view = view;
    app.lesson = null;
    app.result = null;
    app.enter = true;
    renderModal();
    render();
    app.enter = false;
    scrollLessonTop();
  }

  function handleAction(action, el) {
    const quiet = action === 'listen-answer' || action === 'match-word' || action === 'match-pic' || action === 'speak-mic' || action === 'replay-audio' || action === 'speak-current' || action === 'speak-sentence' || action === 'speak-example'
      || action === 'speak-slow' || action === 'dialogue-line' || action === 'dialogue-step-line' || action === 'dialogue-play-all' || action === 'dialogue-mode' || action === 'dialogue-prev' || action === 'dialogue-next';
    if (!quiet) sfx.click();
    switch (action) {
      case 'nav': navigate(el.dataset.view); break;
      case 'go-home': navigate('home'); break;
      case 'quick-start': startStage(el.dataset.unit, el.dataset.stage); break;
      case 'open-unit': openModal({ type: 'unit', unitId: el.dataset.unit }); break;
      case 'close-modal': closeModal(); break;
      case 'start-stage': startStage(el.dataset.unit, el.dataset.stage); break;
      case 'open-dialogue': {
        const unitId = el.dataset.unit;
        const unit = UNIT_MAP[unitId];
        if (!unit || !unit.dialogue) break;
        openModal({ type: 'dialogue', unitId, mode: 'read', index: 0, speaking: null, playing: false, reward: null });
        break;
      }
      case 'dialogue-mode': {
        const m = app.modal;
        if (!m || m.type !== 'dialogue') break;
        const mode = el.dataset.mode === 'play' ? 'play' : 'read';
        stopDialoguePlay();
        m.mode = mode;
        m.index = 0;
        m.speaking = null;
        m.playing = false;
        renderModal();
        if (mode === 'play') {
          const unit = UNIT_MAP[m.unitId];
          const firstLine = unit && unit.dialogue && unit.dialogue.lines[0];
          if (firstLine && firstLine.who === 'bobo') speakDialogueAt(unit.id, 0, false);
        }
        break;
      }
      case 'dialogue-line': {
        const m = app.modal;
        if (!m || m.type !== 'dialogue') break;
        const i = Number(el.dataset.index);
        if (!Number.isInteger(i) || i < 0) break;
        stopDialoguePlay();
        speakDialogueAt(m.unitId, i, false);
        break;
      }
      case 'dialogue-play-all': {
        const m = app.modal;
        if (!m || m.type !== 'dialogue') break;
        if (m.playing) {
          stopDialoguePlay();
          break;
        }
        m.playing = true;
        syncDialoguePlayButton();
        speakDialogueAt(m.unitId, 0, true);
        break;
      }
      case 'dialogue-step-line': {
        const m = app.modal;
        if (!m || m.type !== 'dialogue') break;
        stopDialoguePlay();
        speakDialogueAt(m.unitId, Number(m.index) || 0, false);
        break;
      }
      case 'dialogue-prev': {
        const m = app.modal;
        if (!m || m.type !== 'dialogue') break;
        const unit = UNIT_MAP[m.unitId];
        if (!unit || !unit.dialogue) break;
        const lines = unit.dialogue.lines;
        const i = Math.max(0, Math.min(lines.length - 1, (Number(m.index) || 0) - 1));
        stopDialoguePlay();
        m.mode = 'play';
        m.index = i;
        m.speaking = null;
        m.playing = false;
        renderModal();
        if (lines[i].who === 'bobo') speakDialogueAt(unit.id, i, false);
        break;
      }
      case 'dialogue-next': {
        const m = app.modal;
        if (!m || m.type !== 'dialogue') break;
        const unit = UNIT_MAP[m.unitId];
        if (!unit || !unit.dialogue) break;
        const lines = unit.dialogue.lines;
        const cur = Math.max(0, Math.min(lines.length - 1, Number(m.index) || 0));
        stopDialoguePlay();
        if (cur >= lines.length - 1) { completeDialogue(unit.id); break; }
        m.mode = 'play';
        m.index = cur + 1;
        m.speaking = null;
        m.playing = false;
        renderModal();
        if (lines[cur + 1].who === 'bobo') speakDialogueAt(unit.id, cur + 1, false);
        break;
      }
      case 'exit-lesson':
        if (app.lesson && !app.lesson.result) openModal({ type: 'confirm-exit' });
        break;
      case 'confirm-exit': navigate('home'); break;
      case 'toggle-sound': toggleSound(); break;
      case 'learn-prev': goLearn(-1); break;
      case 'learn-next': goLearn(1); break;
      case 'learn-finish':
        if (app.lesson && app.lesson.stageId === 'learn') finishStage(app.lesson, 'learn', {});
        break;
      case 'replay-audio': playAudioForCurrent(el); break;
      case 'speak-current': {
        const w = getCurrentWord(app.lesson);
        if (w) speakWord(w);
        break;
      }
      case 'speak-sentence': {
        const w = getCurrentWord(app.lesson);
        if (w) speech.speak(w.sentence);
        break;
      }
      case 'speak-example': {
        const w = getCurrentWord(app.lesson);
        if (w && w.exampleEn) speech.speak(w.exampleEn);
        break;
      }
      case 'speak-slow': {
        const w = getCurrentWord(app.lesson);
        if (w) speech.speak(w.en, { rate: 0.55 });
        break;
      }
      case 'listen-answer': answerListen(el); break;
      case 'match-word': handleMatchPick('word', el.dataset.word); break;
      case 'match-pic': handleMatchPick('pic', el.dataset.word); break;
      case 'speak-mic': toggleMic(); break;
      case 'speak-next': passSpeak(); break;
      case 'retry-stage':
        if (app.lesson) startStage(app.lesson.unitId, app.lesson.stageId);
        break;
      case 'play-sticker': playSticker(el); break;
      case 'locked-sticker': showToast(el.dataset.lockedMsg || '再完成一些关卡就能解锁啦～', '🔒'); break;
      case 'pick-option': pickOption(el); break;
      case 'preview-voice': previewVoice(); break;
      case 'save-settings': saveSettingsFromForm(); break;
      case 'ask-reset': openModal({ type: 'confirm-reset' }); break;
      case 'confirm-reset': resetProgress(); break;
      default: break;
    }
  }

  function onDocumentClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (app.modal && target.classList.contains('modal-backdrop')) {
      closeModal();
      return;
    }
    const el = target.closest('[data-action]');
    if (!el || el.disabled) return;
    handleAction(el.dataset.action, el, event);
  }

  function onDocumentKeydown(event) {
    if (event.key === 'Escape') {
      if (app.modal) { closeModal(); event.preventDefault(); return; }
      if (app.view === 'lesson' && app.lesson && !app.lesson.result) {
        openModal({ type: 'confirm-exit' });
        event.preventDefault();
      }
      return;
    }
    if (event.key === 'Enter' && event.target && event.target.id === 'setting-name') {
      const saveBtn = $('[data-action="save-settings"]');
      if (saveBtn) { event.preventDefault(); saveBtn.click(); }
      return;
    }
    if (app.modal || app.view !== 'lesson' || !app.lesson || app.lesson.result) return;
    if (event.target && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
    if (app.lesson.stageId === 'learn' && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      goLearn(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  function init() {
    if (speech.supported) {
      try {
        const warm = () => { if (app.view === 'parent') populateVoiceSelect(); };
        speech.getVoices();
        if (typeof window.speechSynthesis.addEventListener === 'function') {
          window.speechSynthesis.addEventListener('voiceschanged', warm);
        } else {
          window.speechSynthesis.onvoiceschanged = warm;
        }
      } catch (err) { /* ignore */ }
    }
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onDocumentKeydown);
    render();
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      const register = () => {
        try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (err) { /* ignore */ }
      };
      if (document.readyState === 'complete') register();
      else window.addEventListener('load', register, { once: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
