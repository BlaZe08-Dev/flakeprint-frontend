import { useEffect, useRef, useState } from 'react';
import { PageLoader } from './components/loader/PageLoader';
import { MobileAppShell } from './components/mobile/MobileAppShell';
import { LeftRail, type MainView } from './components/sidebar/LeftRail';
import { AddWorkflowModal } from './components/workflow/AddWorkflowModal';
import { PROJECTS, STATE_SPECS, type FlakeState } from './data/flakeprintData';
import { HomePage } from './pages/home/HomePage';
import { HomeRightRail } from './pages/home/HomeRightRail';
import { ActionInputsPage } from './pages/inputs/ActionInputsPage';
import { LandingPage } from './pages/landing/LandingPage';
import { ProjectOverviewPage } from './pages/project/ProjectOverviewPage';
import { ProjectRightRail } from './pages/project/ProjectRightRail';
import { QuickstartYamlPage } from './pages/quickstart/QuickstartYamlPage';

export function App() {
  const [view, setView] = useState<MainView>('home');
  const [openedProjectId, setOpenedProjectId] = useState<string | null>(null);
  const [projMenuOpen, setProjMenuOpen] = useState(false);
  const [projFilterOpen, setProjFilterOpen] = useState(false);
  const [projFilter, setProjFilter] = useState<'all' | 'flaky' | 'broken' | 'healthy'>('all');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | FlakeState>('all');
  const [expandedId, setExpandedId] = useState<FlakeState | null>('confirmed-flaky');
  const [activeDayIdx, setActiveDayIdx] = useState(2);

  // Quickstart YAML state
  const [resultsGlob, setResultsGlob] = useState('**/junit*.xml');
  const [mode, setMode] = useState<'both' | 'record' | 'analyze'>('both');
  const [dataBranch, setDataBranch] = useState('flakeprint-data');
  const [copied, setCopied] = useState(false);
  const [projects, setProjects] = useState(PROJECTS);
  const [importOpen, setImportOpen] = useState(false);
  const [workflowOpen, setWorkflowOpen] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 820px)').matches : false,
  );
  const loaderTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 820px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      if (loaderTimerRef.current !== null) {
        window.clearTimeout(loaderTimerRef.current);
      }
    };
  }, []);

  function triggerPageLoader(navigate: () => void) {
    if (loaderTimerRef.current !== null) {
      window.clearTimeout(loaderTimerRef.current);
    }
    setIsPageLoading(true);
    navigate();
    loaderTimerRef.current = window.setTimeout(() => {
      setIsPageLoading(false);
      loaderTimerRef.current = null;
    }, 1000);
  }

  const activeProject = projects.find((p) => p.id === openedProjectId) ?? projects[0];

  const sidebarProjects = projects.filter((p) => {
    if (projFilter === 'flaky') return p.confirmedFlaky + p.suspectedFlaky > 0;
    if (projFilter === 'broken') return p.broken > 0;
    if (projFilter === 'healthy') return p.healthyRate >= 90;
    return true;
  });

  const filteredProjects = projects.filter((p) => {
    const q = search.trim().toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || p.suite.toLowerCase().includes(q);
  });

  const filteredFindings = STATE_SPECS.filter((s) => {
    const matchesFilter = filter === 'all' || s.id === filter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.sampleTest.name.toLowerCase().includes(q) ||
      s.sampleTest.settingsKey.toLowerCase().includes(q) ||
      s.label.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const yamlSnippet = [
    'permissions:',
    '  contents: write   # push history to flakeprint-data',
    '  actions: read     # optional: exact job links',
    '',
    'steps:',
    '  - uses: actions/checkout@v7',
    '  - id: tests',
    '    run: npm test',
    '  - uses: flakeprint/action@v0',
    '    if: ${{ !cancelled() }}',
    '    with:',
    `      results: "${resultsGlob || '**/junit*.xml'}"`,
    '      test-outcome: ${{ steps.tests.outcome }}',
    ...(mode !== 'both' ? [`      mode: ${mode}`] : []),
    ...(dataBranch && dataBranch !== 'flakeprint-data' ? [`      data-branch: ${dataBranch}`] : []),
    '      matrix: ${{ toJSON(matrix) }}',
  ].join('\n');

  async function copyYaml() {
    try {
      await navigator.clipboard.writeText(yamlSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function openProjectOverview(projectId: string) {
    if (view !== 'project' || openedProjectId !== projectId) {
      triggerPageLoader(() => {
        setOpenedProjectId(projectId);
        setView('project');
      });
      return;
    }
    setOpenedProjectId(projectId);
    setView('project');
  }

  function goBackToHome() {
    triggerPageLoader(() => {
      setOpenedProjectId(null);
      setView('home');
    });
  }

  function handleSetView(nextView: MainView) {
    if (nextView !== view && (nextView === 'landing' || nextView === 'home')) {
      triggerPageLoader(() => setView(nextView));
      return;
    }
    setView(nextView);
  }

  if (view === 'landing') {
    return (
      <>
        <PageLoader visible={isPageLoading} />
        <LandingPage
          onGoHome={() => triggerPageLoader(() => setView('home'))}
          onGoInputs={() => setView('inputs')}
        />
      </>
    );
  }

  if (isMobile) {
    return (
      <>
        <PageLoader visible={isPageLoading} />
        <MobileAppShell
          view={view}
          setView={handleSetView}
          openedProjectId={openedProjectId}
          activeProject={activeProject}
          projects={projects}
          filteredProjects={filteredProjects}
          search={search}
          setSearch={setSearch}
          projFilter={projFilter}
          setProjFilter={setProjFilter}
          filter={filter}
          setFilter={setFilter}
          filteredFindings={filteredFindings}
          importOpen={importOpen}
          setImportOpen={setImportOpen}
          onImportProject={(name, suite, branch) => {
            const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `proj-${Date.now()}`;
            setProjects((prev) => [
              {
                id,
                name,
                suite: suite || 'ci.yml · default',
                branch: branch || 'flakeprint-data',
                healthyRate: 100,
                confirmedFlaky: 0,
                suspectedFlaky: 0,
                broken: 0,
                shards: 1,
                lastRun: 'Just imported',
                accent: 'white',
              },
              ...prev,
            ]);
            setImportOpen(false);
          }}
          onOpenWorkflow={() => setWorkflowOpen(true)}
          onOpenProject={openProjectOverview}
          onBackToHome={goBackToHome}
          yamlSnippet={yamlSnippet}
          resultsGlob={resultsGlob}
          setResultsGlob={setResultsGlob}
          mode={mode}
          setMode={setMode}
          dataBranch={dataBranch}
          setDataBranch={setDataBranch}
          copied={copied}
          onCopyYaml={copyYaml}
        />
        {openedProjectId !== null && (
          <AddWorkflowModal
            open={workflowOpen}
            activeProject={activeProject}
            resultsGlob={resultsGlob}
            setResultsGlob={setResultsGlob}
            mode={mode}
            setMode={setMode}
            dataBranch={dataBranch}
            setDataBranch={setDataBranch}
            yamlSnippet={yamlSnippet}
            copied={copied}
            onCopy={copyYaml}
            onClose={() => setWorkflowOpen(false)}
            onSaveWorkflow={(suite, branch) => {
              setProjects((prev) =>
                prev.map((p) =>
                  p.id === activeProject.id
                    ? { ...p, suite, branch, shards: p.shards + 1 }
                    : p,
                ),
              );
            }}
          />
        )}
      </>
    );
  }

  return (
    <>
      <PageLoader visible={isPageLoading} />
      <div className="projector-shell">
        <LeftRail
          view={view}
          setView={handleSetView}
          openedProjectId={openedProjectId}
          activeProject={activeProject}
          sidebarProjects={sidebarProjects}
          projFilter={projFilter}
          setProjFilter={setProjFilter}
          projMenuOpen={projMenuOpen}
          setProjMenuOpen={setProjMenuOpen}
          projFilterOpen={projFilterOpen}
          setProjFilterOpen={setProjFilterOpen}
          onOpenProject={openProjectOverview}
          onBackToHome={goBackToHome}
        />

        <main className="center-canvas">
          <div className="top-utility">
            <div className="search-pill">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="7" cy="7" r="5" stroke="#72757e" strokeWidth="1.5" />
                <path d="M11 11L14 14" stroke="#72757e" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  view === 'home'
                    ? 'Search tested projects or suites...'
                    : 'Search tests, settingsKey, or state...'
                }
                aria-label="Search"
              />
            </div>

            {view === 'home' && (
              <button
                type="button"
                className="new-space-btn action-pill-btn"
                style={{ width: 'auto', padding: '9px 18px' }}
                onClick={() => setImportOpen((o) => !o)}
              >
                <span>+ Import Projects</span>
                <span className="action-extra-words">· from GitHub</span>
              </button>
            )}

            {openedProjectId !== null && (
              <button
                type="button"
                className="new-space-btn action-pill-btn"
                style={{ width: 'auto', padding: '9px 18px' }}
                onClick={() => setWorkflowOpen(true)}
              >
                <span>+ Add Workflow</span>
                <span className="action-extra-words">· Quickstart YAML</span>
              </button>
            )}
          </div>

          {view === 'home' && (
            <HomePage
              filteredProjects={filteredProjects}
              totalProjects={projects.length}
              importOpen={importOpen}
              onCloseImport={() => setImportOpen(false)}
              onImportProject={(name, suite, branch) => {
                const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `proj-${Date.now()}`;
                setProjects((prev) => [
                  {
                    id,
                    name,
                    suite: suite || 'ci.yml · default',
                    branch: branch || 'flakeprint-data',
                    healthyRate: 100,
                    confirmedFlaky: 0,
                    suspectedFlaky: 0,
                    broken: 0,
                    shards: 1,
                    lastRun: 'Just imported',
                    accent: 'white',
                  },
                  ...prev,
                ]);
                setImportOpen(false);
              }}
              onOpenProject={openProjectOverview}
            />
          )}

          {view === 'project' && openedProjectId !== null && (
            <ProjectOverviewPage
              activeProject={activeProject}
              filter={filter}
              setFilter={setFilter}
              expandedId={expandedId}
              setExpandedId={setExpandedId}
              filteredFindings={filteredFindings}
              onBackToHome={goBackToHome}
            />
          )}

          {view === 'quickstart' && openedProjectId !== null && (
            <QuickstartYamlPage
              activeProject={activeProject}
              resultsGlob={resultsGlob}
              setResultsGlob={setResultsGlob}
              mode={mode}
              setMode={setMode}
              dataBranch={dataBranch}
              setDataBranch={setDataBranch}
              yamlSnippet={yamlSnippet}
              copied={copied}
              onCopy={copyYaml}
            />
          )}

          {view === 'inputs' && <ActionInputsPage />}
        </main>

        <aside className="right-rail">
          {view === 'home' ? (
            <HomeRightRail />
          ) : (
            <ProjectRightRail
              activeProject={activeProject}
              activeDayIdx={activeDayIdx}
              setActiveDayIdx={setActiveDayIdx}
            />
          )}
        </aside>
      </div>

      {openedProjectId !== null && (
        <AddWorkflowModal
          open={workflowOpen}
          activeProject={activeProject}
          resultsGlob={resultsGlob}
          setResultsGlob={setResultsGlob}
          mode={mode}
          setMode={setMode}
          dataBranch={dataBranch}
          setDataBranch={setDataBranch}
          yamlSnippet={yamlSnippet}
          copied={copied}
          onCopy={copyYaml}
          onClose={() => setWorkflowOpen(false)}
          onSaveWorkflow={(suite, branch) => {
            setProjects((prev) =>
              prev.map((p) =>
                p.id === activeProject.id
                  ? { ...p, suite, branch, shards: p.shards + 1 }
                  : p,
              ),
            );
          }}
        />
      )}
    </>
  );
}

export default App;
