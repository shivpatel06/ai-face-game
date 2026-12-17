"use client";

import { ScoreHistory } from "../../components/score-history";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  categoryLabel,
  misses,
  roundNames,
  type Mode,
  recordGuess,
  type Guess,
  type Portrait,
  type Question,
  type Run,
} from "../../lib/game";
import { readRound, freshRound, saveRun } from "../../lib/session";

function Photo({ id, alt = "" }: { id: string; alt?: string }) {
  return (
    <img
      className="portrait"
      src={"/assets/portraits/" + id + ".webp"}
      width="512"
      height="512"
      alt={alt}
    />
  );
}

function RoundProgress({
  round,
  position,
  total,
}: {
  round: number;
  position: number;
  total: number;
}) {
  return (
    <div className="progress">
      <div className="meta">
        {round === 1 ? roundNames.single : roundNames.pair} <span>·</span>{" "}
        {round === 1 ? "Portrait" : "Pair"} {position} of {total}
      </div>
      <div className="track" aria-hidden="true">
        <div style={{ width: (position / total) * 100 + "%" }} />
      </div>
    </div>
  );
}

function Option({
  name,
  value,
  checked,
  onSelect,
  children,
  className = "",
}: {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={"option " + className}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onSelect}
      />
      <span className="option-ui">{children}</span>
    </label>
  );
}

function QuestionForm({
  question,
  index,
  total,
  submit,
}: {
  question: Question;
  index: number;
  total: number;
  submit: (guess: Guess) => void;
}) {
  const [choice, setChoice] = useState("");
  const [confidence, setConfidence] = useState(0);
  const single = question.photos.length === 1;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (choice && confidence) submit({ choice, confidence });
      }}
    >
      <RoundProgress
        round={single ? 1 : 2}
        position={index + 1}
        total={total}
      />
      <h1 id="prompt">
        {single ? "Real photo or AI-generated?" : "Pick the real photo"}
      </h1>
      {!single && (
        <p className="pair-hint">
          One portrait is AI-generated. Choose the one taken with a camera.
        </p>
      )}
      <fieldset aria-labelledby="prompt">
        {single ? (
          <>
            <div className="single-photo">
              <Photo id={question.photos[0]} alt="Portrait to judge" />
            </div>
            <div className="binary">
              {["real", "ai"].map((value) => (
                <Option
                  key={value}
                  name="choice"
                  value={value}
                  checked={choice === value}
                  onSelect={() => setChoice(value)}
                >
                  {categoryLabel(value)}
                </Option>
              ))}
            </div>
          </>
        ) : (
          <div className="pair">
            {question.photos.map((id, i) => (
              <Option
                key={id}
                className="photo-option"
                name="choice"
                value={id}
                checked={choice === id}
                onSelect={() => setChoice(id)}
              >
                <Photo id={id} />
                <span className="caption">
                  Portrait {i === 0 ? "A" : "B"}
                  {choice === id && <b> · Your pick</b>}
                </span>
              </Option>
            ))}
          </div>
        )}
      </fieldset>
      <fieldset className="confidence">
        <legend>How confident are you?</legend>
        <div className="keypad">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <Option
              key={n}
              name="confidence"
              value={String(n)}
              checked={confidence === n}
              onSelect={() => setConfidence(n)}
            >
              {n}
            </Option>
          ))}
        </div>
        <div className="scale">
          <span>1 · Guessing</span>
          <span>10 · Certain</span>
        </div>
      </fieldset>
      <button className="primary full" disabled={!choice || !confidence}>
        Submit guess <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}

function MissedGuess({ run, index }: { run: Run; index: number }) {
  const q = run.questions[index];
  const g = run.guesses[index];
  const single = q.photos.length === 1;
  return (
    <div className="miss">
      <h3>
        {single ? "Portrait" : "Pair"} {index + 1}
      </h3>
      {single ? (
        <div className="single-review">
          <Photo id={q.photos[0]} alt="Reviewed portrait" />
          <dl>
            <dt>Correct label</dt>
            <dd>{categoryLabel(q.correct)}</dd>
            <dt>Your pick</dt>
            <dd>{categoryLabel(g.choice)}</dd>
          </dl>
        </div>
      ) : (
        <div className="pair">
          {q.photos.map((id, i) => (
            <figure key={id}>
              <Photo
                id={id}
                alt={"Reviewed portrait " + (i === 0 ? "A" : "B")}
              />
              <figcaption className="caption">
                {i === 0 ? "A" : "B"} ·{" "}
                {categoryLabel(id === q.correct ? "real" : "ai")}
                {id === g.choice && <b className="pick">Your pick</b>}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      <p className="stat-line">
        <span>Your confidence</span>
        <strong>{g.confidence} / 10</strong>
      </p>
    </div>
  );
}

function MistakeCounts({ run }: { run: Run }) {
  const wrong = misses(run);
  const aiCount = run.questions.filter((q) => q.correct === "ai").length;
  const photoCount = run.questions.length - aiCount;
  const missedAI = wrong.filter(
    (i) => run.questions[i].correct === "ai",
  ).length;
  return (
    <div className="error-counts">
      <p>
        <strong>
          {missedAI} / {aiCount}
        </strong>{" "}
        AI portraits you thought were photos
      </p>
      <p>
        <strong>
          {wrong.length - missedAI} / {photoCount}
        </strong>{" "}
        Real photos you flagged as AI
      </p>
    </div>
  );
}

function ReviewBrowser({
  run,
  wrong,
  position,
  move,
}: {
  run: Run;
  wrong: number[];
  position: number;
  move: (position: number) => void;
}) {
  const hasNext = position + 1 < wrong.length;
  return (
    <>
      {wrong.length > 0 && (
        <>
          <p
            className="meta review-position"
            aria-live="polite"
            aria-atomic="true"
          >
            Missed guess {position + 1} of {wrong.length}
          </p>
          <MissedGuess run={run} index={wrong[position]} />
        </>
      )}
      {wrong.length > 1 && (
        <div className="review-controls">
          {wrong.length > 1 && (
            <button
              className="previous"
              disabled={position === 0}
              onClick={() => move(position - 1)}
              aria-label="Previous missed guess"
            >
              <span aria-hidden="true">←</span> Previous
            </button>
          )}
          <button
            className="primary"
            disabled={!hasNext}
            onClick={() => move(position + 1)}
          >
            Next missed guess <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </>
  );
}

function Report({
  run,
  update,
  restart,
}: {
  run: Run;
  update: (r: Run) => void;
  restart: () => void;
}) {
  const wrong = misses(run);
  return (
    <>
      <p className="meta">{roundNames[run.mode]} · Your report</p>
      <h1>
        {run.questions.length - wrong.length} of {run.questions.length} correct
      </h1>
      <a className="text-link score-help" href={`/research#${run.mode}-score`}>
        What does my score mean?
      </a>
      {run.mode === "single" && <MistakeCounts run={run} />}
      <ReviewBrowser
        run={run}
        wrong={wrong}
        position={run.reviewIndex}
        move={(reviewIndex) => update({ ...run, reviewIndex })}
      />
      <div className="actions">
        <Link href="/" className="primary">
          Choose a round →
        </Link>
        <button className="text-link" onClick={restart}>
          Replay this round
        </button>
        <Link className="text-link" href="/practice">
          Practice with tips
        </Link>
      </div>
      <ScoreHistory run={run} />
    </>
  );
}

export default function Game({ pool, mode }: { pool: Portrait[]; mode: Mode }) {
  const [run, setRun] = useState<Run | null>(null);
  const shell = useRef<HTMLElement>(null);
  useEffect(() => {
    setRun(readRound(mode, pool) ?? freshRound(mode, pool));
  }, [mode, pool]);
  useEffect(() => {
    if (run) saveRun(run);
  }, [run]);
  const position = run?.guesses.length;

  useEffect(() => {
    if (position !== undefined) {
      shell.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [position]);
  return (
    <section
      className="game"
      ref={shell}
      tabIndex={-1}
      aria-label="AI Face Game play area"
    >
      {!run ? (
        <p role="status">Preparing portraits…</p>
      ) : run.guesses.length === run.questions.length ? (
        <Report
          run={run}
          update={setRun}
          restart={() => setRun(freshRound(mode, pool, run))}
        />
      ) : (
        <QuestionForm
          key={run.questions[run.guesses.length].photos[0]}
          index={run.guesses.length}
          total={run.questions.length}
          question={run.questions[run.guesses.length]}
          submit={(guess) =>
            setRun(
              (current) =>
                current && recordGuess(current, run.guesses.length, guess),
            )
          }
        />
      )}
    </section>
  );
}
