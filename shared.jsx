// Shared design tokens + small primitives for all three directions.

const TOKENS = {
  ink: '#0b0d12',
  panel: '#12151c',
  panelHi: '#181c25',
  line: 'rgba(242,239,232,0.10)',
  lineHi: 'rgba(242,239,232,0.22)',
  fg: '#f2efe8',
  fgDim: 'rgba(242,239,232,0.62)',
  fgMute: 'rgba(242,239,232,0.38)',
  blue: 'oklch(72% 0.10 235)',
  blueSoft: 'oklch(72% 0.10 235 / 0.18)',
  amber: 'oklch(78% 0.11 72)',
  amberSoft: 'oklch(78% 0.11 72 / 0.18)',
  good: 'oklch(74% 0.10 155)',
  sans: 'Inter, system-ui, -apple-system, sans-serif',
  mono: 'JetBrains Mono, ui-monospace, SFMono-Regular, monospace',
};

// A small label: monospace, uppercase, tracked.
function MonoLabel({ children, color, size = 11, style = {} }) {
  return (
    <span style={{
      fontFamily: TOKENS.mono,
      fontSize: size,
      letterSpacing: '0.14em',
      textTransform: 'uppercase',
      color: color || TOKENS.fgMute,
      ...style,
    }}>{children}</span>
  );
}

// Thin rule with a dot marker — used as a section header.
function RuleLabel({ label, width = 140, color = TOKENS.fgMute }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ width: 6, height: 6, borderRadius: 3, background: color }} />
      <MonoLabel color={color}>{label}</MonoLabel>
      <div style={{ flex: 1, height: 1, background: TOKENS.line, minWidth: 20 }} />
    </div>
  );
}

// A fake "log line" — monospace, muted.
function LogLine({ ts, host, msg, severity = 'info', width = 360 }) {
  const sevColor = {
    info: TOKENS.fgMute,
    warn: TOKENS.amber,
    crit: '#ff8787',
  }[severity];
  return (
    <div style={{
      fontFamily: TOKENS.mono,
      fontSize: 10,
      color: TOKENS.fgDim,
      display: 'flex',
      gap: 8,
      width,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
    }}>
      <span style={{ color: TOKENS.fgMute }}>{ts}</span>
      <span style={{ color: sevColor, width: 38 }}>{severity.toUpperCase()}</span>
      <span style={{ color: TOKENS.fgDim }}>{host}</span>
      <span style={{ color: TOKENS.fgMute, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{msg}</span>
    </div>
  );
}

// Dashed connector line between two points.
function Connector({ x1, y1, x2, y2, color = TOKENS.lineHi, dash = '3 4', progress = 1, width = 1 }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  return (
    <svg style={{
      position: 'absolute',
      left: 0, top: 0,
      width: '100%', height: '100%',
      pointerEvents: 'none',
      overflow: 'visible',
    }}>
      <line
        x1={x1} y1={y1}
        x2={x1 + (x2 - x1) * progress}
        y2={y1 + (y2 - y1) * progress}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dash}
      />
    </svg>
  );
}

// A numeric counter that animates 0 → target.
function CountUp({ to, progress, format = (n) => n.toLocaleString(), style = {} }) {
  const eased = Easing.easeOutCubic(clamp(progress, 0, 1));
  const value = Math.round(to * eased);
  return <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>{format(value)}</span>;
}

// Minimal card module used to represent a "phase" or "system" block.
function Module({ x, y, w, h, title, kind, children, glow = false, accent = TOKENS.blue }) {
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w, height: h,
      background: TOKENS.panel,
      border: `1px solid ${glow ? accent : TOKENS.line}`,
      borderRadius: 6,
      boxShadow: glow ? `0 0 0 1px ${accent}, 0 12px 36px ${accent}22` : 'none',
      transition: 'box-shadow 200ms, border-color 200ms',
      overflow: 'hidden',
    }}>
      {(title || kind) && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 14px',
          borderBottom: `1px solid ${TOKENS.line}`,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 6, height: 6, borderRadius: 3, background: accent }} />
            <span style={{ fontFamily: TOKENS.sans, fontSize: 13, fontWeight: 600, color: TOKENS.fg, letterSpacing: '-0.01em' }}>
              {title}
            </span>
          </div>
          {kind && <MonoLabel size={9}>{kind}</MonoLabel>}
        </div>
      )}
      <div style={{ padding: 14, height: title ? 'calc(100% - 40px)' : '100%', position: 'relative' }}>
        {children}
      </div>
    </div>
  );
}

// A "packet" or "event" dot that travels along a line. Use from inside a Sprite.
function TravelingDot({ from, to, progress, size = 6, color = TOKENS.blue, trail = true }) {
  const t = clamp(progress, 0, 1);
  const x = from.x + (to.x - from.x) * t;
  const y = from.y + (to.y - from.y) * t;
  return (
    <>
      {trail && (
        <div style={{
          position: 'absolute',
          left: x - size * 3, top: y - size / 2,
          width: size * 3, height: size,
          background: `linear-gradient(90deg, transparent, ${color}66)`,
          borderRadius: size / 2,
          transform: `rotate(${Math.atan2(to.y - from.y, to.x - from.x)}rad)`,
          transformOrigin: `${size * 3}px 50%`,
          pointerEvents: 'none',
        }} />
      )}
      <div style={{
        position: 'absolute',
        left: x - size / 2, top: y - size / 2,
        width: size, height: size,
        borderRadius: size / 2,
        background: color,
        boxShadow: `0 0 8px ${color}`,
        pointerEvents: 'none',
      }} />
    </>
  );
}

// Scene caption — thin lower-third copy.
function Caption({ title, sub, x = 80, y, color = TOKENS.fg }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y, maxWidth: 620 }}>
      {sub && <div style={{ marginBottom: 8 }}><MonoLabel color={TOKENS.blue}>{sub}</MonoLabel></div>}
      <div style={{
        fontFamily: TOKENS.sans,
        fontSize: 30,
        fontWeight: 500,
        color,
        letterSpacing: '-0.02em',
        lineHeight: 1.15,
        textWrap: 'balance',
      }}>
        {title}
      </div>
    </div>
  );
}

// Stat with a source attribution.
function StatCallout({ x, y, value, label, source, color = TOKENS.amber, progress = 1 }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{
        fontFamily: TOKENS.sans, fontSize: 72, fontWeight: 500, color,
        letterSpacing: '-0.04em', lineHeight: 1,
        fontVariantNumeric: 'tabular-nums',
      }}>
        {value}
      </div>
      <div style={{
        marginTop: 12,
        fontFamily: TOKENS.sans, fontSize: 16, color: TOKENS.fg,
        maxWidth: 380, lineHeight: 1.35, textWrap: 'balance',
      }}>
        {label}
      </div>
      {source && (
        <div style={{ marginTop: 10 }}>
          <MonoLabel size={10} color={TOKENS.fgMute}>Source: {source}</MonoLabel>
        </div>
      )}
    </div>
  );
}

Object.assign(window, {
  TOKENS, MonoLabel, RuleLabel, LogLine, Connector, CountUp,
  Module, TravelingDot, Caption, StatCallout,
});
