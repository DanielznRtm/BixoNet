import { universidades } from "../data/republicas";
import EmConstrucao from "./em-construcao";

export default function Home() {
  const cidades = new Set(universidades.map((u) => u.cidade)).size;
  const republicas = universidades.flatMap((u) =>
    Object.values(u.republicas).flat(),
  ).length;

  return <EmConstrucao cidades={cidades} republicas={republicas} />;
}
