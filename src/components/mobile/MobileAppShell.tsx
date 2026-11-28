import { useState } from 'react';
import { createPortal } from 'react-dom';
import flakeprintLogo from '../../assets/flakeprint-logo.png';
import {
  ACTION_INPUTS,
  STATE_SPECS,
  type FlakeState,
  type ProjectSummary,
  type StateRuleSpec,
} from '../../data/flakeprintData';
import { ImportProjectModal } from '../import/ImportProjectModal';
import type { MainView } from '../sidebar/LeftRail';
import './MobileAppShell.css';

const PROXY_ACCOUNT = {
  name: 'Abhirup Sarkar',
  handle: '@abhirup-glich',
  email: 'abhirupsarkar2jp@gmail.com',
  avatarUrl: 'https://github.com/abhirup-glich.png',
  org: 'BlaZe08-Dev',
  plan: 'GitHub Pro · Connected',
  scopes: 'repo, workflow, read:org',
  endpoint: 'api.github.com',
};

const ATTEMPT_DAYS = [
  { num: '#1', tip: 'checkout.test.ts failed (fp_9a4c2e1b)', pct: 63, h1: 54, h2: 32, c1: '#161a1d', c2: '#d6335c' },
  { num: '#2', tip: 'checkout.test.ts passed on retry -> Flaky', pct: 64, h1: 38, h2: 68, c1: '#d6335c', c2: '#161a1d' },
  { num: '#3', tip: 'FAIL -> PASS · checkout.test.ts', pct: 67, h1: 72, h2: 36, c1: 'striped', c2: '#161a1d' },
  { num: '#4', tip: 'SessionStoreTest intra-run retry', pct: 52, h1: 48, h2: 44, c1: '#ccff00', c2: '#d6335c' },
  { num: '#5', tip: 'auth.test.ts 3rd consecutive failure', pct: 32, h1: 60, h2: 28, c1: '#d6335c', c2: '#161a1d' },
];

const LIVE_LOGS = [
  { time: '23:24:12', kind: 'CHECK', tone: 'lime', msg: 'unit suite · 42/42 passing', detail: 'ubuntu-latest · x64 · node-24 · 1.8s' },
  { time: '23:24:18', kind: 'STRESS', tone: 'rose', msg: 'checkout.test.ts · run 1/10', detail: 'fp_9a4c2e1b · token refresh 503' },
  { time: '23:24:21', kind: 'STRESS', tone: 'lime', msg: 'checkout.test.ts · run 2/10 PASS', detail: 'Same-commit flip caught (FAIL #1 -> PASS #2)' },
  { time: '23:24:29', kind: 'CHECK', tone: 'lime', msg: 'shard.test.ts · recovery 2/5', detail: 'Needs 3 more passes for healthy' },
  { time: '23:24:35', kind: 'STRESS', tone: 'rose', msg: 'auth.test.ts · 3/3 consecutive', detail: 'fp_51f0a88d · broken-min-runs: 2' },
  { time: '23:24:41', kind: 'CHECK', tone: 'rose', msg: 'parser.test.ts · 1x failure', detail: 'fp_77e1c209 · Needs re-run' },
  { time: '23:24:48', kind: 'STRESS', tone: 'lime', msg: 'docker matrix · 9/10 shards green', detail: 'node:24-alpine · flakeprint stress' },
];

interface MobileAppShellProps {
  view: MainView;
  setView: (v: MainView) => void;
  openedProjectId: string | null;
  activeProject: ProjectSummary;
  projects: ProjectSummary[];
  filteredProjects: ProjectSummary[];
  search: string;
  setSearch: (q: string) => void;
  projFilter: 'all' | 'flaky' | 'broken' | 'healthy';
  setProjFilter: (f: 'all' | 'flaky' | 'broken' | 'healthy') => void;
  filter: 'all' | FlakeState;
  setFilter: (f: 'all' | FlakeState) => void;
  filteredFindings: StateRuleSpec[];
  importOpen: boolean;
  setImportOpen: (o: boolean) => void;
  onImportProject: (name: string, suite: string, branch: string) => void;
  onOpenWorkflow: () => void;
  onOpenProject: (id: string) => void;
  onBackToHome: () => void;
  yamlSnippet: string;
  resultsGlob: string;
  setResultsGlob: (v: string) => void;
  mode: 'both' | 'record' | 'analyze';
  setMode: (m: 'both' | 'record' | 'analyze') => void;
  dataBranch: string;
  setDataBranch: (v: string) => void;
  copied: boolean;
  onCopyYaml: () => void;
}

export function MobileAppShell({
  view,
  setView,
  openedProjectId,
  activeProject,
  projects,
  filteredProjects,
  search,
  setSearch,
  projFilter,
  setProjFilter,
  filter,
  setFilter,
  filteredFindings,
  importOpen,
  setImportOpen,
  onImportProject,
  onOpenWorkflow,
  onOpenProject,
  onBackToHome,
  yamlSnippet,
  resultsGlob,
  setResultsGlob,
  mode,
  setMode,
  dataBranch,
  setDataBranch,
  copied,
  onCopyYaml,
}: MobileAppShellProps) {
  const [homeTab, setHomeTab] = useState<'projects' | 'findings' | 'global'>('projects');
  const [globalFeedTab, setGlobalFeedTab] = useState<'failures' | 'contributors'>('failures');
  const [projectTab, setProjectTab] = useState<'summary' | 'findings' | 'metrics' | 'logs'>('summary');
  const [summaryGroup, setSummaryGroup] = useState<'flakes' | 'states'>('flakes');
  const [logFilter, setLogFilter] = useState<'ALL' | 'STRESS' | 'CHECK'>('ALL');
  const [activeDayIdx, setActiveDayIdx] = useState(2);
  const [expandedFinding, setExpandedFinding] = useState<string | null>(null);
  const [expandedLogIdx, setExpandedLogIdx] = useState<number | null>(null);
  const [selectedSpecSheet, setSelectedSpecSheet] = useState<StateRuleSpec | null>(null);
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const visibleProjects = filteredProjects.filter((p) => {
    if (projFilter === 'flaky') return p.confirmedFlaky + p.suspectedFlaky > 0;
    if (projFilter === 'broken') return p.broken > 0;
    if (projFilter === 'healthy') return p.healthyRate >= 90;
    return true;
  });

  const visibleLogs = LIVE_LOGS.filter((l) => logFilter === 'ALL' || l.kind === logFilter);

  const topTitle =
    openedProjectId !== null
      ? view === 'quickstart'
        ? `${activeProject.name} · YAML`
        : activeProject.name
      : view === 'inputs'
        ? 'Action Inputs'
        : 'Projects Home';

  const topSub =
    openedProjectId !== null
      ? `${activeProject.shards} shards · ${activeProject.branch}`
      : view === 'inputs'
        ? '14 flakeprint/action@v0 inputs'
        : `${projects.length} repositories · 37 shards`;

  return (
    <div className="mob-shell">
      <ImportProjectModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImportProject={onImportProject}
      />

      {/* Sticky Top Mobile Bar */}
      <header className="mob-topbar">
        <div className="mob-brand-left">
          {openedProjectId !== null ? (
            <button
              type="button"
              className="mob-back-btn"
              onClick={onBackToHome}
              aria-label="Back to Projects Home"
            >
              ←
            </button>
          ) : (
            <img
              src={flakeprintLogo}
              alt="Flakeprint"
              style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            />
          )}
          <div className="mob-title-group">
            <div className="mob-page-title">{topTitle}</div>
            <div className="mob-page-sub">{topSub}</div>
          </div>
        </div>

        <div className="mob-top-actions">
          {view === 'home' && (
            <button type="button" className="mob-action-chip" onClick={() => setImportOpen(true)}>
              + Import
            </button>
          )}
          {openedProjectId !== null && (
            <button type="button" className="mob-action-chip" onClick={onOpenWorkflow}>
              + Workflow
            </button>
          )}
          <button
            type="button"
            className="mob-avatar-btn"
            onClick={() => setAccountSheetOpen(true)}
            aria-label="Account details"
          >
            <img src={PROXY_ACCOUNT.avatarUrl} alt={PROXY_ACCOUNT.handle} className="mob-avatar-img" />
            <span className="mob-avatar-dot" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* === HOME VIEW (3 Segmented Tabs: Projects / Findings / Global) === */}
      {view === 'home' && (
        <>
          <div className="mob-segment-wrap">
            <div className="mob-segment" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={homeTab === 'projects'}
                className={`mob-seg-btn${homeTab === 'projects' ? ' active' : ''}`}
                onClick={() => setHomeTab('projects')}
              >
                Projects ({visibleProjects.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={homeTab === 'findings'}
                className={`mob-seg-btn${homeTab === 'findings' ? ' active' : ''}`}
                onClick={() => setHomeTab('findings')}
              >
                Findings (3)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={homeTab === 'global'}
                className={`mob-seg-btn${homeTab === 'global' ? ' active' : ''}`}
                onClick={() => setHomeTab('global')}
              >
                Global
              </button>
            </div>
          </div>

          <main className="mob-content">
            {homeTab === 'projects' && (
              <>
                <div className="mob-search">
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <circle cx="7" cy="7" r="5" stroke="#72757e" strokeWidth="1.5" />
                    <path d="M11 11L14 14" stroke="#72757e" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search projects or suites..."
                    aria-label="Search projects"
                  />
                </div>

                <div className="mob-chip-row">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'flaky', label: 'Has Flaky' },
                    { id: 'broken', label: 'Has Broken' },
                    { id: 'healthy', label: 'Healthy 90%+' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`mob-chip${projFilter === opt.id ? ' active' : ''}`}
                      onClick={() => setProjFilter(opt.id as 'all' | 'flaky' | 'broken' | 'healthy')}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {visibleProjects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    className="mob-proj-card"
                    onClick={() => onOpenProject(proj.id)}
                  >
                    <div className="mob-proj-head">
                      <div>
                        <div className="mob-proj-name">{proj.name}</div>
                        <div className="mob-proj-suite">{proj.suite}</div>
                      </div>
                      <div className="mob-proj-rate tabular">{proj.healthyRate}%</div>
                    </div>
                    <div className="mob-proj-stats tabular">
                      <span>Flaky: {proj.confirmedFlaky + proj.suspectedFlaky}</span>
                      <span>Broken: {proj.broken}</span>
                      <span>Shards: {proj.shards}</span>
                      <span style={{ color: '#e11d48' }}>Open →</span>
                    </div>
                  </button>
                ))}
              </>
            )}

            {homeTab === 'findings' && (
              <>
                {STATE_SPECS.slice(0, 3).map((spec) => {
                  const isOpen = expandedFinding === spec.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      className={`mob-card${isOpen ? ' rose-soft' : ''}`}
                      onClick={() => setExpandedFinding(isOpen ? null : spec.id)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <span className="rose-badge">{spec.label}</span>
                        <span className="mob-card-meta tabular">
                          {spec.sampleTest.evidence.length} runs · {isOpen ? 'Hide ▲' : 'Inspect ▼'}
                        </span>
                      </div>
                      <div className="mob-card-title">{spec.sampleTest.name}</div>
                      <div className="mob-card-meta">
                        <code>{spec.sampleTest.settingsKey}</code>
                      </div>

                      {isOpen && (
                        <div className="mob-ev-list">
                          <div style={{ fontSize: '13px', color: '#141414', lineHeight: 1.45 }}>
                            {spec.sampleTest.explanation}
                          </div>
                          {spec.sampleTest.evidence.map((ev, i) => (
                            <div key={`${ev.runId}-${i}`} className="mob-ev-item">
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                                <span style={{ color: ev.outcome === 'FAIL' ? '#e11d48' : '#141414' }}>
                                  {ev.outcome} · run {ev.runId} #{ev.runAttempt}
                                </span>
                                <code>{ev.sha}</code>
                              </div>
                              <div style={{ color: 'var(--ink-muted)' }}>
                                {ev.relation} · <code>{ev.fingerprint}</code>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </>
            )}

            {homeTab === 'global' && (
              <>
                <div className="mob-kpi-2">
                  <div className="mob-kpi-box black">
                    <span style={{ fontSize: '12px', opacity: 0.78 }}>Total Projects</span>
                    <span className="tabular" style={{ fontSize: '28px', fontWeight: 700, color: '#ccff00' }}>
                      {projects.length}
                    </span>
                    <span style={{ fontSize: '11.5px', opacity: 0.75 }}>Active repositories</span>
                  </div>
                  <div className="mob-kpi-box lime">
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>Global Health</span>
                    <span className="tabular" style={{ fontSize: '28px', fontWeight: 700 }}>
                      90.3%
                    </span>
                    <span style={{ fontSize: '11.5px', fontWeight: 600 }}>+2.4% · 37 shards</span>
                  </div>
                </div>

                <div className="mob-chip-row">
                  <button
                    type="button"
                    className={`mob-chip dark${globalFeedTab === 'failures' ? ' active' : ''}`}
                    onClick={() => setGlobalFeedTab('failures')}
                  >
                    Recent Failures (5)
                  </button>
                  <button
                    type="button"
                    className={`mob-chip dark${globalFeedTab === 'contributors' ? ' active' : ''}`}
                    onClick={() => setGlobalFeedTab('contributors')}
                  >
                    Active Contributors (4)
                  </button>
                </div>

                {globalFeedTab === 'failures' ? (
                  <div className="mob-card rose-soft" style={{ cursor: 'default' }}>
                    {[
                      { badge: 'Flaky', name: 'checkout.test.ts · flakeprint', time: '5m ago', note: 'fp_9a4c2e1b · FAIL #1 → PASS #2' },
                      { badge: 'Broken', name: 'auth.test.ts · flakeprint-demo', time: '18m ago', note: 'fp_51f0a88d · 3 consecutive fails' },
                      { badge: 'New', name: 'rateLimit.spec · api-gateway', time: '1h ago', note: 'fp_77e1c209 · Needs re-run' },
                      { badge: 'Flaky', name: 'SessionStoreTest · cli-stress-suite', time: '2h ago', note: 'fp_3d81b04a · Intra-run retry' },
                      { badge: 'Recover', name: 'shard.test.ts · flakeprint', time: '3h ago', note: '2/5 passes toward healthy' },
                    ].map((f) => (
                      <div key={f.name} style={{ padding: '8px 0', borderBottom: '1px solid rgba(214,51,92,0.16)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '13.5px' }}>
                            <span className="rose-badge" style={{ background: '#ffffff' }}>{f.badge}</span>
                            {f.name}
                          </span>
                          <span style={{ fontSize: '11.5px', color: 'var(--ink-muted)' }}>{f.time}</span>
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '4px' }}>{f.note}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mob-card dark" style={{ borderColor: '#262b30', cursor: 'default' }}>
                    {[
                      { init: 'RS', handle: '@raunaksahahere', role: 'Maintainer · 4 projects', note: 'Last push: a84f91c · 14 shards verified' },
                      { init: 'FP', handle: '@flakeprint-bot', role: 'Shard writer · flakeprint-data', note: 'Appended 37 gzip NDJSON shards' },
                      { init: 'AB', handle: '@abhirup-glich', role: 'Core UI · flakeprint-frontend', note: 'Mobile UI & scrollytelling updates' },
                      { init: 'CI', handle: '@github-actions', role: 'Runner · ubuntu-latest | node-24', note: '223/223 checks · Docker matrix active' },
                    ].map((c) => (
                      <div key={c.handle} style={{ display: 'flex', gap: '12px', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                        <div className="contrib-avatar" style={{ background: 'var(--lime)', color: '#141414', width: '34px', height: '34px' }}>
                          {c.init}
                        </div>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 700 }}>{c.handle}</div>
                          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>{c.role}</div>
                          <div style={{ fontSize: '11.5px', color: '#ccff00', marginTop: '2px' }}>{c.note}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </main>
        </>
      )}

      {/* === PROJECT OVERVIEW VIEW (4 Segmented Tabs: Summary / Findings / Metrics / Logs) === */}
      {view === 'project' && openedProjectId !== null && (
        <>
          <div className="mob-segment-wrap">
            <div className="mob-segment" role="tablist">
              {[
                { id: 'summary', label: 'Summary' },
                { id: 'findings', label: 'Findings' },
                { id: 'metrics', label: 'Metrics' },
                { id: 'logs', label: 'Logs' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={projectTab === t.id}
                  className={`mob-seg-btn${projectTab === t.id ? ' active' : ''}`}
                  onClick={() => setProjectTab(t.id as 'summary' | 'findings' | 'metrics' | 'logs')}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <main className="mob-content">
            {projectTab === 'summary' && (
              <>
                <div className="mob-chip-row">
                  <button
                    type="button"
                    className={`mob-chip dark${summaryGroup === 'flakes' ? ' active' : ''}`}
                    onClick={() => setSummaryGroup('flakes')}
                  >
                    Same-Commit Flakes (2)
                  </button>
                  <button
                    type="button"
                    className={`mob-chip dark${summaryGroup === 'states' ? ' active' : ''}`}
                    onClick={() => setSummaryGroup('states')}
                  >
                    Tracked States (3)
                  </button>
                </div>

                {summaryGroup === 'flakes' ? (
                  <>
                    <button
                      type="button"
                      className="mob-card dark"
                      onClick={() => setSelectedSpecSheet(STATE_SPECS.find((s) => s.id === 'confirmed-flaky') ?? null)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>Confirmed flaky</span>
                        <span className="tabular" style={{ fontSize: '22px', fontWeight: 700, color: '#ccff00' }}>50%</span>
                      </div>
                      <div className="mob-card-title">checkout.test.ts</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="card-foot-pill" style={{ background: 'rgba(204,255,0,0.16)', color: '#ccff00' }}>
                          FAIL #1 → PASS #2
                        </span>
                        <span style={{ fontSize: '12px', color: '#ccff00' }}>Tap for evidence →</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      className="mob-card dark"
                      onClick={() => setSelectedSpecSheet(STATE_SPECS.find((s) => s.id === 'suspected-flaky') ?? null)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>Suspected flaky · Surefire</span>
                        <span className="tabular" style={{ fontSize: '22px', fontWeight: 700, color: '#ccff00' }}>1×</span>
                      </div>
                      <div className="mob-card-title">SessionStoreTest</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="card-foot-pill" style={{ background: 'rgba(204,255,0,0.16)', color: '#ccff00' }}>
                          Intra-run retry
                        </span>
                        <span style={{ fontSize: '12px', color: '#ccff00' }}>Tap for evidence →</span>
                      </div>
                    </button>

                    <div className="mob-card dark" style={{ cursor: 'default' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>Retry overhead · Commit</span>
                        <span className="tabular" style={{ fontSize: '22px', fontWeight: 700, color: '#ccff00' }}>3m 40s</span>
                      </div>
                      <div className="mob-card-title">CI time wasted</div>
                      <span className="card-foot-pill" style={{ background: 'rgba(204,255,0,0.16)', color: '#ccff00', alignSelf: 'flex-start' }}>
                        Across 2 shards
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    {[
                      { id: 'new-failure' as FlakeState, label: 'New failure', name: 'parser.test.ts', val: '1×', pill: 'Needs re-run' },
                      { id: 'broken' as FlakeState, label: 'Broken', name: 'auth.test.ts', val: '3×', pill: 'broken-min-runs: 2' },
                      { id: 'recovering' as FlakeState, label: 'Recovering', name: 'shard.test.ts', val: '2/5', pill: 'recovery-runs: 5' },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        className="mob-card crimson"
                        onClick={() => setSelectedSpecSheet(STATE_SPECS.find((s) => s.id === st.id) ?? null)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#e11d48' }}>{st.label}</span>
                          <span className="tabular" style={{ fontSize: '22px', fontWeight: 700, color: '#e11d48' }}>{st.val}</span>
                        </div>
                        <div className="mob-card-title">{st.name}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="card-foot-pill" style={{ background: 'var(--crimson-soft)', color: '#e11d48' }}>
                            {st.pill}
                          </span>
                          <span style={{ fontSize: '12px', color: '#e11d48', fontWeight: 700 }}>Tap for evidence →</span>
                        </div>
                      </button>
                    ))}
                  </>
                )}
              </>
            )}

            {projectTab === 'findings' && (
              <>
                <div className="mob-chip-row">
                  <button
                    type="button"
                    className={`mob-chip dark${filter === 'all' ? ' active' : ''}`}
                    onClick={() => setFilter('all')}
                  >
                    All ({STATE_SPECS.length})
                  </button>
                  {STATE_SPECS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`mob-chip dark${filter === s.id ? ' active' : ''}`}
                      onClick={() => setFilter(s.id)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                {filteredFindings.map((spec) => (
                  <button
                    key={spec.id}
                    type="button"
                    className="mob-card"
                    onClick={() => setSelectedSpecSheet(spec)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="rose-badge">{spec.label}</span>
                      <span className="mob-card-meta tabular">
                        {spec.sampleTest.evidence.length} runs · <code>{spec.sampleTest.evidence[0]?.sha}</code>
                      </span>
                    </div>
                    <div className="mob-card-title">{spec.sampleTest.name}</div>
                    <div className="mob-card-meta">
                      <code>{spec.sampleTest.settingsKey}</code>
                    </div>
                  </button>
                ))}
              </>
            )}

            {projectTab === 'metrics' && (
              <>
                <div className="mob-kpi-2">
                  <div className="mob-kpi-box lime">
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>Healthy rate</span>
                    <span className="tabular" style={{ fontSize: '26px', fontWeight: 700 }}>89%</span>
                    <span style={{ fontSize: '11.5px', fontWeight: 600 }}>42/47 · +3%</span>
                  </div>
                  <div className="mob-kpi-box black">
                    <span style={{ fontSize: '12px', opacity: 0.8 }}>Recovery streak</span>
                    <span className="tabular" style={{ fontSize: '26px', fontWeight: 700, color: '#ccff00' }}>40%</span>
                    <span style={{ fontSize: '11.5px', opacity: 0.78 }}>2/5 runs · +7%</span>
                  </div>
                </div>

                <div className="mob-card rose-soft" style={{ cursor: 'default' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '15px' }}>Attempt activity</strong>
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
                        <div className="day-k">Run</div>
                        <div className="day-v tabular">{d.num}</div>
                      </button>
                    ))}
                  </div>

                  <div className="bars-stage">
                    <div className="bars-cols">
                      {ATTEMPT_DAYS.map((d, idx) => (
                        <div key={d.num} className="bar-col">
                          <span className="tabular" style={{ fontSize: '10px', fontWeight: 700 }}>{d.pct}%</span>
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
                </div>
              </>
            )}

            {projectTab === 'logs' && (
              <>
                <div className="mob-chip-row">
                  {(['ALL', 'STRESS', 'CHECK'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={`mob-chip dark${logFilter === k ? ' active' : ''}`}
                      onClick={() => setLogFilter(k)}
                    >
                      {k === 'ALL' ? 'All Logs (7)' : k}
                    </button>
                  ))}
                </div>

                <div className="mob-card dark" style={{ borderColor: '#262b30', cursor: 'default' }}>
                  {visibleLogs.map((log, idx) => {
                    const isOpen = expandedLogIdx === idx;
                    return (
                      <button
                        key={`${log.time}-${idx}`}
                        type="button"
                        onClick={() => setExpandedLogIdx(isOpen ? null : idx)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          borderRadius: '12px',
                          padding: '10px 12px',
                          border: 'none',
                          background: 'rgba(255,255,255,0.07)',
                          color: '#ffffff',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                            <span className={`live-log-tag ${log.tone}`}>{log.kind}</span>
                            <code style={{ fontSize: '12.5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {log.msg}
                            </code>
                          </span>
                          <span className="tabular" style={{ fontSize: '11px', opacity: 0.6 }}>{log.time}</span>
                        </div>
                        {isOpen && (
                          <div style={{ fontSize: '12px', color: '#ccff00', marginTop: '6px' }}>
                            {activeProject.name} · {log.detail}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </main>
        </>
      )}

      {/* === QUICKSTART YAML MOBILE VIEW === */}
      {view === 'quickstart' && openedProjectId !== null && (
        <main className="mob-content">
          <div className="mob-card" style={{ cursor: 'default' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '16px' }}>Quickstart YAML</strong>
              <button type="button" className="tab-pill active" onClick={onCopyYaml}>
                {copied ? 'Copied!' : 'Copy YAML'}
              </button>
            </div>
            <div className="field-group" style={{ marginBottom: 0 }}>
              <label className="field-label" htmlFor="mob-res">Results glob</label>
              <input id="mob-res" className="field-input" value={resultsGlob} onChange={(e) => setResultsGlob(e.target.value)} />
            </div>
            <div className="field-group" style={{ marginBottom: 0 }}>
              <label className="field-label" htmlFor="mob-mode">Mode</label>
              <select id="mob-mode" className="field-select" value={mode} onChange={(e) => setMode(e.target.value as 'both' | 'record' | 'analyze')}>
                <option value="both">both</option>
                <option value="record">record</option>
                <option value="analyze">analyze</option>
              </select>
            </div>
            <div className="field-group" style={{ marginBottom: 0 }}>
              <label className="field-label" htmlFor="mob-br">Data branch</label>
              <input id="mob-br" className="field-input" value={dataBranch} onChange={(e) => setDataBranch(e.target.value)} />
            </div>
            <pre className="yaml-pre"><code>{yamlSnippet}</code></pre>
          </div>
        </main>
      )}

      {/* === ACTION INPUTS MOBILE VIEW (Card list instead of cramped table) === */}
      {view === 'inputs' && (
        <main className="mob-content">
          {ACTION_INPUTS.map((inp) => (
            <div key={inp.name} className="mob-card" style={{ cursor: 'default' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <code style={{ fontSize: '14px', fontWeight: 700 }}>{inp.name}</code>
                <span className="card-foot-pill" style={{ fontSize: '11px' }}>
                  default: <code>{inp.defaultVal}</code>
                </span>
              </div>
              <div style={{ fontSize: '13.5px', color: 'var(--ink-muted)', lineHeight: 1.45 }}>
                {inp.purpose}
              </div>
            </div>
          ))}
        </main>
      )}

      {/* === TAP-TO-INSPECT TEST EVIDENCE BOTTOM SHEET === */}
      {selectedSpecSheet &&
        createPortal(
          <div className="mob-sheet-backdrop" onClick={() => setSelectedSpecSheet(null)}>
            <div className="mob-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="mob-sheet-handle" />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="rose-badge">{selectedSpecSheet.label}</span>
                <button type="button" className="tab-pill" onClick={() => setSelectedSpecSheet(null)}>✕ Close</button>
              </div>
              <div style={{ fontSize: '16px', fontWeight: 700 }}>{selectedSpecSheet.sampleTest.name}</div>
              <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)' }}>
                <code>{selectedSpecSheet.sampleTest.settingsKey}</code>
              </div>
              <div style={{ fontSize: '13.5px', lineHeight: 1.5 }}>{selectedSpecSheet.sampleTest.explanation}</div>
              {selectedSpecSheet.sampleTest.evidence.map((ev, i) => (
                <div key={`sheet-${ev.runId}-${i}`} className="mob-ev-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span style={{ color: ev.outcome === 'FAIL' ? '#e11d48' : '#141414' }}>
                      {ev.outcome} · run {ev.runId} #{ev.runAttempt}
                    </span>
                    <code>{ev.sha}</code>
                  </div>
                  <div style={{ color: 'var(--ink-muted)' }}>
                    {ev.relation} · <code>{ev.fingerprint}</code>
                  </div>
                </div>
              ))}
            </div>
          </div>,
          document.body,
        )}

      {/* === PROJECT SWITCHER BOTTOM SHEET === */}
      {switcherOpen &&
        createPortal(
          <div className="mob-sheet-backdrop" onClick={() => setSwitcherOpen(false)}>
            <div className="mob-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="mob-sheet-handle" />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '16px' }}>Switch Project ({projects.length})</strong>
                <button type="button" className="tab-pill" onClick={() => setSwitcherOpen(false)}>✕ Close</button>
              </div>
              {[...projects]
                .sort((a, b) => (a.id === openedProjectId ? -1 : b.id === openedProjectId ? 1 : 0))
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`mob-card${p.id === openedProjectId ? ' lime' : ''}`}
                    onClick={() => {
                      setSwitcherOpen(false);
                      onOpenProject(p.id);
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong>{p.name}</strong>
                      <span className="tabular" style={{ fontWeight: 700 }}>{p.healthyRate}%</span>
                    </div>
                    <div className="mob-card-meta">{p.suite}</div>
                  </button>
                ))}
            </div>
          </div>,
          document.body,
        )}

      {/* === ACCOUNT & PROXY DATA BOTTOM SHEET === */}
      {accountSheetOpen &&
        createPortal(
          <div className="mob-sheet-backdrop" onClick={() => setAccountSheetOpen(false)}>
            <div className="mob-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="mob-sheet-handle" />
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img src={PROXY_ACCOUNT.avatarUrl} alt={PROXY_ACCOUNT.handle} className="mob-avatar-img" style={{ width: '44px', height: '44px' }} />
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 700 }}>{PROXY_ACCOUNT.name}</div>
                  <div style={{ fontSize: '12.5px', color: 'var(--ink-muted)' }}>{PROXY_ACCOUNT.handle} · {PROXY_ACCOUNT.plan}</div>
                </div>
              </div>
              <div className="mob-ev-item">
                <div><strong>Email:</strong> <code>{PROXY_ACCOUNT.email}</code></div>
                <div><strong>Org:</strong> <code>{PROXY_ACCOUNT.org}</code></div>
                <div><strong>Scopes:</strong> <code>{PROXY_ACCOUNT.scopes}</code></div>
                <div><strong>API:</strong> <code>{PROXY_ACCOUNT.endpoint}</code></div>
              </div>
              <button
                type="button"
                className="tab-pill active"
                style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                onClick={() => {
                  setAccountSheetOpen(false);
                  setView('landing');
                }}
              >
                Sign out to Landing Page
              </button>
            </div>
          </div>,
          document.body,
        )}

      {/* Sticky Bottom Tab Bar */}
      <nav className="mob-bottom-bar" aria-label="Mobile navigation">
        {openedProjectId === null ? (
          <>
            <button type="button" className={`mob-nav-tab${view === 'home' ? ' active' : ''}`} onClick={() => setView('home')}>
              Home
            </button>
            <button type="button" className={`mob-nav-tab${view === 'inputs' ? ' active' : ''}`} onClick={() => setView('inputs')}>
              Inputs
            </button>
            <button type="button" className="mob-nav-tab" onClick={() => setSwitcherOpen(true)}>
              Projects
            </button>
            <button type="button" className="mob-nav-tab" onClick={() => setView('landing')}>
              Landing
            </button>
          </>
        ) : (
          <>
            <button type="button" className="mob-nav-tab" onClick={onBackToHome}>
              ← Home
            </button>
            <button type="button" className={`mob-nav-tab${view === 'project' ? ' active' : ''}`} onClick={() => setView('project')}>
              Overview
            </button>
            <button type="button" className={`mob-nav-tab${view === 'quickstart' ? ' active' : ''}`} onClick={() => setView('quickstart')}>
              YAML
            </button>
            <button type="button" className="mob-nav-tab" onClick={() => setSwitcherOpen(true)}>
              Switch
            </button>
          </>
        )}
      </nav>
    </div>
  );
}
