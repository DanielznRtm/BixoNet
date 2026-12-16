const universidades = [
  {
    nome: "UNESP",
    cor: "#0b5cad",
    grupos: {
      Femininas: ["Área 21", "Cubaca"],
      Masculinas: ["Magnatas", "Hentrometeu", "Sokanela", "Albergue", "Kana Sutra", "5 Bola"],
    },
  },
  {
    nome: "UFSCAR",
    cor: "#b3261e",
    grupos: {
      Femininas: ["Álcool-Iris", "Breja Flor", "Dama de Copos", "Repinguças", "Repiranhas", "Viracopos"],
      Masculinas: ["6 bola", "Bahamas", "Canalhas", "Diretoria", "Ibriza", "Jamaicana", "Republicanas", "Sunas", "Vasilhame"],
    },
  },
];

export default function Home() {
  return (
    <>
      <h1>Repúblicas de Sorocaba</h1>
      <main>
        {universidades.map(({ nome, cor, grupos }) => (
          <section key={nome}>
            <h2 style={{ color: cor }}>{nome}</h2>
            {Object.entries(grupos).map(([tipo, republicas]) => (
              <div key={tipo}>
                <h3>{tipo}</h3>
                <ul>
                  {republicas.map((republica) => (
                    <li key={republica}>{republica}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </main>
    </>
  );
}
