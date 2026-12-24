import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";
import vitest from "@vitest/eslint-plugin";

const semMocks = "Teste contra o servidor e o banco de verdade, sem mocks";

const eslintConfig = defineConfig([
  // Regras recomendadas do JavaScript
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    plugins: { js },
    extends: ["js/recommended"],
  },
  ...nextVitals,
  // Regras do Vitest só nos arquivos de teste
  {
    files: ["tests/**/*.test.js"],
    plugins: { vitest },
    rules: vitest.configs.recommended.rules,
  },
  // Bloqueia mocks em tudo que fica em tests/, incluindo arquivos auxiliares
  {
    files: ["tests/**/*.js"],
    plugins: { vitest },
    rules: {
      "vitest/no-restricted-vi-methods": [
        "error",
        {
          mock: semMocks,
          doMock: semMocks,
          importMock: semMocks,
          mockObject: semMocks,
          fn: semMocks,
          spyOn: semMocks,
          stubGlobal: semMocks,
        },
      ],
    },
  },
  // Desliga as regras de formatação que conflitam com o Prettier
  prettier,
  // Substitui os ignores padrão do eslint-config-next
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
