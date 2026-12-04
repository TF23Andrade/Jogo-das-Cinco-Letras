# Roteiro da semana (até sexta)

> Este arquivo é para a equipe se organizar. Pode apagar antes da entrega, se quiserem.

O professor reprova "um commit gigante com tudo". Então **não subam a pasta inteira de uma vez**. Cada pessoa sobe a sua parte, na sua branch, por Pull Request.

## Domingo/segunda — Setup (1 pessoa, ~1h)

1. Criar o repositório público `cinco-letras` no GitHub e adicionar todos como colaboradores.
2. Na `main`, subir só a base:

   ```bash
   git init
   git add package.json .gitignore eslint.config.js src/server.js
   git commit -m "chore: configura projeto Node e ESLint"
   git branch -M main
   git remote add origin https://github.com/USUARIO/cinco-letras.git
   git push -u origin main
   ```

3. Em *Settings → Branches*, proteger a `main`: exigir Pull Request e CI passando.

## Segunda/terça — Cada um na sua branch

| Pessoa | Branch | Arquivos | Commit sugerido |
|---|---|---|---|
| 1 | `feature/regras-do-jogo` | `src/domain/`, `src/data/`, `test/wordRules.test.js`, `test/words.test.js` | `feat: adiciona regras de avaliação de palavras` + `test: cobre letras repetidas` |
| 2 | `feature/servico-partida` | `src/services/`, `src/repositories/`, `src/errors/`, `test/gameService.test.js` | `feat: cria serviço de partidas e ranking` |
| 3 | `feature/api-http` | `src/http/`, `src/app.js`, `test/api.test.js` | `feat: expõe rotas da API` + `fix: bloqueia path traversal` |
| 4 | `feature/tabuleiro-teclado` | `public/index.html`, `public/js/board.js`, `public/js/keyboard.js`, `public/js/main.js` | `feat: cria tabuleiro e teclado virtual` |
| 5 | `feature/ranking-visual` | `public/css/`, `public/js/ranking.js`, `public/js/api.js` | `feat: adiciona ranking e layout responsivo` |
| 6 | `ci/pipeline-deploy` | `.github/workflows/`, `render.yaml` | `ci: adiciona lint e testes no GitHub Actions` |

Comandos de cada pessoa:

```bash
git checkout main && git pull
git checkout -b feature/regras-do-jogo
# copiar/escrever os arquivos da sua parte
git add src/domain src/data
git commit -m "feat: adiciona regras de avaliação de palavras"
git add test/wordRules.test.js test/words.test.js
git commit -m "test: cobre letras repetidas na avaliação"
git push -u origin feature/regras-do-jogo
# abrir o Pull Request no GitHub, descrever o que fez, outra pessoa revisa e aprova
```

**Ordem de merge:** 1 → 2 → 3 → 6 → 4 → 5 (as partes de baixo dependem das de cima).

Se forem menos de 6 pessoas, juntem as linhas (ex.: a mesma pessoa faz 1 e 2).

## Quarta — Deploy, refatoração e conflito

1. **Deploy no Render:** *New → Blueprint* → escolher o repositório (ele lê o `render.yaml`). Testar o link no celular.
2. **Refatoração registrada:** cada um faz pelo menos um commit `refactor:` melhorando algo seu (nome de variável, função grande dividida…) e anota o antes/depois em `docs/prompts`.
3. **Resolver um conflito de propósito:** duas pessoas editam a mesma linha do README em branches diferentes, fazem PR e resolvem o conflito. Isso vale ponto em "merge e resolução de conflitos".

## Quinta — Documentação e ensaio da sabatina

1. Tirar print do jogo → salvar como `docs/print.png`.
2. Trocar `USUARIO` e os nomes da equipe no `README.md`; colocar o link real do deploy.
3. Preencher `docs/prompts/README.md` com os prompts reais.
4. **Simulado de sabatina:** um pergunta para o outro (lista abaixo), sem olhar o código.

## Perguntas prováveis da sabatina (e onde está a resposta)

| Pergunta | Onde olhar |
|---|---|
| Por que a palavra secreta fica no servidor? | `gameService.js` → `toPublicView` (só manda `answer` quando acaba) |
| Como funciona a comparação com letras repetidas? | `wordRules.js` → `evaluateGuess` (duas passadas) |
| O que acontece se o servidor cair? | `public/js/api.js` → `catch` do `fetch` mostra mensagem |
| Onde os erros viram status HTTP? | `router.js` → bloco `try/catch` (único lugar) |
| Por que o repositório é separado do serviço? | SRP: se trocar memória por banco, só o repositório muda |
| Como vocês evitam XSS? | `textContent` em vez de `innerHTML` + validação do nome |
| Por que `pickRandom` é um parâmetro? | Injeção de dependência: nos testes passamos uma palavra fixa |
| O que o CI faz? | `.github/workflows/ci.yml`: install → lint → test |
