// ============================================
// HEADER — top bar with level info + controls
// ============================================

import React from 'react';
import { FONTS, UI } from '../constants.js';
import { MODES } from '../modes.js';
import { Icon, StarRow } from '../components/icons.jsx';
import { IconButton } from '../components/chrome.jsx';

export function Header({
  level, moves, bestStars, best, streak,
  difficulty, hiddenCount, time,
  doneCount, numColors,
  mode, moveLimit, timeLeft,
  onOpenMap, onOpenModes, onOpenSettings,
}) {
  const diffColor = difficulty === 'easy' ? '#3fd68f' : difficulty === 'hard' ? '#ff6fae' : '#ffd96a';
  const hiddenLabel = hiddenCount === 0 ? null : hiddenCount >= 3 ? "TOP" : `H${hiddenCount}`;

  const chipStyle = {
    background: UI.surface.chip,
    border: "1.5px solid rgba(255,255,255,0.20)",
    borderRadius: UI.radius.pill,
    color: UI.text.secondary,
    fontSize: UI.font.sm,
    fontFamily: FONTS.default,
    fontWeight: 600,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
    padding: "3px 10px",
  };

  // Limited modes turn red when about to run out
  const lowMoves = moveLimit != null && moveLimit - moves <= 3;
  const lowTime = timeLeft != null && timeLeft <= 10;

  return (
    <div className="w-full px-3 pt-2 pb-1 shrink-0" style={{ position: "relative", zIndex: UI.z.chrome }}>
      <div className="flex items-center justify-between gap-2 max-w-3xl mx-auto" style={{ height: 38 }}>

        {/* Left: level chip + difficulty dot */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onOpenMap}
            aria-label={mode === 'daily' ? 'Daily puzzle — open game modes' : `Level ${level} — open level map`}
            className="active:scale-95 shrink-0 flex items-center gap-1"
            style={{ ...chipStyle, cursor: "pointer", transition: "transform 0.15s" }}
          >
            <Icon name={MODES[mode].icon} size={16} color={MODES[mode].color} />
            <span className="font-black" style={{
              fontFamily: FONTS.orbitron, fontSize: UI.font.lg,
              color: "#fff",
            }}>
              {mode === 'daily' ? 'DAILY' : `LV${level}`}
            </span>
            <Icon name="chevron" size={10} strokeWidth={3} color={UI.text.muted} />
          </button>

          {/* Difficulty dot */}
          <span
            title={difficulty}
            aria-label={`Difficulty: ${difficulty}`}
            className="shrink-0 rounded-full"
            style={{
              width: 10, height: 10,
              backgroundColor: diffColor,
              boxShadow: `0 0 6px ${diffColor}88`,
              display: "inline-block",
            }}
          />

          {hiddenLabel && (
            <span className="shrink-0 inline-flex items-center gap-1" style={{
              ...chipStyle,
              background: "rgba(255,0,110,0.18)", color: "#ff6b9d",
              border: "1px solid rgba(255,0,110,0.28)",
              animation: "pulse 2s infinite",
            }}>
              <Icon name="lock" size={11} />{hiddenLabel}
            </span>
          )}
        </div>

        {/* Right: settings gear + timer chip + progress ring */}
        <div className="flex items-center gap-2 shrink-0">
          <IconButton icon={<Icon name="gear" size={19} />} ariaLabel="Settings" onClick={onOpenSettings} size={34} style={{ background: UI.surface.chip }} />

          {/* Timer chip — fixed width prevents reflow on digit change */}
          {mode !== 'zen' && <span className="inline-flex items-center justify-end gap-1" style={{
            ...chipStyle,
            fontFamily: FONTS.orbitron,
            color: lowTime ? UI.accent.danger : UI.text.secondary,
            fontSize: UI.font.sm,
            minWidth: "5.5ch",
          }}>
            <Icon name="clock" size={13} /> {time}
          </span>}

          <div className="relative" style={{ width: 32, height: 32 }}>
            <svg width="32" height="32" viewBox="0 0 32 32" style={{ background: UI.surface.chip, borderRadius: "50%" }}>
              <circle cx="16" cy="16" r="13" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2.5" />
              <circle
                cx="16" cy="16" r="13" fill="none" stroke={UI.accent.gold} strokeWidth="2.5"
                opacity={doneCount > 0 ? 1 : 0}
                strokeDasharray={`${(doneCount / Math.max(1, numColors)) * 81.7} 81.7`}
                strokeLinecap="round" transform="rotate(-90 16 16)"
                style={{ transition: "stroke-dasharray 0.4s ease" }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center" style={{
              fontSize: "0.6rem", fontWeight: 700,
              color: UI.text.secondary, fontFamily: FONTS.default,
            }}>
              {doneCount}/{numColors}
            </div>
          </div>
        </div>
      </div>

      {/* Status row — full width, so stars and streak never get truncated */}
      <div className="flex justify-center gap-1.5" style={{ marginTop: 2 }}>
        <button
          onClick={onOpenModes}
          aria-label={`Mode: ${MODES[mode].name} — change`}
          className="inline-flex items-center gap-1 active:scale-95"
          style={{ ...chipStyle, padding: "1px 10px", color: MODES[mode].color, cursor: "pointer" }}
        >
          <Icon name="modes" size={14} /> {MODES[mode].name}
        </button>
        <span className="inline-flex items-center gap-2" style={{ ...chipStyle, padding: "1px 12px" }}>
          <span style={{ color: lowMoves ? UI.accent.danger : undefined }}>
            {moveLimit != null ? `${moves}/${moveLimit} moves` : `${moves} moves`}
          </span>
          {bestStars > 0 && <StarRow count={bestStars} on={UI.accent.gold} />}
          {!bestStars && best > 0 && <span>best {best}</span>}
          {streak > 1 && (
            <span className="inline-flex items-center" style={{ gap: 2, color: "#ff9040" }}>
              <Icon name="flame" size={12} />{streak}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
