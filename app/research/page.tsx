import Link from "next/link";
export const metadata = { title: "Research" };
export default function Research() {
  return (
    <article className="reading">
      <p className="meta">Research</p>
      <h1>When a real photo looks like AI.</h1>
      <p className="lead">
        Spotting more generated faces is only half the question. What happens to
        the photographs you see along the way?
      </p>
      <section>
        <h2>Two ways to be wrong</h2>
        <p>
          In a study by Rehman and colleagues, people practiced identifying
          synthetic faces. After training, participants caught more generated
          faces, but also called more genuine photographs synthetic. The trained
          group’s overall accuracy did not differ significantly from the control
          group’s.
        </p>
        <p>
          That is why the single-portrait round shows both kinds of mistakes.
          Two players can get three out of five and walk away with different
          stories about what fooled them.
        </p>
        <a
          className="text-link"
          href="https://doi.org/10.3389/frai.2025.1568267"
        >
          Read the training study · Rehman et al. (2025)
        </a>
      </section>
      <section>
        <h2>What makes a portrait convincing?</h2>
        <p>
          In one experiment, people correctly classified real and synthetic
          faces 48.2% of the time. A separate group rated the generated faces as
          slightly more trustworthy on average. Those findings describe the
          particular images and conditions the researchers tested.
        </p>
        <a className="text-link" href="https://doi.org/10.1073/pnas.2120481119">
          Read the face perception study · Nightingale &amp; Farid (2022)
        </a>
      </section>
      <section>
        <h2>Reading your score</h2>
        <p id="single-score" tabIndex={-1}>
          <strong>Single portraits.</strong> Your score counts how many of the
          five faces you labeled correctly. Two players can both score 3 out of
          5. One might mistake two photographs for AI, while the other accepts
          two generated faces as photographs. Your report shows which happened
          in your round.
        </p>
        <p id="pair-score" tabIndex={-1}>
          <strong>Portrait pairs.</strong> Each pair contains one photograph. A
          score of 3 out of 5 means you picked the photograph in three pairs. If
          you played both rounds, think about a detail you noticed only when you
          could see the faces side by side.
        </p>
        <p>
          Each correct guess earns one point, whatever confidence rating you
          choose. When you review a miss, look at the rating you gave it. What
          made that face seem convincing at the time?
        </p>
        <Link className="primary" href="/">
          Choose a round →
        </Link>
      </section>
    </article>
  );
}
