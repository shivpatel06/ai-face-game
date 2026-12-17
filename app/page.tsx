import Link from "next/link";
import { ROUND_LENGTH } from "../lib/game";
import { RoundLinks } from "../components/round-links";
import portraits from "../assets/portraits.json";

export default function Home() {
  return (
    <section className="hero">
      <h1>
        Can you spot
        <br />
        an AI face?
      </h1>
      <div className="hero-photos" aria-label="Two example portraits">
        {[55, 101].map((id, i) => (
          <img
            key={id}
            src={
              "/assets/portraits/portrait-" +
              String(id).padStart(3, "0") +
              ".webp"
            }
            width="512"
            height="512"
            alt={"Example portrait " + (i + 1)}
            fetchPriority="high"
          />
        ))}
      </div>
      <div className="intro">
        <p>
          Choose how to test your eye. Judge one face at a time or compare two
          portraits side by side.
        </p>
        <p className="facts">
          {ROUND_LENGTH} guesses per round <span>·</span> Untimed
        </p>
        <RoundLinks
          pool={portraits.map(({ id, category }) => ({ id, category }))}
        />
        <Link className="text-link practice-link" href="/practice">
          Practice with three guided examples →
        </Link>
      </div>
    </section>
  );
}
