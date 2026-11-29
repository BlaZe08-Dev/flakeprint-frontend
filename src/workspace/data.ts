export type FlakeState =
  | 'confirmed-flaky'
  | 'suspected-flaky'
  | 'new-failure'
  | 'broken'
  | 'recovering';

export interface StateRuleSpec {
  id: FlakeState;
  label: string;
  rule: string;
  sampleTest: {
    name: string;
    file: string;
    pattern: string;
    confidence: 'high' | 'medium';
    settingsKey: string;
    fingerprint: string;
    explanation: string;
    evidence: Array<{
      outcome: 'FAIL' | 'PASS';
      runId: string;
      runAttempt: number;
      relation: 'retry' | 'independent' | 'prior-commit';
      sha: string;
      fingerprint: string;
    }>;
  };
}

export interface ProjectSummary {
  id: string;
  name: string;
  suite: string;
  branch: string;
  healthyRate: number;
  confirmedFlaky: number;
  suspectedFlaky: number;
  broken: number;
  shards: number;
  lastRun: string;
  accent: 'white' | 'lime' | 'crimson';
}

export const PROJECTS: ProjectSummary[] = [
  {
    id: 'flakeprint',
    name: 'flakeprint',
    suite: 'ci.yml · suite=core (dogfood)',
    branch: 'flakeprint-data',
    healthyRate: 96,
    confirmedFlaky: 1,
    suspectedFlaky: 1,
    broken: 0,
    shards: 9,
    lastRun: 'Sample · Run #14029184',
    accent: 'lime',
  },
  {
    id: 'flakeprint-demo',
    name: 'flakeprint-demo',
    suite: 'flakeprint-demo.yml · node-24',
    branch: 'flakeprint-data',
    healthyRate: 89,
    confirmedFlaky: 1,
    suspectedFlaky: 0,
    broken: 1,
    shards: 6,
    lastRun: 'Sample · Run #46120747',
    accent: 'white',
  },
  {
    id: 'api-gateway',
    name: 'api-gateway',
    suite: 'ci.yml · integration',
    branch: 'flakeprint-data',
    healthyRate: 84,
    confirmedFlaky: 2,
    suspectedFlaky: 1,
    broken: 1,
    shards: 14,
    lastRun: 'Sample · Run #14028910',
    accent: 'crimson',
  },
  {
    id: 'cli-stress-suite',
    name: 'cli-stress-suite',
    suite: 'stress.yml · node:24-alpine',
    branch: 'flakeprint-data',
    healthyRate: 92,
    confirmedFlaky: 0,
    suspectedFlaky: 1,
    broken: 0,
    shards: 8,
    lastRun: 'Sample · Run #14028401',
    accent: 'white',
  },
];

export const STATE_SPECS: StateRuleSpec[] = [
  {
    id: 'confirmed-flaky',
    label: 'Confirmed flaky',
    rule: 'Failed and passed in separate attempts or runs on the same commit and settings (FAIL -> PASS, PASS -> FAIL).',
    sampleTest: {
      name: 'demo/test/checkout.test.ts > retries payment token refresh',
      file: 'demo/test/checkout.test.ts',
      pattern: 'retries payment token refresh',
      confidence: 'high',
      settingsKey: 'ci.yml | test | ubuntu-latest | x64 | node-24',
      fingerprint: 'fp_9a4c2e1b',
      explanation:
        'Sample scenario: failed on attempt #1 and passed on retry attempt #2 on the exact same commit and test settings.',
      evidence: [
        {
          outcome: 'FAIL',
          runId: '14029184',
          runAttempt: 1,
          relation: 'retry',
          sha: 'a84f91c',
          fingerprint: 'fp_9a4c2e1b',
        },
        {
          outcome: 'PASS',
          runId: '14029184',
          runAttempt: 2,
          relation: 'retry',
          sha: 'a84f91c',
          fingerprint: '—',
        },
      ],
    },
  },
  {
    id: 'suspected-flaky',
    label: 'Suspected flaky',
    rule: 'Passed only after the test framework re-ran it inside one attempt (for example Surefire flakyFailure).',
    sampleTest: {
      name: 'com.example.SessionStoreTest#evictsExpiredKeys',
      file: 'src/test/java/com/example/SessionStoreTest.java',
      pattern: 'evictsExpiredKeys',
      confidence: 'medium',
      settingsKey: 'maven.yml | verify | ubuntu-latest | x64 | suite=integration',
      fingerprint: 'fp_3d81b04a',
      explanation:
        'Sample scenario: test runner reported an internal retry inside attempt #1 before passing; no separate workflow attempt flip yet.',
      evidence: [
        {
          outcome: 'PASS',
          runId: '14029210',
          runAttempt: 1,
          relation: 'independent',
          sha: 'a84f91c',
          fingerprint: 'fp_3d81b04a',
        },
      ],
    },
  },
  {
    id: 'new-failure',
    label: 'New failure',
    rule: 'Failed once with no same-commit evidence of flakiness. A first failure is never called flaky.',
    sampleTest: {
      name: 'packages/core/test/parser.test.ts > parses empty testsuite',
      file: 'packages/core/test/parser.test.ts',
      pattern: 'parses empty testsuite',
      confidence: 'medium',
      settingsKey: 'ci.yml | unit | ubuntu-latest | x64 | suite=unit',
      fingerprint: 'fp_77e1c209',
      explanation:
        'Sample scenario: single failure recorded on this commit with no prior or retried pass. Held as a new failure until re-run.',
      evidence: [
        {
          outcome: 'FAIL',
          runId: '14029305',
          runAttempt: 1,
          relation: 'independent',
          sha: 'a84f91c',
          fingerprint: 'fp_77e1c209',
        },
      ],
    },
  },
  {
    id: 'broken',
    label: 'Broken',
    rule: 'Failed in every execution: at least broken-min-runs (default 2) consecutive failures with no pass between them.',
    sampleTest: {
      name: 'apps/web/test/auth.test.ts > rejects expired state cookie',
      file: 'apps/web/test/auth.test.ts',
      pattern: 'rejects expired state cookie',
      confidence: 'high',
      settingsKey: 'ci.yml | acceptance | ubuntu-latest | x64 | node-24',
      fingerprint: 'fp_51f0a88d',
      explanation:
        'Sample scenario: failed across 3 consecutive runs with identical error fingerprint and zero passes in between.',
      evidence: [
        {
          outcome: 'FAIL',
          runId: '14029412',
          runAttempt: 1,
          relation: 'independent',
          sha: 'a84f91c',
          fingerprint: 'fp_51f0a88d',
        },
        {
          outcome: 'FAIL',
          runId: '14028990',
          runAttempt: 1,
          relation: 'prior-commit',
          sha: '91c02de',
          fingerprint: 'fp_51f0a88d',
        },
        {
          outcome: 'FAIL',
          runId: '14028401',
          runAttempt: 1,
          relation: 'prior-commit',
          sha: '6b12f04',
          fingerprint: 'fp_51f0a88d',
        },
      ],
    },
  },
  {
    id: 'recovering',
    label: 'Recovering',
    rule: 'Passes now, but failed on earlier commits and has fewer than recovery-runs (default 5) consecutive passes.',
    sampleTest: {
      name: 'packages/action/test/shard.test.ts > retries concurrent push',
      file: 'packages/action/test/shard.test.ts',
      pattern: 'retries concurrent push',
      confidence: 'medium',
      settingsKey: 'ci.yml | e2e | ubuntu-latest | x64 | node-24',
      fingerprint: '—',
      explanation:
        'Sample scenario: 2 consecutive passes recorded after an earlier failure; needs 5 consecutive passes to return to healthy.',
      evidence: [
        {
          outcome: 'PASS',
          runId: '14029500',
          runAttempt: 1,
          relation: 'independent',
          sha: 'a84f91c',
          fingerprint: '—',
        },
        {
          outcome: 'PASS',
          runId: '14029100',
          runAttempt: 1,
          relation: 'prior-commit',
          sha: '91c02de',
          fingerprint: '—',
        },
        {
          outcome: 'FAIL',
          runId: '14028500',
          runAttempt: 1,
          relation: 'prior-commit',
          sha: '6b12f04',
          fingerprint: 'fp_19c4d77e',
        },
      ],
    },
  },
];

export interface ActionInputSpec {
  name: string;
  defaultVal: string;
  purpose: string;
}

export const ACTION_INPUTS: ActionInputSpec[] = [
  {
    "name": "results",
    "defaultVal": "**/junit*.xml\n**/TEST-*.xml\n",
    "purpose": "Glob(s) of test reports, one per line. JUnit XML, CTRF JSON, go test -json, TRX, NUnit, xUnit.net, TestNG, Cucumber JSON, Robot Framework output.xml and Mocha JSON are detected automatically."
  },
  {
    "name": "format",
    "defaultVal": "auto",
    "purpose": "auto (default) or force one of junit, ctrf, go-json, trx, nunit, xunit, testng, cucumber, robot, mocha-json."
  },
  {
    "name": "mode",
    "defaultVal": "both",
    "purpose": "record | analyze | both | compact | quarantine-propose | digest. `digest` (weekly) posts a digest issue, closes issues of verifiably recovered tests, labels overdue ones and updates `badge.json`. `compact` rolls finished months into snapshots and applies retention/deletion. `quarantine-propose` opens a PR adding repeat-flaky tests to the quarantine file."
  },
  {
    "name": "test-outcome",
    "defaultVal": "—",
    "purpose": "Pass `steps.<test-step-id>.outcome`. Recorded with the attempt; when `failure`, this step fails too so the real test result is kept (even under continue-on-error)."
  },
  {
    "name": "matrix",
    "defaultVal": "—",
    "purpose": "Pass `toJSON(matrix)` so matrix legs are compared only with themselves."
  },
  {
    "name": "settings",
    "defaultVal": "—",
    "purpose": "Extra free-form test settings that must match for two executions to be compared (e.g. \"suite=unit node=24\")."
  },
  {
    "name": "token",
    "defaultVal": "${{ github.token }}",
    "purpose": "Token used to read/write the data branch (contents write) and resolve job links (actions read)."
  },
  {
    "name": "data-branch",
    "defaultVal": "flakeprint-data",
    "purpose": "Branch that stores history."
  },
  {
    "name": "dry-run",
    "defaultVal": "false",
    "purpose": "Analyse without writing history."
  },
  {
    "name": "fail-on-test-failure",
    "defaultVal": "true",
    "purpose": "Fail this step when test-outcome is failure."
  },
  {
    "name": "fail-on-error",
    "defaultVal": "false",
    "purpose": "Fail the step if Flakeprint itself cannot record (default is to warn and leave the job result unchanged)."
  },
  {
    "name": "history-limit",
    "defaultVal": "200",
    "purpose": "Most recent shards from other commits to load for context (new failure vs broken vs recovering)."
  },
  {
    "name": "broken-min-runs",
    "defaultVal": "2",
    "purpose": "Consecutive failing executions needed to call a test broken."
  },
  {
    "name": "recovery-runs",
    "defaultVal": "5",
    "purpose": "Consecutive passes needed after a failure before a test is healthy again."
  },
  {
    "name": "max-push-attempts",
    "defaultVal": "6",
    "purpose": "Push retries on concurrent-write races."
  },
  {
    "name": "report-path",
    "defaultVal": "—",
    "purpose": "Where to write the JSON report (default $RUNNER_TEMP/flakeprint-report.json)."
  },
  {
    "name": "pr-comment",
    "defaultVal": "auto",
    "purpose": "auto | always | off. One sticky comment per pull request, edited in place. `auto` creates it only when there are findings (and keeps updating it once it exists). Needs `pull-requests: write`."
  },
  {
    "name": "status-check",
    "defaultVal": "off",
    "purpose": "off | warn | block. Posts a `flakeprint` commit status. `block` fails it only on regressions (new or consistent failures), never on flaky tests, and never when Flakeprint itself could not analyse. Needs `statuses: write`."
  },
  {
    "name": "comment-preview",
    "defaultVal": "—",
    "purpose": "Write the PR comment Markdown to this path (works on any event, including dry-run)."
  },
  {
    "name": "partial-clone",
    "defaultVal": "false",
    "purpose": "Fetch the data branch without blobs and read only the shards needed (for large histories)."
  },
  {
    "name": "follow-renames",
    "defaultVal": "true",
    "purpose": "Let history follow tests that were renamed or moved (heuristic; affects only context from older commits)."
  },
  {
    "name": "retention-days",
    "defaultVal": "—",
    "purpose": "compact mode: delete months that ended more than this many days ago (empty = keep everything)."
  },
  {
    "name": "compact-grace-days",
    "defaultVal": "3",
    "purpose": "compact mode: only compact months that ended at least this many days ago."
  },
  {
    "name": "delete-tests",
    "defaultVal": "—",
    "purpose": "compact mode: test IDs to delete from all history (comma or newline separated, `*` wildcards)."
  },
  {
    "name": "delete-runs",
    "defaultVal": "—",
    "purpose": "compact mode: workflow run IDs to delete from history."
  },
  {
    "name": "delete-shas",
    "defaultVal": "—",
    "purpose": "compact mode: commit SHAs to delete from history."
  },
  {
    "name": "squash-history",
    "defaultVal": "false",
    "purpose": "compact mode: after deleting, replace the data branch with one commit so deleted data is gone from branch history too (force-with-lease)."
  },
  {
    "name": "quarantine",
    "defaultVal": "auto",
    "purpose": "auto | off | report | enforce. `auto` uses the mode in the quarantine file (per branch). Under `enforce`, a failed test step passes only when every failure is quarantined with the expected fingerprint."
  },
  {
    "name": "quarantine-file",
    "defaultVal": ".flakeprint/quarantine.yml",
    "purpose": "Quarantine file in the workspace."
  },
  {
    "name": "quarantine-min-flips",
    "defaultVal": "2",
    "purpose": "quarantine-propose: commits with a same-commit fail→pass needed before a test is proposed (minimum 2)."
  },
  {
    "name": "quarantine-days",
    "defaultVal": "14",
    "purpose": "quarantine-propose: how long proposed entries last."
  },
  {
    "name": "evidence-capsules",
    "defaultVal": "true",
    "purpose": "Write an immutable evidence capsule (capsules/<test>/<sha>-<id>.json) on the data branch for each confirmed detection."
  },
  {
    "name": "issues",
    "defaultVal": "false",
    "purpose": "One GitHub issue per confirmed flaky test, updated with new evidence and reopened if it flakes again. Needs `issues: write`."
  },
  {
    "name": "issue-labels",
    "defaultVal": "—",
    "purpose": "Extra labels for flaky-test issues (comma separated)."
  },
  {
    "name": "assign-owners",
    "defaultVal": "false",
    "purpose": "Assign individual CODEOWNERS owners to new flaky-test issues."
  },
  {
    "name": "project-url",
    "defaultVal": "—",
    "purpose": "Add new flaky-test issues to this GitHub Project (v2), e.g. https://github.com/orgs/acme/projects/3. The token needs project access."
  },
  {
    "name": "sla-days",
    "defaultVal": "14",
    "purpose": "digest: days before an open flaky-test issue is labelled overdue and escalated."
  },
  {
    "name": "notify",
    "defaultVal": "—",
    "purpose": "Webhooks, one per line: slack=https://…, teams=https://…, discord=https://…, generic=https://… (pass from a secret). Email: point a generic webhook at your mail relay."
  },
  {
    "name": "notify-events",
    "defaultVal": "—",
    "purpose": "Comma-separated events: new-flake, newly-broken, recovery, escalation, quarantine-expiry, assignment (default: new-flake, newly-broken, escalation, quarantine-expiry)."
  },
  {
    "name": "notify-min-severity",
    "defaultVal": "info",
    "purpose": "info | warning | critical"
  },
  {
    "name": "notify-max-per-run",
    "defaultVal": "5",
    "purpose": "More events than this in one run are sent as a single summary."
  }
];

