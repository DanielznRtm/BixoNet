import { afterAll, expect, test } from "vitest";
import pg from "pg";
import { configurarConexao, encerrar } from "../../infra/database.js";

afterAll(encerrar);

const separadas = {
  POSTGRES_HOST: "separado.exemplo.com",
  POSTGRES_USER: "bixo",
  POSTGRES_PASSWORD: "s3nha",
  POSTGRES_DB: "outro",
};

// O cliente não conecta aqui; só mostra como o pg entendeu a configuração
const criarCliente = (env) => new pg.Client(configurarConexao(env));

test("prefere a DATABASE_URL e usa SSL com certificado conferido no banco remoto", () => {
  const cliente = criarCliente({
    ...separadas,
    DATABASE_URL:
      "postgresql://u:p%40ss@neon.exemplo.com/banco?sslmode=require&channel_binding=require",
  });

  expect(cliente.host).toBe("neon.exemplo.com");
  expect(cliente.database).toBe("banco");
  expect(cliente.password).toBe("p@ss");
  expect(cliente.ssl).toBeTruthy();
  expect(cliente.ssl.rejectUnauthorized).not.toBe(false);
});

test("não usa SSL no banco local", () => {
  const cliente = criarCliente({
    DATABASE_URL: "postgresql://u:p@localhost:5432/banco",
  });

  expect(cliente.ssl).toBe(false);
});

test("usa as credenciais separadas quando não há DATABASE_URL", () => {
  const cliente = criarCliente(separadas);

  expect(cliente.host).toBe("separado.exemplo.com");
  expect(cliente.port).toBe(5432);
  expect(cliente.user).toBe("bixo");
  expect(cliente.database).toBe("outro");
  expect(cliente.ssl).toBe(true);
});

test.each([
  "postgresql://u:s3nha@host:porta/b",
  "psql 'postgresql://u:s3nha@host/b'",
  '"postgresql://u:s3nha@host/b"',
  "u:s3nha@host/b",
])("recusa a DATABASE_URL inválida sem mostrar a senha (%#)", (valor) => {
  const configurar = () => configurarConexao({ DATABASE_URL: valor });

  expect(configurar).toThrow(/^DATABASE_URL inválida/);
  expect(configurar).not.toThrow(/s3nha/);
});
