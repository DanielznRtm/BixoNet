import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";
import vitest from "@vitest/eslint-plugin";

const eslintConfig = defineConfig([
  ...nextVitals,
  // Regras do Vitest só nos arquivos de teste
  {
    files: ["tests/**/*.test.js"],
    plugins: { vitest },
    rules: vitest.configs.recommended.rules,
  },
  // Desliga as regras de formatação que conflitam com o Prettier
  prettier,
  // Substitui os ignores padrão do eslint-config-next
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
