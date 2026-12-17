import portraits from "../../assets/portraits.json";
export const metadata = { title: "Portrait credits" };

const collections = [
  {
    name: "FFHQ",
    title: "Real photographs",
    info: (
      <>
        The 60 photographs come from Flickr-Faces-HQ by Tero Karras, Samuli
        Laine and Timo Aila. FFHQ aligned and cropped the originals. The game
        resizes the images and encodes them as WebP. Individual photo credits
        and terms appear below. The collection and adapted metadata use{" "}
        <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
          CC BY-NC-SA 4.0
        </a>
        . <a href="https://github.com/NVlabs/ffhq-dataset">FFHQ collection</a>.
      </>
    ),
  },
  {
    name: "SFHQ part 3",
    title: "StyleGAN2 portraits",
    info: (
      <>
        David Beniaguev created SFHQ Part 3 using a StyleGAN2-based pipeline.
        The 60 selected portraits are resized and encoded as WebP.{" "}
        <a href="https://github.com/SelfishGene/SFHQ-dataset#summary">
          Project and reuse statement
        </a>
        .
      </>
    ),
  },
];
export default function Credits() {
  return (
    <article className="reading">
      <h1>Portrait credits</h1>
      <p className="lead">
        The collection includes 60 photographs and 60 AI-generated portraits.
        Each entry links a game portrait to its source.
      </p>
      {collections.map((group) => {
        const items = portraits.filter((p) => p.collection === group.name);
        return (
          <section key={group.name}>
            <h2>{group.title}</h2>
            <p>{group.info}</p>
            <details>
              <summary>View {items.length} portrait credits</summary>
              <ul className="credits-list">
                {items.map((p) => (
                  <li key={p.id}>
                    <a href={"/" + p.image}>{p.id}</a>
                    <div>
                      <a href={p.source_url}>{p.title}</a>
                      <p>
                        {p.creator} · {p.source_id}
                      </p>
                      <p>
                        <a href={p.rights_url}>{p.license ?? "Reuse terms"}</a>{" "}
                        · {p.processing}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </details>
          </section>
        );
      })}
    </article>
  );
}
