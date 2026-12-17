"use client";

import Link from "next/link";
import { useState } from "react";
import { categoryLabel } from "../../lib/game";
import { examples } from "../../lib/practice";
import portraits from "../../assets/portraits.json";

export default function Practice() {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState("");
  const example = examples[step];
  const portrait = portraits.find((p) => p.id === example.id)!;
  const last = step === examples.length - 1;

  function move(to: number) {
    setChoice("");
    setStep(to);
    document.getElementById("practice-title")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  return (
    <section className="game practice">
      <div className="progress">
        <p className="meta">
          Practice · Example {step + 1} of {examples.length} · Unscored
        </p>
        <div className="track" aria-hidden="true">
          <div style={{ width: ((step + 1) / examples.length) * 100 + "%" }} />
        </div>
      </div>
      <h1 id="practice-title" tabIndex={-1}>
        {example.title}
      </h1>
      <div className="example-frame">
        <img
          className="portrait"
          src={"/" + portrait.image}
          alt={"Practice portrait " + (step + 1)}
          width="512"
          height="512"
        />
        {choice && (
          <span
            className="detail-outline"
            aria-hidden="true"
            style={{
              left: example.x + "%",
              top: example.y + "%",
              width: example.width + "%",
              height: example.height + "%",
            }}
          />
        )}
      </div>
      <div aria-live="polite">
        {choice ? (
          <>
            <p className="verdict">
              {choice === portrait.category ? "Correct" : "Incorrect"}
              {" · "}
              {portrait.category === "real"
                ? "This is a real photo."
                : "This portrait is AI-generated."}
            </p>
            <p>{example.detail}</p>
          </>
        ) : (
          <p>{example.hint}</p>
        )}
      </div>
      {choice ? (
        <div className="actions">
          {last ? (
            <Link href="/" className="primary">
              Choose a round →
            </Link>
          ) : (
            <button className="primary" onClick={() => move(step + 1)}>
              Next example →
            </button>
          )}
          {step > 0 && (
            <button className="text-link" onClick={() => move(step - 1)}>
              Previous example
            </button>
          )}
        </div>
      ) : (
        <div
          className="binary"
          role="group"
          aria-label="Real photo or AI-generated?"
        >
          {["real", "ai"].map((label) => (
            <button
              className="option-ui"
              key={label}
              onClick={() => setChoice(label)}
            >
              {categoryLabel(label)}
            </button>
          ))}
        </div>
      )}
      {(!last || !choice) && (
        <Link href="/" className="text-link leave-practice">
          Back to rounds
        </Link>
      )}
    </section>
  );
}
