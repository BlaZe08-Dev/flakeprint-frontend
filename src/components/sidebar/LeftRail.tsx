import { useState } from 'react';
import flakeprintLogo from '../../assets/flakeprint-logo.png';
import type { ProjectSummary } from '../../data/flakeprintData';

export type MainView = 'landing' | 'home' | 'project' | 'quickstart' | 'inputs';

interface LeftRailProps {
  view: MainView;
  setView: (v: MainView) => void;
  openedProjectId: string | null;
  activeProject: ProjectSummary;
  sidebarProjects: ProjectSummary[];
  projFilter: 'all' | 'flaky' | 'broken' | 'healthy';
  setProjFilter: (f: 'all' | 'flaky' | 'broken' | 'healthy') => void;
  projMenuOpen: boolean;
  setProjMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  projFilterOpen: boolean;
  setProjFilterOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenProject: (projectId: string) => void;
  onBackToHome?: () => void;
}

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

export function LeftRail({
  view,
  setView,
  openedProjectId,
  activeProject: _activeProject,
  sidebarProjects,
  projFilter,
  setProjFilter,
  projMenuOpen: _projMenuOpen,
  setProjMenuOpen,
  projFilterOpen,
  setProjFilterOpen,
  onOpenProject,
  onBackToHome,
}: LeftRailProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function selectViewMobile(next: MainView) {
    setMobileMenuOpen(false);
    setView(next);
  }

  return (
    <>
      <aside className={`left-rail${mobileMenuOpen ? ' mobile-open' : ''}`}>
        <div className="mobile-bar-header">
          <div className="brand-row" style={{ marginBottom: 0, padding: 0 }}>
            <img
              src={flakeprintLogo}
              alt="Flakeprint logo"
              style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            />
            <span className="brand-name" style={{ fontSize: '17px' }}>Flakeprint</span>
          </div>
          <div className="mobile-bar-actions">
            <button
              type="button"
              className="mobile-avatar-pill"
              onClick={() => {
                setMobileMenuOpen(true);
                setAccountOpen(true);
              }}
              aria-label="Open account details"
            >
              {!avatarFailed ? (
                <img
                  src={PROXY_ACCOUNT.avatarUrl}
                  alt={PROXY_ACCOUNT.handle}
                  className="account-avatar-img"
                  style={{ width: '28px', height: '28px' }}
                  onError={() => setAvatarFailed(true)}
                />
              ) : (
                <span className="account-avatar-fallback" style={{ width: '28px', height: '28px', fontSize: '10px' }}>AG</span>
              )}
            </button>
            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? '✕ Close' : '☰ Menu'}
            </button>
          </div>
        </div>

        <div className="left-rail-top-group">
          <div className="brand-row desktop-brand-row">
            <img
              src={flakeprintLogo}
              alt="Flakeprint logo"
              style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            />
            <span className="brand-name rail-label">Flakeprint</span>
          </div>

          <nav className="rail-nav" aria-label="Primary">
            {openedProjectId === null ? (
              <>
                <button
                  type="button"
                  className={`rail-btn${view === 'home' ? ' active' : ''}`}
                  onClick={() => selectViewMobile('home')}
                  title="Home"
                >
                  <span className="rail-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M2 7L8 2L14 7V14H10V10H6V14H2V7Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className="rail-label">Home</span>
                </button>
                <button
                  type="button"
                  className="rail-btn"
                  onClick={() => selectViewMobile('landing')}
                  title="Landing Page"
                >
                  <span className="rail-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M2 8H14M8 2C9.8 4 9.8 12 8 14C6.2 12 6.2 4 8 2Z" stroke="currentColor" strokeWidth="1.3" />
                    </svg>
                  </span>
                  <span className="rail-label">Landing Page</span>
                </button>
                <button
                  type="button"
                  className={`rail-btn${view === 'inputs' ? ' active' : ''}`}
                  onClick={() => selectViewMobile('inputs')}
                  title="Action Inputs"
                >
                  <span className="rail-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M3 4H13M3 8H13M3 12H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </span>
                  <span className="rail-label">Action Inputs</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={`rail-btn${view === 'project' ? ' active' : ''}`}
                  onClick={() => selectViewMobile('project')}
                  title="Project Overview"
                >
                  <span className="rail-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
                      <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
                      <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
                      <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </span>
                  <span className="rail-label">Project Overview</span>
                </button>
                <button
                  type="button"
                  className={`rail-btn${view === 'quickstart' ? ' active' : ''}`}
                  onClick={() => selectViewMobile('quickstart')}
                  title="Quickstart YAML"
                >
                  <span className="rail-icon" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M5 4L2 8L5 12M11 4L14 8L11 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className="rail-label">Quickstart YAML</span>
                </button>
              </>
            )}
          </nav>

        <div className="spaces-block">
          <button
            type="button"
            className="spaces-collapsed-btn"
            title="Projects"
            aria-label="Projects"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M2 4.5C2 3.67 2.67 3 3.5 3H6.2L7.6 4.5H12.5C13.33 4.5 14 5.17 14 6V11.5C14 12.33 13.33 13 12.5 13H3.5C2.67 13 2 12.33 2 11.5V4.5Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div className="spaces-expanded">
            <div className="spaces-head">
              <span
                style={{
                  background: 'var(--lime)',
                  color: '#141414',
                  border: '1.5px solid #141414',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  fontWeight: 700,
                }}
              >
                Projects ({sidebarProjects.length})
              </span>
              <button
                type="button"
                className={`proj-filter-btn${projFilter !== 'all' || projFilterOpen ? ' active' : ''}`}
                onClick={() => setProjFilterOpen((o) => !o)}
                title="Filter projects"
                aria-label="Filter projects"
                aria-expanded={projFilterOpen}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M2 4H14M4.5 8H11.5M6.5 12H9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {projFilterOpen && (
              <div className="proj-dropdown-menu" role="menu" aria-label="Project filters" style={{ marginBottom: '8px' }}>
                {[
                  { id: 'all', label: 'All projects' },
                  { id: 'flaky', label: 'Has flaky tests' },
                  { id: 'broken', label: 'Has broken tests' },
                  { id: 'healthy', label: 'Healthy (90%+)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={projFilter === opt.id}
                    className={`proj-dropdown-item${projFilter === opt.id ? ' selected' : ''}`}
                    onClick={() => {
                      setProjFilter(opt.id as 'all' | 'flaky' | 'broken' | 'healthy');
                      setProjFilterOpen(false);
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <div className="proj-dropdown-menu" role="listbox" aria-label="Projects list">
              {[...sidebarProjects]
                .sort((a, b) => (a.id === openedProjectId ? -1 : b.id === openedProjectId ? 1 : 0))
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="option"
                    aria-selected={openedProjectId === p.id}
                    className={`proj-dropdown-item${openedProjectId === p.id ? ' selected' : ''}`}
                    onClick={() => {
                      setProjMenuOpen(false);
                      setMobileMenuOpen(false);
                      onOpenProject(p.id);
                    }}
                  >
                    {p.name}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>

      <div className="account-section">
        {accountOpen && (
          <div className="account-popover">
            <div className="account-pop-row">
              <span>Email</span>
              <code>{PROXY_ACCOUNT.email}</code>
            </div>
            <div className="account-pop-row">
              <span>Org</span>
              <code>{PROXY_ACCOUNT.org}</code>
            </div>
            <div className="account-pop-row">
              <span>Scopes</span>
              <code>{PROXY_ACCOUNT.scopes}</code>
            </div>
            <div className="account-pop-row">
              <span>API</span>
              <code>{PROXY_ACCOUNT.endpoint}</code>
            </div>
            <button
              type="button"
              className="account-signout-btn"
              onClick={() => {
                setAccountOpen(false);
                setView('landing');
              }}
            >
              Sign out
            </button>
          </div>
        )}

        <button
          type="button"
          className="account-btn"
          onClick={() => setAccountOpen((o) => !o)}
          title={`${PROXY_ACCOUNT.name} (${PROXY_ACCOUNT.handle})`}
          aria-expanded={accountOpen}
        >
          <span className="account-avatar-wrap">
            {!avatarFailed ? (
              <img
                src={PROXY_ACCOUNT.avatarUrl}
                alt={PROXY_ACCOUNT.handle}
                className="account-avatar-img"
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              <span className="account-avatar-fallback">AG</span>
            )}
            <span className="account-online-dot" aria-hidden="true" />
          </span>

          <span className="rail-label account-meta">
            <span className="account-name">{PROXY_ACCOUNT.name}</span>
            <span className="account-sub">{PROXY_ACCOUNT.handle} · {PROXY_ACCOUNT.plan}</span>
          </span>
        </button>
        </div>
      </aside>

      {/* Mobile Sticky Bottom Quick-Nav */}
      <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        {openedProjectId === null ? (
          <>
            <button
              type="button"
              className={`mobile-tab-btn${view === 'home' ? ' active' : ''}`}
              onClick={() => selectViewMobile('home')}
            >
              <span>Home</span>
            </button>
            <button
              type="button"
              className={`mobile-tab-btn${mobileMenuOpen ? ' active' : ''}`}
              onClick={() => setMobileMenuOpen((o) => !o)}
            >
              <span>Projects</span>
            </button>
            <button
              type="button"
              className={`mobile-tab-btn${view === 'inputs' ? ' active' : ''}`}
              onClick={() => selectViewMobile('inputs')}
            >
              <span>Inputs</span>
            </button>
            <button
              type="button"
              className="mobile-tab-btn"
              onClick={() => selectViewMobile('landing')}
            >
              <span>Landing</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="mobile-tab-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                onBackToHome?.();
              }}
            >
              <span>← Home</span>
            </button>
            <button
              type="button"
              className={`mobile-tab-btn${view === 'project' ? ' active' : ''}`}
              onClick={() => selectViewMobile('project')}
            >
              <span>Overview</span>
            </button>
            <button
              type="button"
              className={`mobile-tab-btn${view === 'quickstart' ? ' active' : ''}`}
              onClick={() => selectViewMobile('quickstart')}
            >
              <span>YAML</span>
            </button>
            <button
              type="button"
              className={`mobile-tab-btn${mobileMenuOpen ? ' active' : ''}`}
              onClick={() => setMobileMenuOpen((o) => !o)}
            >
              <span>Projects</span>
            </button>
          </>
        )}
      </nav>
    </>
  );
}
