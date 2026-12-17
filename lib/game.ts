export type Portrait = { id: string; category: string };
export type Question = { photos: string[]; correct: string };
export type Guess = { choice: string; confidence: number };
export type Mode = "single" | "pair";
export const roundNames = {
  single: "Single portraits",
  pair: "Portrait pairs",
};
export const ROUND_LENGTH = 5;
export type Score = { correct: number; total: number };
export type Run = {
  previousScores?: Score[];
  mode: Mode;
  questions: Question[];
  guesses: Guess[];
  reviewIndex: number;
};

function shuffled<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function newRun(pool: Portrait[], mode: Mode): Run {
  // With an odd number of guesses, either category can have the extra face.
  const extraPhoto = Math.random() < 0.5 ? 1 : 0;
  const photoCount =
    mode === "single"
      ? Math.floor(ROUND_LENGTH / 2) + extraPhoto
      : ROUND_LENGTH;
  const aiCount = mode === "single" ? ROUND_LENGTH - photoCount : ROUND_LENGTH;
  const real = shuffled(pool.filter((p) => p.category === "real")).slice(
    0,
    photoCount,
  );
  const ai = shuffled(pool.filter((p) => p.category === "ai")).slice(
    0,
    aiCount,
  );
  const questions =
    mode === "single"
      ? shuffled([...real, ...ai]).map((p) => ({
          photos: [p.id],
          correct: p.category,
        }))
      : real.map((p, i) => ({
          photos: shuffled([p.id, ai[i].id]),
          correct: p.id,
        }));
  return { mode, questions, guesses: [], reviewIndex: 0 };
}
export function recordGuess(run: Run, index: number, guess: Guess): Run {
  if (index !== run.guesses.length || index >= run.questions.length) return run;
  return { ...run, guesses: [...run.guesses, guess] };
}
export function misses(run: Run) {
  return run.guesses.flatMap((g, i) =>
    g.choice === run.questions[i].correct ? [] : [i],
  );
}
export function scores(run: Run): Score[] {
  const previous = run.previousScores ?? [];
  const total = run.questions.length;
  if (run.guesses.length < total) return previous;
  return [{ correct: total - misses(run).length, total }, ...previous];
}

export const categoryLabel = (category: string) =>
  category === "real" ? "Real photo" : "AI-generated";
