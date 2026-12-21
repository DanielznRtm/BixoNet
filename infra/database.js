import { Pool } from "pg";

function criarPool() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  // Sem isso, um erro numa conexão parada (o banco reiniciou, por exemplo) derruba o processo
  pool.on("error", (erro) =>
    console.error("Erro numa conexão do banco:", erro),
  );
  return pool;
}

// O "next dev" recarrega este módulo a cada mudança; guardar o pool no globalThis
// evita abrir um pool novo (e mais conexões) a cada recarga
globalThis.poolDoBanco ??= criarPool();
const pool = globalThis.poolDoBanco;

export function consultar(texto, valores) {
  return pool.query(texto, valores);
}

export async function encerrar() {
  await pool.end();
  globalThis.poolDoBanco = undefined;
}
