# 🟩 Cinco Letras

 Jogo web de adivinhar a palavra secreta de 5 letras em até 6 tentativas, com o uso do react + node.js para auxilio do jogo e o claude como principal influência para a criação, voltado ao trabalho uninassau focado na inteligência artificial

[![CI](https://github.com/USUARIO/cinco-letras/actions/workflows/ci.yml/badge.svg)](https://github.com/USUARIO/cinco-letras/actions)

**🔗 Jogar agora:** https://cinco-letras.onrender.com  <!-- trocar pelo link real do deploy -->

![Print do jogo](docs/print.png)

---

## 1. Visão do produto


| Problema | Jogos de palavras são divertidos e treinam vocabulário, mas nas versões de navegador, o jogador trapaceia (a resposta fica no código da página).

| Solução | A palavra secreta fica *somente no servidor*. O navegador envia a tentativa e recebe de volta apenas as cores de cada letra. |
| Como jogar | Coisa simples, digite uma palavra de 5 letras e aperte ENTER. 🟩 letra certa no lugar certo · 🟨 letra existe em outro lugar · ⬛ letra não existe. |
| Pontuação | 1ª tentativa = 600 pts … 6ª tentativa = 100 pts. Quem vence pode salvar o nome no ranking. Isso se me superar |

## 2. Como rodar localmente

Pré-requisito: [Node.js 20 ou superior](https://nodejs.org). Minha versão é 12.2.3(meu notebook é fraco)

```bash
git clone https://github.com/USUARIO/cinco-letras.git
cd cinco-letras
npm install        # instala só as ferramentas de desenvolvimento (ESLint)
npm start          # abre em http://localhost:3000
```

Outros comandos:

```bash
npm test           # roda os 24 testes automatizados
npm run lint       # verifica a qualidade do código com ESLint
npm run dev        # reinicia o servidor sozinho a cada alteração
```

## 3. Stack

| Camada | Tecnologia | Por quê |
|---|---|---|
| Front-end | HTML, CSS e JavaScript puro (módulos ES) | Foco da disciplina: manipulação do DOM sem framework |
| Back-end | Node.js com o módulo nativo `http` | Zero dependências em produção = menos risco de segurança |
| Testes | `node:test` (nativo do Node) | Não precisa instalar nada |
| Qualidade | ESLint | Padroniza o código e aponta *code smells* |
| CI | GitHub Actions | Roda lint + testes a cada push e Pull Request |
| Deploy | Render (plano gratuito) | Hospeda o servidor Node com front-end junto |

## 4. Arquitetura

```mermaid
flowchart LR
  subgraph Navegador [Front-end · public/js]
    M[main.js<br/>coordena o estado] --> B[board.js<br/>desenha o tabuleiro]
    M --> K[keyboard.js<br/>teclado virtual e físico]
    M --> R[ranking.js<br/>lista do ranking]
    M --> A[api.js<br/>fala com o servidor]
  end

  A -- HTTP/JSON --> RT

  subgraph Servidor [Back-end · src]
    RT[http/router.js<br/>rotas e erros HTTP] --> S[services/gameService.js<br/>regras da partida]
    S --> D[domain/wordRules.js<br/>funções puras do jogo]
    S --> GR[repositories/gameRepository.js<br/>partidas em memória]
    S --> SR[repositories/scoreRepository.js<br/>ranking em memória]
    RT --> ST[http/staticFiles.js<br/>entrega o front-end]
  end
```

### Rotas da API

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| GET | `/api/health` | — | `{ ok: true }` |
| POST | `/api/games` | — | nova partida (sem a resposta) |
| POST | `/api/games/:id/guesses` | `{ "guess": "CARRO" }` | cores de cada letra e status |
| POST | `/api/games/:id/score` | `{ "playerName": "Ana" }` | pontuação salva |
| GET | `/api/scores` | — | top 10 |

## 5. Diagrama de responsabilidades (SRP)

Cada arquivo tem **um único motivo para mudar**:

| Arquivo | Responsabilidade única | Muda quando… |
|---|---|---|
| `src/domain/wordRules.js` | Regras puras: comparar palavras, calcular pontos | a regra do jogo mudar |
| `src/services/gameService.js` | Fluxo da partida (criar, tentar, vencer, salvar) | o fluxo da partida mudar |
| `src/repositories/*.js` | Guardar e buscar dados | trocarmos memória por banco de dados |
| `src/http/router.js` | Traduzir HTTP ⇄ serviço e erros em status | a API mudar |
| `src/http/httpUtils.js` | Ler/enviar JSON com limite de tamanho | o formato de transporte mudar |
| `src/http/staticFiles.js` | Entregar arquivos do front-end com segurança | a forma de servir arquivos mudar |
| `src/errors/AppError.js` | Representar erros esperados com status | surgir um novo tipo de erro |
| `src/app.js` | Montar as peças (injeção de dependências) | adicionarmos uma peça nova |
| `public/js/api.js` | Comunicação com o servidor | a API mudar |
| `public/js/board.js` | Desenhar o tabuleiro | o visual do tabuleiro mudar |
| `public/js/keyboard.js` | Entrada do jogador | o teclado mudar |
| `public/js/ranking.js` | Desenhar o ranking | o visual do ranking mudar |
| `public/js/main.js` | Coordenar estado e componentes | o fluxo da tela mudar |

## 6. Tratamento de erros e segurança

- **Erros esperados** (palavra inválida, partida inexistente, partida encerrada) viram `AppError` com status 400/404/409 e mensagem amigável, que aparece na tela.
- **Erros inesperados** viram 500 com mensagem genérica — o detalhe técnico fica só no log do servidor (não vaza para o usuário).
- **Servidor fora do ar:** `api.js` captura a falha de rede e mostra "Sem conexão com o servidor".
- **OWASP:**
  - *Lógica no cliente:* a resposta só é enviada quando a partida termina; a pontuação é calculada no servidor.
  - *XSS:* o front usa `textContent`, nunca `innerHTML`; nomes do ranking aceitam só letras, números e espaço.
  - *Path traversal:* `staticFiles.js` bloqueia caminhos como `/../../etc/passwd`.
  - *Abuso:* corpo das requisições limitado a 1 KB; partidas expiram em 1 hora.
  - *Segredos:* não há chaves de API no código.

## 7. Testes e CI/CD

- `test/wordRules.test.js` — testes **unitários** das regras (incluindo letras repetidas).
- `test/gameService.test.js` — testes do **fluxo da partida** e das validações.
- `test/api.test.js` — teste de **integração**: sobe o servidor e faz requisições HTTP reais.
- `test/words.test.js` — garante que o banco de palavras está válido.
- `.github/workflows/ci.yml` — a cada push/PR na `main`: instala, roda ESLint e testes. A `main` é protegida: só aceita PR com CI verde.

## 8. Limitações conhecidas e melhorias futuras

- O ranking fica em memória: no plano gratuito do Render o servidor reinicia e o ranking zera. **Melhoria:** trocar `scoreRepository.js` por SQLite/PostgreSQL mantendo os mesmos métodos.
- O jogo aceita qualquer sequência de 5 letras. **Melhoria:** validar contra um dicionário.
- O primeiro acesso no Render pode demorar ~50 s (servidor "acordando").

## 9. Engenharia de prompt (uso de IA)

O registro completo está em [`docs/prompts/`](docs/prompts/README.md): contexto, técnica usada (zero-shot, few-shot, role-prompting), resposta da IA e o que a equipe corrigiu.

## 10. Equipe

| Integrante | GitHub | Responsável por |
|---|---|---|
| Nome 1 | @usuario1 | Regras do jogo (`domain/`) e testes unitários |
| Nome 2 | @usuario2 | Serviço e repositórios (`services/`, `repositories/`) |
| Nome 3 | @usuario3 | Rotas HTTP, erros e segurança (`http/`) |
| Nome 4 | @usuario4 | Front-end: tabuleiro e teclado |
| Nome 5 | @usuario5 | Front-end: ranking, CSS e responsividade |
| Nome 6 | @usuario6 | CI/CD, deploy e documentação |
