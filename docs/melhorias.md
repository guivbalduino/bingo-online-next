# Documento de melhorias — Bingo Online (sorteador local)

> **Nota:** este arquivo é o roadmap histórico da primeira auditoria. O estado atual do produto está no [README](../README.md). Áudio servido: MP3 em `public/audio/`. As pastas duplicadas `audio/` e `scripts/_roberta_out/` foram removidas.

**Escopo:** amadurecer o sorteador local (áudio, interface, stack, desempenho, qualidade). Multiplayer/salas/realtime ficam fora deste documento.

**Data da auditoria:** dezembro de 2026  
**Código analisado:** `src/app/page.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/lib/state.ts`, `src/lib/config.ts`, `package.json`, `next.config.ts`

---

## 1. Resumo executivo

O projeto é um **sorteador de bingo clássico (1–75, colunas B-I-N-G-O)** 100% no cliente, migrado de um app Streamlit. Usa Next.js 16, React 19, Tailwind 4 e React Compiler. Persiste estado em `localStorage` e anuncia números via arquivos WAV em `/audio/{n}.wav`.

É um **MVP funcional em estrutura**, ainda em estágio pré-produção: áudios presentes no repo, UI monolítica, metadata de template, hidratação com flash, bugs leves de estado e ausência de testes/CI/documentação de produto.

| Área | Estado atual | Prioridade de evolução |
|------|--------------|------------------------|
| Áudio | API nativa; 75 WAV em `public/audio/`; sem preload/volume | Alta |
| Interface / UX | Componentizada; modal PT; sticky mobile; tokens | Média (polimento) |
| Acessibilidade | `pt-BR`, `aria-live`, skip link, teclado base | Média |
| Stack / arquitetura | Enxuta e moderna; monólito em `page.tsx` | Média |
| Desempenho | Adequado à escala (75 células); riscos futuros de áudio | Média |
| Qualidade (testes/CI/docs) | Ausente | Alta |
| Persistência | `localStorage` sem validação de schema | Média |

---

## 2. Diagnóstico do estado atual

### 2.1 Propósito e o que existe hoje

| Recurso | Situação |
|---------|----------|
| Sorteio aleatório sem repetição | Implementado |
| Grade B–I–N–G–O (1–75) | Implementada |
| Destaque do último número | Implementado |
| Som por número (WAV) | Código + **assets em `public/audio/1.wav`…`75.wav`** |
| Mute (`soundEnabled`) + Repetir | Implementados |
| Persistência entre reloads | `localStorage` (`bingoGameState`) |
| Snapshot “jogo anterior” | Chave `bingoPreviousGameState` |
| Estatísticas por coluna | Implementadas |
| Cartelas de jogadores / validação de bingo | Não existe |
| Multiplayer / salas / sync | Não existe (fora de escopo) |

### 2.2 Stack

| Camada | Tecnologia |
|--------|------------|
| Framework | Next.js 16.1.1 (App Router) |
| UI | React 19.2.3 (página inteira `"use client"`) |
| Estilo | Tailwind CSS 4 + CSS legado em `globals.css` |
| Fontes | Geist via `next/font` (mas `body` força Arial) |
| Compilador | React Compiler (`reactCompiler: true`) |
| Tipagem | TypeScript 5 (strict) |
| Lint | ESLint 9 + `eslint-config-next` |
| Backend / API / DB / Auth | Nenhum |
| Testes / CI | Nenhum |

### 2.3 Arquitetura de pastas (relevante)

```
src/
  app/
    layout.tsx      # shell, metadata pt-BR, fontes
    page.tsx        # composição da UI
    globals.css     # tokens --bingo-* + microinterações
  components/       # Board, Controls, Modal, Banner, etc.
  hooks/
    useBingoGame.ts # orquestração React + áudio + teclado
  lib/
    bingo.ts        # regras puras
    config.ts       # 1–75, BINGO_COLUMNS
    state.ts        # BingoState + localStorage + hasPreviousGame
public/
    audio/          # 1.wav … 75.wav (anúncios por número)
    *.svg           # SVGs de template create-next-app (ainda presentes)
```

### 2.4 Fluxo do jogo (local)

```mermaid
flowchart LR
  Mount[Mount page.tsx] --> Load[loadState localStorage]
  Load --> State[drawn + remaining + sound]
  State --> Draw[Sortear índice aleatório]
  Draw --> Update[Move número para drawn]
  Update --> Save[saveState]
  Update --> Audio["Audio /audio/N.wav"]
  State --> Reset[Reset + saveCurrentAsPrevious]
```

### 2.5 Dívida técnica visível

1. **Áudio ainda sem robustez plena** — feedback de falha e anti-overlap básicos existem; faltam preload, volume e compressão MP3. Cópia duplicada em `audio/` na raiz (candidata a remoção).
2. ~~**Mutação de estado no render**~~ **Resolvido**.
3. ~~**Flash de hidratação**~~ **Resolvido** (skeleton).
4. ~~**Reset força `soundEnabled: true`**~~ **Resolvido**.
5. **README ainda de template** — metadata/`lang` já corrigidos.
6. ~~**`lang="en"`**~~ **Resolvido** (`pt-BR`).
7. ~~**Fonte Geist ignorada**~~ **Resolvido**.
8. ~~**`confirm()` em inglês**~~ **Resolvido** (`ConfirmModal`).
9. **Validação de schema ainda básica** — type guard presente; zod/migrações pendentes.
10. **Página 100% client** — App Router pouco aproveitado (shell estático poderia ser RSC).

---

## 3. Áudio

### 3.1 Como funciona hoje

1. Módulo `src/lib/audio.ts` (`bingoAudio`) centraliza playback.
2. Preferências em `src/lib/preferences.ts` (`soundEnabled`, `volume`, `ttsFallback`) — desacopladas do estado do jogo.
3. No sorteio/repetir: `pause` da faixa atual → toca arquivo (`mp3` se existir, senão `wav`) → fallback TTS `pt-BR` se falhar.
4. Preload dos 75 após o primeiro gesto (unlock de autoplay).
5. Scripts: `npm run check:audio`, `npm run audio:mp3`.

### 3.2 Problemas

| Problema | Impacto | Evidência | Status |
|----------|---------|-----------|--------|
| Assets ausentes | — | `public/audio/` | Resolvido |
| Sem preload / overlap / volume | Latência e UX fraca | — | Resolvido (módulo + UI) |
| Erro só no console | Usuário sem feedback | — | Resolvido (toast) |
| Preferência no reset | Mute perdido | — | Resolvido (prefs separadas) |
| Formato WAV × 75 (~7.5 MB) | Repo/deploy mais pesado | Convertido para MP3 (~1.2 MB) | Resolvido |
| Pasta `audio/` duplicada na raiz | Confusão | Pode ainda existir | Limpar manualmente |

### 3.3 Recomendações

#### P0 / P1 — Em grande parte feitos

1. ~~Assets~~ **Feito**
2. ~~Feedback de falha~~ **Feito**
3. ~~Checklist~~ **Feito** (`check:audio`)
4. ~~Módulo de áudio + preload + anti-overlap~~ **Feito**
5. ~~Volume persistido~~ **Feito**
6. ~~Mute no reset~~ **Feito**
7. ~~Não tocar com som off~~ **Feito**
8. ~~Fallback TTS~~ **Feito** (opt-in na UI)

#### P2 — Ainda aberto

9. **Migrar WAV → MP3** — com ffmpeg: `npm run audio:mp3` (ou `audio:mp3:replace`).
10. Audio sprite só se rede justificar.
11. SFX opcionais / reduzir sons (a11y) — depois.

---

## 4. Interface e UX

### 4.1 Situação atual (após refactor UI)

- Uma rota (`/`), composição de componentes em `src/components/` + hook `useBingoGame`.
- Layout sidebar (controles) + main (grade + lista) + barra sticky no mobile.
- Tema escuro com tokens CSS (`--bingo-*`) + amarelo `#ffbf00`.
- Geist aplicado no `body`; metadata e `lang="pt-BR"` definidos.
- Ainda sem `loading.tsx` / `error.tsx` de rota (skeleton client-side cobre o flash).

### 4.2 Problemas de UX

| Problema | Detalhe | Status |
|----------|---------|--------|
| Flash no carregamento | Skeleton até `loadState()` | Resolvido |
| `confirm()` nativo | Modal acessível em PT | Resolvido |
| Fim de jogo silencioso | Banner + motivo no botão | Resolvido |
| “Carregar Anterior” sem feedback | Botão desabilitado + aviso | Resolvido |
| Controles longe da grade no mobile | Sticky bar Sortear/último | Resolvido |
| Overflow / células fixas | Células fluidas com `clamp` | Resolvido |
| Identidade de produto fraca | Título/metadata “Bingo — Sorteador” | Resolvido (favicon ainda template) |
| Diálogo / UI bilíngue | Confirmações em PT | Resolvido |

### 4.3 Recomendações de UI/UX

#### Estrutura de componentes

Extrair de `page.tsx`:

| Componente | Responsabilidade |
|------------|------------------|
| `BingoBoard` | Grade B–O com células |
| `DrawnList` | Lista ordenada de sorteados |
| `LastNumber` | Destaque do último + `aria-live` |
| `Controls` | Sortear, Repetir, Reset, Carregar, som |
| `Stats` | Contagem por coluna |
| `ConfirmModal` | Substitui `window.confirm` |
| `GameEndBanner` | Fim de jogo / 0 restantes |

Manter lógica de jogo em hook `useBingoGame` (`src/hooks/useBingoGame.ts`).

#### Fluxos

1. **Hidratação** — flag `isHydrated`; mostrar skeleton/placeholder até `loadState()`, depois pintar.
2. **Modal acessível** para Reset e Carregar Anterior (foco preso, Escape, `aria-labelledby`, textos em PT).
3. **Validar “jogo anterior”** — se não existir snapshot, desabilitar botão ou mostrar mensagem “Nenhum jogo anterior”.
4. **Fim de jogo** — banner “Todos os números foram sorteados”, botão Reset em destaque, desabilitar Sortear com `aria-disabled` e motivo.
5. **Mobile** — barra sticky com “Sortear” + último número; grade com células fluidas (`clamp` / grid responsivo) em vez de `w-12` fixo.
6. **Atalhos de teclado** — Space/Enter para sortear (quando foco na página e modal fechado); `R` para repetir áudio (documentar na UI).
7. **Histórico visual** — lista de sorteados em ordem de sorteio (cronológica) **e** vista ordenada (já existe só ordenada — hoje mutando estado). Oferecer toggle “Ordem de sorteio / Numérica”.

#### Identidade visual (dentro do visual atual)

Não reinventar branding do zero, mas:

1. Unificar tokens em CSS variables (`--bingo-accent`, `--bingo-surface`, `--bingo-cell`, etc.).
2. Aplicar Geist de fato: `font-family: var(--font-geist-sans), ...` no `body`.
3. Remover CSS morto comentado em `globals.css` e migrar `.last-number-container-custom` para utilitários/tokens.
4. Metadata: título “Bingo — Sorteador”, description clara, `lang="pt-BR"`, favicon adequado.
5. Remover SVGs de template não usados em `public/` ou substituir por asset de marca.

#### Microinterações (2–3 intencionais)

1. Transição curta na célula ao ser sorteada (scale/opacity).
2. Pulso suave no último número (respeitar `prefers-reduced-motion`).
3. Feedback tátil visual no botão Sortear (estado pressed / loading do áudio).

---

## 5. Acessibilidade

| Gap | Ação |
|-----|------|
| `lang="en"` | Mudar para `pt-BR` em `layout.tsx` |
| Sem `aria-live` no último número | `role="status"` / `aria-live="polite"` |
| Botões desabilitados sem motivo | `aria-describedby` ou texto auxiliar |
| Emoji no `h1` | Ícone decorativo com `aria-hidden` |
| Checkbox `form-checkbox` | Garantir estilo Tailwind v4 ou componente acessível |
| Contraste do anel do último número | Validar WCAG; reforçar com padrão além de cor |
| Sem landmarks de skip | Link “Ir para a grade” / “Ir para controles” |
| Foco em modais | Trap de foco + retorno ao trigger |
| Anúncio de sorteio | Combinar live region + áudio (não depender só do som) |

Meta: uso confortável só com teclado e com leitor de tela (NVDA/VoiceOver), com som opcional.

---

## 6. Stack e arquitetura

### 6.1 O que manter

- **Next.js App Router + React 19 + Tailwind 4 + React Compiler** — stack atual é adequada e moderna para um app local.
- **TypeScript strict** — manter.
- **Sem backend** enquanto o produto for sorteador single-device — evita complexidade desnecessária.

### 6.2 Melhorias estruturais

1. **Separar RSC / Client**
   - `layout.tsx` + eventual shell estático no server.
   - Client boundary só em `BingoApp` (estado + áudio).
2. **Camada de domínio**
   - `src/lib/bingo.ts`: `drawNext(state)`, `resetState(prefs)`, `columnFor(n)`, `computeStats(drawn)`.
   - Funções puras → fáceis de testar sem React.
3. **Estado**
   - Validar schema ao carregar (`zod` ou type guard manual).
   - Versão do schema (`version: 1`) para migrações futuras.
   - Preferências de som em chave separada (não resetar com o jogo).
4. **Rotas App Router**
   - `loading.tsx` (skeleton).
   - `error.tsx` (fallback amigável).
   - `not-found.tsx` se surgirem rotas extras.
5. **Dependências opcionais (com critério)**
   - `zod` — validação de persistência (baixo custo).
   - Nada de UI kit pesado no curto prazo; se crescer, preferir primitives leves (ex. Radix só para Dialog) ou modal próprio.
   - Evitar Framer Motion só por estética; CSS transitions bastam na escala atual.
6. **Config de produto**
   - Ampliar `config.ts`: paths de áudio, textos UI, versão do schema, feature flags locais (`enableTtsFallback`, etc.).

### 6.3 O que não adicionar agora (neste escopo)

- WebSockets, PartyKit, Supabase Realtime, auth, banco.
- PWA completa (pode ser fase posterior: “instalar” + offline dos áudios).
- i18n multi-idioma completo (hoje basta PT-BR consistente).

### 6.4 Evolução de stack sugerida (fases)

| Fase | Mudança |
|------|---------|
| Agora | Extrair domínio + hook + componentes; zod/guards; metadata PT |
| Depois | Modal acessível; módulo de áudio; skeleton de hidratação |
| Opcional | PWA offline; TTS fallback; análise de bundle (`@next/bundle-analyzer`) |

---

## 7. Desempenho

### 7.1 Situação

Na escala atual (75 células, zero rede de jogo), o app é **leve**. Os riscos reais são de **áudio/assets**, **hidratação** e **higiene de render**, não virtualização.

### 7.2 Achados

| Item | Avaliação |
|------|-----------|
| Página 100% `"use client"` | Perde SSR do shell; impacto pequeno, mas fácil de melhorar |
| `.sort()` no render | Bug + trabalho extra; usar `[...arr].sort()` ou `useMemo` |
| `includes` em 75 células | O(n²) irrelevante com n=75; `Set` melhora clareza |
| `useCallback(..., [gameState])` | Recria a cada sorteio; preferir updates funcionais |
| Persistência a cada change | Aceitável; evitar save no primeiro paint pós-load |
| 75 WAV atuais em `public/audio/` | Peso/latência sem compressão/preload; migrar para MP3 quando possível |
| Virtualização | **Desnecessária** para a grade atual |

### 7.3 Recomendações

1. **Corrigir mutação** — nunca ordenar o array do estado in-place no JSX.
2. **`drawnSet = useMemo(() => new Set(drawnNumbers), [drawnNumbers])`** para lookups O(1) e código mais claro.
3. **Lista ordenada memoizada** — `sortedDrawn = useMemo(() => [...drawn].sort(...), [drawn])`.
4. **Updates funcionais** em `drawNumber`/`resetGame` para não fechar sobre `gameState` inteiro.
5. **Áudio** — preload + formato comprimido (ver seção 3); headers de cache longos em `public/audio` (imutáveis por hash ou `Cache-Control` no host).
6. **Split client** — menos JS no first paint do shell.
7. **Medir** — `npm run build` + analisar First Load JS; Lighthouse em mobile (foco em LCP do último número / layout).
8. **`content-visibility` / contain** nas fileiras B–O só se profiling mostrar custo (improvável).

---

## 8. Persistência e robustez de estado

### 8.1 Problemas

- `JSON.parse` castado para `BingoState` sem checagem.
- Abas múltiplas: última escrita no `localStorage` ganha (dois sorteios independentes).
- Load previous sem distinguir “não existe” de “estado inicial”.
- Preferência de som acoplada ao estado do jogo.

### 8.2 Recomendações

1. **Type guard / zod**:
   - Arrays de números 1–75 únicos.
   - `remaining ∪ drawn = {1..75}` e interseção vazia.
   - Se inválido → estado inicial + log/aviso.
2. **Separar `BingoGameState` e `BingoPreferences`**.
3. **`hasPreviousGame(): boolean`** para a UI.
4. **Evento `storage`** — opcional: sincronizar preferências entre abas; para o jogo, documentar “uma aba por sessão” ou last-write-wins consciente.
5. **Exportar / importar JSON** — backup manual do jogo (útil para apresentadores).

---

## 9. Qualidade: testes, CI, documentação

### 9.1 Testes (proposto)

| Tipo | Ferramenta sugerida | O que cobrir |
|------|---------------------|--------------|
| Unit | Vitest | `drawNext`, stats, validação de schema, colunas |
| Component | Vitest + Testing Library | botão Sortear, mute, fim de jogo, modal |
| E2E (opcional) | Playwright | fluxo completo: sortear → persistir → reload |

Priorizar **funções puras do domínio** antes de testes de UI.

### 9.2 CI

Pipeline mínimo (GitHub Actions ou equivalente):

1. `npm ci`
2. `npm run lint`
3. `npm run test` (quando existir)
4. `npm run build`
5. (Opcional) checagem de presença dos áudios

### 9.3 Scripts a adicionar em `package.json`

- `test`, `test:watch`
- `typecheck` (`tsc --noEmit`)
- `check:audio` (script node que valida `public/audio`)

### 9.4 Documentação de produto

Substituir o README template por:

1. O que o app faz (sorteador local 1–75).
2. Como rodar (`npm install`, `npm run dev`).
3. Áudios: já em `public/audio/{1..75}.wav`; como substituir/gerar e plano de migração para MP3.
4. Comportamento de `localStorage` e “jogo anterior”.
5. Atalhos de teclado (quando existirem).

Este arquivo (`docs/melhorias.md`) é o roadmap; o README é a porta de entrada operacional.

---

## 10. Bugs e correções rápidas (quick wins)

Itens de alto retorno e baixo esforço, ordenados:

1. ~~**Corrigir `.sort()` mutável**~~ **Feito** (toggle ordem sem mutar estado).
2. ~~**`lang="pt-BR"`** + metadata~~ **Feito**.
3. ~~**Confirmações em português**~~ **Feito** (`ConfirmModal`).
4. ~~**Preservar `soundEnabled` no reset**~~ **Feito**.
5. ~~**Aplicar fonte Geist no `body`**~~ **Feito**.
6. ~~**Desabilitar / avisar “Carregar Anterior”**~~ **Feito**.
7. ~~**Banner de fim de jogo**~~ **Feito**.
8. ~~**Feedback se áudio falhar**~~ **Feito** (toast).
9. **Remover `audio/` duplicada na raiz** e SVGs de template não usados em `public/`.
10. **Atualizar README** com instruções reais (incluir nota sobre `public/audio/`).

---

## 11. Roadmap priorizado

### Fase 0 — Estabilizar (1–3 dias)

- Quick wins da seção 10.
- ~~Incluir áudios~~ **Feito** (`public/audio/`); documentar no README e remover cópia duplicada em `audio/` na raiz.
- Validação mínima ao carregar estado.
- README de produto.

**Critério de pronto:** clone limpo → `npm run dev` → sortear com som (ou mensagem clara se áudio ausente); reload restaura jogo; sem mutação de estado no render.

### Fase 1 — UX e acessibilidade (3–7 dias)

- ~~Extrair componentes + hook `useBingoGame` + domínio puro.~~ **Feito**
- ~~Skeleton de hidratação.~~ **Feito**
- ~~Modal acessível (reset / carregar).~~ **Feito**
- ~~`aria-live`, teclado, `lang`, fim de jogo.~~ **Feito** (base)
- ~~Layout mobile com Sortear sticky.~~ **Feito**
- Pendências leves: favicon próprio, `loading.tsx`/`error.tsx` de rota, trap de foco mais completo no modal.

**Critério de pronto:** fluxo completo só de teclado; sem flash confuso; confirmações estilizadas em PT. — **atingido na base**

### Fase 2 — Áudio profissional (2–5 dias)

- ~~Módulo de áudio com stop/overlap, volume, preload pós-gesto.~~ **Feito**
- ~~Checagem de assets.~~ **Feito** (`check:audio`)
- ~~Fallback TTS opcional.~~ **Feito**
- ~~Preferências de som desacopladas do reset.~~ **Feito**
- Pendente: rodar `npm run audio:mp3` (precisa ffmpeg) e opcionalmente remover WAVs.

**Critério de pronto:** anúncio confiável em Chrome/Firefox/Safari desktop e mobile; falha de arquivo visível e recuperável. — **atingido com WAV; MP3 pendente**

### Fase 3 — Qualidade e operação (2–4 dias)

- Vitest no domínio + alguns testes de UI.
- CI (lint, test, build).
- `error.tsx` / `loading.tsx`.
- Export/import de estado (opcional).

**Critério de pronto:** PR quebrada falha no CI; regras de bingo cobertas por testes.

### Fase 4 — Polimento (contínuo)

- Tokens visuais unificados; limpeza do CSS legado.
- Microinterações com `prefers-reduced-motion`.
- Lighthouse mobile; cache de áudio.
- PWA offline (opcional, se uso em eventos sem rede estável).

---

## 12. Matriz de prioridade (impacto × esforço)

| ID | Melhoria | Impacto | Esforço | Fase |
|----|----------|---------|---------|------|
| A1 | Assets de áudio + feedback de falha | Crítico | Médio | 0 — feito (falta só MP3) |
| A2 | Fix `.sort()` no estado | Alto | Baixo | 0 — feito |
| A3 | Metadata + `lang` + README | Alto | Baixo | 0 — metadata/`lang` feitos; README pendente |
| A4 | Validação de `localStorage` | Alto | Baixo | 0 — type guard básico feito |
| A5 | Preservar mute no reset | Médio | Baixo | 0 — feito |
| B1 | Hidratação sem flash | Alto | Baixo | 1 — feito |
| B2 | Modal no lugar de `confirm` | Alto | Médio | 1 — feito |
| B3 | Extrair componentes + domínio | Alto | Médio | 1 — feito |
| B4 | A11y (`aria-live`, teclado) | Alto | Médio | 1 — feito (base) |
| B5 | Mobile sticky + células fluidas | Médio | Médio | 1 — feito |
| B6 | Banner fim de jogo | Médio | Baixo | 1 — feito |
| C1 | Módulo áudio (overlap, volume, preload) | Alto | Médio | 2 |
| C2 | Compressão MP3 / checklist assets | Médio | Médio | 2 |
| C3 | Fallback TTS | Médio | Médio | 2 |
| D1 | Testes unitários do domínio | Alto | Médio | 3 |
| D2 | CI lint/test/build | Alto | Baixo | 3 |
| D3 | Export/import JSON | Baixo | Baixo | 3 |
| E1 | Tokens / limpar CSS Streamlit | Médio | Médio | 4 |
| E2 | PWA offline | Médio | Alto | 4 |

---

## 13. Riscos e decisões conscientes

1. **Nome “Online”** — o produto atual é local; o README deve deixar isso explícito para não criar expectativa de multiplayer.
2. **Áudios no Git** — 75 WAV já estão em `public/audio/` (provisório); preferir MP3 e/ou LFS / script de download para não inflar o histórico.
3. **PWA** — só vale se o uso real for em salões/eventos com rede instável.
4. **TTS** — vozes variam por SO/browser; tratar como fallback, não voz principal.
5. **Não over-engineer** — React Compiler já ajuda; evitar `useMemo`/`useCallback` espalhados sem necessidade após extrair domínio puro.
6. **Uma aba** — sync multi-aba do sorteio é edge case; documentar em vez de sincronizar cedo demais.

---

## 14. Referência rápida de arquivos a tocar (quando implementar)

| Arquivo | Mudanças típicas |
|---------|------------------|
| `src/app/page.tsx` | Enxugar → composição de componentes |
| `src/app/layout.tsx` | `lang`, metadata, fontes no body |
| `src/app/globals.css` | Tokens; remover legado morto; Geist |
| `src/lib/state.ts` | Schema, prefs separadas, `hasPrevious` |
| `src/lib/config.ts` | Paths de áudio, flags |
| `src/lib/bingo.ts` | **Novo** — regras puras |
| `src/lib/audio.ts` | **Novo** — playback |
| `src/hooks/useBingoGame.ts` | **Novo** — orquestração React |
| `src/components/*` | **Novo** — Board, Controls, Modal, etc. |
| `public/audio/` | Assets 1–75 (já presentes; evoluir formato/checklist) |
| `audio/` (raiz) | Duplicata a remover — Next só serve `public/` |
| `README.md` | Documentação real |
| `package.json` | scripts test/typecheck/check:audio |

---

## 15. Conclusão

O sorteador já entrega o núcleo do valor (sortear, marcar, persistir, anunciar). Os assets de áudio já estão no repositório; o caminho para um produto confiável em eventos e uso diário é, nesta ordem:

1. **Tornar o som e a persistência confiáveis** (feedback de falha, anti-overlap, validação de estado)  
2. **Corrigir bugs e identidade básica (idioma, metadata, UI sem flash)**  
3. **Organizar o código (domínio + componentes) para testar e evoluir**  
4. **Fechar acessibilidade e mobile**  
5. **Automatizar qualidade (testes + CI)**  
6. **Polir áudio e visual sem inflar a stack** (MP3, preload, tokens)

Este documento deve ser atualizado quando itens forem concluídos (marcar na matriz da seção 12) ou quando o escopo do produto mudar (ex.: cartelas locais, PWA, multiplayer).
)