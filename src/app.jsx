// ============================================
// MAIN APP COMPONENT
// ============================================

import React from 'react';
import { BACKGROUNDS, BOTTLE_CAPACITY, DIFFICULTY_LIMITS, UI } from './constants.js';
import {
  soundTap, soundPour, soundError, soundWin, soundDone,
  haptic, hapticError, hapticWin,
} from './audio.js';
import {
  getSavedLevel, saveLevel, getMaxLevel, saveMaxLevel,
  getStreak, saveStreak, saveBestStreak, incrementHardWins,
  getMuted, saveMuted, getPatternMode, savePatternMode,
  getDifficulty, saveDifficulty, getBackground, saveBackground,
  getBestMoves, saveBestMoves, getBestStars, saveBestStars,
  getMode, saveMode, getDailyResult, getDailyStreak, saveDailyResult,
  getTutorialSeen, saveTutorialSeen, getLegendSeen, saveLegendSeen,
} from './storage.js';
import {
  generateLevel, canPour, pour, pourCount, topColor,
  isDoneBottle, isWinCondition, isDeadlocked, findHint, calculateLayout,
} from './game.js';
import { starsFromMoves, movesLowerBound } from './solver.js';
import { useTimer, useWakeLock, formatTime } from './hooks.js';
import { Stars } from './components.jsx';
import { Icon } from './components/icons.jsx';
import { ZEN_LIMITS, dayKey, dailyLevel, seededRandom, timeLimitFor, moveLimitFor, starsFromTime } from './modes.js';
import { Toast } from './components/chrome.jsx';
import { Tutorial } from './views/tutorial.jsx';
import { Header } from './views/header.jsx';
import { BottomControls } from './views/controls.jsx';
import { GameBoard } from './views/game-board.jsx';
import { LevelMap } from './views/map.jsx';
import { WinScreen } from './views/win-screen.jsx';
import { LoseScreen } from './views/lose-screen.jsx';
import { ModeSelect } from './views/modes.jsx';
import { SettingsModal } from './views/settings.jsx';
import { AchievementsScreen } from './views/achievements.jsx';
import { HomeScreen } from './views/home.jsx';

export default function App() {
  // --- Core game state ---
  // `level` / `maxLevel` belong to the active mode (each has its own progress)
  const [mode, setMode] = React.useState(getMode);
  const [level, setLevel] = React.useState(() => getSavedLevel(mode));
  const [maxLevel, setMaxLevel] = React.useState(() => getMaxLevel(mode));
  const [bottles, setBottles] = React.useState([]);
  const [revealed, setRevealed] = React.useState([]);
  const [numColors, setNumColors] = React.useState(3);
  const [hiddenCount, setHiddenCount] = React.useState(0);
  const [selected, setSelected] = React.useState(null);
  const [moves, setMoves] = React.useState(0);
  const [history, setHistory] = React.useState([]);
  const [showWin, setShowWin] = React.useState(false);
  const [best, setBest] = React.useState(0);
  const [shaking, setShaking] = React.useState(null);
  const [streak, setStreak] = React.useState(getStreak);
  const [layout, setLayout] = React.useState({ size: 48, cols: 5, gap: 6 });

  // --- Preferences ---
  const [muted, setMuted] = React.useState(getMuted);
  const [patMode, setPatMode] = React.useState(getPatternMode);
  const [difficulty, setDifficulty] = React.useState(getDifficulty);
  const [backgroundId, setBackgroundId] = React.useState(getBackground);

  // Read through a ref so initLevel stays stable; changeDifficulty() updates
  // it and restarts the level explicitly.
  const difficultyRef = React.useRef(difficulty);
  // The tier the current level was generated with (the daily puzzle ignores
  // the `difficulty` preference).
  const [levelTier, setLevelTier] = React.useState(difficulty);

  // --- Hints, undo & add-bottle limits ---
  const [hint, setHint] = React.useState(null);
  const [hintsLeft, setHintsLeft] = React.useState(DIFFICULTY_LIMITS.normal.hints);
  const [undosLeft, setUndosLeft] = React.useState(DIFFICULTY_LIMITS.normal.undos);
  const [addBottlesLeft, setAddBottlesLeft] = React.useState(DIFFICULTY_LIMITS.normal.addBottles);

  // --- Solver & stars ---
  const [deadlock, setDeadlock] = React.useState(false);
  const [mopt, setMopt] = React.useState(-1);       // exact optimum, -1 = unknown
  const [moptLB, setMoptLB] = React.useState(0);     // lower bound, stars fallback
  const [stars, setStars] = React.useState(0);
  const [bestStars, setBestStars] = React.useState(0);

  // --- Limited modes ---
  const [timeLimit, setTimeLimit] = React.useState(null); // seconds, Time Attack
  const [moveLimit, setMoveLimit] = React.useState(null); // pours, Move Limit
  const [lost, setLost] = React.useState(null);           // 'time' | 'moves'
  const dailyKeyRef = React.useRef(null);                 // day of the loaded daily

  // --- UI toggles ---
  const [showModes, setShowModes] = React.useState(false);
  const [legendOpen, setLegendOpen] = React.useState(false);
  const [showSettings, setShowSettings] = React.useState(false);
  const [showMap, setShowMap] = React.useState(false);
  const [showAchievements, setShowAchievements] = React.useState(false);
  const [showHome, setShowHome] = React.useState(true);
  const [showTutorial, setShowTutorial] = React.useState(false);

  // --- Transient UI feedback ---
  // Cosmetic pour-animation record; game state is committed instantly, so
  // rapid taps / undo / win detection never wait on the animation.
  const [lastPour, setLastPour] = React.useState(null);
  const pourTimerRef = React.useRef(null);
  // Remount key for the bottle grid: bumping it replays the entrance
  // animation (new level, retry, undo).
  const [boardKey, setBoardKey] = React.useState(0);
  const [hintPending, setHintPending] = React.useState(false);
  const [toast, setToast] = React.useState(null);
  const toastTimerRef = React.useRef(null);

  const showToast = React.useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 1800);
  }, []);

  // --- Audio helper ---
  const play = React.useCallback((fn) => { if (!muted) fn(); }, [muted]);

  // --- Timer ---
  // Paused under any overlay, so Time Attack never runs out behind a menu
  const solved = bottles.length > 0 && isWinCondition(bottles, revealed);
  const menuOpen = showSettings || showMap || showAchievements || showTutorial || showModes;
  const timerRunning = !solved && !lost && !showHome && !menuOpen && bottles.length > 0;
  const { sec, time, reset: resetTimer } = useTimer(timerRunning);

  React.useEffect(() => {
    if (timeLimit != null && sec >= timeLimit && !solved && !lost) {
      setLost('time');
      setSelected(null);
      hapticError();
      play(soundError);
    }
  }, [sec, timeLimit, solved, lost, play]);

  // Keep the screen awake while a puzzle is on screen
  useWakeLock(!showHome && bottles.length > 0);

  // --- Solver worker ---
  // BFS runs off the main thread; requests are correlated by id and stale
  // responses (from a previous level) are dropped via levelSeqRef.
  const workerRef = React.useRef(null);
  const solveCallbacksRef = React.useRef(new Map());
  const solveIdRef = React.useRef(0);
  const levelSeqRef = React.useRef(0);

  const requestSolve = React.useCallback((bottlesToSolve, options) => {
    return new Promise((resolve) => {
      if (!workerRef.current) {
        try {
          workerRef.current = new Worker(
            new URL('./solver.worker.js', import.meta.url),
            { type: 'module' },
          );
          workerRef.current.onmessage = (e) => {
            const cb = solveCallbacksRef.current.get(e.data.id);
            if (cb) {
              solveCallbacksRef.current.delete(e.data.id);
              cb(e.data.result);
            }
          };
        } catch {
          workerRef.current = null;
          resolve({ status: 'budget' });
          return;
        }
      }
      const id = ++solveIdRef.current;
      solveCallbacksRef.current.set(id, resolve);
      workerRef.current.postMessage({ id, bottles: bottlesToSolve, cap: BOTTLE_CAPACITY, options });
    });
  }, []);

  React.useEffect(() => () => {
    workerRef.current?.terminate();
    clearTimeout(pourTimerRef.current);
    clearTimeout(toastTimerRef.current);
  }, []);

  // --- Layout on resize ---
  const boardRef = React.useRef(null);

  React.useEffect(() => {
    const recalc = () => {
      const boardH = boardRef.current ? boardRef.current.clientHeight : window.innerHeight - 155;
      setLayout(calculateLayout(bottles.length || 5, window.innerWidth, boardH));
    };
    recalc();
    window.addEventListener("resize", recalc);
    // The board also shrinks/grows when the legend or deadlock banner toggles
    const observer = boardRef.current && typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(recalc) : null;
    observer?.observe(boardRef.current);
    const onOrient = () => setTimeout(recalc, 150);
    window.addEventListener("orientationchange", onOrient);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", recalc);
      window.removeEventListener("orientationchange", onOrient);
    };
  }, [bottles.length]);

  // --- Initialize level ---
  const initLevel = React.useCallback((lvl, gameMode) => {
    const daily = gameMode === 'daily';
    const today = dayKey();
    dailyKeyRef.current = daily ? today : null;
    const tier = daily ? 'normal' : difficultyRef.current;
    const g = daily
      ? generateLevel(dailyLevel(today), tier, seededRandom(today))
      : generateLevel(lvl, tier);
    const lowerBound = Math.max(1, movesLowerBound(g.bottles));
    const hiddenSegments = g.revealed.flat().filter(r => !r).length;
    const dailyResult = daily ? getDailyResult(today) : null;
    setLost(null);
    setTimeLimit(gameMode === 'timed' ? timeLimitFor(lowerBound, tier, hiddenSegments) : null);
    setMoveLimit(gameMode === 'moves' ? moveLimitFor(lowerBound, tier, hiddenSegments) : null);
    setLevelTier(tier);
    setBottles(g.bottles);
    setRevealed(g.revealed);
    setNumColors(g.numColors);
    setHiddenCount(g.hiddenCount);
    setSelected(null);
    setMoves(0);
    setHistory([]);
    setShowWin(false);
    setBest(daily ? dailyResult?.moves ?? 0 : getBestMoves(lvl, gameMode));
    setShaking(null);
    setHint(null);
    setLastPour(null);
    setBoardKey(k => k + 1);
    // Surface the legend once, the first time a busy palette shows up.
    if (g.numColors >= 7 && !getLegendSeen()) {
      setLegendOpen(true);
      saveLegendSeen();
    }
    const limits = gameMode === 'zen' ? ZEN_LIMITS : DIFFICULTY_LIMITS[tier] || DIFFICULTY_LIMITS.normal;
    setHintsLeft(limits.hints);
    setUndosLeft(limits.undos);
    setAddBottlesLeft(limits.addBottles ?? 0);
    setDeadlock(false);
    setMopt(-1);
    setMoptLB(lowerBound);
    setStars(0);
    setBestStars(daily ? dailyResult?.stars ?? 0 : getBestStars(lvl, gameMode));
    resetTimer();
    if (!daily) {
      saveLevel(lvl, gameMode);
      saveMaxLevel(lvl, gameMode);
      setMaxLevel(m => Math.max(m, lvl));
    }

    // Compute optimal moves in the worker; drop the result if another
    // level was initialized in the meantime.
    const seq = ++levelSeqRef.current;
    requestSolve(g.bottles.map(b => [...b])).then(res => {
      if (seq !== levelSeqRef.current) return;
      setMopt(res.status === 'solved' ? res.moves : -1);
      // The first limit came from a lower bound; raise it if the true
      // optimum is longer. Never lowered while playing.
      if (gameMode === 'moves' && res.status === 'solved') {
        setMoveLimit(l => Math.max(l, moveLimitFor(res.moves, tier, hiddenSegments)));
      }
    });
  }, [resetTimer, requestSolve]);

  React.useEffect(() => { initLevel(level, mode); }, [level, mode, initLevel]);

  // --- Deadlock detection ---
  React.useEffect(() => {
    if (!bottles.length || !revealed.length || showWin) { setDeadlock(false); return; }
    if (isWinCondition(bottles, revealed)) { setDeadlock(false); return; }
    setDeadlock(isDeadlocked(bottles, revealed));
  }, [bottles, revealed, showWin]);

  // Latest board, used to discard async hint results after the board moved
  const bottlesRef = React.useRef(bottles);
  bottlesRef.current = bottles;

  // --- Actions ---
  const doShake = React.useCallback((i) => {
    setShaking(i);
    setTimeout(() => setShaking(null), 300);
  }, []);

  const handleTap = React.useCallback((idx) => {
    if (showWin || solved || lost) return;
    haptic();
    play(soundTap);
    setHint(null);

    if (selected === null) {
      if (bottles[idx].length > 0 && !isDoneBottle(bottles[idx], revealed[idx])) {
        setSelected(idx);
      }
      return;
    }

    if (selected === idx) { setSelected(null); return; }

    if (canPour(bottles, selected, idx, revealed)) {
      setHistory(h => [...h, {
        bottles: bottles.map(b => [...b]),
        revealed: revealed.map(r => [...r]),
        moves,
      }]);
      setMoves(m => m + 1);
      play(soundPour);

      // Cosmetic pour animation: record what moved, clear after it plays.
      setLastPour({
        from: selected,
        to: idx,
        count: pourCount(bottles, selected, idx, revealed),
        color: topColor(bottles[selected]),
        dir: idx > selected ? 1 : -1,
        key: Date.now(),
      });
      clearTimeout(pourTimerRef.current);
      pourTimerRef.current = setTimeout(() => setLastPour(null), 600);

      const result = pour(bottles, revealed, selected, idx);
      setBottles(result.bottles);
      setRevealed(result.revealed);
      setSelected(null);

      if (isDoneBottle(result.bottles[idx], result.revealed[idx])) play(soundDone);

      if (isWinCondition(result.bottles, result.revealed)) {
        hapticWin();
        play(soundWin);
        const totalMoves = moves + 1;
        setBest(prev => (!prev || totalMoves < prev) ? totalMoves : prev);
        if (mode !== 'daily') saveBestMoves(level, totalMoves, mode);
        // The win streak and its achievements belong to Classic
        if (mode === 'classic') {
          const ns = streak + 1;
          setStreak(ns);
          saveStreak(ns);
          saveBestStreak(ns);
        }
        if (levelTier === 'hard' && mode !== 'zen') incrementHardWins();
        // When the exact optimum is unknown, rate against the lower bound:
        // never overestimates, so every level can still award stars.
        const s = mode === 'zen' ? 0
          : mode === 'timed' ? starsFromTime(sec, timeLimit)
          : starsFromMoves(totalMoves, mopt > 0 ? mopt : moptLB);
        setStars(s);
        if (s > 0) {
          if (mode === 'daily') saveDailyResult(dailyKeyRef.current, totalMoves, s);
          else saveBestStars(level, s, mode);
          setBestStars(prev => Math.max(prev, s));
        }
        const seq = levelSeqRef.current;
        setTimeout(() => { if (seq === levelSeqRef.current) setShowWin(true); }, 400);
      } else if (moveLimit != null && moves + 1 >= moveLimit) {
        hapticError();
        play(soundError);
        const seq = levelSeqRef.current;
        setTimeout(() => { if (seq === levelSeqRef.current) setLost('moves'); }, 450);
      }
    } else {
      hapticError();
      play(soundError);
      doShake(idx);
      setSelected(null);
    }
  }, [bottles, revealed, selected, showWin, moves, level, doShake, streak, play, mopt, moptLB, levelTier, solved, lost, mode, sec, timeLimit, moveLimit]);

  const undo = React.useCallback(() => {
    if (!history.length || undosLeft <= 0 || solved || lost) return;
    haptic();
    play(soundTap);
    const last = history[history.length - 1];
    setBottles(last.bottles);
    setRevealed(last.revealed);
    setMoves(last.moves);
    setHistory(h => h.slice(0, -1));
    setSelected(null);
    setHint(null);
    setUndosLeft(u => u - 1);
    setLastPour(null);
    setBoardKey(k => k + 1);
  }, [history, play, undosLeft, solved, lost]);

  const restart = React.useCallback(() => {
    if (mode === 'classic') {
      if (streak > 0) showToast("Streak reset");
      setStreak(0); saveStreak(0);
    }
    initLevel(level, mode);
    play(soundTap);
  }, [level, mode, initLevel, play, streak, showToast]);

  // Changing the difficulty regenerates the current level right away. It
  // counts as a retry (streak reset) only if the level was already started.
  const changeDifficulty = (tier) => {
    if (tier === difficulty) return;
    setDifficulty(tier);
    saveDifficulty(tier);
    difficultyRef.current = tier;
    if (mode === 'daily') return;
    if (mode === 'classic' && moves > 0 && streak > 0) {
      setStreak(0); saveStreak(0);
    }
    initLevel(level, mode);
    showToast(`Level restarted on ${tier}`);
  };

  const changeMode = (next) => {
    setShowModes(false);
    setShowHome(false);
    haptic();
    if (next === mode) {
      if (solved || lost) initLevel(level, mode);
      return;
    }
    saveMode(next);
    setMode(next);
    setLevel(getSavedLevel(next));
    setMaxLevel(getMaxLevel(next));
  };

  // Hint: ask the solver for the first move of an optimal solution from the
  // current position; fall back to the scored heuristic when it can't.
  const hintPendingRef = React.useRef(false);
  const doHint = React.useCallback(() => {
    if (hintsLeft <= 0 || hintPendingRef.current) return;
    hintPendingRef.current = true;
    setHintPending(true);
    const snapshot = bottles;
    const revealedSnapshot = revealed;
    requestSolve(snapshot.map(b => [...b]), { maxNodes: 150000, timeLimitMs: 2000 }).then(res => {
      hintPendingRef.current = false;
      setHintPending(false);
      if (bottlesRef.current !== snapshot) return; // board changed meanwhile
      const h = (res.status === 'solved' && res.firstMove) ? res.firstMove : findHint(snapshot, revealedSnapshot);
      if (h) {
        setHint(h);
        setHintsLeft(n => n - 1);
        play(soundTap);
        setTimeout(() => setHint(null), 2000);
      }
    });
  }, [bottles, play, hintsLeft, requestSolve]);

  const addBottle = React.useCallback(() => {
    if (addBottlesLeft <= 0 || showWin) return;
    haptic();
    play(soundTap);
    setHistory(h => [...h, { bottles: bottles.map(b => [...b]), revealed: revealed.map(r => [...r]), moves }]);
    setBottles(b => [...b, []]);
    setRevealed(r => [...r, []]);
    setAddBottlesLeft(n => n - 1);
  }, [addBottlesLeft, bottles, revealed, moves, play, showWin]);

  const handleBgTap = React.useCallback((e) => {
    if (e.target === e.currentTarget && selected !== null) { setSelected(null); haptic(); }
  }, [selected]);

  const getGhost = React.useCallback((idx) => {
    if (selected === null || selected === idx || !canPour(bottles, selected, idx, revealed)) {
      return { count: 0, color: null };
    }
    return { count: pourCount(bottles, selected, idx, revealed), color: topColor(bottles[selected]) };
  }, [bottles, revealed, selected]);

  const nextLevel = React.useCallback(() => {
    setLevel(l => l + 1);
    haptic();
  }, []);

  // --- Derived values ---
  const doneCount = bottles.filter((b, i) => isDoneBottle(b, revealed[i])).length;
  const totalStars = React.useMemo(() => {
    let sum = 0;
    for (let i = 1; i <= maxLevel; i++) {
      sum += getBestStars(i, mode);
    }
    return sum;
    // bestStars is a dep so the total refreshes right after a win
  }, [maxLevel, bestStars, mode]);
  const timeLeft = timeLimit != null ? Math.max(0, timeLimit - sec) : null;
  const shownStreak = mode === 'classic' ? streak
    : mode === 'daily' ? getDailyStreak(dailyKeyRef.current ?? dayKey()) : 0;

  // Gameplay actions only — sound and colorblind toggles live in Settings.
  const controls = [
    { fn: undo, dis: !history.length || undosLeft <= 0, label: "UNDO", icon: <Icon name="undo" size={28} />, count: undosLeft },
    { fn: doHint, dis: deadlock || hintsLeft <= 0 || hintPending, label: "HINT", icon: <Icon name={hintPending ? "pending" : "hint"} size={28} />, count: hintsLeft, pending: hintPending },
    { fn: restart, label: "RETRY", icon: <Icon name="retry" size={28} /> },
    { fn: () => { setLevel(l => l + 1); haptic(); }, dis: mode === 'daily', label: "SKIP", icon: <Icon name="skip" size={28} /> },
    { fn: addBottle, dis: addBottlesLeft <= 0 || showWin, label: "ADD", icon: <Icon name="addBottle" size={28} />, count: addBottlesLeft },
  ];

  // --- Render ---
  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden select-none"
      style={{
        background: (() => {
          const bg = BACKGROUNDS.find(b => b.id === backgroundId) || BACKGROUNDS[0];
          if (bg.url) return `url(${bg.url}) center/cover no-repeat`;
          if (bg.id === 'default') return `radial-gradient(120% 80% at 50% 0%, #131a55 0%, transparent 55%), linear-gradient(180deg, ${bg.colors[0]}, ${bg.colors[1]} 55%, ${bg.colors[2]})`;
          return `linear-gradient(160deg, ${bg.colors[0]}, ${bg.colors[1]} 50%, ${bg.colors[2]})`;
        })(),
        touchAction: "manipulation",
        overscrollBehavior: "none",
        WebkitUserSelect: "none",
        // Bottom inset is handled by BottomControls
        paddingTop: "env(safe-area-inset-top, 0px)",
      }}
    >
      <Stars decor={!(BACKGROUNDS.find(b => b.id === backgroundId)?.url)} />

      <HomeScreen
        show={showHome}
        level={level}
        totalStars={totalStars}
        streak={shownStreak}
        difficulty={difficulty}
        mode={mode}
        onOpenModes={() => setShowModes(true)}
        onPlay={() => {
          setShowHome(false);
          haptic();
          play(soundTap);
          if (!getTutorialSeen()) {
            setShowTutorial(true);
            saveTutorialSeen();
          }
        }}
        onOpenMap={() => {
          setShowHome(false);
          setShowMap(true);
        }}
        onOpenSettings={() => setShowSettings(true)}
        onOpenAchievements={() => setShowAchievements(true)}
      />

      <Header
        level={level}
        moves={moves}
        bestStars={bestStars}
        best={best}
        streak={shownStreak}
        difficulty={levelTier}
        hiddenCount={hiddenCount}
        time={timeLeft != null ? formatTime(timeLeft) : time}
        timeLeft={timeLeft}
        mode={mode}
        moveLimit={moveLimit}
        onOpenModes={() => setShowModes(true)}
        doneCount={doneCount}
        numColors={numColors}
        onOpenMap={() => mode === 'daily' ? setShowModes(true) : setShowMap(true)}
        onOpenSettings={() => setShowSettings(true)}
      />

      <GameBoard
        boardRef={boardRef}
        bottles={bottles}
        revealed={revealed}
        selected={selected}
        hiddenCount={hiddenCount}
        shaking={shaking}
        hint={hint}
        patMode={patMode}
        layout={layout}
        numColors={numColors}
        legendOpen={legendOpen}
        deadlock={deadlock}
        showWin={showWin}
        onToggleLegend={() => setLegendOpen(o => !o)}
        onBgTap={handleBgTap}
        onTapBottle={handleTap}
        getGhost={getGhost}
        boardKey={boardKey}
        lastPour={lastPour}
        onUndo={undo}
        onRestart={restart}
        canUndo={history.length > 0 && undosLeft > 0}
      />

      <BottomControls controls={controls} />

      <WinScreen
        show={showWin}
        stars={stars}
        moves={moves}
        mopt={mopt}
        time={time}
        streak={shownStreak}
        onNext={mode === 'daily' ? () => changeMode('classic') : nextLevel}
        nextLabel={mode === 'daily' ? "PLAY CLASSIC" : undefined}
        onReplay={restart}
        onOpenMap={mode === 'daily' ? undefined : () => setShowMap(true)}
        onOpenModes={() => setShowModes(true)}
      />

      <LoseScreen
        reason={lost}
        doneCount={doneCount}
        numColors={numColors}
        onRetry={restart}
        onOpenModes={() => setShowModes(true)}
      />

      <ModeSelect
        show={showModes}
        mode={mode}
        onClose={() => setShowModes(false)}
        onSelectMode={changeMode}
        onGoHome={showHome ? undefined : () => { setShowModes(false); setShowHome(true); haptic(); }}
      />

      <LevelMap
        show={showMap}
        onClose={() => setShowMap(false)}
        currentLevel={level}
        maxLevel={maxLevel}
        mode={mode}
        onSelectLevel={n => {
          if (mode === 'classic') {
            if (streak > 0 && n !== level) showToast("Streak reset");
            setStreak(0); saveStreak(0);
          }
          if (n === level && (solved || lost)) initLevel(level, mode);
          setLevel(n); setShowMap(false); haptic();
        }}
      />

      <SettingsModal
        show={showSettings}
        onClose={() => setShowSettings(false)}
        difficulty={difficulty}
        onChangeDifficulty={changeDifficulty}
        daily={mode === 'daily'}
        backgroundId={backgroundId}
        onChangeBackground={(id) => {
          setBackgroundId(id);
          saveBackground(id);
        }}
        muted={muted}
        onToggleMuted={() => setMuted(m => { saveMuted(!m); return !m; })}
        patMode={patMode}
        onTogglePatMode={() => setPatMode(p => { savePatternMode(!p); return !p; })}
        onOpenAchievements={() => { setShowSettings(false); setShowAchievements(true); }}
        onOpenTutorial={() => { setShowSettings(false); setShowTutorial(true); }}
      />

      <AchievementsScreen
        show={showAchievements}
        onClose={() => setShowAchievements(false)}
      />

      <Tutorial
        show={showTutorial}
        onClose={() => setShowTutorial(false)}
      />

      <Toast message={toast} />
    </div>
  );
}
