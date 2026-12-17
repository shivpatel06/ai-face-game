import { notFound } from "next/navigation";
import portraits from "../../../assets/portraits.json";
import Game from "../game";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ mode: "single" }, { mode: "pair" }];
}
export default async function RoundPage({
  params,
}: {
  params: Promise<{ mode: string }>;
}) {
  const { mode } = await params;
  if (mode !== "single" && mode !== "pair") notFound();
  return (
    <Game
      key={mode}
      mode={mode}
      pool={portraits.map(({ id, category }) => ({ id, category }))}
    />
  );
}
