# Pokédex Ultra

Pokédex web focada em **profundidade de dados** e **ferramentas de análise** — além de listar Pokémon, ela ajuda a comparar stats, filtrar o catálogo inteiro e entender matchups, evoluções e movesets com clareza. Funciona como PWA instalável e offline.

Tem também um **modo Pokémon Champions**: tier list, builds, times e tudo o que mais se usa nos torneios da temporada atual, com um montador para criar os seus times.

E tem cara de **Pokédex de verdade**: são quatro aparelhos para escolher (Kanto, Sinnoh, Rotom e Ultra). O app começa fechado, abre com um toque, animação e som, e uma voz lê a descrição do Pokémon em português, inglês ou japonês. A interface está em **inglês** (padrão), **português do Brasil** ou **japonês**.

Dados via [PokéAPI](https://pokeapi.co/), [Limitless](https://play.limitlesstcg.com), [Pokémon Champions Battle Data](https://championsbattledata.com) e [Pokémon Showdown](https://pokemonshowdown.com).

## Baixar

**[⬇ Baixar o app para Android](https://github.com/Bruno-Piter/pokedex-ultra/releases/latest/download/pokedex-ultra.apk)** — sempre a versão mais nova.

- Precisa do **Android 11 ou mais novo**.
- Abra o arquivo baixado. O Android vai avisar que o navegador não pode instalar apps: toque em **Configurações**, ligue **Permitir desta fonte**, volte e toque em **Instalar**. Em celulares Samsung, se o **Bloqueador automático** impedir, desligue-o durante a instalação (Configurações > Segurança e privacidade).
- O conteúdo se atualiza sozinho. Só é preciso baixar de novo quando as novidades avisarem; instale por cima, sem desinstalar, e seus favoritos e times continuam lá.
- **No iPhone ou no computador**, use o site: [pokedex-ultra-gamma.vercel.app](https://pokedex-ultra-gamma.vercel.app).

## Preview

**Catálogo** — cards coloridos pelo tipo ou tabela de stats, com filtros por geração, tipo, golpes e ordenação por stats.

![Catálogo em cards, filtrado pelo tipo Dragon](docs/screenshots/catalogo-filtros.png)

**Página de detalhe** — radar, barras de base stats e faixas min/máx por nível com naturezas.

![Página de detalhe do Garchomp com radar, barras e tabela de stats por nível](docs/screenshots/detalhe-stats.png)

**Pokémon Champions** — o que está em alta na regulamentação atual e a tier list calculada com resultados de torneios.

![Página inicial do modo Champions, com o pódio dos Pokémon mais usados](docs/screenshots/champions.png)

![Tier list de Doubles do modo Champions](docs/screenshots/champions-tier-list.png)

## Por que é mais completa

| Área | O que entrega |
|---|---|
| **Catálogo** | ~1.350 Pokémon e formas numa lista virtualizada (rolagem fluida até o fim), em cards ou numa tabela com stats, BST, tipos e habilidades na mesma linha |
| **Filtros** | Tipo (até 2), geração, golpes (até 4, combobox com busca), formas alternativas e ordenação por número, nome, altura, peso ou stats (média de vários) |
| **Busca** | Nome, nome oficial ou número (`Ctrl/⌘+K`), palavras em qualquer ordem ("mega x") |
| **Detalhe** | Hero com arte, Shiny, anterior/próximo (botões, setas do teclado ou swipe) e abas Overview, Stats, Moves e Evolution |
| **Stats** | Barras e radar animados, faixas min/máx por nível (50–200) e natureza |
| **Type defenses** | Fraquezas, resistências e imunidades agrupadas |
| **Moves** | Por jogo (DLCs incluídos), busca, filtro por categoria, quem o golpe atinge, TM/HM/TR corretos, valores da época e, ao tocar, o efeito em números e em detalhes |
| **Evolução** | Condições atuais legíveis, evoluções regionais (Alolan Raichu…) e Megas/Gigantamax/formas |
| **Pokédex** | Quatro aparelhos (Kanto, Sinnoh, Rotom e Ultra) com abertura, som, moldura e cores próprias |
| **Voz** | Descrição dos 1.025 Pokémon em português, inglês e japonês: três botões na página, em qualquer idioma da interface, com legenda que acompanha a fala |
| **Sprites** | Arte oficial ou pixel art |
| **Favoritos** | Coração na página do Pokémon (formas e megas contam em separado) e botão no topo do catálogo para ver só eles |
| **Backup** | Favoritos e times em um arquivo, para guardar ou levar para outro aparelho; restaurar soma ao que já existe |
| **Novidades** | O que mudou no app, ao entrar e sempre que quiser em Configurações |
| **Idioma** | Inglês, português do Brasil ou japonês, incluindo as descrições de golpes, itens e habilidades. Em português os nomes ficam em inglês, como nos jogos; em japonês são os oficiais do Japão, e a busca aceita katakana, hiragana e inglês |

## Modo Pokémon Champions

| Tela | O que mostra |
|---|---|
| **Início** | Regulamentação atual, mais usados, melhores win rates, quem está subindo, megas e itens populares |
| **Pokémon** | Quem está no jogo, com busca, tipo, megas e ordenação por uso, win rate, velocidade ou stats |
| **Página do Pokémon** | Stats no nível 50, meta builds, golpes, itens, habilidades, naturezas e stat points mais usados (torneios e ranqueado), moveset, melhores counters, parceiros e melhores times |
| **Tier List** | Doubles e Megas por win rate em torneios; Singles por popularidade no ranqueado (o jogo não divulga win rate) |
| **Teams** | Melhores times, duplas e trios da temporada, e os seus times |
| **Montador de times** | Até seis Pokémon com item, golpes, habilidade, natureza e stat points, com os stats finais calculados na hora |
| **Data** | Golpes (com filtro por alvo), itens, habilidades, efeitos de batalha (com o que mudou no Champions) e tabela de tipos |

Tocar em um golpe, item ou habilidade abre uma folha com a descrição, os efeitos em números ("Ataque +2 · 2×"), as regras em detalhes, o clima, terreno ou condição envolvidos e quem mais o usa.

## Funcionalidades em destaque

- Filtros e posição da lista preservados ao abrir um Pokémon e voltar, sem tela vazia no caminho; a lista e os favoritos guardam cada um a sua posição
- Barra de rolagem própria, com uma Poké Ball nas cores de cada aparelho (no PC, dá para arrastar)
- Transição "morph" do sprite da lista para o detalhe (View Transitions)
- Habilidades com descrição no hover (lista) e inline (detalhe)
- Offline: catálogo, golpes, modo Champions, Pokémon já visitados e vozes já ouvidas funcionam sem rede
- Trocar de Pokédex fecha o aparelho atual e abre o novo, com o som dele
- Tocar na lente (a bolinha azul da Kanto e a equivalente em cada aparelho) fecha a Pokédex; outro toque abre
- Tema, idioma, sprites, som, backup e novidades ficam em Configurações, na engrenagem
- Favoritos e times ficam salvos no próprio aparelho, sem conta, e podem ser salvos em um arquivo e restaurados em outro
- Quando há algo novo, uma tela de novidades aparece antes do app; um toque sai dela
- Respeita "reduzir movimento": as aberturas viram um fade

## Stack

Next.js 16 · React 19 · TypeScript · TanStack Query · TanStack Virtual · Tailwind CSS 4 · Base UI (shadcn) · Framer Motion · Serwist · PokéAPI

## Como rodar

Requisitos: **Node.js 20+** e **npm**.

```bash
git clone https://github.com/Bruno-Piter/pokedex-ultra.git
cd pokedex-ultra
npm install
npm run dev   # na primeira vez gera public/data (~30 s)
```

Abra [http://localhost:3000](http://localhost:3000).

```bash
npm run build         # produção (gera/reaproveita os dados antes)
npm run start         # servir build
npm run lint          # ESLint
npm run typecheck     # TypeScript
npm test              # Vitest
npm run data:build    # gera public/data (usa cache de até 7 dias)
npm run data:refresh  # força nova geração a partir da PokéAPI
npm run champions:build  # atualiza data/champions (~20 min na primeira vez)
npm run details       # atualiza data/details e lista o que falta traduzir
npm run icons         # regera favicon e ícones (PWA e Android)
npm run sounds        # regera os sons de abertura (precisa do ffmpeg)
```

## Dados e performance

A PokéAPI é consultada **no build**, não no navegador, para tudo o que é estático:

- `scripts/build-data.mjs` gera `public/data/catalog.json` (Pokémon, formas, nomes oficiais, stats, habilidades com descrição, golpes aprendíveis), `moves.json` (todos os golpes, TM/HM/TR por jogo, valores antigos), `pt.json` e `ja.json` (descrições traduzidas e, em japonês, os nomes), `details-en.json`, `details-pt.json` e `details-ja.json` (descrições detalhadas), `details-moves.json` (alvo e efeitos de cada golpe), `voice-pt.json`, `voice-en.json` e `voice-ja.json` (o que a voz diz) e `manifest.json` (hash de versão).
- O resultado fica em `.next/cache/pokedex-data` por 7 dias — a Vercel preserva essa pasta, então os builds seguintes não chamam a PokéAPI.
- O cliente baixa os arquivos com `?v=<hash>`; o Service Worker guarda cache-first e só baixa de novo quando os dados mudam.
- No detalhe, só learnset, species e cadeia evolutiva vêm da PokéAPI (uma requisição cada, em paralelo, com timeout e retry).

### Pokémon Champions

- `scripts/champions/` junta o que existe no jogo (Pokémon Showdown) com os resultados de torneios com 16+ jogadores (Limitless) e gera `data/champions/`: `dex.json`, `meta.json`, `teams.json`, `version.json` e `roster.json`. Uma cópia vai junto com o app.
- **Atualização automática:** nos dias 1 e 16, entre 6h e 7h de Brasília, o cron da Vercel (`vercel.json`) chama `/api/cron/champions`, que pede um deploy novo. O build coleta os dados (`scripts/champions/refresh.mjs`); os outros deploys só reaproveitam a cópia mais nova. Se a fonte estiver fora do ar, o deploy sai com a cópia anterior.
- **Para a atualização funcionar**, o projeto na Vercel precisa de um Deploy Hook do branch `main` e de duas variáveis de produção: `DEPLOY_HOOK_URL` (o endereço do hook) e `CRON_SECRET` (uma senha qualquer, longa).
- **Tiers:** limite inferior de Wilson (90%) do win rate, entre quem aparece em pelo menos 6% dos times (1% para megas), com cortes por desvio padrão.
- **Counters:** `src/features/champions/utils/counters.ts` compara os golpes que cada um mais usa, tipos, habilidades e Velocidade, e soma o resultado das partidas dos 80 maiores torneios. O resultado pesa pouco quando há poucas partidas, porque cada time tem seis Pokémon. O "esperado" vem da taxa de vitória normal dos dois. Pares com menos de 100 partidas ficam só com a análise.
- **Ranqueado:** vem do Battle Data ao abrir um Pokémon. As regras deles permitem o uso com crédito, mas não a republicação; por isso nada disso é salvo no repositório.

## Idiomas

- As páginas são geradas em inglês e trocam de idioma no navegador. A escolha fica no aparelho e funciona offline.
- **Textos da interface:** cada componente guarda os seus com `defineText({ en, pt, ja })`, e o TypeScript acusa a tradução que faltar. Números e datas passam por `src/lib/i18n/format.ts`.
- **Descrições de golpes, itens e habilidades:** `data/i18n/pt.json` e `data/i18n/ja.json` ligam o texto em inglês à tradução. Um texto novo que ainda não esteja lá aparece em inglês, e `npm test` lista os do Champions que faltam.
- **Descrições detalhadas:** `npm run details` lê os textos do Pokémon Showdown e grava `data/details/en.json` e `moves.json`. As traduções ficam em `data/details/pt.json` e `ja.json`, frase por frase, e são escritas à mão; o script e `npm test` acusam as que faltarem. As notas dos itens são próprias, em `scripts/details/items.mjs`.
- **Nomes em japonês:** `data/i18n/ja-names.json`, gerado por `node scripts/i18n/ja-names.mjs` com as tabelas da PokéAPI. Rode de novo quando chegarem Pokémon ou golpes novos; o que ainda não tem nome oficial aparece em inglês.

## As Pokédex

- **Abertura** (`src/components/launch/`, `src/app/styles/dex.css`): desenhos em SVG e CSS 3D que aparecem antes do JavaScript, enquanto o app carrega por baixo. Só no app instalado, uma vez por sessão; escolher uma Pokédex em Configurações mostra a abertura em qualquer navegador.
- **Aparelho** (`src/components/layout/dex-shell.tsx`, `src/app/styles/shell.css`): o app roda dentro da tela de cada um.
- **Cores** (`src/app/styles/themes.css`): cada aparelho tem as suas. O padrão é a Kanto (`DEFAULT_THEME`, em `src/lib/theme.ts`).
- **Sons** (`scripts/sounds/`): sintetizados do zero por código, sem áudio do anime ou dos jogos.

### Voz

- **Textos:** `data/voice/pt.json`, `en.json` e `ja.json`, originais, escritos para este projeto. `say` é o nome escrito do jeito que se fala; `read` é o texto inteiro escrito assim, quando a voz erra a leitura.
- **Áudio:** `scripts/voice/generate.py` usa o [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0) para gerar um MP3 por espécie em cada idioma. Eles ficam no branch `voice`, que não gera deploy, nas pastas `rotom` (português), `rotom-en` e `rotom-ja`. O app acrescenta o efeito de aparelho ao tocar.
- **Para corrigir um nome ou um texto:** mude a linha no JSON, rode o script (ele só regrava o que mudou) e envie o MP3 para o branch `voice`.

```bash
python -m venv .voice/venv
.voice/venv/Scripts/pip install kokoro-onnx praat-parselmouth misaki fugashi jaconv mojimoji pyopenjtalk-plus unidic-lite
# em .voice/models: kokoro-v1.0.onnx e voices-v1.0.bin, das releases do kokoro-onnx
.voice/venv/Scripts/python scripts/voice/generate.py         # os três idiomas, em .voice/out
.voice/venv/Scripts/python scripts/voice/generate.py en ja   # só os escolhidos
```

## Novidades

- **Conteúdo:** `data/news.json`, com id, data e texto nos três idiomas, do mais novo para o mais antigo. `npm test` acusa tradução faltando, id repetido, data inválida ou ordem errada.
- **Ao entrar** (`src/lib/launch.ts`, `src/components/launch/news-screen.tsx`): aparece antes do JavaScript, na primeira vez e quando há algo que a pessoa ainda não viu. Mostra os últimos 30 dias ou, se não houver nada, as cinco mais recentes. Só conta como vista depois do toque que sai.
- **Em Configurações:** a lista completa.

## Backup

`src/features/backup/` grava os favoritos e os times em um JSON com a versão do formato. Restaurar só acrescenta: um time que mudou desde o backup entra como cópia, e um arquivo inválido não altera nada. No navegador é um download comum; no app Android, o sistema pergunta onde salvar e qual arquivo abrir, sem permissão de armazenamento (a partir da versão 1.1).

## App Android

`android/` é uma casca em Java que abre o site em tela cheia, sem a barra de Wi-Fi e bateria e sem o modo escuro do celular por cima das cores. As mudanças do site chegam sem reinstalar.

```bash
android\build.cmd                  # APK em android/app/build/outputs/apk/release
android\build.cmd assembleDebug    # versão de teste, que abre http://localhost:3000
```

**Para publicar uma versão nova:** aumente `versionCode` e `versionName` em `android/app/build.gradle.kts`, gere o APK, copie `app-release.apk` como `pokedex-ultra.apk` e crie uma release com ele. O nome não pode mudar: o link de download lá em cima procura por ele na release mais nova.

A versão final é assinada com `android/signing/release.jks` e a senha em `android/signing/signing.properties`. Os dois ficam fora do git: guarde uma cópia, porque sem eles não dá para atualizar o app instalado.

## Progressive Web App

Produção usa Serwist (em desenvolvimento o worker fica desligado).

- Cache-first para respostas da PokéAPI, sprites, vozes e dados versionados: Pokémon já visitados funcionam offline.
- Aviso discreto de offline/reconexão; o app não recarrega sozinho quando a rede oscila.
- Ícones com transparência real, maskable e monocromático (ícones temáticos do Android).

**Como instalar:** Chrome/Edge (desktop) pelo ícone na barra; Android pelo menu do navegador (Chrome ou Samsung Internet); iOS Safari via Compartilhar > Adicionar à Tela de Início.

## Estrutura

```
src/
├── app/                   # rotas (App Router), service worker, manifest
│   ├── champions/         # telas do modo Champions
│   ├── api/cron/          # pede a atualização dos dados
│   └── styles/            # temas, aparelhos, animações e aberturas
├── components/            # layout (header, navegação, busca), aberturas e novidades, marca, feedback e ui/
├── features/backup/       # salva e restaura favoritos e times
├── features/champions/    # modo Champions: telas, estado e cálculos
├── features/pokemon/
│   ├── api/               # PokéAPI + definições de queries
│   ├── components/        # catalog/ (lista), detail/ (detalhe), filters/
│   ├── hooks/ state/      # dados do detalhe, store da lista
│   └── utils/             # filtros, tipos, golpes, evoluções, stats
├── lib/i18n/              # idioma, números e datas
├── lib/data/              # leitura dos dados: catálogo, golpes, Champions e ranqueado
├── lib/voice/             # toca a voz com o efeito de aparelho
└── providers/             # tema, cache, PWA, animação
scripts/build-data.mjs     # gera os dados estáticos
scripts/champions/         # gera e atualiza os dados do Pokémon Champions
scripts/details/           # prepara as descrições detalhadas
scripts/sounds/            # sintetiza os sons de abertura
scripts/i18n/              # busca os nomes em japonês
scripts/voice/             # grava a voz
data/champions/            # cópia dos dados do Champions que vai com o app
data/details/              # descrições detalhadas e efeitos dos golpes
data/i18n/                 # descrições em português e japonês, nomes em japonês
data/news.json             # novidades do app
data/voice/                # o que a Pokédex diz de cada Pokémon
android/                   # app Android
```

## Autor

**Bruno Piter** — [GitHub](https://github.com/Bruno-Piter)

---

Projeto de fã, sem vínculo com Nintendo, Game Freak, Creatures ou The Pokémon Company. Pokémon © Nintendo / Creatures / Game Freak.

Dados: [PokéAPI](https://pokeapi.co/), [Limitless](https://play.limitlesstcg.com), [Pokémon Champions Battle Data](https://championsbattledata.com) e [Pokémon Showdown](https://github.com/smogon/pokemon-showdown) (MIT). Voz: [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0). Ícones de tipo: [partywhale](https://github.com/partywhale/pokemon-type-icons) (MIT).
