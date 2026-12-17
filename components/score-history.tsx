import { roundNames, scores, type Run } from "../lib/game";

export function ScoreHistory({ run }: { run: Run }) {
  const results = scores(run);
  if (!results.length) return null;

  return (
    <details className="history">
      <summary>{roundNames[run.mode]} · Score history</summary>
      <ol>
        {results.map(({ correct, total }, index) => (
          <li key={results.length - index}>
            <span>
              Attempt {results.length - index}
              {index === 0 && " · Latest"}
            </span>
            <strong>
              {correct} / {total}
            </strong>
          </li>
        ))}
      </ol>
      <p className="meta">
        Scores stay in this tab until you close it or start a new player
        session.
      </p>
    </details>
  );
}
