import { afterAll, expect, inject, test } from "vitest";
import { consultar, encerrar } from "../../../infra/database.js";

const url = inject("url");

afterAll(encerrar);

test("GET /api/v1/status retorna a data atual e os dados do banco", async () => {
  const antes = Date.now();
  const resposta = await fetch(`${url}/api/v1/status`);
  const depois = Date.now();
  const corpo = await resposta.json();

  expect(resposta.status).toBe(200);

  // Data em ISO 8601, gerada durante a requisição
  const atualizadoEm = Date.parse(corpo.atualizado_em);
  expect(new Date(atualizadoEm).toISOString()).toBe(corpo.atualizado_em);
  expect(atualizadoEm).toBeGreaterThanOrEqual(antes);
  expect(atualizadoEm).toBeLessThanOrEqual(depois);

  // Compara com o que o próprio banco informa
  const {
    rows: [banco],
  } = await consultar(`
    SELECT
      current_setting('server_version') AS versao,
      current_setting('max_connections')::int AS max_conexoes
  `);
  const { versao, max_conexoes, conexoes_abertas } =
    corpo.dependencias.banco_de_dados;

  expect(versao).toMatch(/^\d+\.\d+$/);
  expect(banco.versao.split(" ")[0]).toBe(versao);
  expect(max_conexoes).toBe(banco.max_conexoes);
  // Pelo menos a conexão que a própria rota usou
  expect(Number.isInteger(conexoes_abertas)).toBe(true);
  expect(conexoes_abertas).toBeGreaterThanOrEqual(1);
  expect(conexoes_abertas).toBeLessThanOrEqual(max_conexoes);
});

// ERRO PROPOSITAL: teste sem expect, para o ESLint barrar no workflow
test("GET /api/v1/status responde", async () => {
  await fetch(`${url}/api/v1/status`);
});
