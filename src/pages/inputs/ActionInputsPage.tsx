import { ACTION_INPUTS } from '../../data/flakeprintData';

export function ActionInputsPage() {
  return (
    <section className="panel-white">
      <h2 className="block-title">Action Inputs (14)</h2>
      <table className="ev-table">
        <thead>
          <tr>
            <th>Input</th>
            <th>Default</th>
            <th>Purpose</th>
          </tr>
        </thead>
        <tbody>
          {ACTION_INPUTS.map((inp) => (
            <tr key={inp.name}>
              <td>
                <code>{inp.name}</code>
              </td>
              <td>
                <code>{inp.defaultVal}</code>
              </td>
              <td>{inp.purpose}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
