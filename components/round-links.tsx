"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { roundNames, type Run, type Portrait } from "../lib/game";
import { ScoreHistory } from "./score-history";
import { clearPlayer, readRound } from "../lib/session";

export function RoundLinks({ pool }: { pool: Portrait[] }) {
  const [runs, setRuns] = useState<{ single: Run | null; pair: Run | null }>({
    single: null,
    pair: null,
  });
  useEffect(() => {
    function refresh() {
      setRuns({
        single: readRound("single", pool),
        pair: readRound("pair", pool),
      });
    }
    refresh();
    window.addEventListener("pageshow", refresh);
    return () => window.removeEventListener("pageshow", refresh);
  }, [pool]);
  const rounds = [runs.single, runs.pair].filter(
    (run): run is Run => !!run?.guesses.length || !!run?.previousScores?.length,
  );
  return (
    <nav className="round-links" aria-label="Choose a round">
      {(["single", "pair"] as const).map((mode) => (
        <Link key={mode} href={"/play/" + mode}>
          <span>
            <strong>{roundNames[mode]}</strong>
            <small>
              {runs[mode] &&
              runs[mode].guesses.length === runs[mode].questions.length
                ? "View report"
                : runs[mode]?.guesses.length
                  ? `Resume · ${runs[mode].guesses.length} of ${runs[mode].questions.length} submitted`
                  : mode === "single"
                    ? "Judge one face at a time"
                    : "Pick the real photo in each pair"}
            </small>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      ))}
      {rounds.map((run) => (
        <ScoreHistory key={run.mode} run={run} />
      ))}
      {rounds.length > 0 && (
        <button
          className="text-link new-player"
          onClick={() => {
            if (
              window.confirm(
                "Clear progress, reports and score history for both rounds in this tab?",
              )
            ) {
              clearPlayer();
              setRuns({ single: null, pair: null });
            }
          }}
        >
          Start a new player session
        </button>
      )}
    </nav>
  );
}
