// Direction B — "Signal → Story"
// Cinematic. Follow ONE event from an app log through the whole lifecycle.
// Camera zooms and tracks. Same 60s budget.
//
// Story:
//  0-5   Establish: a single workstation among thousands.
//  5-12  The log: a single PowerShell event line is written.
//  12-20 Pipeline: packet zooms across the continent into the data lake.
//  20-30 SIEM + UEBA: rules evaluate; one fires; UEBA adds context.
//  30-40 Analyst: a human picks up the alert, investigates.
//  40-50 Response: contain, notify, recover.
//  50-60 Feedback: lesson becomes a new rule — loop closes.

function DirectionB() {
  const t = useTime();
  const sec = Math.floor(t);
  return (
    <div
      data-screen-label={`00:${String(sec).padStart(2,'0')}`}
      style={{
        position: 'absolute', inset: 0,
        background: '#07090d',
        color: TOKENS.fg, fontFamily: TOKENS.sans, overflow: 'hidden',
      }}>
      <Scene start={0}  end={5}>  <B_Establish /></Scene>
      <Scene start={5}  end={12}> <B_LogLine />  </Scene>
      <Scene start={12} end={20}> <B_Pipeline /> </Scene>
      <Scene start={20} end={30}> <B_Siem />     </Scene>
      <Scene start={30} end={40}> <B_Analyst />  </Scene>
      <Scene start={40} end={50}> <B_Response /> </Scene>
      <Scene start={50} end={60}> <B_Feedback /> </Scene>
      <B_Chrome />
    </div>
  );
}

// A Scene wraps a Sprite and fades its contents cleanly at both edges.
// The inner content's useSprite() still reports localTime/progress relative
// to the true [start, end] window (not the faded render window), so scene
// animation logic keyed to seconds keeps working.
function Scene({ start, end, fade = 0.45, children }) {
  const time = useTime();
  const renderStart = start - fade;
  const renderEnd = end + fade;
  if (time < renderStart || time > renderEnd) return null;

  let opacity;
  if (time < start)      opacity = clamp((time - renderStart) / fade, 0, 1);
  else if (time > end)   opacity = clamp(1 - (time - end) / fade, 0, 1);
  else                   opacity = 1;

  // Ease the fade so it feels cinematic rather than linear.
  opacity = Easing.easeInOutCubic(opacity);

  return (
    <div style={{
      position: 'absolute', inset: 0,
      opacity,
      pointerEvents: opacity > 0.5 ? 'auto' : 'none',
    }}>
      <Sprite start={start} end={end} keepMounted>
        {children}
      </Sprite>
    </div>
  );
}

function B_Chrome() {
  const t = useTime();
  const beats = [
    { at: 0, label: 'SENSOR' },
    { at: 5, label: 'SIGNAL' },
    { at: 12, label: 'PIPELINE' },
    { at: 20, label: 'ANALYTICS' },
    { at: 30, label: 'ANALYST' },
    { at: 40, label: 'RESPONSE' },
    { at: 50, label: 'LEARN' },
  ];
  return (
    <>
      <div style={{ position: 'absolute', top: 28, left: 48, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 8, height: 8, borderRadius: 4, background: TOKENS.amber, boxShadow: `0 0 10px ${TOKENS.amber}` }} />
        <MonoLabel size={11} color={TOKENS.fgDim}>ONE SIGNAL · END‑TO‑END</MonoLabel>
      </div>
      <div style={{ position: 'absolute', top: 28, right: 48 }}>
        <MonoLabel size={11} color={TOKENS.fgMute}>T+{t.toFixed(2).padStart(5, '0')}s</MonoLabel>
      </div>
      <div style={{ position: 'absolute', bottom: 28, left: 48, right: 48, display: 'flex', gap: 18 }}>
        {beats.map((b, i) => {
          const next = beats[i+1];
          const active = t >= b.at && (!next || t < next.at);
          const past = next && t >= next.at;
          return (
            <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: active?1:past?0.5:0.25 }}>
              <div style={{ width: 4, height: 4, borderRadius: 2, background: active?TOKENS.amber:TOKENS.fgMute }} />
              <MonoLabel size={9} color={active?TOKENS.fg:TOKENS.fgMute}>{String(i+1).padStart(2,'0')} {b.label}</MonoLabel>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ── B1: Establishing shot — grid of workstations, zoom in on one ───────────
function B_Establish() {
  const { localTime, progress } = useSprite();
  const cols = 22, rows = 12;
  const total = cols * rows;
  const targetIdx = Math.floor(total * 0.42); // the "chosen" one
  const targetCol = targetIdx % cols;
  const targetRow = Math.floor(targetIdx / cols);
  const cellW = 48 + 10, cellH = 32 + 10;
  const offCx = (targetCol - (cols - 1) / 2) * cellW;
  const offCy = (targetRow - (rows - 1) / 2) * cellH;

  // Smoother zoom: hold at 1× briefly so the grid reads, then accelerate in.
  // Use a soft S-curve that doesn't jerk at the start.
  const p = clamp((progress - 0.08) / 0.88, 0, 1); // short pre-hold
  const eased = Easing.easeInOutCubic(p);
  const zoom = 1 + eased * 5.5;
  const tx = -offCx * (zoom - 1) * eased;
  const ty = -offCy * (zoom - 1) * eased;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{
        position: 'absolute', left: '50%', top: '50%',
        transform: `translate(-50%, -50%) translate(${tx}px, ${ty}px) scale(${zoom})`,
        transformOrigin: 'center',
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 48px)`,
        gap: 10,
      }}>
        {Array.from({ length: total }).map((_, i) => {
          const isTarget = i === targetIdx;
          return (
            <div key={i} style={{
              width: 48, height: 32,
              background: isTarget ? TOKENS.amberSoft : TOKENS.panel,
              border: `1px solid ${isTarget ? TOKENS.amber : TOKENS.line}`,
              borderRadius: 3,
              boxShadow: isTarget && progress > 0.3 ? `0 0 12px ${TOKENS.amber}` : 'none',
              transition: 'box-shadow 400ms',
            }}>
              <div style={{
                height: 4, margin: '4px 6px 0',
                background: isTarget ? TOKENS.amber : TOKENS.fgMute,
                borderRadius: 1, opacity: 0.6,
              }} />
              <div style={{
                height: 2, margin: '4px 6px 0',
                background: TOKENS.fgMute, borderRadius: 1, opacity: 0.3,
              }} />
            </div>
          );
        })}
      </div>

      {/* Vignette behind title so the grid doesn't fight it */}
      <div style={{
        position: 'absolute', left: 0, top: 0, width: 900, height: 340,
        background: 'linear-gradient(135deg, rgba(7,9,13,0.92) 0%, rgba(7,9,13,0.8) 55%, transparent 100%)',
        pointerEvents: 'none',
      }} />

      <div style={{ position: 'absolute', left: 80, top: 110 }}>
        <MonoLabel size={11} color={TOKENS.amber}>01 · ONE SENSOR AMONG MANY</MonoLabel>
        <div style={{
          marginTop: 14,
          fontFamily: TOKENS.sans, fontSize: 38, fontWeight: 500,
          color: TOKENS.fg, letterSpacing: '-0.02em', lineHeight: 1.1,
          maxWidth: 620, textWrap: 'balance',
        }}>
          430,000 endpoints. 11,000+ applications.
          <br /><span style={{ color: TOKENS.fgDim }}>One of them is about to matter.</span>
        </div>
      </div>
    </div>
  );
}

// ── B2: The log line — terminal on the chosen host ────────────────────────
function B_LogLine() {
  const { localTime, progress } = useSprite();

  // Terminal appears, types, then a line highlights.
  const reveal = clamp((localTime - 0.3) / 2.2, 0, 1);
  const lines = [
    { text: '2026-04-22T14:07:41Z INFO  kernel: usb plug hid-device', sev: 'info' },
    { text: '2026-04-22T14:07:58Z INFO  auth: user=jmills login ok', sev: 'info' },
    { text: '2026-04-22T14:08:12Z INFO  proc:  cmd.exe spawned', sev: 'info' },
    { text: '2026-04-22T14:08:13Z INFO  proc:  powershell.exe -enc SQBFAFgA...', sev: 'warn' },
    { text: '2026-04-22T14:08:13Z INFO  net:   outbound 91.240.118.33:443', sev: 'info' },
    { text: '2026-04-22T14:08:14Z INFO  reg:   HKCU\\...\\Run +svc_update', sev: 'info' },
  ];
  const linesToShow = Math.floor(reveal * lines.length);
  const highlight = localTime > 3.8;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: 80, top: 110, maxWidth: 760 }}>
        <MonoLabel size={11} color={TOKENS.amber}>02 · A SIGNAL IS WRITTEN</MonoLabel>
        <div style={{
          marginTop: 14,
          fontFamily: TOKENS.sans, fontSize: 34, fontWeight: 500,
          color: TOKENS.fg, letterSpacing: '-0.02em', lineHeight: 1.15,
          textWrap: 'balance',
        }}>
          A PowerShell command, base64‑encoded.
        </div>
        <div style={{
          marginTop: 8, maxWidth: 560,
          fontFamily: TOKENS.sans, fontSize: 18, fontWeight: 400,
          color: TOKENS.fgDim, lineHeight: 1.4,
        }}>
          Legitimate administration — or the first move of an intrusion.
        </div>
      </div>

      {/* Terminal window */}
      <div style={{
        position: 'absolute', right: 80, top: 290,
        width: 820, height: 500,
        background: '#0d1015', border: `1px solid ${TOKENS.lineHi}`, borderRadius: 8,
        overflow: 'hidden', boxShadow: `0 40px 80px rgba(0,0,0,0.5)`,
      }}>
        <div style={{ padding: '10px 16px', borderBottom: `1px solid ${TOKENS.line}`,
          display: 'flex', alignItems: 'center', gap: 8, background: '#14181f' }}>
          {['#ff5f57', '#febc2e', '#28c840'].map(c => (
            <div key={c} style={{ width: 10, height: 10, borderRadius: 5, background: c }} />
          ))}
          <MonoLabel size={10} color={TOKENS.fgDim} style={{ marginLeft: 12 }}>
            WIN-WKSTN-4412.corp.internal · /var/log/security
          </MonoLabel>
        </div>
        <div style={{ padding: 18, fontFamily: TOKENS.mono, fontSize: 12, lineHeight: 1.65 }}>
          {lines.slice(0, linesToShow).map((l, i) => {
            const isTarget = i === 3;
            const highlighted = isTarget && highlight;
            return (
              <div key={i} style={{
                color: highlighted ? TOKENS.amber : l.sev === 'warn' ? '#f0d68f' : TOKENS.fgDim,
                background: highlighted ? TOKENS.amberSoft : 'transparent',
                margin: highlighted ? '6px -8px' : '0',
                padding: highlighted ? '6px 8px' : '0',
                borderRadius: 3,
                borderLeft: highlighted ? `2px solid ${TOKENS.amber}` : 'none',
                paddingLeft: highlighted ? 10 : 0,
                transition: 'all 400ms',
              }}>
                {l.text}
              </div>
            );
          })}
          {linesToShow < lines.length && (
            <span style={{ color: TOKENS.fgMute, borderLeft: `2px solid ${TOKENS.amber}`,
              paddingLeft: 4, marginLeft: 2, animation: 'none' }}>
              █
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── B3: Pipeline — packet travels across a stylized topology ──────────────
function B_Pipeline() {
  const { localTime, progress } = useSprite();
  // Travel from source (left) through collector → parser → lake → router → SIEM (right)
  const stations = [
    { x: 200, y: 540, label: 'SOURCE',     sub: 'agent · host' },
    { x: 480, y: 540, label: 'COLLECTOR',  sub: 'TLS · queue' },
    { x: 760, y: 460, label: 'PARSER',     sub: 'normalize' },
    { x: 1040, y: 460, label: 'ENRICH',    sub: 'identity · intel' },
    { x: 1320, y: 540, label: 'DATA LAKE', sub: 'hot · warm' },
    { x: 1600, y: 540, label: 'SIEM',      sub: 'correlation' },
  ];
  const seg = 1 / (stations.length - 1);
  const tNorm = clamp(localTime / 7.5, 0, 1);
  const idx = Math.min(stations.length - 2, Math.floor(tNorm / seg));
  const segLocal = (tNorm - idx * seg) / seg;
  const a = stations[idx], b = stations[idx + 1];
  const dotX = a.x + (b.x - a.x) * Easing.easeInOutCubic(segLocal);
  const dotY = a.y + (b.y - a.y) * Easing.easeInOutCubic(segLocal);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: 80, top: 110, maxWidth: 1000 }}>
        <MonoLabel size={11} color={TOKENS.amber}>03 · THROUGH THE PIPELINE</MonoLabel>
        <div style={{
          marginTop: 14,
          fontFamily: TOKENS.sans, fontSize: 34, fontWeight: 500,
          color: TOKENS.fg, letterSpacing: '-0.02em', lineHeight: 1.15,
          textWrap: 'balance',
        }}>
          Shipped, parsed, enriched — in under a second.
        </div>
      </div>

      {/* Path */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path
          d={`M ${stations[0].x} ${stations[0].y} ${stations.slice(1).map(s => `L ${s.x} ${s.y}`).join(' ')}`}
          fill="none" stroke={TOKENS.line} strokeWidth="1" strokeDasharray="4 6"
        />
        <path
          d={`M ${stations[0].x} ${stations[0].y} ${stations.slice(1, idx+2).map(s => `L ${s.x} ${s.y}`).join(' ')}`}
          fill="none" stroke={TOKENS.amber} strokeWidth="1.5"
          strokeDasharray="none"
          opacity="0.8"
        />
      </svg>

      {/* Stations */}
      {stations.map((s, i) => {
        const active = i <= idx + (segLocal > 0.9 ? 1 : 0);
        return (
          <div key={s.label} style={{
            position: 'absolute', left: s.x, top: s.y,
            transform: 'translate(-50%, -50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: 5,
              background: active ? TOKENS.amberSoft : TOKENS.panel,
              border: `1px solid ${active ? TOKENS.amber : TOKENS.lineHi}`,
              boxShadow: active ? `0 0 14px ${TOKENS.amber}66` : 'none',
              transition: 'all 240ms',
            }} />
            <MonoLabel size={10} color={active ? TOKENS.fg : TOKENS.fgMute}>{s.label}</MonoLabel>
            <div style={{
              fontFamily: TOKENS.mono, fontSize: 9, color: TOKENS.fgMute,
              letterSpacing: '0.08em', textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}>
              {s.sub}
            </div>
          </div>
        );
      })}

      {/* Traveling packet */}
      <div style={{
        position: 'absolute', left: dotX, top: dotY,
        transform: 'translate(-50%, -50%)',
        width: 14, height: 14, borderRadius: 7,
        background: TOKENS.amber, boxShadow: `0 0 22px ${TOKENS.amber}`,
      }} />

      {/* Latency HUD */}
      <div style={{ position: 'absolute', right: 80, top: 160, textAlign: 'right' }}>
        <MonoLabel size={10} color={TOKENS.fgMute}>END‑TO‑END LATENCY</MonoLabel>
        <div style={{
          fontFamily: TOKENS.mono, fontSize: 48, fontWeight: 400, color: TOKENS.fg,
          letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', marginTop: 6,
        }}>
          {(0.08 + tNorm * 0.84).toFixed(2)}s
        </div>
      </div>
    </div>
  );
}

// ── B4: Sentinel-style Incident Graph — entity-relationship map ───────────
// Reads like a Microsoft Sentinel investigation graph: a central incident
// anchors alert cards (shield icon + severity band) which hang off shared
// entity nodes (user / host / IP / process / file / URL). Solid lines =
// confirmed incident relationships; dotted lines = "related" (exploration).
// The reveal is layered, not phase-columned:
//   Wave 1 (0.0–1.6s) : seed alert appears centered; its entities radiate out
//   Wave 2 (1.6–4.2s) : related alerts surface on shared entities (dotted)
//   Wave 3 (4.2–6.2s) : related alerts get confirmed (lines solidify); risk climbs
//   Wave 4 (6.2s+)     : incident crystallizes — INC-94021 fires
function B_Siem() {
  const { localTime } = useSprite();
  const t = localTime;

  // Severity palette (Sentinel uses red/orange/yellow bands on alert shields)
  const sev = {
    high:   '#d95a5a',
    med:    '#e8a660',
    low:    '#e6cc5a',
    info:   '#8bb4e8',
  };
  const entityLine = 'rgba(242,239,232,0.22)';

  // Graph origin
  const CX = 1060, CY = 620;

  // Entities: the backbone of the investigation graph.
  // Positions are laid out roughly in a satellite arrangement around the
  // central alert so the graph reads as organic, not grid-aligned.
  const entities = [
    { id: 'user', kind: 'user',    label: 'jmills@corp',        sub: 'Billing · tier-4', x: CX - 460, y: CY - 180, at: 1.0 },
    { id: 'host', kind: 'host',    label: 'WIN-WKSTN-4412',     sub: 'Workstation',       x: CX - 360, y: CY + 180, at: 1.2 },
    { id: 'proc', kind: 'process', label: 'powershell.exe',     sub: 'enc cmdline',       x: CX + 80,  y: CY - 280, at: 1.4 },
    { id: 'file', kind: 'file',    label: 'a91c…7f.dll',        sub: 'sha256',            x: CX + 460, y: CY - 170, at: 2.6 },
    { id: 'ip',   kind: 'ip',      label: '91.240.118.33',      sub: 'Threat intel · C2', x: CX + 520, y: CY + 90,  at: 3.0, ti: true },
    { id: 'url',  kind: 'url',     label: 'hxxp://dga-…/ping',  sub: 'Suspicious TLD',    x: CX + 320, y: CY + 260, at: 3.6 },
    { id: 'session', kind: 'session', label: 'krb-sess-8871',   sub: 'Kerberos',          x: CX - 180, y: CY + 330, at: 4.0 },
  ];

  // Alerts: shield-shaped nodes with severity band.
  // Each alert connects to one or more entities. The seed alert is central.
  // Related alerts ('rel: true') appear later (wave 2) on dotted edges,
  // then 'confirm' (wave 3) turning the edges solid.
  const alerts = [
    // Seed — the one that opened INC-94021
    { id: 'a1', sev: 'high', title: 'Encoded PowerShell',     rule: 'T1059.001 · PowerShell', source: 'Defender for Endpoint',
      x: CX, y: CY, seed: true, entities: ['user', 'host', 'proc'], at: 0.2 },

    // Related — surface on shared entities during wave 2
    { id: 'a2', sev: 'med', title: 'MFA bypass · legacy auth', rule: 'T1078 · Valid Accounts', source: 'Entra ID',
      x: CX - 720, y: CY - 60, entities: ['user'], rel: true, at: 1.8, confirmAt: 4.4 },
    { id: 'a3', sev: 'high', title: 'LSASS handle from PS',    rule: 'T1003.001 · LSASS',     source: 'Defender for Endpoint',
      x: CX - 180, y: CY - 430, entities: ['proc', 'host'], rel: true, at: 2.2, confirmAt: 4.8 },
    { id: 'a4', sev: 'high', title: 'DLL sideload · rundll32', rule: 'T1574.002 · Sideload',  source: 'Defender for Endpoint',
      x: CX + 540, y: CY - 320, entities: ['file', 'proc'], rel: true, at: 2.8, confirmAt: 5.2 },
    { id: 'a5', sev: 'high', title: 'Beacon to known C2',      rule: 'T1071.001 · App Layer Protocol', source: 'NGFW',
      x: CX + 620, y: CY + 40,  entities: ['ip', 'host'], rel: true, at: 3.2, confirmAt: 5.4 },
    { id: 'a6', sev: 'med', title: 'DGA-like DNS lookups',     rule: 'T1568.002 · DGA',       source: 'DNS / Proxy',
      x: CX + 440, y: CY + 410, entities: ['url', 'host'], rel: true, at: 3.8, confirmAt: 5.6 },
    { id: 'a7', sev: 'med', title: 'Kerberoast · SPN enum',    rule: 'T1558.003',             source: 'Active Directory',
      x: CX - 340, y: CY + 470, entities: ['session', 'user'], rel: true, at: 4.2, confirmAt: 5.8 },
  ];

  const entityById = Object.fromEntries(entities.map(e => [e.id, e]));
  const alertsShown = alerts.filter(a => t >= a.at).length;
  const alertsConfirmed = alerts.filter(a => a.seed || (a.confirmAt && t >= a.confirmAt)).length;
  const entitiesShown = entities.filter(e => t >= e.at).length;

  const risk = Math.round(
    24 +
    18 * clamp(entitiesShown / entities.length, 0, 1) +
    22 * clamp(alertsShown / alerts.length, 0, 1) +
    26 * clamp((alertsConfirmed - 1) / (alerts.length - 1), 0, 1)
  );
  const fired = t > 6.4;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {/* Title */}
      <div style={{ position: 'absolute', left: 80, top: 110, maxWidth: 900 }}>
        <MonoLabel size={11} color={TOKENS.amber}>04 · ANALYTICS · INCIDENT GRAPH</MonoLabel>
        <div style={{
          marginTop: 14,
          fontFamily: TOKENS.sans, fontSize: 34, fontWeight: 500,
          color: TOKENS.fg, letterSpacing: '-0.02em', lineHeight: 1.15,
          textWrap: 'balance',
        }}>
          One alert opens the door. The graph tells the story.
        </div>
        <div style={{
          marginTop: 8, maxWidth: 820,
          fontFamily: TOKENS.sans, fontSize: 18, fontWeight: 400,
          color: TOKENS.fgDim, lineHeight: 1.4, textWrap: 'pretty',
        }}>
          An attack graph assembles from shared entities — user, host, process, file,
          IP — linking related alerts until seven resolve to one incident. UEBA scores
          the cluster against baseline.
        </div>
      </div>

      {/* Right rail: status + risk */}
      <div style={{
        position: 'absolute', right: 80, top: 120, width: 300,
        display: 'flex', flexDirection: 'column', gap: 10,
      }}>
        <WaveRow active={t >= 0.2 && t < 1.6}
                 label="1 · Seed alert + entities" detail={`${entitiesShown} / ${entities.length}`} />
        <WaveRow active={t >= 1.6 && t < 4.2}
                 label="2 · Related alerts surface" detail={`${alertsShown} / ${alerts.length}`} />
        <WaveRow active={t >= 4.2 && t < 6.4}
                 label="3 · Alerts confirmed"      detail={`${alertsConfirmed} / ${alerts.length}`} />

        <div style={{
          marginTop: 8,
          padding: '14px 16px',
          background: fired ? TOKENS.amberSoft : TOKENS.panel,
          border: `1px solid ${fired ? TOKENS.amber : TOKENS.line}`,
          borderRadius: 6,
          boxShadow: fired ? `0 0 36px ${TOKENS.amber}44` : 'none',
          transition: 'all 400ms',
        }}>
          <MonoLabel size={10} color={fired ? TOKENS.amber : TOKENS.fgMute}>
            UEBA · RISK SCORE
          </MonoLabel>
          <div style={{
            marginTop: 6,
            fontFamily: TOKENS.mono, fontSize: 48, fontWeight: 400,
            color: fired ? TOKENS.amber : TOKENS.fg,
            letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums',
            lineHeight: 1,
          }}>
            {risk}<span style={{ fontSize: 18, color: TOKENS.fgMute }}> / 100</span>
          </div>
          <div style={{
            marginTop: 8, fontSize: 10, color: fired ? TOKENS.amber : TOKENS.fgDim,
            fontFamily: TOKENS.mono, letterSpacing: '0.04em',
          }}>
            {fired ? '▲  INC-94021 · 7 alerts · 1 incident' : 'baseline · 90d · peer Finance-West'}
          </div>
        </div>
      </div>

      {/* Graph canvas */}
      <svg
        style={{ position: 'absolute', left: 0, top: 280, width: 1920, height: 800, overflow: 'visible' }}
        viewBox="0 0 1920 800"
      >
        {/* Edges — alert → entity. Dotted for unconfirmed, solid on confirm. */}
        {alerts.flatMap(a => a.entities.map(eid => {
          const e = entityById[eid];
          if (!e) return null;
          const key = `${a.id}-${eid}`;
          const alertVisible = t >= a.at;
          const entityVisible = t >= e.at;
          if (!alertVisible || !entityVisible) return null;

          const confirmed = a.seed || (a.confirmAt && t >= a.confirmAt);
          const fade = clamp((t - Math.max(a.at, e.at)) / 0.35, 0, 1);
          return (
            <line key={key}
              x1={a.x} y1={a.y} x2={e.x} y2={e.y}
              stroke={confirmed ? (fired ? TOKENS.amber : 'rgba(242,239,232,0.50)') : entityLine}
              strokeWidth={confirmed ? 1.4 : 1}
              strokeDasharray={confirmed ? 'none' : '3 5'}
              opacity={fade * (confirmed ? 0.95 : 0.6)}
              style={{ transition: 'stroke 400ms' }}
            />
          );
        }))}

        {/* Entity nodes (pill cards with icon) */}
        {entities.map(e => {
          const appear = clamp((t - e.at) / 0.32, 0, 1);
          if (appear <= 0) return null;
          return (
            <g key={e.id} opacity={appear} transform={`translate(${e.x},${e.y})`}>
              <EntityPill kind={e.kind} label={e.label} sub={e.sub} hot={e.ti && t > e.at + 0.2} />
            </g>
          );
        })}

        {/* Alert shields */}
        {alerts.map(a => {
          const appear = clamp((t - a.at) / 0.3, 0, 1);
          if (appear <= 0) return null;
          const confirmed = a.seed || (a.confirmAt && t >= a.confirmAt);
          return (
            <g key={a.id} opacity={appear} transform={`translate(${a.x},${a.y})`}>
              <AlertShield alert={a} sev={sev} confirmed={confirmed} seed={a.seed} fired={fired} />
            </g>
          );
        })}

        {/* Incident ring — a dashed boundary drawn around the whole cluster
            once the incident crystallizes. Mirrors Sentinel's incident scope. */}
        {fired && (
          <g>
            <ellipse
              cx={CX + 60} cy={CY + 20} rx={880} ry={500}
              fill="none" stroke={TOKENS.amber} strokeWidth="1.2"
              strokeDasharray="2 8" opacity="0.7"
            />
            <g transform={`translate(${CX + 60 + 880 - 200}, ${CY + 20 - 500 + 22})`}>
              <rect x={-4} y={-14} width={208} height={26} rx={3}
                fill={TOKENS.amberSoft} stroke={TOKENS.amber} strokeWidth="1" />
              <text x={100} y={5} textAnchor="middle"
                style={{ fontFamily: TOKENS.mono, fontSize: 11, fill: TOKENS.amber, letterSpacing: '0.12em' }}>
                INCIDENT · INC-94021
              </text>
            </g>
          </g>
        )}
      </svg>

      {/* Legend */}
      <div style={{
        position: 'absolute', left: 80, bottom: 78,
        display: 'flex', gap: 26, alignItems: 'center', flexWrap: 'wrap',
      }}>
        <LegendShield sev={sev.high} label="High severity" />
        <LegendShield sev={sev.med}  label="Medium" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="28" height="2"><line x1="0" y1="1" x2="28" y2="1" stroke="rgba(242,239,232,0.60)" strokeWidth="1.4" /></svg>
          <MonoLabel size={10} color={TOKENS.fgDim}>Confirmed in incident</MonoLabel>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="28" height="2"><line x1="0" y1="1" x2="28" y2="1" stroke="rgba(242,239,232,0.30)" strokeWidth="1" strokeDasharray="3 5" /></svg>
          <MonoLabel size={10} color={TOKENS.fgDim}>Related (exploration)</MonoLabel>
        </div>
      </div>
    </div>
  );
}

// A Sentinel-style alert shield: rounded-corner card with a 4px color band on
// the left edge for severity and an MITRE technique / source line inside.
function AlertShield({ alert, sev, confirmed, seed, fired }) {
  const w = seed ? 280 : 240;
  const h = seed ? 96 : 78;
  const bandW = 5;
  const color = sev[alert.sev];
  const ringGlow = seed ? (fired ? TOKENS.amber : color) : (confirmed ? color : 'transparent');
  return (
    <g>
      {/* Outer glow ring for the seed */}
      {seed && (
        <rect
          x={-w/2 - 6} y={-h/2 - 6} width={w + 12} height={h + 12}
          rx={10}
          fill="none"
          stroke={ringGlow}
          strokeWidth="1.2"
          opacity="0.4"
        />
      )}
      {/* Card */}
      <rect
        x={-w/2} y={-h/2} width={w} height={h}
        rx={6}
        fill={seed ? '#1a1d25' : '#14171e'}
        stroke={confirmed ? color : 'rgba(242,239,232,0.18)'}
        strokeWidth={confirmed ? 1.2 : 1}
      />
      {/* Severity band (left edge) */}
      <rect
        x={-w/2} y={-h/2} width={bandW} height={h}
        rx={0}
        fill={color}
      />
      {/* Shield glyph */}
      <g transform={`translate(${-w/2 + 22}, ${-h/2 + h/2})`}>
        <path
          d="M 0 -11 L 9 -7 L 9 2 C 9 8 4 12 0 13 C -4 12 -9 8 -9 2 L -9 -7 Z"
          fill="none" stroke={color} strokeWidth="1.3"
        />
        {confirmed && (
          <path d="M -3.5 0 L -1 2.5 L 4 -3" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </g>
      {/* Text block */}
      <g>
        <text x={-w/2 + 42} y={-h/2 + 22}
          style={{ fontFamily: TOKENS.sans, fontSize: seed ? 15 : 13, fontWeight: 500, fill: TOKENS.fg }}>
          {alert.title}
        </text>
        <text x={-w/2 + 42} y={-h/2 + 40}
          style={{ fontFamily: TOKENS.mono, fontSize: 10, fill: color, letterSpacing: '0.06em' }}>
          {alert.rule}
        </text>
        <text x={-w/2 + 42} y={-h/2 + (seed ? 70 : 58)}
          style={{ fontFamily: TOKENS.mono, fontSize: 9, fill: TOKENS.fgMute, letterSpacing: '0.08em' }}>
          {alert.source.toUpperCase()}
        </text>
        {seed && (
          <text x={w/2 - 10} y={-h/2 + 22} textAnchor="end"
            style={{ fontFamily: TOKENS.mono, fontSize: 9, fill: TOKENS.amber, letterSpacing: '0.12em' }}>
            ▲ SEED
          </text>
        )}
      </g>
    </g>
  );
}

// Entity node: small pill card with an icon glyph drawn in SVG.
function EntityPill({ kind, label, sub, hot }) {
  const w = 196, h = 56;
  const iconColor = hot ? TOKENS.amber : 'rgba(242,239,232,0.72)';
  const border = hot ? TOKENS.amber : 'rgba(242,239,232,0.30)';
  const bg = hot ? 'rgba(232,166,96,0.10)' : '#10131a';
  return (
    <g>
      <rect
        x={-w/2} y={-h/2} width={w} height={h}
        rx={h/2}
        fill={bg}
        stroke={border}
        strokeWidth="1.2"
      />
      {/* Icon well */}
      <circle cx={-w/2 + h/2} cy={0} r={h/2 - 6} fill="rgba(242,239,232,0.04)" stroke="rgba(242,239,232,0.14)" />
      <g transform={`translate(${-w/2 + h/2}, 0)`}>
        <EntityIcon kind={kind} color={iconColor} />
      </g>
      {/* Text */}
      <text x={-w/2 + h + 4} y={-4}
        style={{ fontFamily: TOKENS.mono, fontSize: 12, fill: TOKENS.fg }}>
        {label}
      </text>
      <text x={-w/2 + h + 4} y={14}
        style={{ fontFamily: TOKENS.mono, fontSize: 9, fill: hot ? TOKENS.amber : TOKENS.fgMute, letterSpacing: '0.08em' }}>
        {sub.toUpperCase()}
      </text>
    </g>
  );
}

// Small SVG glyphs tuned to match Sentinel's entity iconography (head-and-
// shoulders for user, monitor for host, globe for IP, cog for process, doc
// for file, chain/link for URL, key for session).
function EntityIcon({ kind, color }) {
  const s = 1.05;
  const common = { fill: 'none', stroke: color, strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (kind) {
    case 'user':
      return (
        <g transform={`scale(${s})`}>
          <circle cx={0} cy={-5} r={4.5} {...common} />
          <path d="M -8 10 C -8 4 -3 1 0 1 C 3 1 8 4 8 10" {...common} />
        </g>
      );
    case 'host':
      return (
        <g transform={`scale(${s})`}>
          <rect x={-10} y={-8} width={20} height={13} rx={1.5} {...common} />
          <path d="M -5 10 L 5 10 M 0 5 L 0 10" {...common} />
        </g>
      );
    case 'ip':
      return (
        <g transform={`scale(${s})`}>
          <circle cx={0} cy={0} r={9} {...common} />
          <ellipse cx={0} cy={0} rx={4} ry={9} {...common} />
          <path d="M -9 0 L 9 0 M 0 -9 L 0 9" {...common} />
        </g>
      );
    case 'process':
      return (
        <g transform={`scale(${s})`}>
          {[0, 60, 120, 180, 240, 300].map(a => (
            <rect key={a} x={-1.2} y={-10} width={2.4} height={4} rx={0.8}
              transform={`rotate(${a})`} fill={color} />
          ))}
          <circle cx={0} cy={0} r={4.5} {...common} />
        </g>
      );
    case 'file':
      return (
        <g transform={`scale(${s})`}>
          <path d="M -6 -10 L 4 -10 L 8 -6 L 8 10 L -6 10 Z" {...common} />
          <path d="M 4 -10 L 4 -6 L 8 -6" {...common} />
          <path d="M -3 -3 L 5 -3 M -3 1 L 5 1 M -3 5 L 3 5" {...common} />
        </g>
      );
    case 'url':
      return (
        <g transform={`scale(${s})`}>
          <path d="M -3 -3 L 3 3 M -7 -3 C -10 -6 -5 -11 -2 -8 L 1 -5 M 7 3 C 10 6 5 11 2 8 L -1 5" {...common} />
        </g>
      );
    case 'session':
      return (
        <g transform={`scale(${s})`}>
          <circle cx={-4} cy={0} r={4} {...common} />
          <path d="M 0 0 L 10 0 M 7 0 L 7 4 M 10 0 L 10 3" {...common} />
        </g>
      );
    default: return null;
  }
}

function LegendShield({ sev, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <svg width="20" height="22" viewBox="-10 -11 20 22">
        <path d="M 0 -10 L 8 -6 L 8 3 C 8 8 4 11 0 12 C -4 11 -8 8 -8 3 L -8 -6 Z"
          fill="none" stroke={sev} strokeWidth="1.4" />
      </svg>
      <MonoLabel size={10} color={TOKENS.fgDim}>{label}</MonoLabel>
    </div>
  );
}

function WaveRow({ active, label, detail }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '10px 14px',
      background: active ? TOKENS.panelHi : 'transparent',
      border: `1px solid ${active ? TOKENS.lineHi : TOKENS.line}`,
      borderRadius: 4,
      transition: 'all 260ms',
    }}>
      <MonoLabel size={10} color={active ? TOKENS.fg : TOKENS.fgDim}>{label}</MonoLabel>
      <div style={{
        fontFamily: TOKENS.mono, fontSize: 10,
        color: active ? TOKENS.amber : TOKENS.fgMute,
        fontVariantNumeric: 'tabular-nums',
      }}>
        {detail}
      </div>
    </div>
  );
}

function LegendDot({ c, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width: 8, height: 8, borderRadius: 4, background: c }} />
      <MonoLabel size={10} color={TOKENS.fgDim}>{label}</MonoLabel>
    </div>
  );
}

function ScoreRow({ label, value, total, suffix }) {
  const pct = clamp(value / total, 0, 1);
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <MonoLabel size={10} color={TOKENS.fgMute}>{label}</MonoLabel>
        <div style={{
          fontFamily: TOKENS.mono, fontSize: 13, color: TOKENS.fg,
          fontVariantNumeric: 'tabular-nums',
        }}>
          {value}{suffix || ` / ${total}`}
        </div>
      </div>
      <div style={{
        marginTop: 6, height: 2, background: TOKENS.line, borderRadius: 1, overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct * 100}%`, height: '100%',
          background: TOKENS.amber,
          transition: 'width 240ms',
        }} />
      </div>
    </div>
  );
}

// ── B5: Analyst — human picks up, investigates ────────────────────────────
function B_Analyst() {
  const { localTime } = useSprite();
  const steps = [
    { at: 0.4, label: 'Review attack graph · 7 linked alerts', dur: 1.2 },
    { at: 1.8, label: 'Cross-ref threat intel on 91.240.118.33', dur: 1.0 },
    { at: 3.2, label: 'Validate LSASS access → credential theft', dur: 1.2 },
    { at: 4.8, label: 'Confirm: DLL sideload a91c…7f is ransomware stager', dur: 1.0 },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: 80, top: 110, maxWidth: 1000 }}>
        <MonoLabel size={11} color={TOKENS.amber}>05 · THE ANALYST</MonoLabel>
        <div style={{
          marginTop: 14,
          fontFamily: TOKENS.sans, fontSize: 34, fontWeight: 500,
          color: TOKENS.fg, letterSpacing: '-0.02em', lineHeight: 1.15,
          textWrap: 'balance',
        }}>
          A Tier‑2 analyst opens the case.
        </div>
        <div style={{
          marginTop: 8, maxWidth: 760,
          fontFamily: TOKENS.sans, fontSize: 18, fontWeight: 400,
          color: TOKENS.fgDim, lineHeight: 1.4,
        }}>
          Machines generate leads. Humans decide.
        </div>
      </div>

      {/* Analyst card */}
      <div style={{
        position: 'absolute', left: 80, top: 340, width: 420, height: 560,
        background: TOKENS.panel, border: `1px solid ${TOKENS.line}`, borderRadius: 6, padding: 24,
      }}>
        <MonoLabel size={10} color={TOKENS.fgMute}>ASSIGNED</MonoLabel>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 14 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 24, background: TOKENS.blueSoft,
            border: `1px solid ${TOKENS.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: TOKENS.mono, fontSize: 14, color: TOKENS.blue,
          }}>MR</div>
          <div>
            <div style={{ fontSize: 16, color: TOKENS.fg, fontWeight: 500 }}>M. Rodríguez</div>
            <MonoLabel size={10} color={TOKENS.fgDim}>TIER‑2 · SHIFT B · MADRID</MonoLabel>
          </div>
        </div>
        <div style={{ marginTop: 24, display: 'grid', gap: 10 }}>
          <LabelValue label="Case" value="INC-94021" />
          <LabelValue label="Severity" value="CRITICAL" color="#ff8787" />
          <LabelValue label="Alerts" value="7 linked" />
          <LabelValue label="Primary TTP" value="T1003.001 · LSASS" />
          <LabelValue label="Opened" value="14:08:15Z" />
          <LabelValue label="SLA" value="< 15 min" color={TOKENS.good} />
        </div>
      </div>

      {/* Investigation steps */}
      <div style={{
        position: 'absolute', right: 80, top: 340, width: 900, height: 560,
        background: TOKENS.panel, border: `1px solid ${TOKENS.line}`, borderRadius: 6,
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        <div style={{ padding: '12px 18px', borderBottom: `1px solid ${TOKENS.line}`, flexShrink: 0 }}>
          <MonoLabel size={10} color={TOKENS.fg}>INVESTIGATION TIMELINE</MonoLabel>
        </div>
        <div style={{ padding: '8px 24px', flex: 1, overflow: 'hidden' }}>
          {steps.map((s, i) => {
            const started = localTime > s.at;
            const done = localTime > s.at + s.dur;
            return (
              <div key={i} style={{
                display: 'flex', gap: 14, alignItems: 'flex-start',
                padding: '14px 0',
                borderBottom: i < steps.length - 1 ? `1px solid ${TOKENS.line}` : 'none',
                opacity: started ? 1 : 0.3,
                transition: 'opacity 300ms',
              }}>
                <div style={{
                  width: 18, height: 18, borderRadius: 9, flexShrink: 0,
                  background: done ? TOKENS.good : started ? TOKENS.amber : TOKENS.panelHi,
                  border: `1px solid ${done ? TOKENS.good : started ? TOKENS.amber : TOKENS.lineHi}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#000', fontSize: 10, fontWeight: 700,
                  transition: 'all 240ms',
                }}>
                  {done ? '✓' : ''}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, color: TOKENS.fg }}>{s.label}</div>
                  <div style={{ marginTop: 4, fontFamily: TOKENS.mono, fontSize: 10, color: TOKENS.fgMute }}>
                    {done ? 'COMPLETE' : started ? 'IN PROGRESS' : 'QUEUED'}
                  </div>
                </div>
              </div>
            );
          })}
          {localTime > 6.5 && (
            <div style={{
              marginTop: 18, padding: '16px 18px',
              background: 'rgba(255,135,135,0.08)',
              border: `1px solid #ff878755`,
              borderRadius: 4,
              color: '#ffd3d3', fontSize: 15, lineHeight: 1.45,
              opacity: clamp((localTime - 6.5) * 2, 0, 1),
            }}>
              <MonoLabel size={10} color="#ff8787">VERDICT</MonoLabel>
              <div style={{ marginTop: 8, textWrap: 'balance' }}>
                Credential theft via MFA bypass → ransomware stager on WIN-WKSTN-4412. Beacon to 91.240.118.33 confirmed. Escalate to IR.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LabelValue({ label, value, color = TOKENS.fg }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: `1px solid ${TOKENS.line}`, paddingBottom: 8 }}>
      <MonoLabel size={10} color={TOKENS.fgMute}>{label}</MonoLabel>
      <span style={{ fontFamily: TOKENS.mono, fontSize: 12, color, letterSpacing: '0.04em' }}>{value}</span>
    </div>
  );
}

// ── B6: Response — containment actions fire in sequence ───────────────────
function B_Response() {
  const { localTime } = useSprite();
  const actions = [
    { at: 0.2, label: 'Isolate host WIN-WKSTN-4412', tool: 'EDR' },
    { at: 1.0, label: 'Revoke all sessions for jmills@corp', tool: 'IdP' },
    { at: 1.8, label: 'Block 91.240.118.33 · sinkhole DGA domains', tool: 'NGFW' },
    { at: 2.6, label: 'Quarantine hash a91c…7f across estate', tool: 'EDR' },
    { at: 3.4, label: 'Reset credentials · rotate MFA · revoke Kerberos tickets', tool: 'IdP' },
    { at: 4.2, label: 'Snapshot host · forensic capture', tool: 'EDR' },
    { at: 5.0, label: 'Notify CISO · legal · comms', tool: 'Runbook' },
  ];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: 80, top: 110, maxWidth: 1000 }}>
        <MonoLabel size={11} color={TOKENS.amber}>06 · RESPONSE</MonoLabel>
        <div style={{
          marginTop: 14,
          fontFamily: TOKENS.sans, fontSize: 34, fontWeight: 500,
          color: TOKENS.fg, letterSpacing: '-0.02em', lineHeight: 1.15,
          textWrap: 'balance',
        }}>
          Contain first. Recover second.
        </div>
        <div style={{
          marginTop: 8, maxWidth: 760,
          fontFamily: TOKENS.sans, fontSize: 18, fontWeight: 400,
          color: TOKENS.fgDim, lineHeight: 1.4,
        }}>
          The playbook is automated — and supervised.
        </div>
      </div>

      <div style={{ position: 'absolute', left: 80, right: 80, top: 340, display: 'grid', gap: 10 }}>
        {actions.map((a, i) => {
          const fired = localTime > a.at;
          return (
            <div key={i} style={{
              display: 'grid', gridTemplateColumns: '36px 130px 1fr 130px',
              alignItems: 'center', gap: 20,
              padding: '18px 24px',
              background: fired ? 'rgba(116,200,160,0.06)' : TOKENS.panel,
              border: `1px solid ${fired ? TOKENS.good : TOKENS.line}`,
              borderRadius: 4,
              opacity: fired ? 1 : 0.4,
              transform: `translateX(${fired ? 0 : -30}px)`,
              transition: 'all 400ms cubic-bezier(.2,.8,.2,1)',
            }}>
              <div style={{
                width: 26, height: 26, borderRadius: 13,
                background: fired ? TOKENS.good : 'transparent',
                border: `1px solid ${fired ? TOKENS.good : TOKENS.lineHi}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#000', fontSize: 13, fontWeight: 700,
              }}>{fired ? '✓' : ''}</div>
              <MonoLabel size={11} color={fired ? TOKENS.fg : TOKENS.fgMute}>{a.tool}</MonoLabel>
              <div style={{ fontSize: 16, color: fired ? TOKENS.fg : TOKENS.fgDim, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.label}</div>
              <div style={{ fontFamily: TOKENS.mono, fontSize: 11, color: fired ? TOKENS.good : TOKENS.fgMute, textAlign: 'right' }}>
                {fired ? `+${((a.at + 0.3) * 1.4).toFixed(1)}s` : '—'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── B7: Feedback — new rule ships, propagates to whole estate ─────────────
function B_Feedback() {
  const { localTime, progress } = useSprite();

  // Three beats within this ~10s sprite:
  //   0.0–3.5  Authoring card (carry-over from response)
  //   3.0–6.5  Pull back: rule propagates to the full grid as a wave
  //   6.0–10   Closing line lands
  const beat1 = clamp(localTime / 3.2, 0, 1);            // fade in + code write
  const beat1Out = clamp((localTime - 3.0) / 0.8, 0, 1); // fade out
  const beat2In = clamp((localTime - 3.2) / 0.8, 0, 1);  // grid reveal
  const targetFlip = clamp((localTime - 5.2) / 0.6, 0, 1); // target tile: amber → green (holds orange longer)
  const wave = clamp((localTime - 6.0) / 3.0, 0, 1);       // propagation wave (starts after flip)
  const beat3 = clamp((localTime - 8.0) / 1.0, 0, 1);      // closing line

  const cols = 22, rows = 12;
  const total = cols * rows;
  const targetIdx = Math.floor(total * 0.42);
  const targetCol = targetIdx % cols;
  const targetRow = Math.floor(targetIdx / cols);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {/* Beat 1: code card (same layout as Response's tail, for continuity) */}
      <div style={{
        position: 'absolute', left: 80, top: 120,
        opacity: beat1 * (1 - beat1Out),
        transform: `translateY(${(1 - beat1) * 12}px)`,
      }}>
        <MonoLabel size={11} color={TOKENS.amber}>07 · FEEDBACK</MonoLabel>
        <div style={{
          marginTop: 14,
          fontFamily: TOKENS.sans, fontSize: 34, fontWeight: 500,
          color: TOKENS.fg, letterSpacing: '-0.02em', lineHeight: 1.1,
          maxWidth: 640, textWrap: 'balance',
        }}>
          Detection engineering ships the rule. Every new rule tightens coverage.
        </div>
      </div>

      <div style={{
        position: 'absolute', left: 80, top: 300, width: 720, height: 360,
        background: '#0d1015', border: `1px solid ${TOKENS.lineHi}`, borderRadius: 8,
        overflow: 'hidden',
        opacity: beat1 * (1 - beat1Out),
        transform: `translateY(${(1 - beat1) * 12}px)`,
      }}>
        <div style={{ padding: '10px 14px', borderBottom: `1px solid ${TOKENS.line}`,
          display: 'flex', justifyContent: 'space-between', background: '#14181f' }}>
          <MonoLabel size={10} color={TOKENS.fg}>detections / T1059_001_mfa_anomaly.yml</MonoLabel>
          <MonoLabel size={10} color={TOKENS.good}>● SHIPPED</MonoLabel>
        </div>
        <CodeLines localTime={localTime} />
      </div>

      {/* Beat 2: propagation across the fleet */}
      <div style={{
        position: 'absolute', inset: 0,
        opacity: beat2In,
        pointerEvents: 'none',
      }}>
        <div style={{
          position: 'absolute', left: '50%', top: '50%',
          transform: 'translate(-50%, -50%)',
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 48px)`,
          gap: 10,
        }}>
          {Array.from({ length: total }).map((_, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const dist = Math.hypot(col - targetCol, row - targetRow);
            const maxDist = Math.hypot(cols, rows);
            const frontier = wave * maxDist * 1.1;
            const reached = dist <= frontier;
            // Edge glow — cells just reached pulse briefly
            const edgeFade = clamp(1 - (frontier - dist) / 1.6, 0, 1);
            const isTarget = i === targetIdx;
            // Target tile gets its own flip: amber → green BEFORE the wave starts.
            // While flipping, blend amber toward green; once flipped, it's green
            // and the wave will reach it at distance 0.
            const targetGreen = isTarget && targetFlip > 0.001;
            return (
              <div key={i} style={{
                width: 48, height: 32,
                background: targetGreen
                  ? `rgba(116,200,160,${0.10 + targetFlip * 0.06})`
                  : isTarget
                    ? TOKENS.amberSoft
                    : reached ? 'rgba(116,200,160,0.10)' : TOKENS.panel,
                border: `1px solid ${
                  targetGreen ? TOKENS.good
                  : isTarget ? TOKENS.amber
                  : reached ? TOKENS.good
                  : TOKENS.line
                }`,
                borderRadius: 3,
                boxShadow: targetGreen
                  ? `0 0 ${14 + targetFlip * 10}px ${TOKENS.good}${Math.floor((0.5 + targetFlip * 0.4) * 255).toString(16).padStart(2,'0')}`
                  : reached && edgeFade > 0.1
                    ? `0 0 ${8 + edgeFade * 12}px ${TOKENS.good}${Math.floor(edgeFade * 120).toString(16).padStart(2,'0')}`
                    : isTarget ? `0 0 10px ${TOKENS.amber}66` : 'none',
                transition: 'background 300ms, border-color 300ms, box-shadow 300ms',
              }}>
                <div style={{
                  height: 4, margin: '4px 6px 0',
                  background: targetGreen ? TOKENS.good : isTarget ? TOKENS.amber : reached ? TOKENS.good : TOKENS.fgMute,
                  borderRadius: 1, opacity: reached || isTarget ? 0.7 : 0.5,
                }} />
                <div style={{
                  height: 2, margin: '4px 6px 0',
                  background: TOKENS.fgMute, borderRadius: 1, opacity: 0.3,
                }} />
              </div>
            );
          })}
        </div>

        {/* Propagation counter */}
        <div style={{
          position: 'absolute', left: 80, top: 120,
          opacity: beat2In,
        }}>
          <MonoLabel size={11} color={TOKENS.good}>07 · THE LOOP CLOSES</MonoLabel>
          <div style={{
            marginTop: 14,
            fontFamily: TOKENS.sans, fontSize: 34, fontWeight: 500,
            color: TOKENS.fg, letterSpacing: '-0.02em', lineHeight: 1.1,
            maxWidth: 720, textWrap: 'balance',
          }}>
            Live in the SIEM. Backtested against 90 days of logs in minutes.
          </div>
        </div>

        <div style={{
          position: 'absolute', right: 80, top: 160, textAlign: 'right',
          opacity: beat2In,
        }}>
          <MonoLabel size={10} color={TOKENS.fgMute}>EVENTS BACKTESTED</MonoLabel>
          <div style={{
            fontFamily: TOKENS.mono, fontSize: 44, fontWeight: 400, color: TOKENS.good,
            letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', marginTop: 6,
          }}>
            {Math.round(wave * 8_420_000_000).toLocaleString()}
          </div>
          <MonoLabel size={10} color={TOKENS.fgMute}>90-day window · 14 log sources</MonoLabel>
        </div>
      </div>

      {/* Beat 3: closing message */}
      <div style={{
        position: 'absolute', left: '50%', bottom: 140,
        transform: `translate(-50%, ${(1 - beat3) * 16}px)`,
        opacity: beat3,
        textAlign: 'center', width: 1200,
      }}>
        <div style={{
          fontFamily: TOKENS.sans, fontSize: 42, fontWeight: 500, color: TOKENS.fg,
          letterSpacing: '-0.025em', lineHeight: 1.15, textWrap: 'balance',
        }}>
          People. Process. Technology.
        </div>
        <div style={{
          marginTop: 10,
          fontFamily: TOKENS.sans, fontSize: 18, fontWeight: 400,
          color: TOKENS.amber, letterSpacing: '0.01em',
        }}>
          One signal. One lifecycle. One team.
        </div>
      </div>
    </div>
  );
}

function CodeLines({ localTime }) {
  const lines = [
    { c: '#7a8699', t: '# T1059.001 · PowerShell + anomalous MFA' },
    { c: '#7a8699', t: '# authored 2026-04-22 · post INC-94021' },
    { c: TOKENS.fg, t: 'name: pwsh_enc_after_mfa_anomaly' },
    { c: TOKENS.fg, t: 'severity: critical' },
    { c: TOKENS.fg, t: 'logic:' },
    { c: TOKENS.fgDim, t: '  - process.name == "powershell.exe"' },
    { c: TOKENS.fgDim, t: '  - args matches "-enc .{60,}"' },
    { c: TOKENS.fgDim, t: '  - user.mfa_events_90d.outliers >= 1' },
    { c: TOKENS.fgDim, t: '  - destination.ip in threat_intel["ransomware_c2"]' },
    { c: TOKENS.fg, t: 'mitre: [T1059.001, T1078]' },
    { c: TOKENS.fg, t: 'status: staged → validating' },
  ];
  const reveal = clamp((localTime - 0.4) / 2.4, 0, 1) * lines.length;
  return (
    <div style={{ padding: 20, fontFamily: TOKENS.mono, fontSize: 12, lineHeight: 1.8 }}>
      {lines.slice(0, Math.floor(reveal)).map((l, i) => (
        <div key={i} style={{ color: l.c }}>
          <span style={{ color: TOKENS.fgMute, marginRight: 18 }}>{String(i+1).padStart(2,'0')}</span>
          {l.t}
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { DirectionB });
