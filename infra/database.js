import { Pool } from "pg";

const HOSTS_LOCAIS = ["localhost", "127.0.0.1", "[::1]", "::1"];

// Prefere a DATABASE_URL; sem ela, usa as credenciais separadas (POSTGRES_*).
// Banco fora da máquina sempre usa SSL e tem o certificado conferido.
export function configurarConexao(env) {
  if (env.DATABASE_URL) {
    // O erro do new URL() mostraria a senha nos logs
    if (
      !/^postgres(ql)?:\/\//.test(env.DATABASE_URL) ||
      !URL.canParse(env.DATABASE_URL)
    ) {
      throw new Error(
        "DATABASE_URL inválida: use só a URL, começando com postgresql://, sem aspas, sem o comando psql e sem o nome da variável",
      );
    }
    const url = new URL(env.DATABASE_URL);
    if (!HOSTS_LOCAIS.includes(url.hostname)) {
      // O sslmode da URL prevalece sobre a opção "ssl" do pg, então a troca é aqui.
      // O "require" que o Neon usa deixará de conferir o certificado no pg 9.
      url.searchParams.set("sslmode", "verify-full");
    }
    return { connectionString: url.href };
  }

  const host = env.POSTGRES_HOST || "localhost";
  return {
    host,
    port: Number(env.POSTGRES_PORT || 5432),
    user: env.POSTGRES_USER,
    password: env.POSTGRES_PASSWORD,
    database: env.POSTGRES_DB,
    ssl: !HOSTS_LOCAIS.includes(host),
  };
}

function criarPool() {
  const pool = new Pool(configurarConexao(process.env));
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
