import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ProjectSummary } from '../../data/flakeprintData';

interface WorkflowTemplate {
  path: string;
  label: string;
  runner: string;
  resultsGlob: string;
  suite: string;
}

const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  {
    path: '.github/workflows/ci.yml',
    label: 'Core CI Pipeline',
    runner: 'ubuntu-latest | node-24',
    resultsGlob: '**/junit*.xml',
    suite: 'ci.yml · unit',
  },
  {
    path: '.github/workflows/e2e.yml',
    label: 'Sharded E2E Suite',
    runner: 'ubuntu-latest | playwright',
    resultsGlob: 'test-results/junit-*.xml',
    suite: 'e2e.yml · playwright',
  },
  {
    path: '.github/workflows/maven.yml',
    label: 'Maven Surefire Verify',
    runner: 'ubuntu-latest | jdk-21',
    resultsGlob: '**/TEST-*.xml',
    suite: 'maven.yml · verify',
  },
  {
    path: '.github/workflows/stress.yml',
    label: 'Docker Matrix Stress',
    runner: 'node:24-alpine | 10x stress',
    resultsGlob: '**/stress-junit.xml',
    suite: 'stress.yml · node:24-alpine',
  },
];

interface AddWorkflowModalProps {
  open: boolean;
  activeProject: ProjectSummary;
  resultsGlob: string;
  setResultsGlob: (v: string) => void;
  mode: 'both' | 'record' | 'analyze';
  setMode: (m: 'both' | 'record' | 'analyze') => void;
  dataBranch: string;
  setDataBranch: (v: string) => void;
  yamlSnippet: string;
  copied: boolean;
  onCopy: () => void;
  onClose: () => void;
  onSaveWorkflow: (suite: string, branch: string) => void;
}

export function AddWorkflowModal({
  open,
  activeProject,
  resultsGlob,
  setResultsGlob,
  mode,
  setMode,
  dataBranch,
  setDataBranch,
  yamlSnippet,
  copied,
  onCopy,
  onClose,
  onSaveWorkflow,
}: AddWorkflowModalProps) {
  const [selectedPath, setSelectedPath] = useState(WORKFLOW_TEMPLATES[0].path);
  const [selectedSuite, setSelectedSuite] = useState(WORKFLOW_TEMPLATES[0].suite);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleSelectTemplate(tpl: WorkflowTemplate) {
    setSelectedPath(tpl.path);
    setSelectedSuite(tpl.suite);
    setResultsGlob(tpl.resultsGlob);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSaveWorkflow(`${selectedSuite} (${mode})`, dataBranch.trim() || 'flakeprint-data');
    onClose();
  }

  return createPortal(
    <div
      className="live-logs-fs-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Add workflow to project"
      onClick={onClose}
    >
      <div
        className="panel-white"
        style={{
          width: '100%',
          maxWidth: '760px',
          maxHeight: '88vh',
          overflowY: 'auto',
          border: '1.5px solid #141414',
          boxShadow: '0 28px 64px rgba(0,0,0,0.35)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
          <div>
            <h2 className="block-title" style={{ margin: 0 }}>
              Add Workflow — {activeProject.name}
            </h2>
            <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>
              Select a GitHub Actions workflow template and configure Flakeprint settings
            </div>
          </div>
          <button type="button" className="tab-pill" onClick={onClose}>
            ✕ Close
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <div className="field-label" style={{ marginBottom: '6px' }}>
              Select Workflow File ({WORKFLOW_TEMPLATES.length})
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
              {WORKFLOW_TEMPLATES.map((tpl) => {
                const isSelected = selectedPath === tpl.path;
                return (
                  <button
                    key={tpl.path}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '12px',
                      border: isSelected ? '1.5px solid #141414' : '1px solid var(--border)',
                      background: isSelected ? 'var(--lime)' : 'var(--bg-stone)',
                      color: '#141414',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 700 }}>{tpl.label}</div>
                      <div style={{ fontSize: '11px', opacity: 0.78 }}>
                        <code>{tpl.path}</code> · {tpl.runner}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '999px',
                        background: isSelected ? '#141414' : '#ffffff',
                        color: isSelected ? '#ccff00' : '#141414',
                        flexShrink: 0,
                      }}
                    >
                      {isSelected ? 'Selected' : 'Use'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            <div className="field-group" style={{ marginBottom: 0 }}>
              <label className="field-label" htmlFor="wf-results">
                JUnit XML glob (results)
              </label>
              <input
                id="wf-results"
                className="field-input"
                value={resultsGlob}
                onChange={(e) => setResultsGlob(e.target.value)}
              />
            </div>
            <div className="field-group" style={{ marginBottom: 0 }}>
              <label className="field-label" htmlFor="wf-mode">
                Mode
              </label>
              <select
                id="wf-mode"
                className="field-select"
                value={mode}
                onChange={(e) => setMode(e.target.value as 'both' | 'record' | 'analyze')}
              >
                <option value="both">both</option>
                <option value="record">record</option>
                <option value="analyze">analyze</option>
              </select>
            </div>
            <div className="field-group" style={{ marginBottom: 0 }}>
              <label className="field-label" htmlFor="wf-branch">
                Data branch
              </label>
              <input
                id="wf-branch"
                className="field-input"
                value={dataBranch}
                onChange={(e) => setDataBranch(e.target.value)}
              />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span className="field-label">Generated Workflow YAML</span>
              <button type="button" className="tab-pill" onClick={onCopy}>
                {copied ? 'Copied YAML' : 'Copy YAML'}
              </button>
            </div>
            <pre className="yaml-pre" style={{ maxHeight: '170px', overflowY: 'auto' }}>
              <code>{yamlSnippet}</code>
            </pre>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '4px' }}>
            <button type="button" className="tab-pill" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="tab-pill active" style={{ padding: '10px 20px' }}>
              Add Workflow
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
