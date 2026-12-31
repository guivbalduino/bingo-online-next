# Bingo — Sorteador local

Sorteador de bingo clássico (1–75, colunas B-I-N-G-O) para uso em um único aparelho. O app sorteia sem repetição, marca a grade, anuncia o número em áudio e guarda o jogo no navegador.

Não há salas, login nem sincronização entre dispositivos. O nome do repositório fala em “online”, mas o produto atual é local.

## Como rodar

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Outros comandos:

| Comando | Função |
|---------|--------|
| `npm run build` | Gera a versão de produção |
| `npm start` | Sobe o app já compilado |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Testes unitários |
| `npm run check:audio` | Confere os MP3 em `public/audio/` |
| `npm run desktop:dev` | Abre a janela desktop em desenvolvimento |
| `npm run desktop:build` | Gera o instalador Windows da versão desktop |

## O que o app faz

- Sorteio aleatório de 1 a 75, sem repetir
- Grade B–I–N–G–O e histórico em ordem de sorteio ou numérica
- Áudio por número, volume, mudo e fallback pela voz do sistema
- Temas claros/escuros e quatro combinações de fonte
- Desfazer, reset com jogo anterior e persistência no `localStorage`
- Modo apresentação, com tela cheia, cartela, últimos números, sorteio automático e tela acesa quando o navegador permitir
- Botão Bingo, que pausa a partida e toca `bingo.mp3`
- PWA: dá para instalar e, depois da primeira visita em produção, reabrir o shell e os áudios offline

## Áudio

Os anúncios ficam em `public/audio/`:

- `1.mp3` … `75.mp3` — letra e número, por exemplo “Bê, um”
- `bingo.mp3` — chamada de bingo

O player prefere MP3 e só cai para WAV se o MP3 não existir. Se o arquivo falhar e o fallback estiver ligado, o navegador lê o número em `pt-BR`.

`npm run check:audio` falha se faltar algum número ou o arquivo de bingo.

As falas usadas na geração original estão em `scripts/bingo-roberta-lines.tsv`. Não há cópias extras de áudio na raiz do repositório.

## Jogo salvo e preferências

- `bingoGameState` — números sorteados e restantes
- `bingoPreviousGameState` — snapshot feito no reset
- `bingoPreferences` — som, volume, fallback, tema, fonte e intervalo do automático

Use uma aba por sessão. Duas abas escrevem no mesmo armazenamento e a última gravação prevalece.

## Atalhos

Valem quando o foco não está em um campo de texto:

| Tecla | Ação |
|-------|------|
| Espaço ou Enter | Sorteia, se o foco estiver na página. Em um botão, aciona o próprio botão |
| R | Repete o áudio do último número |
| Z | Desfaz o último sorteio |
| P | Entra no modo apresentação |
| Esc | Sai da apresentação ou fecha um diálogo |

No automático, Espaço interrompe o sorteio.

## Celular e instalação

No celular, Sortear, volume e fallback ficam na barra inferior. Para instalar, use o menu do navegador (“Adicionar à tela inicial” / “Instalar app”) depois de abrir a versão de produção.

O service worker só registra em produção (`npm run build` + `npm start`). Em desenvolvimento ele fica desligado.

## Versão desktop

A mesma aplicação pode ser empacotada com [Tauri](https://v2.tauri.app/). O instalador usa o WebView do Windows (Edge WebView2) e embute o sorteador, os áudios e as fontes.

Para desenvolver ou gerar o instalador, a máquina precisa de:

- Node.js
- [Rust](https://www.rust-lang.org/tools/install) com o toolchain MSVC
- Microsoft C++ Build Tools
- WebView2 (já incluso no Windows 10/11 atualizado)

```bash
npm install
npm run desktop:dev
```

`npm run desktop:dev` sobe o Next.js e abre a janela do Bingo. Para gerar o instalador:

```bash
npm run desktop:build
```

O instalador `.exe` sai em `src-tauri/target/release/bundle/nsis/`. A versão web continua em `npm run build` e `npm start`. O build desktop gera os arquivos estáticos em `out/` e preserva o `.next` da versão web. Na janela desktop o service worker da PWA fica desligado, porque os arquivos já vão no pacote.

## Deploy

O app é estático no cliente. Qualquer host que rode Next.js serve, inclusive a Vercel.

Antes de publicar:

```bash
npm run lint
npm run typecheck
npm test
npm run check:audio
npm run build
```

## Licença

Este projeto está sob a licença [MIT](LICENSE). Copyright (c) 2025-2026 Guilherme Vilar Balduino.
