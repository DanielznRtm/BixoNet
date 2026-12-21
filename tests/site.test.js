import { expect, inject, test } from "vitest";

const url = inject("url");

test("a home retorna 200 e mostra “Em construção”", async () => {
  const resposta = await fetch(url);
  const html = await resposta.text();

  expect(resposta.status).toBe(200);
  // Olha só o <h1>, porque o <title> também tem "em construção", até na página 404
  expect(html).toMatch(/<h1[^>]*>\s*em construção\s*<\/h1>/i);
});

test("um endereço que não existe retorna 404", async () => {
  const resposta = await fetch(`${url}/endereco-que-nao-existe`);

  expect(resposta.status).toBe(404);
});
