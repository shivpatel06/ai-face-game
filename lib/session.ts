import {
  misses,
  newRun,
  ROUND_LENGTH,
  scores,
  type Mode,
  type Portrait,
  type Run,
} from "./game";

import { examples } from "./practice";

const PORTRAIT_EDITION = 3;
const legacyKey = "ai-face-game:v1";
const roundKey = (mode: Mode) => "ai-face-game:v2:" + mode;

function valid(run: Run, pool: Portrait[], mode: Mode) {
  if (
    !run ||
    run.mode !== mode ||
    !Array.isArray(run.questions) ||
    // Players returning to a ten-guess round can still finish and review it.
    ![ROUND_LENGTH, 10].includes(run.questions.length) ||
    !Array.isArray(run.guesses) ||
    run.guesses.length > run.questions.length ||
    (run.previousScores !== undefined &&
      (!Array.isArray(run.previousScores) ||
        !run.previousScores.every(
          (s) =>
            s &&
            [ROUND_LENGTH, 10].includes(s.total) &&
            Number.isInteger(s.correct) &&
            s.correct >= 0 &&
            s.correct <= s.total,
        )))
  )
    return false;
  const categories = new Map(pool.map((p) => [p.id, p.category]));
  const seen = new Set<string>();
  for (const [i, q] of run.questions.entries()) {
    if (
      !q ||
      !Array.isArray(q.photos) ||
      q.photos.length !== (mode === "single" ? 1 : 2)
    )
      return false;
    for (const id of q.photos) {
      if (!categories.has(id) || seen.has(id)) return false;
      seen.add(id);
    }
    if (
      mode === "single"
        ? q.correct !== categories.get(q.photos[0])
        : !q.photos.includes(q.correct) ||
          categories.get(q.correct) !== "real" ||
          !q.photos.some((id) => categories.get(id) === "ai")
    )
      return false;
    if (i < run.guesses.length) {
      const g = run.guesses[i];
      if (
        !g ||
        !Number.isInteger(g.confidence) ||
        g.confidence < 1 ||
        g.confidence > 10 ||
        !(mode === "single" ? ["real", "ai"] : q.photos).includes(g.choice)
      )
        return false;
    }
  }
  return (
    Number.isInteger(run.reviewIndex) &&
    run.reviewIndex >= 0 &&
    run.reviewIndex < Math.max(1, misses(run).length)
  );
}

export function readRound(mode: Mode, pool: Portrait[]): Run | null {
  try {
    const stored = sessionStorage.getItem(roundKey(mode));
    if (stored) {
      const r = JSON.parse(stored);
      return r.portraitEdition === PORTRAIT_EDITION && valid(r, pool, mode)
        ? r
        : null;
    }
    // Bring submitted guesses from the former two-round game into each round independently.
    const legacy = JSON.parse(sessionStorage.getItem(legacyKey) ?? "null");
    if (legacy?.portraitEdition !== PORTRAIT_EDITION) return null;
    const start = mode === "single" ? 0 : 10;
    if (legacy.guesses.length <= start) return null;
    const r = {
      mode,
      questions: legacy.questions.slice(start, start + 10),
      guesses: legacy.guesses.slice(start, start + 10),
      reviewIndex: legacy.phase === mode + "-review" ? legacy.reviewIndex : 0,
    };
    return valid(r, pool, mode) ? r : null;
  } catch {
    return null;
  }
}
export function freshRound(mode: Mode, pool: Portrait[], last?: Run) {
  const other = readRound(mode === "single" ? "pair" : "single", pool);
  const used = new Set(other?.questions.flatMap((q) => q.photos));
  for (const example of examples) used.add(example.id);
  for (const question of last?.questions ?? []) {
    for (const id of question.photos) used.add(id);
  }
  const next = newRun(
    pool.filter((p) => !used.has(p.id)),
    mode,
  );
  if (last) next.previousScores = scores(last);
  return next;
}
export function saveRun(run: Run) {
  try {
    sessionStorage.setItem(
      roundKey(run.mode),
      JSON.stringify({ ...run, portraitEdition: PORTRAIT_EDITION }),
    );
  } catch {
    /* Continue playing when storage is unavailable. */
  }
}

export function clearPlayer() {
  for (const key of [legacyKey, roundKey("single"), roundKey("pair")]) {
    sessionStorage.removeItem(key);
  }
}
