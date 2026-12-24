import { expect, test, vi } from "vitest";

// Erros de propósito, para conferir se o CI bloqueia o PR. Remover antes do merge.
const naoUsada = 1;

test("usa um mock", () => {
  const mock = vi.fn(() => 1);

  expect(mock()).toBe(1);
});

test("tem um expect que nunca é executado", () => {
  [].forEach((item) => {
    expect(item).toBe(1);
  });
});
