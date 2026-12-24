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
  const PASSAGE_MAP = typeof PASSAGES !== 'undefined' ? PASSAGES : {};
  UNITS.forEach((u) => { u.passage = PASSAGE_MAP[u.id] || null; });
  const LETTERS_A_Z = (typeof WRITING_LETTERS !== 'undefined' && Array.isArray(WRITING_LETTERS) && WRITING_LETTERS.length === 26)
    ? WRITING_LETTERS : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const WRITING_GUIDE_CFG = (typeof WRITING_GUIDE !== 'undefined' && WRITING_GUIDE && typeof WRITING_GUIDE === 'object')
    ? WRITING_GUIDE : { passRatio: 0.78, rewardStars: 1 };
  const COURSE_LEVELS_LIST = typeof COURSE_LEVELS !== 'undefined' && Array.isArray(COURSE_LEVELS) ? COURSE_LEVELS : [];
  const LEVEL_MAP = Object.fromEntries(COURSE_LEVELS_LIST.map((l) => [l.id, l]));
  const LEVEL_OF_UNIT = Object.fromEntries(COURSE_LEVELS_LIST.flatMap((l) => l.unitIds.map((id) => [id, l])));
  const REVIEW_INTERVALS_LIST = typeof REVIEW_INTERVALS !== 'undefined' && Array.isArray(REVIEW_INTERVALS) ? REVIEW_INTERVALS : [0, 1, 2, 4, 7, 15, 30];
  const REVIEW_MAX_ITEMS = typeof REVIEW_MAX === 'number' ? REVIEW_MAX : 8;
  const REVIEW_GRADUATE_AT = typeof REVIEW_GRADUATE === 'number' ? REVIEW_GRADUATE : 3;
  const WRITING_STROKES_MAP = typeof WRITING_STROKES !== 'undefined' && WRITING_STROKES ? WRITING_STROKES : {};
  const WRITING_COLORS = [
    { color: '#5B54E8', soft: '#EEECFF', dark: '#3F38BE' },
    { color: '#E4589A', soft: '#FDEFF6', dark: '#A62D69' },
    { color: '#2BA8D9', soft: '#E8F7FF', dark: '#126B9B' },
    { color: '#35B87A', soft: '#E8FAF0', dark: '#137A4C' },
    { color: '#F08A3C', soft: '#FFF2E4', dark: '#A8520E' },
    { color: '#8A63E8', soft: '#F1EBFF', dark: '#5A36B8' }
  ];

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
    return { stages, best: { listen: 0, match: 0 }, bestStars: 0, lastPlayed: 0, dialogueDone: false, passageDone: false };
  }

  function defaultState() {
    const units = {};
    UNITS.forEach((u) => { units[u.id] = emptyUnitProgress(); });
    return {
      version: 1,
      childName: '小小探险家',
      stars: 0,
      units,
      writing: {},
      mistakes: {},
      review: { done: 0, correct: 0, lastAt: 0, dailyBonusDate: '' },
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
      s.units[u.id] = {
        stages, best, bestStars,
        lastPlayed: Number(rawU.lastPlayed) || 0,
        dialogueDone: !!rawU.dialogueDone,
        passageDone: !!rawU.passageDone
      };
    });

    const writing = {};
    if (raw.writing && typeof raw.writing === 'object') {
      LETTERS_A_Z.forEach((letter) => {
        const val = raw.writing[letter];
        if (val && typeof val === 'object' && (val.upper || val.lower)) {
          writing[letter] = { upper: !!val.upper, lower: !!val.lower };
        }
      });
    }
    s.writing = writing;

    const mistakes = {};
    if (raw.mistakes && typeof raw.mistakes === 'object') {
      Object.entries(raw.mistakes).forEach(([key, val]) => {
        if (!WORD_MAP[key] || !val || typeof val !== 'object') return;
        const [kUnit, kWord] = key.split(':');
        mistakes[key] = {
          unitId: kUnit,
          wordId: kWord,
          count: Math.max(1, Number(val.count) || 1),
          reviews: Math.max(0, Number(val.reviews) || 0),
          stage: typeof val.stage === 'string' ? val.stage.slice(0, 16) : 'listen',
          lastAt: Number(val.lastAt) || 0,
          nextAt: Number(val.nextAt) || 0
        };
      });
    }
    s.mistakes = mistakes;
    const rawReview = raw.review && typeof raw.review === 'object' ? raw.review : {};
    s.review = {
      done: Math.max(0, Number(rawReview.done) || 0),
      correct: Math.max(0, Number(rawReview.correct) || 0),
      lastAt: Number(rawReview.lastAt) || 0,
      dailyBonusDate: typeof rawReview.dailyBonusDate === 'string' ? rawReview.dailyBonusDate : ''
    };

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

  function passageDoneCount() {
    return UNITS.filter((u) => u.passage && state.units[u.id] && state.units[u.id].passageDone).length;
  }

  function writingRecord(letter) {
    const rec = state.writing && state.writing[letter];
    return { upper: !!(rec && rec.upper), lower: !!(rec && rec.lower) };
  }

  function isWritingLetterDone(letter) {
    const rec = writingRecord(letter);
    return rec.upper && rec.lower;
  }

  function writingLettersDoneCount() {
    return LETTERS_A_Z.filter(isWritingLetterDone).length;
  }

  function writingCasesDoneCount() {
    return LETTERS_A_Z.reduce((sum, letter) => {
      const rec = writingRecord(letter);
      return sum + (rec.upper ? 1 : 0) + (rec.lower ? 1 : 0);
    }, 0);
  }

  function unitWritingStat(unit) {
    if (!isLetterUnit(unit)) return null;
    const letters = unit.words.map((w) => String(w.en || '').toUpperCase()).filter((x) => LETTERS_A_Z.includes(x));
    if (!letters.length) return null;
    return { done: letters.filter(isWritingLetterDone).length, total: letters.length };
  }

  /* =====================================================
     课程分层、错词本与间隔复习
     ===================================================== */
  function mistakeKey(unitId, wordId) { return `${unitId}:${wordId}`; }

  function addMistake(unitId, wordId, stage) {
    const key = mistakeKey(unitId, wordId);
    if (!WORD_MAP[key]) return false;
    const now = Date.now();
    const prev = state.mistakes[key];
    const rec = prev || { unitId, wordId, count: 0, reviews: 0, stage: stage || 'listen', lastAt: 0, nextAt: 0 };
    rec.count += 1;
    rec.reviews = 0;
    rec.stage = stage || rec.stage;
    rec.lastAt = now;
    rec.nextAt = prev ? now + DAY_MS : now;
    state.mistakes[key] = rec;
    saveState();
    return true;
  }

  function mistakeList() {
    return Object.values(state.mistakes).sort((a, b) => a.nextAt - b.nextAt || b.count - a.count);
  }

  function dueMistakes() {
    const now = Date.now();
    return mistakeList().filter((m) => m.nextAt <= now).slice(0, REVIEW_MAX_ITEMS);
  }

  function reviewAnswer(rec, correct) {
    const now = Date.now();
    state.review.done += 1;
    state.review.lastAt = now;
    let graduated = false;
    if (correct) {
      state.review.correct += 1;
      rec.reviews = (Number(rec.reviews) || 0) + 1;
      if (rec.reviews >= REVIEW_GRADUATE_AT) {
        delete state.mistakes[mistakeKey(rec.unitId, rec.wordId)];
        graduated = true;
      } else {
        const step = Math.min(rec.reviews, REVIEW_INTERVALS_LIST.length - 1);
        rec.nextAt = now + REVIEW_INTERVALS_LIST[step] * DAY_MS;
      }
    } else {
      rec.reviews = 0;
      rec.count = (Number(rec.count) || 0) + 1;
      rec.nextAt = now + DAY_MS;
    }
    rec.lastAt = now;
    saveState();
    return graduated;
  }

  function levelUnits(levelId) {
    const level = LEVEL_MAP[levelId];
    return level ? level.unitIds.map((id) => UNIT_MAP[id]).filter(Boolean) : [];
  }

  function levelProgress(levelId) {
    const level = LEVEL_MAP[levelId];
    if (!level) return null;
    const units = levelUnits(levelId);
    const stagesDone = units.reduce((sum, u) => sum + stageDoneCount(u.id), 0);
    const stagesTotal = units.length * STAGES.length;
    const completeUnits = units.filter((u) => isUnitComplete(u.id)).length;
    const mastery = units.reduce((sum, u) => sum + state.units[u.id].bestStars, 0);
    const passages = units.filter((u) => u.passage && state.units[u.id].passageDone).length;
    const next = units.find((u) => !isUnitComplete(u.id)) || units[0] || null;
    const nextStage = next ? (nextIncompleteStage(next.id) || 'learn') : null;
    const pct = stagesTotal ? Math.round(((stagesDone / stagesTotal) * 0.7 + (completeUnits / units.length) * 0.3) * 100) : 0;
    return {
      level, units, stagesDone, stagesTotal, completeUnits, mastery,
      masteryTotal: units.length * 3, passages, next, nextStage, pct,
      allDone: units.length > 0 && completeUnits === units.length
    };
  }

  function pctOf(a, b) { return b > 0 ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0; }
  function dimLevel(score) {
    if (score >= 80) return '棒极了';
    if (score >= 40) return '稳步成长';
    if (score > 0) return '刚刚起步';
    return '还没开始';
  }

  function sixDimensions() {
    const letterUnits = levelUnits('letter');
    const phonicsUnits = levelUnits('phonics');
    const themeUnits = levelUnits('theme');
    const sumStage = (list) => list.reduce((sum, u) => sum + stageDoneCount(u.id), 0);
    const sumMastery = (list) => list.reduce((sum, u) => sum + state.units[u.id].bestStars, 0);
    const sumPassage = (list) => list.filter((u) => u.passage && state.units[u.id].passageDone).length;
    const listenDone = UNITS.filter((u) => state.units[u.id].stages.listen);
    const speakDone = UNITS.filter((u) => state.units[u.id].stages.speak).length;

    const letterScore = Math.round(
      pctOf(sumStage(letterUnits), letterUnits.length * 4) * 0.45
      + pctOf(sumMastery(letterUnits), letterUnits.length * 3) * 0.25
      + pctOf(writingLettersDoneCount(), LETTERS_A_Z.length) * 0.30
    );
    const phonicsScore = Math.round(
      pctOf(sumStage(phonicsUnits), phonicsUnits.length * 4) * 0.50
      + pctOf(sumMastery(phonicsUnits), phonicsUnits.length * 3) * 0.35
      + pctOf(sumPassage(phonicsUnits), phonicsUnits.length) * 0.15
    );
    const vocabScore = Math.round(
      pctOf(sumStage(themeUnits), themeUnits.length * 4) * 0.45
      + pctOf(sumMastery(themeUnits), themeUnits.length * 3) * 0.30
      + pctOf(sumPassage(themeUnits), themeUnits.length) * 0.25
    );
    const listenScore = pctOf(
      listenDone.reduce((sum, u) => sum + state.units[u.id].best.listen, 0),
      listenDone.reduce((sum, u) => sum + u.words.length, 0)
    );
    const speakScore = Math.round(pctOf(speakDone, UNITS.length) * 0.55 + pctOf(dialogueDoneCount(), UNITS.length) * 0.45);
    const readWriteScore = Math.round(pctOf(sumPassage(UNITS), UNITS.length) * 0.55 + pctOf(writingCasesDoneCount(), LETTERS_A_Z.length * 2) * 0.45);

    return [
      { key: 'letters', label: '字母认知', emoji: '🔤', color: '#4A9FF5', score: letterScore,
        detail: `4 关进度 ${sumStage(letterUnits)}/${letterUnits.length * 4} · 描红 ${writingLettersDoneCount()}/${LETTERS_A_Z.length}`,
        advice: '多听字母名和字母音，再在「四线三格」里描几遍，大小写会记得更牢。' },
      { key: 'phonics', label: '自然拼读', emoji: '🧩', color: '#35B87A', score: phonicsScore,
        detail: `拼读 4 关 ${sumStage(phonicsUnits)}/${phonicsUnits.length * 4} · 语篇 ${sumPassage(phonicsUnits)}/${phonicsUnits.length}`,
        advice: '从「拼读星球 a」开始，点「慢慢读」听 c + at = cat，拆开拼一拼更好记。' },
      { key: 'vocab', label: '词汇积累', emoji: '🍎', color: '#F08A3C', score: vocabScore,
        detail: `主题 4 关 ${sumStage(themeUnits)}/${themeUnits.length * 4} · 语篇 ${sumPassage(themeUnits)}/${themeUnits.length}`,
        advice: '挑孩子最喜欢的主题星球玩一玩，把 apple、dog 这些词带到吃饭和出门时说。' },
      { key: 'listen', label: '听力辨音', emoji: '👂', color: '#2BA8D9', score: listenScore,
        detail: `已完成「听一听」${listenDone.length} 关 · 一次听对率 ${listenScore}%`,
        advice: '听不清就多点几次小喇叭，先听熟再选，不用急着答。' },
      { key: 'speak', label: '开口表达', emoji: '🎤', color: '#E4589A', score: speakScore,
        detail: `「开口说」${speakDone}/${UNITS.length} 关 · 小对话 ${dialogueDoneCount()}/${UNITS.length}`,
        advice: '和家长分角色演一演小对话，敢开口、愿意模仿，比读得准更重要。' },
      { key: 'readwrite', label: '阅读书写', emoji: '📖', color: '#8A63E8', score: readWriteScore,
        detail: `小语篇 ${passageDoneCount()}/${UNITS.length} 篇 · 描红 ${writingCasesDoneCount()}/${LETTERS_A_Z.length * 2} 笔`,
        advice: '每天读一篇小语篇、描一个字母，读错或写歪都没关系，坚持就很长出本领。' }
    ];
  }

  /* 徽章：满足条件时发放并返回新解锁的徽章 */
  function bonusUnlocked(id) {
    switch (id) {
      case 'alphabet': return LETTER_UNITS.length > 0 && LETTER_UNITS.every((u) => isUnitComplete(u.id));
      case 'phonics': return PHONICS_UNITS.length > 0 && PHONICS_UNITS.every((u) => isUnitComplete(u.id));
      case 'dialogues': return dialogueDoneCount() >= 5;
      case 'reading': return passageDoneCount() >= 5;
      case 'writing': return writingLettersDoneCount() >= LETTERS_A_Z.length;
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
  const app = { view: 'home', modal: null, lesson: null, result: null, enter: false, rwTab: 'read', review: null, levelFilter: 'all' };
  const dialoguePlayer = { token: 0, active: false, unitId: null, timer: null };
  let reviewTimer = null;
  const passagePlayer = { token: 0, active: false, unitId: null, timer: null };
  const theaterPlayer = { token: 0, active: false, timer: null, unitId: null, kind: null };
  const writingCtx = { active: false, letter: null, caseKey: null, canvas: null, ctx: null, guide: null, mask: null, hit: null, targetCount: 0, hitCount: 0, strokes: [], last: null, drawing: false, completed: false, paths: [], glyphBox: null };
  const writingAnim = { token: 0, active: false, hideInk: false, raf: null, timer: null, paths: [], strokeIdx: 0, pointIdx: 0, lastTime: 0 };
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
      ['readwrite', '📖', '读写乐园'],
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
      ['readwrite', '📖', '读写乐园'],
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

  function renderLevelSection() {
    if (!COURSE_LEVELS_LIST.length) return '';
    const cards = COURSE_LEVELS_LIST.map((lv, i) => {
      const p = levelProgress(lv.id);
      const style = `--lv-color:${lv.color};--lv-soft:${lv.soft};--lv-dark:${lv.dark}`;
      const nextText = p.allDone
        ? '这一层都点亮啦，可以再复习'
        : `下一站：${p.next.name} · ${STAGE_MAP[p.nextStage].name}`;
      return `
        <button type="button" class="level-card ${p.allDone ? 'is-done' : ''}" style="${style}"
          data-action="pick-level" data-level="${lv.id}" aria-label="查看${esc(lv.name)}，完成 ${p.completeUnits}/${p.units.length} 颗星球">
          <div class="level-card-top">
            <span class="level-step">第 ${i + 1} 层</span>
            <span class="level-count">${p.completeUnits}/${p.units.length} 颗</span>
          </div>
          <div class="level-card-head"><span class="level-icon" aria-hidden="true">${lv.icon}</span><h3>${esc(lv.name)}</h3></div>
          <p class="level-goal">${esc(lv.goal)}</p>
          <div class="level-bar" aria-hidden="true"><span style="width:${p.pct}%"></span></div>
          <p class="level-next">${esc(nextText)} <span aria-hidden="true">→</span></p>
        </button>`;
    }).join('');
    return `
      <section class="level-section" aria-labelledby="level-title">
        <div class="section-heading">
          <div><p class="eyebrow dark">✨ 分层学习路线</p><h2 id="level-title">一步一步，慢慢长大</h2></div>
          <p class="section-sub">字母启蒙 → 自然拼读 → 主题拓展；不锁内容，喜欢哪颗星球都可以先去</p>
        </div>
        <div class="level-grid">${cards}</div>
      </section>`;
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
    const dueCount = dueMistakes().length;
    const mistakeTotal = mistakeList().length;
    const levelFilter = ['all', 'letter', 'phonics', 'theme'].includes(app.levelFilter) ? app.levelFilter : 'all';
    const shownUnits = levelFilter === 'all' ? UNITS : levelUnits(levelFilter);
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
              <p class="hero-desc">每天 10 分钟，听一听、拼一拼、连一连、演一演、说一说，还能读小语篇、在四线三格里描一描。没有考试，也没有倒计时，只有一步一步的小惊喜。</p>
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

          <section class="review-promo ${dueCount ? 'has-due' : ''}" aria-label="错词小复习入口">
            <div class="review-promo-art" aria-hidden="true">🔁</div>
            <div class="review-promo-text">
              <p class="eyebrow dark">错词本 · 间隔复习</p>
              <h2>${dueCount ? `有 ${dueCount} 个词等着再遇见` : mistakeTotal ? '错词本都复习过啦' : '错词本干干净净，真棒！'}</h2>
              <p>${dueCount
                ? '听错、配错的词会隔一两天再回来，连续答对 3 次就毕业；多答对几次，它就变成老朋友啦。'
                : mistakeTotal
                  ? `错词本里还有 ${mistakeTotal} 个词在慢慢巩固，过几天会再来看看它们。`
                  : '认真听、慢慢选，遇到不熟的词也没关系，它会陪你多练几次。'}</p>
            </div>
            <div class="review-promo-actions">
              <button class="btn ${dueCount ? 'btn-sun' : 'btn-ghost'}" data-action="start-review" ${dueCount ? '' : 'disabled'}>
                <span aria-hidden="true">${dueCount ? '🔁' : '✨'}</span> ${dueCount ? '开始复习' : '暂无待复习'}
              </button>
              ${mistakeTotal ? `<span class="review-promo-count">错词本 ${mistakeTotal} 个 · 已复习 ${state.review.done} 次</span>` : ''}
            </div>
          </section>

          <section class="rw-promo" aria-label="读写乐园入口">
            <div class="rw-promo-art" aria-hidden="true">📖✏️</div>
            <div class="rw-promo-text">
              <p class="eyebrow dark">读写乐园</p>
              <h2>读一篇小语篇，描一描四线三格</h2>
              <p>17 篇星球小故事，配上小问答；26 个字母用手指慢慢描，读完、写好都有小星星。</p>
            </div>
            <div class="rw-promo-actions">
              <button class="btn btn-sun" data-action="nav-readwrite" data-tab="read"><span aria-hidden="true">📖</span> 去阅读 <small>${passageDoneCount()}/${UNITS.length}</small></button>
              <button class="btn btn-ghost" data-action="nav-readwrite" data-tab="write"><span aria-hidden="true">✍️</span> 去描红 <small>${writingLettersDoneCount()}/${LETTERS_A_Z.length}</small></button>
            </div>
          </section>

          ${renderLevelSection()}

          <section class="units-section" aria-labelledby="units-title">
            <div class="section-heading">
              <div><p class="eyebrow dark">学习地图</p><h2 id="units-title">选一颗星球，开始探险</h2></div>
              <p class="section-sub">${levelFilter === 'all'
                ? `${UNITS.length} 颗主题星球 · ${LETTER_TOTAL} 个字母 + ${PHONICS_TOTAL} 个拼读词 + ${WORD_TOTAL} 个常用词`
                : `${esc(LEVEL_MAP[levelFilter].name)} · 显示 ${shownUnits.length} 颗星球`}</p>
            </div>
            <div class="level-filters" role="group" aria-label="按课程层级筛选星球">
              <button type="button" class="level-filter ${levelFilter === 'all' ? 'is-active' : ''}" data-action="filter-level" data-level="all" aria-pressed="${levelFilter === 'all'}">全部 ${UNITS.length}</button>
              ${COURSE_LEVELS_LIST.map((lv) => `<button type="button" class="level-filter ${levelFilter === lv.id ? 'is-active' : ''}" data-action="filter-level" data-level="${lv.id}" aria-pressed="${levelFilter === lv.id}"><span aria-hidden="true">${lv.icon}</span> ${esc(lv.name.replace('层', ''))} ${lv.unitIds.length}</button>`).join('')}
            </div>
            <div class="unit-grid">${shownUnits.map(renderUnitCard).join('')}</div>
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
     读写乐园：语篇阅读 + 四线三格描红
     ===================================================== */
  function renderPassageCard(unit) {
    const psg = unit.passage;
    if (!psg) return '';
    const done = !!state.units[unit.id].passageDone;
    const style = `--u-color:${unit.color};--u-dark:${unit.dark};--u-soft:${unit.soft};--u-border:${unit.border}`;
    return `
      <button type="button" class="passage-card ${done ? 'is-done' : ''}" style="${style}"
        data-action="open-passage" data-unit="${unit.id}" aria-label="${done ? '再读一遍' : '读一读'}：${esc(psg.title)}，${esc(unit.name)}">
        <div class="pc-top">
          <span class="unit-icon-wrap" aria-hidden="true"><span class="unit-icon">${unit.icon}</span></span>
          <span class="pc-chip">${done ? '已读完 ✓' : '+2⭐'}</span>
        </div>
        <p class="pc-unit">${esc(unit.name)} · 小语篇</p>
        <h3 class="pc-title">${esc(psg.title)}</h3>
        <p class="pc-zh">${esc(psg.zhTitle)}</p>
        <div class="pc-foot"><span>📖 ${psg.sentences.length} 句 · 🧠 1 个小问答</span><span aria-hidden="true">→</span></div>
      </button>`;
  }

  function renderWritingCard(letter, index) {
    const rec = writingRecord(letter);
    const done = rec.upper && rec.lower;
    const theme = WRITING_COLORS[index % WRITING_COLORS.length];
    const style = `--wc-color:${theme.color};--wc-soft:${theme.soft};--wc-dark:${theme.dark}`;
    const cases = [['upper', '大写', rec.upper], ['lower', '小写', rec.lower]]
      .map(([key, label, ok]) => `<span class="wc-case ${ok ? 'is-done' : ''}" title="${label}${ok ? '已描好' : '还没描'}">${ok ? '✓' : '·'} ${label}</span>`).join('');
    return `
      <button type="button" class="writing-card ${done ? 'is-done' : ''}" style="${style}"
        data-action="open-writing" data-letter="${letter}" aria-label="描红字母 ${letter}${letter.toLowerCase()}，${done ? '已写好' : rec.upper || rec.lower ? '还差一半' : '去描红'}">
        <span class="wc-grid" aria-hidden="true"><span class="wc-letter">${letter}${letter.toLowerCase()}</span></span>
        <span class="wc-cases">${cases}</span>
        <span class="wc-foot">${done ? '已写好 ✓' : '+1⭐'}</span>
      </button>`;
  }

  function renderReadWrite() {
    const tab = app.rwTab === 'write' ? 'write' : 'read';
    const psgDone = passageDoneCount();
    const wrDone = writingLettersDoneCount();
    const entering = app.enter ? 'screen-enter' : '';
    const legend = `
      <div class="grid-legend" aria-label="四线三格示意：上格、中格、下格">
        <svg viewBox="0 0 260 88" role="img" aria-label="四条横线分成上格、中格、下格">
          <line x1="4" y1="10" x2="256" y2="10"/>
          <line x1="4" y1="32" x2="256" y2="32" class="is-mid"/>
          <line x1="4" y1="54" x2="256" y2="54" class="is-mid"/>
          <line x1="4" y1="76" x2="256" y2="76"/>
          <line x1="130" y1="10" x2="130" y2="76" class="is-center"/>
          <text x="214" y="26">上格</text><text x="214" y="48">中格</text><text x="214" y="70">下格</text>
          <text x="52" y="50" class="is-sample">Aa</text>
        </svg>
      </div>`;
    const readPanel = `
      <section class="rw-panel" aria-labelledby="rw-read-title">
        <div class="section-heading">
          <div><p class="eyebrow dark">📖 听读小语篇</p><h2 id="rw-read-title">每颗星球一篇小故事</h2></div>
          <p class="section-sub">已读完 ${psgDone} / ${UNITS.length} 篇 · 每篇首次答对小问答 +2⭐</p>
        </div>
        <div class="passage-grid">${UNITS.map(renderPassageCard).join('')}</div>
      </section>`;
    const writePanel = `
      <section class="rw-panel" aria-labelledby="rw-write-title">
        <div class="section-heading">
          <div><p class="eyebrow dark">✍️ 四线三格描红</p><h2 id="rw-write-title">用手指描一描 Aa–Zz</h2></div>
          <p class="section-sub">已写好 ${wrDone} / ${LETTERS_A_Z.length} 个字母 · 大小写都描好，首次 +1⭐</p>
        </div>
        <div class="writing-guide card">
          ${legend}
          <div class="writing-guide-text">
            <strong>怎么描？</strong>
            <p>选一个字母，先描大写，再描小写。用手指、触控笔或鼠标沿着浅粉色的字母慢慢走一走，描满就成功啦！描歪、出格都没关系，随时可以「重新描」。</p>
          </div>
        </div>
        <div class="writing-grid">${LETTERS_A_Z.map(renderWritingCard).join('')}</div>
      </section>`;
    return `
      <div class="top-shell" data-view="readwrite">
        ${renderHeader('readwrite')}
        <main id="main" class="container page ${entering}">
          <section class="page-hero rw-hero">
            <div>
              <p class="eyebrow">📖✍️ 读写乐园</p>
              <h1>读一读，描一描</h1>
              <p>先跟着啵啵听一篇星球小语篇，再动动手指在四线三格里描字母。读错、描歪都没有关系，慢慢来就好。</p>
            </div>
            <div class="rw-hero-stats">
              <div class="rw-hero-stat"><span aria-hidden="true">📖</span><div><strong>${psgDone}<small> / ${UNITS.length}</small></strong><small>小语篇</small></div></div>
              <div class="rw-hero-stat"><span aria-hidden="true">✍️</span><div><strong>${wrDone}<small> / ${LETTERS_A_Z.length}</small></strong><small>描红字母</small></div></div>
            </div>
          </section>

          <div class="rw-tabs" role="group" aria-label="读写玩法">
            <button type="button" class="rw-tab ${tab === 'read' ? 'is-active' : ''}" data-action="rw-tab" data-tab="read" aria-pressed="${tab === 'read'}"><span aria-hidden="true">📖</span> 语篇阅读 <small>${psgDone}/${UNITS.length}</small></button>
            <button type="button" class="rw-tab ${tab === 'write' ? 'is-active' : ''}" data-action="rw-tab" data-tab="write" aria-pressed="${tab === 'write'}"><span aria-hidden="true">✍️</span> 四线三格 <small>${wrDone}/${LETTERS_A_Z.length}</small></button>
          </div>

          ${tab === 'read' ? readPanel : writePanel}
        </main>
        ${renderBottomNav('readwrite')}
      </div>`;
  }

  /* =====================================================
     错词本 · 间隔复习
     ===================================================== */
  function clearReviewTimer() {
    if (reviewTimer) { clearTimeout(reviewTimer); reviewTimer = null; }
  }

  function buildReviewOptions(rec) {
    const target = wordOf(rec.unitId, rec.wordId);
    if (!target) return [];
    const unit = UNIT_MAP[rec.unitId];
    let pool = unit ? unit.words.filter((w) => w.id !== rec.wordId) : [];
    if (pool.length < 3) {
      const extra = UNITS.flatMap((u) => u.words).filter((w) => w.id !== rec.wordId && w.kind === target.kind && !pool.some((p) => p.id === w.id));
      pool = pool.concat(extra);
    }
    return shuffle([target, ...shuffle(pool).slice(0, 3)]).map((w) => w.id);
  }

  function startReview() {
    const queue = dueMistakes();
    clearReviewTimer();
    stopDialoguePlay();
    stopPassagePlay();
    stopTheater();
    stopWritingSession();
    cleanupLesson();
    clearConfetti();
    app.modal = null;
    renderModal();
    app.lesson = null;
    app.result = null;
    app.enter = false;
    app.view = 'review';
    if (!queue.length) {
      app.review = { queue: [], empty: true, finished: true };
      render();
      scrollLessonTop();
      return;
    }
    app.review = {
      queue, index: 0, options: buildReviewOptions(queue[0]),
      locked: false, solved: false, firstTry: true, wrong: [],
      feedback: null, finished: false, rightCount: 0, graduated: 0,
      dailyBonus: 0, goalBonus: 0, newStickers: []
    };
    render();
    scrollLessonTop();
    const first = wordOf(queue[0].unitId, queue[0].wordId);
    if (first) speakWord(first);
  }

  function answerReview(btn) {
    const S = app.review;
    if (!S || S.finished || S.locked || S.solved) return;
    const rec = S.queue[S.index];
    if (!rec) return;
    const pickedId = btn.dataset.word;
    const w = wordOf(rec.unitId, rec.wordId);
    if (!w) return;
    const letterUnit = isLetterUnit(UNIT_MAP[rec.unitId]);
    if (pickedId === rec.wordId) {
      const graduated = reviewAnswer(rec, S.firstTry);
      S.solved = true;
      S.locked = true;
      S.rightCount += 1;
      if (graduated) S.graduated += 1;
      S.feedback = {
        type: 'correct', emoji: graduated ? '🎓' : '🎉',
        html: graduated
          ? `太棒啦！<strong>${esc(wordHeading(w))}</strong> 连续答对 3 次，从错词本毕业啦！`
          : S.firstTry
            ? `答对啦！<strong>${esc(wordHeading(w))}</strong> 又熟悉了一点，过几天再见面～`
            : `答对啦！这个词明天还会来陪你再练一次，没关系～`
      };
      sfx.correct();
      render();
      speakWord(w);
      const cur = S.index;
      clearReviewTimer();
      reviewTimer = setTimeout(() => {
        reviewTimer = null;
        if (app.review === S && S.index === cur && !S.finished) reviewNext();
      }, 1500);
    } else {
      S.firstTry = false;
      if (!S.wrong.includes(pickedId)) S.wrong.push(pickedId);
      reviewAnswer(rec, false);
      S.feedback = { type: 'wrong', emoji: '💛', html: letterUnit
        ? '不是这个字母哦，再听一遍，仔细看看～'
        : '不是这个哦，再听一遍，仔细看看～' };
      sfx.wrong();
      render();
    }
  }

  function reviewNext() {
    const S = app.review;
    if (!S || S.finished) return;
    clearReviewTimer();
    if (S.index >= S.queue.length - 1) { finishReview(); return; }
    S.index += 1;
    S.options = buildReviewOptions(S.queue[S.index]);
    S.locked = false;
    S.solved = false;
    S.firstTry = true;
    S.wrong = [];
    S.feedback = null;
    render();
    scrollLessonTop();
    const w = wordOf(S.queue[S.index].unitId, S.queue[S.index].wordId);
    if (w) speakWord(w);
  }

  function finishReview() {
    const S = app.review;
    if (!S || S.finished) return;
    clearReviewTimer();
    const key = todayKey();
    if (state.review.dailyBonusDate !== key && S.rightCount > 0) {
      state.review.dailyBonusDate = key;
      const day = ensureDaily();
      state.stars += 1;
      day.stars += 1;
      const goalJustMet = markGoalIfNeeded();
      S.dailyBonus = 1;
      S.goalBonus = goalJustMet ? 3 : 0;
      S.newStickers = evaluateBonuses();
      pruneDaily();
      saveState();
    }
    S.finished = true;
    render();
    scrollLessonTop();
    if (S.dailyBonus) { sfx.finish(); launchConfetti(); }
  }

  function renderReview() {
    const S = app.review;
    const entering = app.enter ? 'screen-enter' : '';
    const topbar = `
      <div class="review-topbar">
        <button type="button" class="btn btn-ghost btn-sm" data-action="go-home"><span aria-hidden="true">←</span> 回到探险地图</button>
        <span class="review-topbar-tag">🔁 错词小复习 · 答错也没关系</span>
      </div>`;
    let body = '';
    if (!S || S.empty || (S.finished && !S.queue.length)) {
      body = `
        <div class="card review-empty">
          <span class="done-emoji" aria-hidden="true">✨</span>
          <h1>错词本干干净净</h1>
          <p>今天没有要复习的词啦。继续去探险地图玩一玩，遇到不熟的词，啵啵会悄悄帮你记下来～</p>
          <button type="button" class="btn btn-primary btn-lg" data-action="go-home">🗺️ 回探险地图</button>
        </div>`;
    } else if (S.finished) {
      const stickerHTML = S.newStickers && S.newStickers.length
        ? `<div class="new-stickers"><p>🎉 新收集的贴纸</p><div class="new-sticker-list">${S.newStickers.map((s) => `<span class="new-sticker"><span aria-hidden="true">${s.emoji}</span>${esc(s.name)}</span>`).join('')}</div></div>`
        : '';
      body = `
        <div class="card review-done">
          <span class="done-emoji" aria-hidden="true">🎉</span>
          <h1>复习完成啦，真棒！</h1>
          <p>这一轮遇见了 ${S.queue.length} 个词，答对 ${S.rightCount} 个${S.graduated ? `，其中 ${S.graduated} 个从错词本毕业啦` : ''}。多遇见几次，它们就会变成老朋友。</p>
          <div class="done-rewards">
            ${S.dailyBonus ? '<span class="done-reward is-star">⭐ 今日复习 +1 颗星</span>' : '<span class="done-reward is-soft">今天已经领过复习小星星，温故知新也很棒 ✨</span>'}
            ${S.goalBonus ? '<span class="done-reward is-goal">🎯 今日目标达成 +3⭐</span>' : ''}
          </div>
          ${stickerHTML}
          <div class="dialogue-actions done-actions"><button type="button" class="btn btn-ghost" data-action="start-review">🔁 再练一轮</button></div>
          <button type="button" class="btn btn-primary btn-lg btn-block" data-action="go-home">完成，回到探险地图 →</button>
        </div>`;
    } else {
      const rec = S.queue[S.index];
      const w = wordOf(rec.unitId, rec.wordId);
      const unit = UNIT_MAP[rec.unitId];
      const letterUnit = isLetterUnit(unit);
      const phonicsUnit = isPhonicsUnit(unit);
      const fb = S.feedback;
      const fbHTML = fb
        ? `<span class="fb-emoji" aria-hidden="true">${fb.emoji}</span><span>${fb.html}</span>`
        : `<span class="fb-emoji" aria-hidden="true">👂</span><span>点小喇叭听一听，再选出${letterUnit ? '对应的字母' : phonicsUnit ? '对应的拼读词' : '对应的图片'}吧！</span>`;
      const options = S.options.map((id) => {
        const opt = wordOf(rec.unitId, id);
        if (!opt) return '';
        const isCorrect = S.solved && id === rec.wordId;
        const isWrong = !isCorrect && S.wrong.includes(id);
        const cls = isCorrect ? 'is-correct' : isWrong ? 'is-wrong' : '';
        const disabled = S.locked || S.solved || isWrong;
        return `
          <button type="button" class="option-card ${letterUnit ? 'is-letter' : ''} ${phonicsUnit ? 'is-phonics' : ''} ${cls}"
            data-action="review-answer" data-word="${id}" ${disabled ? 'disabled' : ''}
            aria-label="${esc(letterUnit ? `字母选项：${wordHeading(opt)}` : phonicsUnit ? `拼读词选项：${esc(opt.en)}` : `图片选项：${esc(opt.zh)}`)}${isWrong ? '，不是这个' : ''}">
            <span class="option-art">${wordVisual(opt, 'lg')}</span>
            <span class="option-label">${wordLabelHTML(opt)}</span>
            ${isCorrect ? '<span class="option-check" aria-hidden="true">✓</span>' : ''}
            ${isWrong ? '<span class="option-cross" aria-hidden="true">✕</span>' : ''}
          </button>`;
      }).join('');
      body = `
        <div class="card review-card">
          <div class="review-progress"><span>第 ${S.index + 1} / ${S.queue.length} 个词</span><span>来自 ${esc(unit.name)}</span></div>
          <div class="quiz-prompt">
            <button type="button" class="big-speaker" data-action="review-speak" aria-label="再听一遍发音">🔊</button>
            <div class="prompt-main"><strong>${letterUnit ? 'Which letter?' : phonicsUnit ? 'Which word?' : 'What is it?'}</strong><small>听一听，选出${letterUnit ? '正确的字母' : phonicsUnit ? '对应的拼读词' : '对应的图片'}；没听清可以多点几次</small></div>
          </div>
          <div class="feedback-bar ${fb ? 'is-' + fb.type : ''}" role="status" aria-live="polite">${fbHTML}</div>
          <div class="option-grid">${options}</div>
          <p class="quiz-foot">答错也没关系，这个词过一天会再来陪你练；连续答对 3 次就从错词本毕业啦。</p>
          <div class="review-foot">
            <button type="button" class="btn btn-ghost" data-action="go-home">先回地图</button>
            ${S.solved ? '<button type="button" class="btn btn-primary" data-action="review-next">下一个 →</button>' : ''}
          </div>
        </div>`;
    }
    return `
      <div class="top-shell" data-view="review">
        ${renderHeader('home')}
        <main id="main" class="container page ${entering}">
          ${topbar}
          ${body}
        </main>
        ${renderBottomNav('home')}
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

  function renderSixRadar(dims) {
    const cx = 190;
    const cy = 146;
    const R = 88;
    const point = (i, ratio) => {
      const ang = (-90 + i * 60) * Math.PI / 180;
      return [cx + Math.cos(ang) * R * ratio, cy + Math.sin(ang) * R * ratio];
    };
    const rings = [0.33, 0.66, 1].map((r) => {
      const pts = dims.map((_, i) => point(i, r).map((n) => n.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" class="radar-ring ${r === 1 ? 'is-outer' : ''}"/>`;
    }).join('');
    const axes = dims.map((_, i) => {
      const [x, y] = point(i, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="radar-axis"/>`;
    }).join('');
    const shape = dims.map((d, i) => point(i, Math.max(0.04, d.score / 100)).map((n) => n.toFixed(1)).join(',')).join(' ');
    const dots = dims.map((d, i) => {
      const [x, y] = point(i, Math.max(0.04, d.score / 100));
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${d.color}" stroke="#fff" stroke-width="2"/>`;
    }).join('');
    const labels = dims.map((d, i) => {
      const [x, y] = point(i, 1.24);
      const anchor = Math.abs(x - cx) < 12 ? 'middle' : x > cx ? 'start' : 'end';
      return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anchor}" class="radar-label">${d.emoji} ${esc(d.label)}</text>`;
    }).join('');
    return `<svg class="six-radar" viewBox="0 0 380 300" role="img" aria-label="六维能力雷达图：${esc(dims.map((d) => `${d.label} ${d.score} 分`).join('，'))}">${rings}${axes}<polygon points="${shape}" class="radar-shape"/>${dots}${labels}</svg>`;
  }

  function renderParent() {
    const week = getLastSevenDays();
    const weekSessions = week.reduce((sum, d) => sum + d.sessions, 0);
    const weekStars = week.reduce((sum, d) => sum + d.stars, 0);
    const doneUnits = UNITS.filter((u) => isUnitComplete(u.id)).length;
    const streak = getStreak();
    const entering = app.enter ? 'screen-enter' : '';
    const dims = sixDimensions();
    const lowestDim = dims.slice().sort((a, b) => a.score - b.score)[0];
    const avgScore = Math.round(dims.reduce((sum, d) => sum + d.score, 0) / dims.length);
    const levelSummary = COURSE_LEVELS_LIST.map((lv) => {
      const p = levelProgress(lv.id);
      return `${lv.icon} ${esc(lv.name)} ${p.completeUnits}/${p.units.length}`;
    }).join(' · ');
    const mistakes = mistakeList();
    const due = dueMistakes();
    const dueKeys = new Set(due.map((m) => mistakeKey(m.unitId, m.wordId)));
    const reviewRate = state.review.done ? Math.round(state.review.correct / state.review.done * 100) : 0;
    const mistakeRows = mistakes.slice(0, 6).map((m) => {
      const w = wordOf(m.unitId, m.wordId);
      if (!w) return '';
      const isDue = dueKeys.has(mistakeKey(m.unitId, m.wordId));
      const stageName = m.stage === 'match' ? '连一连' : '听一听';
      return `
        <div class="mistake-row">
          <span class="mr-emoji" aria-hidden="true">${wordVisual(w, 'sm')}</span>
          <span class="mr-word"><strong>${esc(wordHeading(w))}</strong><small>${esc(w.zh)} · ${stageName}错过 ${m.count} 次</small></span>
          <span class="mr-status ${isDue ? 'is-due' : ''}">${isDue ? '今天可复习' : '过几天再来'}</span>
        </div>`;
    }).join('');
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
      const us = state.units[u.id];
      const done = stageDoneCount(u.id);
      const stars = us.bestStars;
      const dlgDone = !!us.dialogueDone;
      const psgDone = !!us.passageDone;
      const wl = unitWritingStat(u);
      const extras = [
        dlgDone ? '💬 小对话 ✓' : '',
        psgDone ? '📖 语篇 ✓' : '',
        wl ? `✍️ ${wl.done}/${wl.total}` : ''
      ].filter(Boolean).join(' · ');
      return `
        <div class="unit-report-row">
          <span class="u-emoji" style="background:${u.soft}" aria-hidden="true">${u.icon}</span>
          <div class="u-report-info">
            <div><strong>${esc(u.name)}</strong><span>${done}/4 关${extras ? ' · ' + extras : ''}</span></div>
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
            <div class="report-card"><span class="report-ico" style="--r-soft:#E7FAF7" aria-hidden="true">📖</span><div class="report-meta"><span class="report-value">${passageDoneCount()}<small>/ ${UNITS.length} 篇</small></span><span class="report-label">小语篇读完</span></div></div>
            <div class="report-card"><span class="report-ico" style="--r-soft:#F1EBFF" aria-hidden="true">✍️</span><div class="report-meta"><span class="report-value">${writingLettersDoneCount()}<small>/ ${LETTERS_A_Z.length} 个</small></span><span class="report-label">字母描红完成</span></div></div>
            <div class="report-card"><span class="report-ico" style="--r-soft:#FFF4E2" aria-hidden="true">🎖️</span><div class="report-meta"><span class="report-value">${getStickerCount()}<small>/ ${UNITS.length + BONUS_STICKERS.length} 枚</small></span><span class="report-label">贴纸已收集</span></div></div>
          </section>

          <section class="card six-report" aria-labelledby="six-report-title">
            <div class="card-heading">
              <div><p class="eyebrow dark">📊 六维评价报告</p><h2 id="six-report-title">孩子的能力小画像</h2></div>
              <span class="soft-tag">综合成长指数 ${avgScore} / 100</span>
            </div>
            <div class="six-body">
              <div class="six-chart">${renderSixRadar(dims)}</div>
              <div class="six-dims">
                ${dims.map((d) => `
                  <div class="dim-row">
                    <div class="dim-top"><span><em aria-hidden="true">${d.emoji}</em> ${esc(d.label)}</span><strong style="color:${d.color}">${d.score}<small> 分</small></strong></div>
                    <div class="dim-bar" aria-hidden="true"><span style="width:${d.score}%;background:${d.color}"></span></div>
                    <small>${esc(d.detail)} · ${dimLevel(d.score)}</small>
                  </div>`).join('')}
              </div>
            </div>
            <div class="six-foot">
              <p><strong>分层进度：</strong>${levelSummary}</p>
              <p><strong>陪学建议：</strong>${lowestDim ? esc(lowestDim.advice) : '每天陪孩子玩 10 分钟，慢慢来就好。'}</p>
              <small>评价只根据本设备上的闯关、对话、语篇与描红记录自动计算，用来鼓励孩子，不是考试或排名。</small>
            </div>
          </section>

          <section class="card mistake-report" aria-labelledby="mistake-report-title">
            <div class="card-heading">
              <div><p class="eyebrow dark">🔁 错词本 · 间隔复习</p><h2 id="mistake-report-title">再遇见一次，就更熟啦</h2></div>
              <button type="button" class="btn btn-primary btn-sm" data-action="start-review" ${due.length ? '' : 'disabled'}>${due.length ? '🔁 带孩子复习' : '✨ 暂无待复习'}</button>
            </div>
            <div class="mistake-stats">
              <div><strong>${due.length}<small> 个</small></strong><span>今天可复习</span></div>
              <div><strong>${mistakes.length}<small> 个</small></strong><span>错词本里</span></div>
              <div><strong>${state.review.done}<small> 次</small></strong><span>累计复习</span></div>
              <div><strong>${reviewRate}<small>%</small></strong><span>复习答对率</span></div>
            </div>
            ${mistakeRows ? `<div class="mistake-list">${mistakeRows}</div>` : '<p class="mistake-empty">错词本现在是空的，说明孩子学得很稳；听错或配错的词会自动收进来，过一两天陪孩子再练一练。</p>'}
            ${mistakes.length > 6 ? `<p class="mistake-more">还有 ${mistakes.length - 6} 个词在错词本里，复习时会自动安排～</p>` : ''}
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
              <div class="parent-tip"><span class="num">03</span><strong>分角色演、读小语篇、描一描</strong><p>和孩子演一演小对话、读一读每颗星球的小语篇；用手指在四线三格里描字母，写歪也没关系，敢动笔就是进步。</p></div>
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
    const psg = unit.passage;
    const passageEntry = psg ? `
      <button type="button" class="dialogue-entry passage-entry ${us.passageDone ? 'is-done' : ''}" data-action="open-passage" data-unit="${unit.id}">
        <span class="de-emoji" aria-hidden="true">📖</span>
        <span class="de-text">
          <span class="de-top"><strong>小语篇 · ${esc(psg.title)}</strong><em>${us.passageDone ? '已读完 ✓' : '+2⭐'}</em></span>
          <small>${esc(psg.zhTitle)} · 听读 / 小问答</small>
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
          ${passageEntry}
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
    const mode = m.mode === 'play' || m.mode === 'done' || m.mode === 'theater' ? m.mode : 'read';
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
      <div class="dialogue-tabs is-three" role="group" aria-label="小对话玩法">
        <button type="button" class="dialogue-tab ${mode === 'read' ? 'is-active' : ''}" data-action="dialogue-mode" data-mode="read" aria-pressed="${mode === 'read'}"><span aria-hidden="true">📖</span> 听一听</button>
        <button type="button" class="dialogue-tab ${mode === 'theater' ? 'is-active' : ''}" data-action="theater-open" aria-pressed="${mode === 'theater'}"><span aria-hidden="true">🎬</span> 跟读剧场</button>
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
          <button type="button" class="btn btn-ghost" data-action="theater-open"><span aria-hidden="true">🎬</span> 跟读剧场</button>
          <button type="button" class="btn btn-primary btn-lg" data-action="dialogue-mode" data-mode="play"><span aria-hidden="true">🎭</span> 演一演</button>
        </div>
        <p class="dialogue-tip">点任意一句听听怎么读，也可以「连播全部」；想一句一句跟着读，就打开「跟读剧场」吧！</p>`;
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
    } else if (mode === 'theater') {
      body = renderTheaterBody(m);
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
    stopDialoguePlay();
    stopTheater();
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

  /* =====================================================
     语篇阅读弹窗：逐句听读 + 连播 + 图片小问答
     ===================================================== */
  function setPassageHighlight(index) {
    const root = $('#modal-root');
    if (!root) return;
    root.querySelectorAll('.is-speaking').forEach((el) => el.classList.remove('is-speaking'));
    if (index === null || index === undefined) return;
    root.querySelectorAll(`[data-psentence="${index}"]`).forEach((el) => el.classList.add('is-speaking'));
  }

  function syncPassagePlayButton() {
    const btn = document.querySelector('#modal-root [data-action="passage-play-all"]');
    if (!btn) return;
    const playing = !!(app.modal && app.modal.type === 'passage' && app.modal.playing);
    btn.classList.toggle('is-playing', playing);
    btn.innerHTML = playing
      ? '<span aria-hidden="true">⏹</span> 停止连播'
      : '<span aria-hidden="true">▶</span> 连播全文';
    btn.setAttribute('aria-label', playing ? '停止连播全文' : '连播全文');
  }

  function finishPassagePlayback(sequence) {
    passagePlayer.active = false;
    passagePlayer.unitId = null;
    if (passagePlayer.timer) { clearTimeout(passagePlayer.timer); passagePlayer.timer = null; }
    if (app.modal && app.modal.type === 'passage') {
      app.modal.speaking = null;
      if (sequence) app.modal.playing = false;
    }
    setPassageHighlight(null);
    if (sequence) syncPassagePlayButton();
  }

  function stopPassagePlay() {
    passagePlayer.token += 1;
    if (passagePlayer.timer) { clearTimeout(passagePlayer.timer); passagePlayer.timer = null; }
    const wasActive = passagePlayer.active;
    const wasPlaying = !!(app.modal && app.modal.type === 'passage' && app.modal.playing);
    passagePlayer.active = false;
    passagePlayer.unitId = null;
    if (wasActive) speech.stop();
    if (app.modal && app.modal.type === 'passage') {
      app.modal.speaking = null;
      app.modal.playing = false;
    }
    setPassageHighlight(null);
    if (wasPlaying) syncPassagePlayButton();
  }

  function speakPassageAt(unitId, startIndex, sequence) {
    const unit = UNIT_MAP[unitId];
    const lines = unit && unit.passage && unit.passage.sentences;
    if (!lines || !lines.length) return;
    if (passagePlayer.timer) { clearTimeout(passagePlayer.timer); passagePlayer.timer = null; }
    const token = ++passagePlayer.token;
    passagePlayer.active = true;
    passagePlayer.unitId = unitId;
    const isCurrent = () => token === passagePlayer.token
      && !!app.modal && app.modal.type === 'passage' && app.modal.unitId === unitId;

    const say = (i) => {
      passagePlayer.timer = null;
      if (!isCurrent()) return;
      if (i >= lines.length) { finishPassagePlayback(!!sequence); return; }
      app.modal.speaking = i;
      setPassageHighlight(i);
      const started = speech.speak(lines[i].en, {
        onend: () => {
          if (token !== passagePlayer.token || !isCurrent()) return;
          if (sequence && i + 1 < lines.length) {
            passagePlayer.timer = setTimeout(() => say(i + 1), 520);
          } else {
            finishPassagePlayback(!!sequence);
          }
        }
      });
      if (!started) finishPassagePlayback(true);
    };
    say(Math.max(0, Math.min(lines.length - 1, Number(startIndex) || 0)));
  }

  function renderPassageModal(m) {
    const unit = UNIT_MAP[m.unitId];
    const psg = unit && unit.passage;
    if (!psg || !Array.isArray(psg.sentences) || !psg.sentences.length) return '';
    const isDone = !!(state.units[unit.id] && state.units[unit.id].passageDone);
    const mode = m.mode === 'done' || m.mode === 'theater' ? m.mode : 'read';
    const style = `--u-color:${unit.color};--u-dark:${unit.dark};--u-soft:${unit.soft};--u-border:${unit.border}`;
    const head = `
      <div class="modal-head dialogue-head passage-head">
        <span class="unit-icon-wrap lg" aria-hidden="true"><span class="unit-icon">${unit.icon}</span></span>
        <div>
          <p class="dialogue-eyebrow">📖 ${esc(unit.name)} · 小语篇</p>
          <h2 id="passage-modal-title">${esc(psg.title)}</h2>
          <p class="modal-blurb">${esc(psg.zhTitle)} · ${psg.sentences.length} 句${isDone ? ' · <b class="dlg-done-tag">已读完 ✓</b>' : ''}</p>
        </div>
      </div>`;
    let body = '';
    if (mode === 'read') {
      const q = psg.question;
      const rows = psg.sentences.map((ln, i) => `
        <button type="button" class="psg-line" data-action="passage-sentence" data-index="${i}" data-psentence="${i}" aria-label="听第 ${i + 1} 句：${esc(ln.en)}">
          <span class="psg-no" aria-hidden="true">${i + 1}</span>
          <span class="psg-text"><span class="psg-en">${esc(ln.en)}</span><span class="psg-zh">${esc(ln.zh)}</span></span>
          <span class="psg-play" aria-hidden="true">🔊</span>
        </button>`).join('');
      const order = Array.isArray(m.optionOrder) && m.optionOrder.length === q.options.length
        ? m.optionOrder : q.options.map((_, i) => i);
      const wrong = Array.isArray(m.wrong) ? m.wrong : [];
      const options = order.map((idx) => {
        const opt = q.options[idx];
        const bad = wrong.includes(idx);
        return `
          <button type="button" class="psg-opt ${bad ? 'is-wrong' : ''}" data-action="passage-option" data-index="${idx}"
            ${bad ? 'disabled aria-disabled="true"' : ''} aria-label="${esc(opt.label)}，${esc(opt.zh)}">
            <span class="psg-opt-emoji" aria-hidden="true">${esc(opt.emoji)}</span>
            <span class="psg-opt-label">${esc(opt.label)}</span>
            <span class="psg-opt-zh">${esc(opt.zh)}</span>
            ${bad ? '<span class="psg-opt-mark" aria-hidden="true">↺</span>' : ''}
          </button>`;
      }).join('');
      const feedback = m.feedback || '读完了吗？选一选，看看小脑袋记住了什么。';
      body = `
        <div class="passage-sheet">
          <div class="psg-sheet-head"><span class="psg-tag">📖 读一读</span><small>点任意一句听发音</small></div>
          <div class="psg-lines">${rows}</div>
          <div class="passage-actions">
            <button type="button" class="btn btn-ghost" data-action="passage-play-all" aria-label="连播全文"><span aria-hidden="true">▶</span> 连播全文</button>
            <button type="button" class="btn btn-ghost" data-action="theater-open"><span aria-hidden="true">🎬</span> 跟读剧场</button>
          </div>
        </div>
        <div class="psg-quiz">
          <div class="psg-quiz-head"><span class="psg-quiz-badge">🧠 小问答</span><span class="psg-quiz-reward">${isDone ? '已经领过奖励，温故知新 ✨' : '首次答对 +2⭐'}</span></div>
          <p class="psg-q"><strong>${esc(q.en)}</strong><span>${esc(q.zh)}</span></p>
          <div class="psg-options" role="group" aria-label="小问答选项">${options}</div>
          <p class="psg-feedback" role="status" aria-live="polite">${esc(feedback)}</p>
        </div>
        <p class="dialogue-tip">先一句一句听，也可以「连播全文」；想一句一句跟着读，就打开「跟读剧场」，读完再来做小问答。</p>`;
    } else if (mode === 'theater') {
      body = renderTheaterBody(m);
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
        <div class="roleplay-done passage-done">
          <span class="done-emoji" aria-hidden="true">📖</span>
          <h2 class="done-title">${rw.first ? '小语篇读完啦，真棒！' : '又读了一遍，越来越熟练啦！'}</h2>
          <p class="done-sub">你读懂了「${esc(psg.title)}」，还答对了小问答。${rw.first ? '故事里的英语已经装进小脑袋啦！' : '多读几遍，这些句子会越来越熟悉哦。'}</p>
          <div class="done-rewards">${rewards}</div>
          ${newStickersHTML}
          <div class="dialogue-actions done-actions">
            <button type="button" class="btn btn-ghost" data-action="passage-mode"><span aria-hidden="true">📖</span> 再读一遍</button>
          </div>
          <button type="button" class="btn btn-primary btn-lg btn-block" data-action="close-modal">完成，回到读写乐园 →</button>
        </div>`;
    }
    return `
      <div class="modal-backdrop" data-backdrop="passage">
        <div class="modal passage-modal" role="dialog" aria-modal="true" aria-labelledby="passage-modal-title" style="${style}">
          <button type="button" class="modal-close" data-action="close-modal" aria-label="关闭小语篇">✕</button>
          ${head}
          ${body}
        </div>
      </div>`;
  }

  /* 第一次答对语篇小问答：+2⭐（不计入探险次数），并检查成长徽章 */
  function completePassage(unitId) {
    const unit = UNIT_MAP[unitId];
    if (!unit || !unit.passage) return;
    const us = state.units[unit.id];
    const first = !us.passageDone;
    let goalBonus = 0;
    let newStickers = [];
    if (first) {
      us.passageDone = true;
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
    stopPassagePlay();
    stopTheater();
    app.modal = {
      type: 'passage', unitId: unit.id, mode: 'done',
      optionOrder: [], wrong: [], feedback: '', speaking: null, playing: false,
      reward: { first, stars: first ? 2 : 0, goalBonus, newStickers }
    };
    if (first) render();
    renderModal();
    if (first) {
      sfx.finish();
      launchConfetti();
    }
  }

  /* =====================================================
     跟读小剧场：逐句朗读 → 留白跟读 → 自动下一句
     小对话和小语篇共用，没有计时和打分，只陪孩子慢慢说。
     ===================================================== */
  function theaterLines(m) {
    const unit = m && UNIT_MAP[m.unitId];
    if (!unit) return [];
    if (m.type === 'dialogue') return (unit.dialogue && unit.dialogue.lines) || [];
    return (unit.passage && unit.passage.sentences) || [];
  }

  function stopTheater() {
    theaterPlayer.token += 1;
    if (theaterPlayer.timer) { clearTimeout(theaterPlayer.timer); theaterPlayer.timer = null; }
    const wasActive = theaterPlayer.active;
    theaterPlayer.active = false;
    theaterPlayer.unitId = null;
    theaterPlayer.kind = null;
    if (wasActive) speech.stop();
    if (app.modal && app.modal.mode === 'theater') app.modal.theaterPlaying = false;
  }

  function renderTheaterBody(m) {
    const lines = theaterLines(m);
    if (!lines.length) return '';
    const index = Math.max(0, Math.min(lines.length - 1, Number(m.index) || 0));
    const line = lines[index];
    const who = m.type === 'dialogue' && line.who === 'kid' ? 'kid' : 'bobo';
    const name = who === 'kid' ? speakerName('kid') : '啵啵';
    const dots = lines.map((_, i) => `<span class="rp-dot ${i === index ? 'is-current' : i < index ? 'is-done' : ''}"></span>`).join('');
    const phase = m.theaterPhase || 'listen';
    const hint = phase === 'repeat' ? '🎤 轮到你啦，跟着大声读一遍～没有计时，慢慢来。'
      : phase === 'finishedLast' ? (m.type === 'dialogue'
        ? '🎉 整段对话读完啦！点下面按钮，领取你的小星星。'
        : '🎉 整篇小语篇读完啦！点下面按钮，去做个小问答吧。')
        : phase === 'paused' ? '⏸ 已暂停，准备好就点「继续朗读」～'
          : '🔊 仔细听啵啵读，听完会留一小会儿给你跟读。';
    const last = index >= lines.length - 1;
    const nextLabel = last
      ? (m.type === 'dialogue' ? '🎉 演完啦，领小星星' : '🧠 读完啦，去做小问答')
      : '我读好啦，下一句 →';
    return `
      <div class="theater-stage" data-line="${index}">
        <div class="theater-top"><span class="theater-step">第 ${index + 1} / ${lines.length} 句</span><div class="roleplay-dots" aria-hidden="true">${dots}</div></div>
        <div class="theater-scene is-${who} ${phase === 'repeat' ? 'is-repeat' : ''}">
          <span class="theater-avatar" aria-hidden="true">${who === 'kid' ? '🧒' : '🪐'}</span>
          <div class="theater-bubble">
            <span class="theater-speaker">${esc(name)}${m.type === 'passage' ? ' · 读给你听' : ''}</span>
            <strong class="theater-en">${esc(line.en)}</strong>
            <span class="theater-zh">${esc(line.zh)}</span>
          </div>
        </div>
        <p class="theater-hint" role="status" aria-live="polite">${esc(hint)}</p>
        ${phase === 'repeat' ? '<div class="theater-repeat" aria-hidden="true"><span></span></div>' : ''}
      </div>
      <div class="dialogue-actions theater-actions">
        <button type="button" class="btn btn-ghost" data-action="theater-replay"><span aria-hidden="true">🔊</span> 再听一遍</button>
        <button type="button" class="btn btn-ghost" data-action="theater-toggle"><span aria-hidden="true">${m.theaterPlaying ? '⏸' : '▶'}</span> ${m.theaterPlaying ? '暂停' : '继续朗读'}</button>
        <button type="button" class="btn btn-primary btn-lg theater-next" data-action="theater-next">${nextLabel}</button>
      </div>
      <p class="dialogue-tip">每句读完会停一小会儿给孩子跟读，没有计时、也不打分；想多听几遍就点「再听一遍」。</p>`;
  }

  function speakTheaterAt(unitId, kind, index, auto) {
    const m = app.modal;
    if (!m || m.type !== kind || m.mode !== 'theater') return;
    const lines = theaterLines(m);
    if (!lines.length) return;
    if (theaterPlayer.timer) { clearTimeout(theaterPlayer.timer); theaterPlayer.timer = null; }
    const token = ++theaterPlayer.token;
    theaterPlayer.active = true;
    theaterPlayer.unitId = unitId;
    theaterPlayer.kind = kind;
    const isCurrent = () => token === theaterPlayer.token
      && !!app.modal && app.modal.type === kind && app.modal.mode === 'theater' && app.modal.unitId === unitId;
    const i = Math.max(0, Math.min(lines.length - 1, Number(index) || 0));
    m.index = i;
    m.theaterPhase = 'listen';
    m.theaterPlaying = true;
    renderModal(true);
    const started = speech.speak(lines[i].en, {
      onend: () => {
        if (token !== theaterPlayer.token || !isCurrent()) return;
        theaterPlayer.active = false;
        if (!auto || i >= lines.length - 1) {
          m.theaterPlaying = false;
          m.theaterPhase = auto ? 'finishedLast' : 'paused';
          renderModal(true);
          return;
        }
        m.theaterPhase = 'repeat';
        renderModal(true);
        theaterPlayer.timer = setTimeout(() => {
          theaterPlayer.timer = null;
          if (token !== theaterPlayer.token || !isCurrent()) return;
          speakTheaterAt(unitId, kind, i + 1, true);
        }, 1750);
      }
    });
    if (!started) {
      theaterPlayer.active = false;
      m.theaterPlaying = false;
      m.theaterPhase = 'paused';
      renderModal(true);
    }
  }

  /* =====================================================
     四线三格描红：Canvas 底色 + 浅粉示范字 + 覆盖度检测
     ===================================================== */
  const WRITE_W = 720;
  const WRITE_H = 420;
  const WRITE_CELL = 6;
  const WRITE_LINES = [36, 148, 260, 372];
  const WRITE_FONT = '"Comic Sans MS", "Chalkboard SE", "Segoe Print", "Trebuchet MS", "Arial Rounded MT Bold", sans-serif';
  const WRITE_DESCENDERS = ['G', 'J', 'P', 'Q', 'Y'];
  const WRITE_ASCENDERS = ['B', 'D', 'F', 'H', 'K', 'L', 'T'];

  function writingBand(letter, caseKey) {
    if (caseKey === 'upper') return [WRITE_LINES[0] + 8, WRITE_LINES[2] - 8];
    const low = letter.toLowerCase();
    if (low === 't') return [WRITE_LINES[0] + 48, WRITE_LINES[2] - 8];
    if (low === 'i' || low === 'j') return [WRITE_LINES[0] + 20, WRITE_DESCENDERS.includes(letter) ? WRITE_LINES[3] - 8 : WRITE_LINES[2] - 8];
    if (WRITE_DESCENDERS.includes(letter)) return [WRITE_LINES[1] + 8, WRITE_LINES[3] - 8];
    if (WRITE_ASCENDERS.includes(letter)) return [WRITE_LINES[0] + 8, WRITE_LINES[2] - 8];
    return [WRITE_LINES[1] + 8, WRITE_LINES[2] - 8];
  }

  function measureGlyph(ctx, ch, size) {
    ctx.font = `900 ${size}px ${WRITE_FONT}`;
    /* 统一按居中绘制测量：left / right 就是从锚点到墨迹左右两侧的距离 */
    ctx.textAlign = 'center';
    const m = ctx.measureText(ch);
    return {
      asc: m.actualBoundingBoxAscent || size * 0.72,
      desc: m.actualBoundingBoxDescent || 0,
      left: m.actualBoundingBoxLeft || size * 0.3,
      right: m.actualBoundingBoxRight || size * 0.3
    };
  }

  /* 将归一化笔顺映射到当前字母的书写带，并插值成平滑折线 */
  function writingStrokePaths(letter, caseKey, box) {
    const ch = caseKey === 'upper' ? letter : letter.toLowerCase();
    const defs = WRITING_STROKES_MAP[ch];
    if (!Array.isArray(defs) || !box) return [];
    return defs.map((stroke) => {
      if (!Array.isArray(stroke) || stroke.length < 2) return [];
      const pts = stroke.map(([nx, ny]) => ({ x: box.left + nx * box.width, y: box.top + ny * box.height }));
      const dense = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        const steps = Math.max(1, Math.ceil(dist / 8));
        for (let s = 1; s <= steps; s++) {
          dense.push({ x: a.x + (b.x - a.x) * s / steps, y: a.y + (b.y - a.y) * s / steps });
        }
      }
      return dense;
    }).filter((p) => p.length >= 2);
  }

  function traceStrokePaths(ctx, paths) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    paths.forEach((pts) => {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    });
  }

  function syncWritingDemoButton() {
    const btn = document.querySelector('#modal-root [data-action="writing-demo"]');
    if (!btn) return;
    btn.classList.toggle('is-playing', writingAnim.active);
    btn.innerHTML = writingAnim.active
      ? '<span aria-hidden="true">⏹</span> 停止示范'
      : '<span aria-hidden="true">▶️</span> 看笔顺';
  }

  function stopWritingDemo() {
    writingAnim.token += 1;
    const wasActive = writingAnim.active;
    writingAnim.active = false;
    writingAnim.hideInk = false;
    if (writingAnim.raf) { cancelAnimationFrame(writingAnim.raf); writingAnim.raf = null; }
    if (writingAnim.timer) { clearTimeout(writingAnim.timer); writingAnim.timer = null; }
    syncWritingDemoButton();
    if (wasActive) drawWritingFrame();
  }

  function startWritingDemo() {
    const m = app.modal;
    if (!m || m.type !== 'writing' || !writingCtx.active) return;
    if (writingAnim.active) { stopWritingDemo(); return; }
    const paths = writingCtx.paths;
    if (!paths || !paths.length) { showToast('这个字母暂时没有笔顺示范', '💡'); return; }
    const token = ++writingAnim.token;
    writingAnim.active = true;
    writingAnim.hideInk = true;
    writingAnim.paths = paths;
    writingAnim.strokeIdx = 0;
    writingAnim.pointIdx = 0;
    writingAnim.lastTime = 0;
    syncWritingDemoButton();
    const hint = $('#writing-hint');
    if (hint) hint.textContent = `👆 看笔顺：第 1 / ${paths.length} 笔`;
    const step = (ts) => {
      if (token !== writingAnim.token || !writingAnim.active) return;
      if (!writingAnim.lastTime) writingAnim.lastTime = ts;
      const dt = Math.min(60, ts - writingAnim.lastTime);
      writingAnim.lastTime = ts;
      const pts = paths[writingAnim.strokeIdx];
      writingAnim.pointIdx = Math.min(pts.length - 1, writingAnim.pointIdx + Math.max(1, dt / 16));
      drawWritingFrame();
      if (writingAnim.pointIdx >= pts.length - 1) {
        writingAnim.strokeIdx += 1;
        writingAnim.pointIdx = 0;
        if (writingAnim.strokeIdx >= paths.length) {
          writingAnim.timer = setTimeout(() => {
            if (token !== writingAnim.token) return;
            stopWritingDemo();
            const h = $('#writing-hint');
            if (h) h.textContent = '看完啦！现在用手指沿着字母描一描吧～';
          }, 620);
          return;
        }
        const h2 = $('#writing-hint');
        if (h2) h2.textContent = `👆 看笔顺：第 ${writingAnim.strokeIdx + 1} / ${paths.length} 笔`;
        writingAnim.timer = setTimeout(() => {
          writingAnim.lastTime = 0;
          writingAnim.raf = requestAnimationFrame(step);
        }, 260);
        return;
      }
      writingAnim.raf = requestAnimationFrame(step);
    };
    writingAnim.raf = requestAnimationFrame(step);
  }

  function writeCanvasPoint(event) {
    const canvas = writingCtx.canvas;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: (event.clientX - rect.left) * WRITE_W / rect.width,
      y: (event.clientY - rect.top) * WRITE_H / rect.height
    };
  }

  function drawWritingFrame() {
    const ctx = writingCtx.ctx;
    const canvas = writingCtx.canvas;
    if (!ctx || !canvas) return;
    const dpr = writingCtx.dpr || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = '#FFFBF4';
    ctx.fillRect(0, 0, WRITE_W, WRITE_H);
    ctx.fillStyle = 'rgba(255, 242, 224, .36)';
    ctx.fillRect(20, WRITE_LINES[1], WRITE_W - 40, WRITE_LINES[2] - WRITE_LINES[1]);

    ctx.save();
    ctx.strokeStyle = '#EFE3D3';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 8]);
    ctx.beginPath();
    ctx.moveTo(WRITE_W / 2, WRITE_LINES[0]);
    ctx.lineTo(WRITE_W / 2, WRITE_LINES[3]);
    ctx.stroke();
    ctx.restore();

    WRITE_LINES.forEach((y, i) => {
      const outer = i === 0 || i === WRITE_LINES.length - 1;
      ctx.save();
      ctx.strokeStyle = outer ? '#C9B79F' : '#DECCB7';
      ctx.lineWidth = outer ? 2 : 1.5;
      if (!outer) ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(WRITE_W - 20, y);
      ctx.stroke();
      ctx.restore();
    });

    ctx.fillStyle = '#B7AA97';
    ctx.font = '600 13px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ['上格', '中格', '下格'].forEach((label, i) => {
      ctx.fillText(label, WRITE_W - 26, (WRITE_LINES[i] + WRITE_LINES[i + 1]) / 2);
    });

    if (writingCtx.guide) ctx.drawImage(writingCtx.guide, 0, 0, WRITE_W, WRITE_H);

    if (!writingAnim.hideInk) {
      ctx.save();
      ctx.strokeStyle = 'rgba(91, 84, 232, .88)';
      ctx.fillStyle = 'rgba(91, 84, 232, .88)';
      ctx.lineWidth = 19;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      writingCtx.strokes.forEach((stroke) => {
        if (!stroke.length) return;
        ctx.beginPath();
        ctx.moveTo(stroke[0].x, stroke[0].y);
        if (stroke.length === 1) {
          ctx.arc(stroke[0].x, stroke[0].y, 9.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          for (let i = 1; i < stroke.length; i++) ctx.lineTo(stroke[i].x, stroke[i].y);
          ctx.stroke();
        }
      });
      ctx.restore();
    }

    if (writingAnim.active) {
      ctx.save();
      ctx.strokeStyle = '#5B54E8';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      let tip = null;
      for (let s = 0; s <= writingAnim.strokeIdx && s < writingAnim.paths.length; s++) {
        const pts = writingAnim.paths[s];
        const end = s < writingAnim.strokeIdx ? pts.length - 1 : Math.floor(writingAnim.pointIdx);
        if (end < 1) continue;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i <= end; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
        tip = pts[end];
      }
      if (tip) {
        ctx.fillStyle = '#FFD75E';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = '26px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText('✏️', tip.x + 10, tip.y - 8);
      }
      ctx.restore();
    }
  }

  function markWritingCells(x, y) {
    const mask = writingCtx.mask;
    const hit = writingCtx.hit;
    if (!mask || !hit) return;
    const radius = 28;
    const cols = Math.ceil(WRITE_W / WRITE_CELL);
    const rows = Math.ceil(WRITE_H / WRITE_CELL);
    const x0 = Math.max(0, Math.floor((x - radius) / WRITE_CELL));
    const x1 = Math.min(cols - 1, Math.floor((x + radius) / WRITE_CELL));
    const y0 = Math.max(0, Math.floor((y - radius) / WRITE_CELL));
    const y1 = Math.min(rows - 1, Math.floor((y + radius) / WRITE_CELL));
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        const dx = cx * WRITE_CELL + WRITE_CELL / 2 - x;
        const dy = cy * WRITE_CELL + WRITE_CELL / 2 - y;
        if (dx * dx + dy * dy > radius * radius) continue;
        const idx = cy * cols + cx;
        if (mask[idx] && !hit[idx]) {
          hit[idx] = 1;
          writingCtx.hitCount += 1;
        }
      }
    }
  }

  function writingPercent() {
    if (!writingCtx.targetCount) return 0;
    return Math.min(100, Math.round(writingCtx.hitCount / writingCtx.targetCount * 100));
  }

  function updateWritingProgressUI() {
    const root = $('#modal-root');
    if (!root) return;
    const pct = writingPercent();
    const pctEl = root.querySelector('#writing-pct');
    if (pctEl) pctEl.textContent = `${pct}%`;
    const bar = root.querySelector('#writing-meter-fill');
    if (bar) bar.style.width = `${pct}%`;
    const meter = root.querySelector('#writing-meter');
    if (meter) meter.setAttribute('aria-valuenow', String(pct));
    const hint = root.querySelector('#writing-hint');
    if (hint && !writingCtx.completed) {
      const pass = Math.round((WRITING_GUIDE_CFG.passRatio || 0.78) * 100);
      hint.textContent = pct >= pass ? '描满啦，真棒！' : pct >= 30 ? '快满啦，沿着浅粉色的字母再走一走～' : '用手指沿着浅粉色的字母慢慢描一描吧！';
    }
    if (pct >= (WRITING_GUIDE_CFG.passRatio || 0.78) * 100 && !writingCtx.completed) {
      writingCtx.completed = true;
      completeWritingCase();
    }
  }

  function completeWritingCase() {
    const letter = writingCtx.letter;
    const caseKey = writingCtx.caseKey;
    if (!letter || !caseKey || !LETTERS_A_Z.includes(letter)) return;
    const rec = state.writing[letter] ? { ...state.writing[letter] } : { upper: false, lower: false };
    const wasBoth = rec.upper && rec.lower;
    let first = false;
    let newStickers = [];
    let goalBonus = 0;
    const rewardStars = Number(WRITING_GUIDE_CFG.rewardStars) || 1;
    if (!rec[caseKey]) {
      rec[caseKey] = true;
      state.writing[letter] = rec;
      if (!wasBoth && rec.upper && rec.lower) {
        first = true;
        const day = ensureDaily();
        state.stars += rewardStars;
        day.stars += rewardStars;
        const goalJustMet = markGoalIfNeeded();
        goalBonus = goalJustMet ? 3 : 0;
        newStickers = evaluateBonuses();
        pruneDaily();
      }
      saveState();
      render();
      if (first) { sfx.finish(); launchConfetti(); }
      else sfx.correct();
    }
    const root = $('#modal-root');
    if (!root) return;
    const caseLabel = caseKey === 'upper' ? `大写 ${letter}` : `小写 ${letter.toLowerCase()}`;
    const otherKey = caseKey === 'upper' ? 'lower' : 'upper';
    const otherLetter = otherKey === 'upper' ? letter : letter.toLowerCase();
    const otherDone = !!rec[otherKey];
    const stickerHTML = newStickers.length
      ? `<div class="new-stickers"><p>🎉 新收集的贴纸</p><div class="new-sticker-list">${newStickers.map((s) => `<span class="new-sticker"><span aria-hidden="true">${s.emoji}</span>${esc(s.name)}</span>`).join('')}</div></div>`
      : '';
    const nextIdx = (LETTERS_A_Z.indexOf(letter) + 1) % LETTERS_A_Z.length;
    const nextLetter = LETTERS_A_Z[nextIdx];
    let title;
    let text;
    let actionHTML;
    if (first) {
      title = `🎉 ${letter}${letter.toLowerCase()} 都写好啦！+${rewardStars}⭐`;
      text = goalBonus ? `太厉害了，还顺带达成了今日目标 +3⭐！` : `大写和小写都描好了，四线三格写得真认真！`;
      actionHTML = `<button type="button" class="btn btn-primary" data-action="writing-next-letter" data-letter="${nextLetter}"><span aria-hidden="true">➡️</span> 描下一个字母 ${nextLetter}${nextLetter.toLowerCase()}</button>`;
    } else if (!otherDone) {
      title = `🎉 ${caseLabel} 描好啦！`;
      text = `再描${otherKey === 'upper' ? '大写' : '小写'} ${otherLetter}，这个字母就全部完成啦！`;
      actionHTML = `<button type="button" class="btn btn-primary" data-action="writing-case" data-case="${otherKey}"><span aria-hidden="true">✍️</span> 接着描${otherKey === 'upper' ? '大写' : '小写'} ${otherLetter}</button>`;
    } else {
      title = `✨ ${caseLabel} 又描了一遍，真熟练！`;
      text = `字母 ${letter}${letter.toLowerCase()} 早就写好啦，要不要试试下一个？`;
      actionHTML = `<button type="button" class="btn btn-primary" data-action="writing-next-letter" data-letter="${nextLetter}"><span aria-hidden="true">➡️</span> 描下一个字母 ${nextLetter}${nextLetter.toLowerCase()}</button>`;
    }
    const banner = root.querySelector('#writing-done-banner');
    if (banner) {
      banner.classList.add('is-visible');
      banner.innerHTML = `
        <strong class="wbd-title">${esc(title)}</strong>
        <p class="wbd-text">${esc(text)}</p>
        ${stickerHTML}
        <div class="wbd-actions">${actionHTML}<button type="button" class="btn btn-ghost" data-action="close-modal">回到读写乐园</button></div>`;
    }
    const hint = root.querySelector('#writing-hint');
    if (hint) hint.textContent = '🎉 这个字母描好啦！';
    ['upper', 'lower'].forEach((key) => {
      const tab = root.querySelector(`.writing-tab[data-case="${key}"]`);
      const stateEl = root.querySelector(`#writing-tab-${key}-state`);
      if (tab) tab.classList.toggle('is-done', !!rec[key]);
      if (stateEl) stateEl.textContent = rec[key] ? '✓' : '';
    });
  }

  function initWritingCanvas() {
    stopWritingDemo();
    const canvas = $('#writing-canvas');
    const m = app.modal;
    if (!canvas || !m || m.type !== 'writing') return;
    const letter = String(m.letter || '').toUpperCase();
    const caseKey = m.caseKey === 'lower' ? 'lower' : 'upper';
    if (!LETTERS_A_Z.includes(letter)) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = WRITE_W * dpr;
    canvas.height = WRITE_H * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    writingCtx.active = true;
    writingCtx.letter = letter;
    writingCtx.caseKey = caseKey;
    writingCtx.canvas = canvas;
    writingCtx.ctx = ctx;
    writingCtx.dpr = dpr;
    writingCtx.strokes = [];
    writingCtx.last = null;
    writingCtx.drawing = false;
    writingCtx.completed = false;
    writingCtx.hitCount = 0;

    const ch = caseKey === 'upper' ? letter : letter.toLowerCase();
    const band = writingBand(letter, caseKey);
    const targetH = band[1] - band[0];
    const guide = document.createElement('canvas');
    guide.width = WRITE_W;
    guide.height = WRITE_H;
    const gctx = guide.getContext('2d');
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = WRITE_W;
    maskCanvas.height = WRITE_H;
    const mctx = maskCanvas.getContext('2d', { willReadFrequently: true });

    const ref = measureGlyph(gctx, ch, 100);
    const refH = Math.max(20, ref.asc + ref.desc);
    const size = Math.max(60, Math.min(340, 100 * targetH / refH));
    const met = measureGlyph(gctx, ch, size);
    const baseline = band[0] + met.asc;
    const inkW = Math.max(1, met.left + met.right);
    const boxW = Math.max(64, inkW);
    const centerX = WRITE_W / 2 + (met.left - met.right) / 2;
    /* 墨迹中心正好落在画布中线，笔顺路径的归一化坐标才能和示范字重合 */
    const glyphBox = { left: WRITE_W / 2 - boxW / 2, top: band[0], width: boxW, height: targetH };
    writingCtx.glyphBox = glyphBox;
    writingCtx.paths = writingStrokePaths(letter, caseKey, glyphBox);

    gctx.font = `900 ${size}px ${WRITE_FONT}`;
    gctx.textAlign = 'center';
    gctx.textBaseline = 'alphabetic';
    gctx.fillStyle = 'rgba(244, 176, 202, .72)';
    gctx.fillText(ch, centerX, baseline);
    writingCtx.guide = guide;

    mctx.font = `900 ${size}px ${WRITE_FONT}`;
    mctx.textAlign = 'center';
    mctx.textBaseline = 'alphabetic';
    mctx.fillStyle = '#000';
    mctx.fillText(ch, centerX, baseline);
    /* 笔顺路径也计入描红目标，沿着「看笔顺」示范描就能顺利达标 */
    mctx.save();
    mctx.strokeStyle = '#000';
    mctx.lineWidth = 20;
    traceStrokePaths(mctx, writingCtx.paths);
    mctx.restore();
    let data;
    try { data = mctx.getImageData(0, 0, WRITE_W, WRITE_H).data; }
    catch (err) { data = null; }
    const cols = Math.ceil(WRITE_W / WRITE_CELL);
    const rows = Math.ceil(WRITE_H / WRITE_CELL);
    const mask = new Uint8Array(cols * rows);
    let targetCount = 0;
    if (data) {
      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          const px = Math.min(WRITE_W - 1, cx * WRITE_CELL + (WRITE_CELL >> 1));
          const py = Math.min(WRITE_H - 1, cy * WRITE_CELL + (WRITE_CELL >> 1));
          if (data[(py * WRITE_W + px) * 4 + 3] > 90) {
            mask[cy * cols + cx] = 1;
            targetCount += 1;
          }
        }
      }
    }
    writingCtx.mask = mask;
    writingCtx.hit = new Uint8Array(cols * rows);
    writingCtx.targetCount = targetCount;
    canvas.addEventListener('pointerdown', startWritingStroke);
    canvas.addEventListener('pointermove', moveWritingStroke);
    canvas.addEventListener('pointerup', endWritingStroke);
    canvas.addEventListener('pointercancel', endWritingStroke);
    drawWritingFrame();
    updateWritingProgressUI();
  }

  function startWritingStroke(event) {
    if (!writingCtx.active || !writingCtx.canvas) return;
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return;
    const pt = writeCanvasPoint(event);
    if (!pt) return;
    event.preventDefault();
    try { writingCtx.canvas.setPointerCapture(event.pointerId); } catch (err) { /* ignore */ }
    writingCtx.drawing = true;
    writingCtx.last = pt;
    writingCtx.strokes.push([pt]);
    markWritingCells(pt.x, pt.y);
    drawWritingFrame();
    updateWritingProgressUI();
  }

  function moveWritingStroke(event) {
    if (!writingCtx.active || !writingCtx.drawing || !writingCtx.canvas) return;
    const pt = writeCanvasPoint(event);
    if (!pt) return;
    event.preventDefault();
    const prev = writingCtx.last || pt;
    const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    const steps = Math.max(1, Math.ceil(dist / 5));
    const stroke = writingCtx.strokes[writingCtx.strokes.length - 1];
    for (let i = 1; i <= steps; i++) {
      const x = prev.x + (pt.x - prev.x) * i / steps;
      const y = prev.y + (pt.y - prev.y) * i / steps;
      markWritingCells(x, y);
      if (stroke) stroke.push({ x, y });
    }
    writingCtx.last = pt;
    drawWritingFrame();
    updateWritingProgressUI();
  }

  function endWritingStroke(event) {
    if (!writingCtx.drawing) return;
    writingCtx.drawing = false;
    writingCtx.last = null;
    if (event && writingCtx.canvas) {
      try { writingCtx.canvas.releasePointerCapture(event.pointerId); } catch (err) { /* ignore */ }
    }
  }

  function stopWritingSession() {
    stopWritingDemo();
    writingCtx.active = false;
    writingCtx.canvas = null;
    writingCtx.ctx = null;
    writingCtx.drawing = false;
    writingCtx.last = null;
  }

  function renderWritingModal(m) {
    const letter = String(m.letter || '').toUpperCase();
    if (!LETTERS_A_Z.includes(letter)) return '';
    const caseKey = m.caseKey === 'lower' ? 'lower' : 'upper';
    const rec = writingRecord(letter);
    const idx = LETTERS_A_Z.indexOf(letter);
    const theme = WRITING_COLORS[idx % WRITING_COLORS.length];
    const style = `--u-color:${theme.color};--u-dark:${theme.dark};--u-soft:${theme.soft};--u-border:${theme.color}44`;
    const ch = caseKey === 'upper' ? letter : letter.toLowerCase();
    const caseName = caseKey === 'upper' ? '大写' : '小写';
    return `
      <div class="modal-backdrop" data-backdrop="writing">
        <div class="modal writing-modal" role="dialog" aria-modal="true" aria-labelledby="writing-modal-title" style="${style}">
          <button type="button" class="modal-close" data-action="close-modal" aria-label="关闭描红">✕</button>
          <div class="modal-head dialogue-head writing-head">
            <span class="unit-icon-wrap lg" aria-hidden="true"><span class="wc-head-letter">${letter}${letter.toLowerCase()}</span></span>
            <div>
              <p class="dialogue-eyebrow">✍️ 四线三格描红</p>
              <h2 id="writing-modal-title">描一描 ${letter}${letter.toLowerCase()}</h2>
              <p class="modal-blurb">先描大写 ${letter}，再描小写 ${letter.toLowerCase()} · ${rec.upper && rec.lower ? '已写好 ✓' : '写歪也没关系，慢慢来'}</p>
            </div>
          </div>
          <div class="writing-tabs" role="group" aria-label="选择大写或小写">
            <button type="button" class="writing-tab ${caseKey === 'upper' ? 'is-active' : ''} ${rec.upper ? 'is-done' : ''}" data-action="writing-case" data-case="upper" aria-pressed="${caseKey === 'upper'}">
              <span>大写 ${letter}</span><em id="writing-tab-upper-state">${rec.upper ? '✓' : ''}</em>
            </button>
            <button type="button" class="writing-tab ${caseKey === 'lower' ? 'is-active' : ''} ${rec.lower ? 'is-done' : ''}" data-action="writing-case" data-case="lower" aria-pressed="${caseKey === 'lower'}">
              <span>小写 ${letter.toLowerCase()}</span><em id="writing-tab-lower-state">${rec.lower ? '✓' : ''}</em>
            </button>
          </div>
          <div class="writing-caption">
            <span class="wc-caption-tag">🖍️ 当前：${caseName} ${ch}</span>
            <span class="wc-caption-right">
              <button type="button" class="wc-demo-btn" data-action="writing-demo"><span aria-hidden="true">▶️</span> 看笔顺</button>
              <span id="writing-pct" class="wc-pct">0%</span>
            </span>
          </div>
          <div class="writing-canvas-wrap">
            <canvas id="writing-canvas" class="writing-canvas" aria-label="四线三格 ${caseName}字母 ${ch} 描红区，可用手指或鼠标沿着浅粉色字母书写"></canvas>
          </div>
          <div id="writing-meter" class="writing-meter" role="progressbar" aria-label="描红进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="writing-meter-fill"></span></div>
          <p id="writing-hint" class="writing-hint" role="status" aria-live="polite">用手指沿着浅粉色的字母慢慢描一描吧！</p>
          <div id="writing-done-banner" class="writing-done-banner" aria-live="polite"></div>
          <div class="dialogue-actions writing-actions">
            <button type="button" class="btn btn-ghost" data-action="writing-clear"><span aria-hidden="true">🧽</span> 重新描</button>
            <button type="button" class="btn btn-ghost" data-action="speak-writing-letter"><span aria-hidden="true">🔊</span> 听字母</button>
            <button type="button" class="btn btn-primary btn-lg" data-action="writing-done"><span aria-hidden="true">✅</span> 我描好啦</button>
          </div>
          <p class="dialogue-tip">先点「看笔顺」跟着小铅笔看清每一笔，再沿浅粉色字母描满；也可以描了几笔后点「我描好啦」。大小写都描好，第一次 +1⭐。</p>
        </div>
      </div>`;
  }

  function renderModal(skipFocus = false) {
    const root = $('#modal-root');
    if (!root) return;
    const m = app.modal;
    let html = '';
    if (m && m.type === 'unit') html = renderUnitModal(m.unitId);
    else if (m && m.type === 'dialogue') html = renderDialogueModal(m);
    else if (m && m.type === 'passage') html = renderPassageModal(m);
    else if (m && m.type === 'writing') html = renderWritingModal(m);
    else if (m && m.type === 'confirm-exit') html = renderConfirmExit();
    else if (m && m.type === 'confirm-reset') html = renderConfirmReset();
    root.innerHTML = html;
    document.body.classList.toggle('modal-open', !!html);
    if (html) {
      if (!skipFocus) {
        const focusEl = root.querySelector('.modal .btn-primary, .modal .stage-row.is-current, .modal .modal-close, .modal button');
        if (focusEl) {
          try { focusEl.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
        }
      }
      if (m && m.type === 'writing') initWritingCanvas();
    }
  }

  function openModal(modal) {
    stopDialoguePlay();
    stopPassagePlay();
    stopTheater();
    stopWritingSession();
    app.modal = modal;
    renderModal();
  }

  function closeModal() {
    if (!app.modal) return;
    const wasReading = app.modal.type === 'dialogue' || app.modal.type === 'passage' || app.modal.type === 'writing';
    stopDialoguePlay();
    stopPassagePlay();
    stopTheater();
    stopWritingSession();
    app.modal = null;
    renderModal();
    if (wasReading) render();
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
    if (r.mistakeCount) sub += ` 本关有 ${r.mistakeCount} 次不熟的词，已经悄悄放进「错词本」，过一两天陪孩子再练一练就好。`;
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
                ${dueMistakes().length ? `<button type="button" class="btn btn-ghost" data-action="start-review">🔁 复习错词</button>` : ''}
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
    stopPassagePlay();
    stopTheater();
    stopWritingSession();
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
      if (addMistake(l.unitId, q.wordId, 'listen')) l.mistakeCount = (l.mistakeCount || 0) + 1;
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
      if (addMistake(l.unitId, wordId, 'match')) l.mistakeCount = (l.mistakeCount || 0) + 1;
      if (addMistake(l.unitId, picId, 'match')) l.mistakeCount = (l.mistakeCount || 0) + 1;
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
      wasStageDone,
      mistakeCount: l.mistakeCount || 0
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
    stopPassagePlay();
    stopTheater();
    stopWritingSession();
    clearReviewTimer();
    cleanupLesson();
    state = defaultState();
    state.childName = keepName;
    state.settings = keepSettings;
    app.lesson = null;
    app.result = null;
    app.review = null;
    app.levelFilter = 'all';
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
    else if (app.view === 'review') html = renderReview();
    else if (app.view === 'readwrite') html = renderReadWrite();
    else if (app.view === 'stickers') html = renderStickers();
    else if (app.view === 'parent') html = renderParent();
    else html = renderHome();
    root.innerHTML = html;
    document.body.dataset.view = app.view === 'lesson' && app.lesson ? 'lesson' : (app.view || 'home');
  }

  function navigate(view) {
    if (!['home', 'readwrite', 'stickers', 'parent', 'review'].includes(view)) view = 'home';
    clearConfetti();
    clearReviewTimer();
    stopDialoguePlay();
    stopPassagePlay();
    stopTheater();
    stopWritingSession();
    cleanupLesson();
    app.modal = null;
    app.review = null;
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
      || action === 'speak-slow' || action === 'dialogue-line' || action === 'dialogue-step-line' || action === 'dialogue-play-all' || action === 'dialogue-mode' || action === 'dialogue-prev' || action === 'dialogue-next'
      || action === 'passage-sentence' || action === 'passage-play-all' || action === 'speak-writing-letter'
      || action === 'review-speak' || action === 'review-answer' || action === 'review-next'
      || action === 'theater-replay' || action === 'theater-toggle' || action === 'theater-next';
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
        stopTheater();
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
      case 'nav-readwrite': {
        app.rwTab = el.dataset.tab === 'write' ? 'write' : 'read';
        navigate('readwrite');
        break;
      }
      case 'pick-level': {
        const level = el.dataset.level;
        if (!LEVEL_MAP[level]) break;
        app.levelFilter = level;
        render();
        try { document.getElementById('units-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        catch (err) { scrollLessonTop(); }
        break;
      }
      case 'filter-level': {
        const level = el.dataset.level;
        app.levelFilter = level === 'all' || LEVEL_MAP[level] ? level : 'all';
        render();
        break;
      }
      case 'start-review': startReview(); break;
      case 'review-speak': {
        const S = app.review;
        if (S && !S.finished && S.queue[S.index]) {
          const w = wordOf(S.queue[S.index].unitId, S.queue[S.index].wordId);
          if (w) speakWord(w);
        }
        break;
      }
      case 'review-answer': answerReview(el); break;
      case 'review-next': reviewNext(); break;
      case 'rw-tab': {
        app.rwTab = el.dataset.tab === 'write' ? 'write' : 'read';
        render();
        scrollLessonTop();
        break;
      }
      case 'open-passage': {
        const unit = UNIT_MAP[el.dataset.unit];
        if (!unit || !unit.passage) break;
        openModal({
          type: 'passage', unitId: unit.id, mode: 'read',
          optionOrder: shuffle(unit.passage.question.options.map((_, i) => i)),
          wrong: [], feedback: '', speaking: null, playing: false, reward: null
        });
        break;
      }
      case 'passage-mode': {
        const m = app.modal;
        const unit = m && m.type === 'passage' ? UNIT_MAP[m.unitId] : null;
        if (!unit || !unit.passage) break;
        stopPassagePlay();
        stopTheater();
        m.mode = 'read';
        m.optionOrder = shuffle(unit.passage.question.options.map((_, i) => i));
        m.wrong = [];
        m.feedback = '';
        m.speaking = null;
        m.playing = false;
        renderModal();
        break;
      }
      case 'passage-sentence': {
        const m = app.modal;
        if (!m || m.type !== 'passage' || m.mode !== 'read') break;
        const i = Number(el.dataset.index);
        if (!Number.isInteger(i) || i < 0) break;
        stopPassagePlay();
        speakPassageAt(m.unitId, i, false);
        break;
      }
      case 'passage-play-all': {
        const m = app.modal;
        if (!m || m.type !== 'passage' || m.mode !== 'read') break;
        if (m.playing) {
          stopPassagePlay();
          break;
        }
        m.playing = true;
        syncPassagePlayButton();
        speakPassageAt(m.unitId, 0, true);
        break;
      }
      case 'passage-option': {
        const m = app.modal;
        if (!m || m.type !== 'passage' || m.mode !== 'read') break;
        const unit = UNIT_MAP[m.unitId];
        const q = unit && unit.passage && unit.passage.question;
        if (!q) break;
        const idx = Number(el.dataset.index);
        const opt = q.options[idx];
        if (!opt) break;
        stopPassagePlay();
        if (opt.correct) {
          completePassage(unit.id);
        } else {
          sfx.wrong();
          if (!Array.isArray(m.wrong)) m.wrong = [];
          if (!m.wrong.includes(idx)) m.wrong.push(idx);
          m.feedback = Number.isInteger(q.hint)
            ? `别急，再听一听第 ${q.hint + 1} 句，答案就藏在里面哦～`
            : '再读一读、听一听，换一个试试吧～';
          renderModal();
        }
        break;
      }
      case 'open-writing': {
        const letter = String(el.dataset.letter || '').toUpperCase();
        if (!LETTERS_A_Z.includes(letter)) break;
        openModal({ type: 'writing', letter, caseKey: 'upper' });
        break;
      }
      case 'writing-case': {
        const m = app.modal;
        if (!m || m.type !== 'writing') break;
        m.caseKey = el.dataset.case === 'lower' ? 'lower' : 'upper';
        renderModal();
        break;
      }
      case 'writing-clear': {
        const m = app.modal;
        if (!m || m.type !== 'writing') break;
        initWritingCanvas();
        break;
      }
      case 'writing-done': {
        const m = app.modal;
        if (!m || m.type !== 'writing' || !writingCtx.active || writingCtx.completed) break;
        const pct = writingPercent();
        if (pct >= 45) {
          writingCtx.completed = true;
          completeWritingCase();
        } else {
          const hint = $('#writing-hint');
          if (hint) hint.textContent = '再多沿浅粉色字母描几笔，描到一半以上就能点「我描好啦」咯～';
        }
        break;
      }
      case 'writing-next-letter': {
        const letter = String(el.dataset.letter || '').toUpperCase();
        if (!LETTERS_A_Z.includes(letter)) break;
        openModal({ type: 'writing', letter, caseKey: 'upper' });
        break;
      }
      case 'speak-writing-letter': {
        const m = app.modal;
        if (m && m.type === 'writing') speech.speak(String(m.letter || 'A'));
        break;
      }
      case 'writing-demo': startWritingDemo(); break;
      case 'theater-open': {
        const m = app.modal;
        if (!m || (m.type !== 'dialogue' && m.type !== 'passage')) break;
        stopDialoguePlay();
        stopPassagePlay();
        stopTheater();
        m.mode = 'theater';
        m.index = 0;
        m.theaterPhase = 'listen';
        m.theaterPlaying = false;
        renderModal(true);
        speakTheaterAt(m.unitId, m.type, 0, true);
        break;
      }
      case 'theater-replay': {
        const m = app.modal;
        if (!m || m.mode !== 'theater') break;
        stopTheater();
        speakTheaterAt(m.unitId, m.type, Number(m.index) || 0, false);
        break;
      }
      case 'theater-toggle': {
        const m = app.modal;
        if (!m || m.mode !== 'theater') break;
        if (m.theaterPlaying || theaterPlayer.timer) {
          stopTheater();
          m.theaterPhase = 'paused';
          m.theaterPlaying = false;
          renderModal(true);
        } else {
          speakTheaterAt(m.unitId, m.type, Number(m.index) || 0, true);
        }
        break;
      }
      case 'theater-next': {
        const m = app.modal;
        if (!m || m.mode !== 'theater') break;
        stopTheater();
        const lines = theaterLines(m);
        const cur = Math.max(0, Math.min(lines.length - 1, Number(m.index) || 0));
        if (cur >= lines.length - 1) {
          if (m.type === 'dialogue') completeDialogue(m.unitId);
          else {
            m.mode = 'read';
            m.playing = false;
            m.speaking = null;
            m.feedback = '小语篇读完啦！来答个小问答吧～';
            renderModal();
          }
        } else {
          speakTheaterAt(m.unitId, m.type, cur + 1, true);
        }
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
