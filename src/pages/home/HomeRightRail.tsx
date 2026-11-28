import { PROJECTS } from '../../data/flakeprintData';

export function HomeRightRail() {
  return (
    <>
      <h2 className="global-header">Global Activities</h2>

      <div className="kpi-black" tabIndex={0}>
        <div className="kpi-top">
          <div>
            <div className="kpi-label">Total Projects</div>
            <div className="kpi-num tabular">{PROJECTS.length}</div>
            <div className="kpi-sub">{PROJECTS.length} active repositories</div>
          </div>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: '999px',
              background: 'rgba(255,255,255,0.14)',
            }}
          >
            Active
          </span>
        </div>
        <div className="stat-expand">
          <div className="stat-big-value tabular">{PROJECTS.length} / {PROJECTS.length}</div>
          <div className="stat-detail-note">4 flaky · 2 broken across all repos</div>
        </div>
      </div>

      <div className="kpi-lime" tabIndex={0}>
        <div className="kpi-top">
          <div>
            <div className="kpi-label">Global Health</div>
            <div className="kpi-num tabular">90.3%</div>
            <div className="kpi-sub">Across 37 tracked shards</div>
          </div>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: '999px',
              background: 'rgba(20,20,20,0.1)',
            }}
          >
            +2.4%
          </span>
        </div>
        <div className="stat-expand">
          <div className="stat-big-value tabular">90.3%</div>
          <div className="stat-detail-note">37 shards analyzed · +2.4% vs prior run</div>
        </div>
      </div>

      <div className="feed-card rose-theme" tabIndex={0}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="feed-title">Recent Failures</div>
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#e11d48' }}>5 events</span>
        </div>
        <div className="feed-scroll-body">
          <div className="feed-row">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <span className="rose-badge">Flaky</span>
                <span className="feed-name">checkout.test.ts · flakeprint</span>
              </div>
              <div className="feed-extra">
                <code>fp_9a4c2e1b</code> · FAIL #1 → PASS #2 on commit <code>a84f91c</code>
              </div>
            </div>
            <span className="feed-time">5m ago</span>
          </div>
          <div className="feed-row">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <span className="rose-badge">Broken</span>
                <span className="feed-name">auth.test.ts · flakeprint-demo</span>
              </div>
              <div className="feed-extra">
                <code>fp_51f0a88d</code> · 3 consecutive failures (<code>broken-min-runs: 2</code>)
              </div>
            </div>
            <span className="feed-time">18m ago</span>
          </div>
          <div className="feed-row">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <span className="rose-badge">New</span>
                <span className="feed-name">rateLimit.spec · api-gateway</span>
              </div>
              <div className="feed-extra">
                <code>fp_77e1c209</code> · Single failure · Needs re-run
              </div>
            </div>
            <span className="feed-time">1h ago</span>
          </div>
          <div className="feed-row">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <span className="rose-badge">Flaky</span>
                <span className="feed-name">SessionStoreTest · cli-stress-suite</span>
              </div>
              <div className="feed-extra">
                <code>fp_3d81b04a</code> · Surefire intra-run retry detected
              </div>
            </div>
            <span className="feed-time">2h ago</span>
          </div>
          <div className="feed-row">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <span className="rose-badge">Recover</span>
                <span className="feed-name">shard.test.ts · flakeprint</span>
              </div>
              <div className="feed-extra">
                <code>2/5</code> consecutive passes toward healthy
              </div>
            </div>
            <span className="feed-time">3h ago</span>
          </div>
        </div>
      </div>

      <div className="feed-card dark-theme" tabIndex={0}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="feed-title">Active Contributors</div>
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#ccff00' }}>4 active</span>
        </div>
        <div className="feed-scroll-body">
          <div className="contrib-row">
            <div className="contrib-avatar">RS</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 600 }}>@raunaksahahere</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.68)' }}>Maintainer · 4 projects</div>
              <div className="feed-extra">
                Last push: <code>a84f91c</code> · 14 shards verified
              </div>
            </div>
          </div>
          <div className="contrib-row">
            <div className="contrib-avatar">FP</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 600 }}>@flakeprint-bot</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.68)' }}>Shard writer · flakeprint-data</div>
              <div className="feed-extra">
                Appended 37 gzip NDJSON shards · 0 conflicts
              </div>
            </div>
          </div>
          <div className="contrib-row">
            <div className="contrib-avatar">AB</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 600 }}>@abhirup-glich</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.68)' }}>Core UI · flakeprint-frontend</div>
              <div className="feed-extra">
                Updated pipeline scrollytelling &amp; overview UI
              </div>
            </div>
          </div>
          <div className="contrib-row">
            <div className="contrib-avatar">CI</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 600 }}>@github-actions</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.68)' }}>Runner · ubuntu-latest | node-24</div>
              <div className="feed-extra">
                223/223 checks · Docker stress matrix active
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
