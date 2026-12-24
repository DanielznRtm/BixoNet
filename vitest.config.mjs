import { existsSync } from "node:fs";
import { defineConfig } from "vitest/config";

// O servidor dos testes roda em modo produção, que não lê o .env.development.
// Carrega aqui para o servidor e os testes acessarem o banco local. Não sobrescreve
// variáveis já definidas, como as do workflow no CI.
if (existsSync(".env.development")) process.loadEnvFile(".env.development");

export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    // Um teste que termina sem executar nenhum expect falha
    expect: { requireAssertions: true },
    // Confere o banco, faz o build, sobe o servidor antes dos testes e o desliga no fim
    globalSetup: "./tests/servidor.js",
  },
});
