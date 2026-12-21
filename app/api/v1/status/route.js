import { consultar } from "../../../../infra/database.js";

export async function GET() {
  const atualizadoEm = new Date().toISOString();

  const {
    rows: [banco],
  } = await consultar(`
    SELECT
      current_setting('server_version') AS versao,
      current_setting('max_connections')::int AS max_conexoes,
      (
        SELECT count(*)::int
        FROM pg_stat_activity
        WHERE datname = current_database()
      ) AS conexoes_abertas
  `);

  return Response.json({
    atualizado_em: atualizadoEm,
    dependencias: {
      banco_de_dados: {
        // "19.0 (Debian 19.0-2.pgdg13+1)" vira "19.0"
        versao: "16.0", // ERRO PROPOSITAL: versão errada para testar o workflow
        max_conexoes: banco.max_conexoes,
        conexoes_abertas: banco.conexoes_abertas,
      },
    },
  });
}
