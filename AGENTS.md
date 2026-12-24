# AGENTS.md

Instruções para agentes de IA (Claude Code e outros) que trabalham neste repositório. O `CLAUDE.md` apenas importa este arquivo.

## Projeto

BixoNet: ajudar calouros ("bixos") que acabaram de passar no vestibular a encontrar república ou moradia perto da faculdade na cidade nova.

Todo o conteúdo do site e as mensagens de commit são em português do Brasil.

## Comandos

```bash
npm install      # instalar dependências
npm run dev      # servidor de desenvolvimento (porta 3000; use -- -p 8000 para outra)
npm run build    # build de produção
npm run start    # servir o build de produção
npm run db:up    # subir o Postgres local no Docker (espera ficar pronto)
npm run db:down  # parar o Postgres (os dados ficam no volume)
npm run lint     # checar o código com o ESLint (lint:fix corrige o que der)
npm run format   # formatar com o Prettier (format:check só confere)
npm test         # build + testes (Vitest) num servidor temporário, desligado no fim (precisa do banco no ar)
npm audit        # checar vulnerabilidades
```

## Arquitetura

Next.js com App Router, em JavaScript (sem TypeScript), e CSS global sem framework.

- **Node.js 26**, fixado em `engines.node` no `package.json`, de onde o CI e a Vercel leem a versão. O `.nvmrc` repete a versão para o nvm (`nvm install` instala e ativa); ao trocar de versão, mude os dois.
- **Dados** (cidades, universidades, repúblicas) ficam em `data/`, separados das páginas. Números exibidos no site são calculados a partir deles, nunca escritos à mão.
- **Banco local**: Postgres 19 no Docker, definido em `compose.yaml`. As credenciais e a `DATABASE_URL` ficam em `.env.development`, versionado de propósito: as credenciais só valem para o banco local. Segredos de verdade vão em `.env.local` (fora do git). O `next dev` lê esses arquivos sozinho. Os dados ficam no volume `db-data`, montado em `/var/lib/postgresql` (a partir do Postgres 18 o volume vai ali, não em `.../data`).
- **API** fica em `app/api/v1/`, com Route Handlers (`route.js`). O acesso ao banco passa por `infra/database.js` (pool do `pg`). Ele prefere a `DATABASE_URL`; sem ela, usa `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB`. Banco fora de `localhost` sempre usa SSL com o certificado conferido.
- **Banco do Preview**: Postgres no Neon; a `DATABASE_URL` fica cadastrada na Vercel, no ambiente Preview.
- **Animações** usam Motion (`motion/react`) dentro de componentes cliente (`"use client"`), mantendo as páginas como componentes de servidor. Use `m.div`, `m.p` etc. (`motion/react-m`) dentro de `<LazyMotion features={domAnimation} strict>`, e não `motion.div`, para baixar menos JavaScript; arrastar e animar layout exigem `domMax`. Envolva-as em `<MotionConfig reducedMotion="user">` para respeitar quem pede menos movimento.

## Testes

- **Toda rota precisa de um teste E2E**: páginas e rotas da API. O teste faz requisições HTTP ao servidor de verdade e, quando a rota usa o banco, confere o resultado no banco de verdade, sem mocks. Os testes ficam em `tests/`, seguindo o caminho da rota (`/api/v1/status` → `tests/api/v1/status.test.js`).
- O ESLint aplica as regras recomendadas do `@vitest/eslint-plugin` nos arquivos `tests/**/*.test.js`. Em tudo que fica em `tests/`, também bloqueia mocks (`vi.mock`, `vi.fn`, `vi.spyOn` etc.) com `vitest/no-restricted-vi-methods`.
- O Vitest falha o teste que termina sem executar nenhum `expect` (`expect.requireAssertions`).
- O `tests/servidor.js` confere se o banco responde, faz o build e sobe o `next start` numa porta livre; os testes pegam o endereço com `inject("url")`. Quem usar `infra/database.js` num teste chama `encerrar()` no `afterAll`.
- O servidor dos testes roda em modo produção, que não lê o `.env.development`; por isso o `vitest.config.mjs` carrega esse arquivo. No CI, o workflow sobe um Postgres e define a `DATABASE_URL`.

## Fluxo de trabalho (GitHub Flow)

Nunca faça commit direto na `main`. Toda mudança segue estes passos:

1. Parta sempre da `main` atualizada: `git switch main && git pull --ff-only`.
2. Crie uma branch com nome curto e descritivo: `git switch -c nome-da-mudanca`.
3. Faça os commits, envie a branch e abra um PR para a `main`.
4. Espere os checks do PR (lint, testes e deploy do preview) passarem. Faça o merge só quando o usuário pedir, com merge commit (`gh pr merge --merge`).
5. Depois do merge, volte para a `main`, atualize-a e apague a branch local (`git branch -d nome-da-mudanca`) e a remota (`git push origin --delete nome-da-mudanca`). Use `-d`, não `-D`: ele se recusa a apagar commits que não foram mesclados.

## Cuidados

- **Nomes de repúblicas, universidades e lugares**: manter exatamente como o usuário os forneceu, incluindo grafia e maiúsculas. Não "corrigir" sem perguntar.
- **`next.config.mjs`**:
  - `allowedDevOrigins: ["*.app.github.dev"]` é necessário porque o projeto roda no GitHub Codespaces. Sem isso, o `next dev` bloqueia JS e recarga automática vindos do endereço encaminhado.
  - `agentRules: false` e `experimental.agentUpgrade: false` impedem o `next dev` de escrever o próprio bloco de instruções neste `AGENTS.md`. Mantenha desativados para o arquivo continuar sendo só o que escrevemos aqui.
  - `experimental.inlineCss: true` põe o CSS dentro do HTML, o que adianta a primeira pintura. Vale enquanto o CSS for pequeno; se crescer muito, meça de novo.
- **Hook de pré-commit** (Husky + lint-staged): a cada commit, roda `eslint --fix` e `prettier --write` só nos arquivos no stage e inclui as correções no commit. Erro que não dá para corrigir sozinho cancela o commit; conserte a causa em vez de usar `--no-verify`. O `npm install` ativa o hook; a configuração fica em `.husky/pre-commit` e em `lint-staged`, no `package.json`.
- **Checar o projeto todo**: o hook só vê os arquivos do commit, e o `npm run build` não roda o lint. Depois de mudar regras do ESLint ou do Prettier, rodar `npm run lint` e `npm run format:check`.
- **Dependências**: depois de mexer nelas, rodar `npm audit` e `npm run build`.
- **Trocar pacotes com o `next dev` rodando** derruba o servidor ("Next.js package not found"). Pare o servidor antes de `npm install` e suba de novo depois.
