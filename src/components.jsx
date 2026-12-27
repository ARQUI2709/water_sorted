// ============================================
// SHARED COMPONENTS — reusable primitives
// ============================================

import React from 'react';
import { Icon } from './components/icons.jsx';
import { BOTTLE_CAPACITY, MAIN_COLORS, COLOR_NAMES, PATTERNS, FONTS, UI, getColor, candy3d } from './constants.js';

// --------------------------------------------
// Stars — animated night-sky background layer
// decor=true adds bubbles + glow blobs (default background only)
// --------------------------------------------
// zIndex: pass -1 when nested in a stacking context with unpositioned content
export function Stars({ decor = false, zIndex = UI.z.bg }) {
  const dots = React.useMemo(() =>
    Array.from({ length: 28 }, (_, i) => ({
      id: `d${i}`,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: Math.random() * 2 + 0.5,
      delay: Math.random() * 4,
      duration: Math.random() * 2 + 2,
    })),
    []);

  const sparkles = React.useMemo(() =>
    Array.from({ length: 12 }, (_, i) => ({
      id: `s${i}`,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 6 + Math.random() * 10,
      delay: Math.random() * 3,
      duration: 2 + Math.random() * 2,
    })),
    []);

  const bubbles = React.useMemo(() => decor
    ? Array.from({ length: 6 }, (_, i) => ({
        id: `b${i}`,
        left: Math.random() * 85 + 5,
        size: 12 + Math.random() * 28,
        delay: Math.random() * 8,
        duration: 14 + Math.random() * 12,
        dx: (Math.random() - 0.5) * 60,
      }))
    : [],
    [decor]);

  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex }}>
      {/* Dot stars */}
      {dots.map(s => (
        <div key={s.id} className="absolute rounded-full bg-white" style={{
          left: `${s.left}%`, top: `${s.top}%`,
          width: s.size, height: s.size,
          animation: `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
          opacity: 0.3,
        }} />
      ))}

      {/* 4-point sparkles */}
      {sparkles.map(s => (
        <div key={s.id} className="absolute sparkle4" style={{
          left: `${s.left}%`, top: `${s.top}%`,
          width: s.size, height: s.size,
          transform: 'translate(-50%,-50%)',
          animation: `sparkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
        }} />
      ))}

      {/* Rising bubbles (default background only) */}
      {bubbles.map(b => (
        <div key={b.id} className="absolute bubble-deco" style={{
          left: `${b.left}%`,
          bottom: '-8%',
          width: b.size,
          height: b.size,
          animation: `bubbleRise ${b.duration}s ease-in ${b.delay}s infinite`,
          '--bx': `${b.dx}px`,
        }} />
      ))}

      {/* Pastel glow blobs (default background only) */}
      {decor && (
        <>
          <div className="absolute pointer-events-none" style={{
            width: 220, height: 220, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,100,220,0.12), transparent 65%)',
            top: '1%', left: '-8%', filter: 'blur(35px)',
            animation: 'blobDrift 12s ease-in-out infinite',
          }} />
          <div className="absolute pointer-events-none" style={{
            width: 200, height: 200, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(60,200,255,0.10), transparent 65%)',
            top: '4%', right: '-10%', filter: 'blur(28px)',
            animation: 'blobDrift 15s ease-in-out 3s infinite',
          }} />
          <div className="absolute pointer-events-none" style={{
            width: 180, height: 180, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(120,70,255,0.09), transparent 65%)',
            bottom: '4%', left: '3%', filter: 'blur(32px)',
            animation: 'blobDrift 18s ease-in-out 6s infinite',
          }} />
          {/* Bottom bokeh glow */}
          <div className="absolute pointer-events-none" style={{
            width: '100%', height: '30vh', bottom: 0, left: 0,
            background: 'radial-gradient(ellipse at 50% 115%, rgba(70,90,255,0.22), rgba(30,55,180,0.08) 45%, transparent 70%)',
          }} />
        </>
      )}
    </div>
  );
}

// --------------------------------------------
// Confetti — win screen celebration
// --------------------------------------------
export function Confetti() {
  const particles = React.useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      color: MAIN_COLORS[i % MAIN_COLORS.length],
      delay: Math.random() * 1.5,
      duration: 2 + Math.random() * 2,
      size: 4 + Math.random() * 5,
      drift: (Math.random() - 0.5) * 80,
      rotation: Math.random() * 720,
    })),
    []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: UI.z.confetti }}>
      {particles.map(p => (
        <div
          key={p.id}
          style={{
            position: "absolute",
            left: `${p.left}%`,
            top: -20,
            width: p.size,
            height: p.size * 0.6,
            backgroundColor: p.color,
            borderRadius: 1,
            animation: `confettiFall ${p.duration}s ease-in ${p.delay}s forwards`,
            "--drift": `${p.drift}px`,
            "--rot": `${p.rotation}deg`,
          }}
        />
      ))}
    </div>
  );
}

// --------------------------------------------
// Bottle geometry — one silhouette shared by the glass and the liquid clip
// --------------------------------------------
export const BOTTLE_RATIO = 2.8; // height / width

// Path on a 100×280 grid multiplied by `k`; `i` insets it (for the liquid)
function bottlePath(i = 0, k = 1) {
  const n = v => +(v * k).toFixed(2);
  const p = (x, y) => `${n(x)},${n(y)}`;
  const l = 5 + i, r = 95 - i, nl = 34 + i, nr = 66 - i, bot = 274 - i;
  return `M ${p(nl, 14)} L ${p(nl, 30)} C ${p(nl, 45)} ${p(l, 42)} ${p(l, 70)} L ${p(l, 240)} `
    + `C ${p(l, 263)} ${p(17 + i, bot)} ${p(38, bot)} L ${p(62, bot)} `
    + `C ${p(83 - i, bot)} ${p(r, 263)} ${p(r, 240)} L ${p(r, 70)} C ${p(r, 42)} ${p(nr, 45)} ${p(nr, 30)} L ${p(nr, 14)} Z`;
}

const GLASS_PATH = bottlePath();
const INNER_PATH = bottlePath(4.5);

// CSS clip that makes liquid follow the inside of the glass
const liquidClip = (w) => `path("${bottlePath(4.5, w / 100)}")`;

// --------------------------------------------
// BottleGlass — pure SVG glossy glass overlay
// Render over the liquid container; z-index 2 so it overlays liquid.
// --------------------------------------------
export function BottleGlass({ w, h }) {
  const id = React.useId();
  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 100 280"
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 2 }}
      aria-hidden="true"
    >
      <defs>
        {/* Cylinder shading: light on the left, darker towards the right edge */}
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.7" stopColor="#0a0e3c" stopOpacity="0.02" />
          <stop offset="1" stopColor="#0a0e3c" stopOpacity="0.26" />
        </linearGradient>
      </defs>

      {/* Body */}
      <path d={GLASS_PATH} fill="rgba(255,255,255,0.06)" />
      <path d={INNER_PATH} fill={`url(#${id})`} />
      <path d={GLASS_PATH} fill="none" stroke="rgba(255,255,255,0.72)" strokeWidth="3.2" strokeLinejoin="round" />

      {/* Rolled lip */}
      <rect x="27" y="4" width="46" height="12" rx="6"
        fill="#59609a" stroke="rgba(255,255,255,0.85)" strokeWidth="3" />
      <path d="M 34,8.5 H 50" stroke="rgba(255,255,255,0.6)" strokeWidth="2.2" strokeLinecap="round" />

      {/* Highlights: shoulder curve + long stripe on the left, thin one on the right */}
      <path d="M 18,64 C 19,55 24,51 31,47" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M 18,80 V 208" stroke="rgba(255,255,255,0.34)" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M 18,221 V 229" stroke="rgba(255,255,255,0.34)" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M 85.5,90 V 236" stroke="rgba(255,255,255,0.14)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Light caught in the thick base */}
      <path d="M 32,264.5 C 42,267 58,267 68,264.5" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

// Vertical span of the liquid inside a bottle of height h
function liquidBox(h) {
  const top = Math.round(h * 0.2);
  return { top, height: h - top - Math.round(h * 0.035) };
}

// --------------------------------------------
// BottleArt — static bottle for the home screen and tutorial
// colors[0] is the bottom-most layer
// --------------------------------------------
export function BottleArt({ w, colors, style }) {
  const h = Math.round(w * BOTTLE_RATIO);
  const { top, height } = liquidBox(h);
  const sliceH = height / BOTTLE_CAPACITY;
  return (
    <div className="relative shrink-0" style={{ width: w, height: h, ...style }}>
      <div className="absolute inset-0" style={{ clipPath: liquidClip(w), zIndex: 1 }}>
        <div className="absolute left-0 right-0 flex flex-col-reverse" style={{ top, height }}>
          {colors.map((color, i) => (
            <div key={i} className="relative shrink-0" style={{ height: sliceH, backgroundColor: color, boxShadow: `0 1px 0 ${color}` }}>
              {i === colors.length - 1 && <LiquidSurface sliceH={sliceH} />}
            </div>
          ))}
        </div>
      </div>
      <BottleGlass w={w} h={h} />
    </div>
  );
}

// `delay`: keep the highlight hidden while other liquid still sits on top
function LiquidSurface({ sliceH, delay = 0 }) {
  return (
    <div className="absolute inset-0" style={{ animation: delay ? `surfaceIn 0.05s ${delay}s both` : "none" }}>
    <div className="absolute top-0 left-0 right-0" style={{
      height: Math.max(2, sliceH * 0.1),
      background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3) 30%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0.3) 70%, transparent)",
      animation: "wave 3s ease-in-out infinite",
    }} />
    </div>
  );
}

// --------------------------------------------
// Bottle — single bottle with liquid layers
// --------------------------------------------
const POUR_SECONDS = 0.36;

export function Bottle({
  segments, revealedArr, selected, completed,
  onClick, hiddenCount, shaking, size,
  ghostCount, ghostColor, hinted, patMode,
  index, pourIn, pourOut,
}) {
  const w = size;
  const doneColor = completed ? getColor(segments[0]) : null;

  const imgW = w;
  const imgH = Math.round(w * BOTTLE_RATIO);
  const { top: liquidTop, height: liquidH } = liquidBox(imgH);
  // Fractional on purpose: rounding would leave a gap or overflow at the top
  const sliceH = liquidH / BOTTLE_CAPACITY;

  return (
    <button
      onClick={onClick}
      aria-label={`Bottle ${(index ?? 0) + 1}`}
      aria-pressed={!!selected}
      className="relative"
      style={{
        width: imgW,
        height: imgH,
        background: "none",
        border: "none",
        padding: 0,
        cursor: "pointer",
        WebkitTapHighlightColor: "transparent",
        transition: shaking ? "none" : "transform 0.15s ease-out, filter 0.15s ease-out",
        transform: shaking ? "translateX(0)"
          : selected ? "translateY(-10px) scale(1.04)"
            : "scale(1)",
        filter: selected ? "drop-shadow(0 0 12px rgba(255,255,255,0.65))"
          : hinted ? "drop-shadow(0 0 9px rgba(160,100,255,0.75))"
            : completed ? `drop-shadow(0 0 8px color-mix(in srgb, ${doneColor} 53%, transparent))`
              : "none",
        animation: shaking ? "shake 0.3s ease-out"
          : hinted ? "hintPulse 0.8s ease-in-out 2"
            : "none",
      }}
    >
      {/* Liquid segments */}
      <div className="absolute inset-0" style={{ clipPath: liquidClip(imgW), zIndex: 1 }}>
        <div className="absolute left-0 right-0 flex flex-col-reverse" style={{ top: liquidTop, height: liquidH }}>
          {segments.map((colorIndex, i) => {
            const visible = hiddenCount === 0 || (revealedArr && revealedArr[i]);
            const bg = visible ? getColor(colorIndex) : "#1a1e50";
            const isTop = i === segments.length - 1;
            const pouredIn = pourIn && i >= segments.length - pourIn.count;

            return (
              <div key={i} className="relative shrink-0" style={{
                height: sliceH,
                backgroundColor: bg,
                // Lower slices paint on top: their 1px shadow hides the sub-pixel
                // seam above, and poured liquid rises from behind them.
                zIndex: segments.length - i,
                boxShadow: isTop ? "none" : `0 -1px 0 ${bg}`,
                // The whole pour moves as one block: same offset and timing
                ...(pouredIn ? {
                  "--pour": `${pourIn.count * sliceH}px`,
                  animation: `pourRise ${POUR_SECONDS}s linear both`,
                } : {}),
              }}>
                {isTop && visible && <LiquidSurface sliceH={sliceH} delay={pourOut ? POUR_SECONDS : 0} />}
                {visible && patMode && (
                  <div className="absolute inset-0 flex items-center justify-center" style={{
                    color: "rgba(0,0,0,0.25)",
                    fontSize: Math.max(8, sliceH * 0.3),
                    fontWeight: 700,
                    userSelect: "none",
                    letterSpacing: 1,
                  }}>
                    {PATTERNS[colorIndex % PATTERNS.length]}
                  </div>
                )}
                {!visible && (
                  <div className="absolute inset-0 flex items-center justify-center" style={{
                    color: "rgba(255,255,255,0.40)",
                    fontSize: Math.max(10, sliceH * 0.38),
                    fontWeight: 900,
                    fontFamily: FONTS.orbitron,
                    userSelect: "none",
                  }}>
                    ?
                  </div>
                )}
              </div>
            );
          })}

          {/* Drain overlay — liquid that just left this bottle drains down to the new top */}
          {pourOut && pourOut.count > 0 && (
            <div key={`d${pourOut.key}`} className="relative pointer-events-none shrink-0" style={{
              height: sliceH * pourOut.count,
              backgroundColor: getColor(pourOut.color),
              animation: `pourDrain ${POUR_SECONDS}s linear both`,
              zIndex: 0,
            }}>
              <LiquidSurface sliceH={sliceH} />
            </div>
          )}

          {/* Ghost pour preview */}
          {ghostCount > 0 && ghostColor !== null &&
            Array.from({ length: ghostCount }, (_, gi) => {
                      return (
                <div key={`g${gi}`} className="shrink-0" style={{
                  height: sliceH,
                  backgroundColor: getColor(ghostColor),
                  opacity: 0.25,
                  borderTop: gi === 0 ? "2px dashed rgba(255,255,255,0.3)" : "none",
                }} />
              );
            })
          }
        </div>
      </div>

      {/* SVG glass overlay */}
      <BottleGlass w={imgW} h={imgH} />

      {/* Completion checkmark — glossy green circle */}
      {completed && (
        <div className="absolute inset-0 flex items-center justify-center" style={{ zIndex: 5 }}>
          <div style={{
            width: imgW * 0.44,
            height: imgW * 0.44,
            borderRadius: "50%",
            background: UI.candy.button.green.grad,
            boxShadow: `0 3px 0 ${UI.candy.button.green.edge}, 0 5px 10px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.45)`,
            border: "2px solid rgba(255,255,255,0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontSize: imgW * 0.22,
            fontWeight: 900,
            // Wait for the liquid to land before celebrating
            animation: pourIn ? `starPop 0.2s ease-out ${POUR_SECONDS}s both` : "none",
          }}>
            <Icon name="check" size={imgW * 0.28} />
          </div>
        </div>
      )}
    </button>
  );
}

// --------------------------------------------
// Legend — color reference panel
// --------------------------------------------
export function Legend({ numColors, open, toggle, patMode }) {
  if (numColors <= 6) return null;

  return (
    <div className="w-full px-3 shrink-0" style={{ position: "relative", zIndex: 15 }}>
      <button
        onClick={toggle}
        className="flex items-center gap-1 mx-auto"
        style={{
          color: UI.text.secondary,
          fontSize: "0.7rem",
          fontFamily: FONTS.default,
          padding: "3px 0",
          fontWeight: 700,
        }}
      >
        <Icon name={open ? "chevronDown" : "chevron"} size={11} strokeWidth={3} /> {numColors} colors
      </button>

      {open && (
        <div className="flex flex-wrap justify-center gap-1 pb-1">
          {Array.from({ length: numColors }, (_, i) => (
            <div key={i} className="flex items-center gap-1 px-1.5 py-0.5 rounded"
              style={{ background: UI.surface.chip, border: UI.border.subtle }}
            >
              <div className="rounded-full" style={{
                width: 9,
                height: 9,
                backgroundColor: getColor(i),
                boxShadow: `0 0 3px ${getColor(i)}66`,
              }} />
              <span style={{
                color: UI.text.secondary,
                fontSize: "0.65rem",
                fontFamily: FONTS.default,
                fontWeight: 600,
              }}>
                {patMode ? PATTERNS[i % PATTERNS.length] + " " : ""}
                {COLOR_NAMES[i] || `C${i + 1}`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
