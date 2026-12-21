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
npm run lint     # checar o código com o ESLint (lint:fix corrige o que der)
npm run format   # formatar com o Prettier (format:check só confere)
npm test         # build + testes (Vitest) num servidor temporário, desligado no fim
npm audit        # checar vulnerabilidades
```

## Arquitetura

Next.js com App Router, em JavaScript (sem TypeScript), e CSS global sem framework.

- **Dados** (cidades, universidades, repúblicas) ficam em `data/`, separados das páginas. Números exibidos no site são calculados a partir deles, nunca escritos à mão.
- **Animações** usam Motion (`motion/react`) dentro de componentes cliente (`"use client"`), mantendo as páginas como componentes de servidor. Use `m.div`, `m.p` etc. (`motion/react-m`) dentro de `<LazyMotion features={domAnimation} strict>`, e não `motion.div`, para baixar menos JavaScript; arrastar e animar layout exigem `domMax`. Envolva-as em `<MotionConfig reducedMotion="user">` para respeitar quem pede menos movimento.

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
