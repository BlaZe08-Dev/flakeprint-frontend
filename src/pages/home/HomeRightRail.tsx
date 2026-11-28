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

      <div className="feed-card">
        <div className="feed-title">Recent Failures</div>
        <div className="feed-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <span className="rose-badge">Flaky</span>
            <span className="feed-name">checkout.test.ts · flakeprint</span>
          </div>
          <span className="feed-time">5m ago</span>
        </div>
        <div className="feed-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <span className="rose-badge">Broken</span>
            <span className="feed-name">auth.test.ts · flakeprint-demo</span>
          </div>
          <span className="feed-time">18m ago</span>
        </div>
        <div className="feed-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <span className="rose-badge">New</span>
            <span className="feed-name">rateLimit.spec · api-gateway</span>
          </div>
          <span className="feed-time">1h ago</span>
        </div>
      </div>

      <div className="feed-card">
        <div className="feed-title">Active Contributors</div>
        <div className="contrib-row">
          <div className="contrib-avatar">RS</div>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 600 }}>@raunaksahahere</div>
            <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>Maintainer · 4 projects</div>
          </div>
        </div>
        <div className="contrib-row">
          <div className="contrib-avatar">FP</div>
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 600 }}>@flakeprint-bot</div>
            <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>Shard writer · flakeprint-data</div>
          </div>
        </div>
      </div>
    </>
  );
}
