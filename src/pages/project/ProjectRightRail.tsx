import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ProjectSummary } from '../../data/flakeprintData';

const ATTEMPT_DAYS = [
  { label: 'Run', num: '#1', tip: 'checkout.test.ts failed (fp_9a4c2e1b)', h1: 54, h2: 32, c1: '#A0A0A0', c2: '#F50046', pct: 63 },
  { label: 'Run', num: '#2', tip: 'checkout.test.ts passed on retry -> Flaky', h1: 38, h2: 68, c1: '#F50046', c2: '#A0A0A0', pct: 64 },
  { label: 'Run', num: '#3', tip: 'FAIL -> PASS · checkout.test.ts', h1: 72, h2: 36, c1: 'striped', c2: '#A0A0A0', pct: 67 },
  { label: 'Run', num: '#4', tip: 'SessionStoreTest intra-run retry', h1: 48, h2: 44, c1: '#ccff00', c2: '#F50046', pct: 52 },
  { label: 'Run', num: '#5', tip: 'auth.test.ts 3rd consecutive failure', h1: 60, h2: 28, c1: '#F50046', c2: '#A0A0A0', pct: 32 },
];

const LIVE_LOGS = [
  { time: '23:24:12', kind: 'CHECK', status: 'PASS', tone: 'lime', msg: 'unit suite · 42/42 passing', detail: 'ubuntu-latest · x64 · node-24 · 1.8s' },
  { time: '23:24:18', kind: 'STRESS', status: 'FAIL', tone: 'rose', msg: 'checkout.test.ts · run 1/10', detail: 'fp_9a4c2e1b · token refresh 503' },
  { time: '23:24:21', kind: 'STRESS', status: 'FLAKY', tone: 'lime', msg: 'checkout.test.ts · run 2/10 PASS', detail: 'Same-commit flip caught (FAIL #1 -> PASS #2)' },
  { time: '23:24:29', kind: 'CHECK', status: 'PASS', tone: 'lime', msg: 'shard.test.ts · recovery 2/5', detail: 'Needs 3 more passes for healthy' },
  { time: '23:24:35', kind: 'STRESS', status: 'FAIL', tone: 'rose', msg: 'auth.test.ts · 3/3 consecutive', detail: 'fp_51f0a88d · broken-min-runs: 2' },
  { time: '23:24:41', kind: 'CHECK', status: 'NEW', tone: 'rose', msg: 'parser.test.ts · 1x failure', detail: 'fp_77e1c209 · Needs re-run' },
  { time: '23:24:48', kind: 'STRESS', status: 'PASS', tone: 'lime', msg: 'docker matrix · 9/10 shards green', detail: 'node:24-alpine · flakeprint stress' },
];

interface ProjectRightRailProps {
  activeProject: ProjectSummary;
  activeDayIdx: number;
  setActiveDayIdx: (idx: number) => void;
}

export function ProjectRightRail({
  activeProject,
  activeDayIdx,
  setActiveDayIdx,
}: ProjectRightRailProps) {
  const [logsFullscreen, setLogsFullscreen] = useState(false);

  useEffect(() => {
    if (!logsFullscreen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setLogsFullscreen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [logsFullscreen]);

  return (
    <>
      <div className="stat-card lime" tabIndex={0}>
        <div className="stat-card-top">
          <div className="stat-left">
            <svg width="46" height="30" viewBox="0 0 46 30" fill="none" aria-hidden="true">
              <path
                d="M2 22L9 8L17 20L25 10L33 24L43 6"
                stroke="#0D0D0D"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div>
              <div className="stat-label">Healthy rate</div>
              <div className="stat-sub tabular">89% (42/47)</div>
            </div>
          </div>
          <span className="stat-delta tabular">+3%</span>
        </div>
        <div className="stat-expand">
          <div className="stat-big-value tabular">89.4%</div>
          <div className="stat-detail-note">42 healthy tests · 5 flagged on commit</div>
        </div>
      </div>

      <div className="stat-card pink" tabIndex={0}>
        <div className="stat-card-top">
          <div className="stat-left">
            <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden="true">
              <circle cx="23" cy="23" r="17" stroke="rgba(255,255,255,0.16)" strokeWidth="6" strokeDasharray="3 3" />
              <circle cx="23" cy="23" r="17" stroke="#ffffff" strokeWidth="6" strokeDasharray="44 64" strokeLinecap="butt" />
            </svg>
            <div>
              <div className="stat-label">Recovery streak</div>
              <div className="stat-sub tabular">40% (2/5 runs)</div>
            </div>
          </div>
          <span className="stat-delta tabular">+7%</span>
        </div>
        <div className="stat-expand">
          <div className="stat-big-value tabular">2 / 5 runs</div>
          <div className="stat-detail-note">3 more consecutive passes needed for healthy</div>
        </div>
      </div>

      <div className="activity-box" tabIndex={0}>
        <div className="activity-head">
          <span style={{ fontSize: '16px', fontWeight: 600 }}>Attempt activity</span>
          <span className="activity-pct-badge tabular">{ATTEMPT_DAYS[activeDayIdx].pct}% pass</span>
        </div>

        <div className="days-row">
          {ATTEMPT_DAYS.map((d, idx) => (
            <button
              key={d.num}
              type="button"
              className={`day-btn${activeDayIdx === idx ? ' active' : ''}`}
              onClick={() => setActiveDayIdx(idx)}
            >
              <div className="day-k">{d.label}</div>
              <div className="day-v tabular">{d.num}</div>
            </button>
          ))}
        </div>

        <div className="bars-stage">
          <div className="bars-cols">
            {ATTEMPT_DAYS.map((d, idx) => (
              <div key={d.num} className="bar-col">
                <span className="bar-pct tabular">{d.pct}%</span>
                <div
                  className={`bar-seg${d.c1 === 'striped' ? ' bar-striped' : ''}`}
                  style={{
                    height: `${d.h1}px`,
                    background: d.c1 === 'striped' ? undefined : d.c1,
                    opacity: activeDayIdx === idx ? 1 : 0.72,
                  }}
                />
                <div
                  className="bar-seg"
                  style={{
                    height: `${d.h2}px`,
                    background: d.c2,
                    opacity: activeDayIdx === idx ? 1 : 0.72,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="chart-tooltip">{ATTEMPT_DAYS[activeDayIdx].tip}</div>
        </div>

        <div className="stat-expand">
          <div className="stat-big-value tabular">{ATTEMPT_DAYS[activeDayIdx].pct}%</div>
          <div className="stat-detail-note">
            Run {ATTEMPT_DAYS[activeDayIdx].num} · {ATTEMPT_DAYS[activeDayIdx].pct}% pass / {100 - ATTEMPT_DAYS[activeDayIdx].pct}% fail
          </div>
        </div>
      </div>

      <div className="live-logs-card">
        <div className="live-logs-head">
          <span style={{ fontSize: '14px', fontWeight: 700 }}>Live Stress &amp; Check Logs</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="live-logs-badge">● LIVE</span>
            <button
              type="button"
              className="live-logs-fs-btn"
              onClick={() => setLogsFullscreen(true)}
              title="Open logs in full screen"
              aria-label="Open logs in full screen"
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M2 6V2H6M10 2H14V6M14 10V14H10M6 14H2V10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
        <div className="live-logs-list">
          {LIVE_LOGS.map((log, i) => (
            <div key={`${log.time}-${i}`} className="live-log-row">
              <div className="live-log-top">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                  <span className={`live-log-tag ${log.tone}`}>{log.kind}</span>
                  <code style={{ fontSize: '11px', color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {log.msg}
                  </code>
                </span>
                <span className="tabular" style={{ fontSize: '10px', color: 'rgba(255,255,255,0.55)', flexShrink: 0 }}>
                  {log.time}
                </span>
              </div>
              <div className="live-log-detail">
                <code>{activeProject.name}</code> · {log.detail}
              </div>
            </div>
          ))}
        </div>
        <div className="stat-expand">
          <div className="stat-detail-note" style={{ color: 'rgba(255,255,255,0.78)' }}>
            Scroll to inspect 7 stress &amp; check events on <code>{activeProject.branch}</code>
          </div>
        </div>
      </div>

      {logsFullscreen &&
        createPortal(
          <div
            className="live-logs-fs-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Full screen live stress and check logs"
            onClick={() => setLogsFullscreen(false)}
          >
            <div className="live-logs-fs-panel" onClick={(e) => e.stopPropagation()}>
              <div className="live-logs-head">
                <div>
                  <div style={{ fontSize: '18px', fontWeight: 700 }}>
                    Live Stress &amp; Check Logs — {activeProject.name}
                  </div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)', marginTop: '2px' }}>
                    {activeProject.suite} · Branch: <code>{activeProject.branch}</code>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="live-logs-badge">● LIVE</span>
                  <button
                    type="button"
                    className="live-logs-fs-close"
                    onClick={() => setLogsFullscreen(false)}
                  >
                    ✕ Close
                  </button>
                </div>
              </div>

              <div className="live-logs-fs-list">
                {LIVE_LOGS.map((log, i) => (
                  <div key={`fs-${log.time}-${i}`} className="live-log-row" style={{ padding: '12px 14px', fontSize: '13px' }}>
                    <div className="live-log-top">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                        <span className={`live-log-tag ${log.tone}`}>{log.kind}</span>
                        <span className={`live-log-tag ${log.tone}`}>{log.status}</span>
                        <code style={{ fontSize: '13px', color: '#ffffff' }}>{log.msg}</code>
                      </span>
                      <span className="tabular" style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
                        {log.time}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.72)', marginTop: '6px' }}>
                      <code>{activeProject.name}</code> · {log.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body,
        )}

      <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
        <div style={{ fontSize: '13px', fontWeight: 600 }}>Attempts compared:</div>
        <div className="tabular" style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
          {activeProject.shards} shards on {activeProject.branch}
        </div>
      </div>
    </>
  );
}
