import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout as esperar } from "node:timers/promises";
import pg from "pg";

const TEMPO_LIMITE = 30_000;
const next = createRequire(import.meta.url).resolve("next/dist/bin/next");

// Chama o Next.js direto, sem npm ou npx no meio, para o sinal de desligar chegar nele
function rodarNext(...args) {
  return spawn(process.execPath, [next, ...args], {
    stdio: "inherit",
    // O Vitest define NODE_ENV como "test", mas aqui queremos o site como em produção
    env: { ...process.env, NODE_ENV: "production" },
  });
}

// Uma porta livre evita conflito com o "npm run dev"
async function portaLivre() {
  const servidor = createServer().listen(0, "127.0.0.1");
  await once(servidor, "listening");
  const { port } = servidor.address();
  servidor.close();
  await once(servidor, "close");
  return port;
}

const encerrou = (processo) =>
  processo.exitCode !== null || processo.signalCode !== null;

async function esperarResponder(url, servidor) {
  const limite = Date.now() + TEMPO_LIMITE;
  while (Date.now() < limite) {
    if (encerrou(servidor)) {
      throw new Error("O servidor encerrou antes de responder");
    }
    try {
      await fetch(url, { signal: AbortSignal.timeout(5_000) });
      return;
    } catch {
      await esperar(100);
    }
  }
  throw new Error(`O servidor não respondeu em ${TEMPO_LIMITE / 1000}s`);
}

async function desligar(servidor) {
  if (encerrou(servidor)) return;
  const fim = once(servidor, "exit");
  servidor.kill();
  // Se não desligar sozinho em 5s, força
  const forcar = setTimeout(() => servidor.kill("SIGKILL"), 5_000);
  await fim;
  clearTimeout(forcar);
}

// Falha logo, com uma mensagem clara, em vez de esperar o build para os testes quebrarem
async function conferirBanco() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL não definida. Crie o .env.development");
  }
  const cliente = new pg.Client({ connectionString: process.env.DATABASE_URL });
  try {
    await cliente.connect();
  } catch (erro) {
    throw new Error(
      "O banco não respondeu. Ele está rodando? (npm run db:up)",
      {
        cause: erro,
      },
    );
  } finally {
    await cliente.end().catch(() => {});
  }
}

export default async function preparar(projeto) {
  await conferirBanco();

  const [codigo] = await once(rodarNext("build"), "exit");
  if (codigo !== 0) throw new Error("O build falhou");

  const porta = await portaLivre();
  const url = `http://127.0.0.1:${porta}`;
  const servidor = rodarNext("start", "-H", "127.0.0.1", "-p", `${porta}`);

  try {
    await esperarResponder(url, servidor);
  } catch (erro) {
    // O Vitest não chama a limpeza quando a preparação falha
    await desligar(servidor);
    throw erro;
  }

  projeto.provide("url", url);
  return () => desligar(servidor);
}
