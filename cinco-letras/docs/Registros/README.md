# Registro de todo trajeto do Prompt

 Dia 01 — Levantamento de escopo e arquitetura

- *Ferramenta: Claude
- *Técnica: zero-shot com contexto (enviamos o PDF do projeto como referência)
- *Prompt (resumo): "Leia este PDF do projeto. Precisamos de um back-end, o professor gosta de jogos. Sugira um jogo simples, mas que atenda todos os requisitos. Pois temos pouco tempo de entrega"
- **Resposta da IA:** sugeriu um jogo de adivinhar palavras de 5 letras, com a palavra secreta só no servidor (evita trapaça), arquitetura em camadas (domínio, serviço, repositório, rotas) e back-end sem dependências usando o módulo `http` do Node.
- **Auditoria da equipe:**
  - Conferimos que `node:test`(ferramenta dentro do node.js para escrever e rodar testes) e `fetch`(Requisita HTTP) existem nativamente no Node 20+ (por mais que meu notebook roda o note numa versão mais leve).
  - Avaliamos a sugestão de guardar o ranking em memória: é simples, mas zera quando o servidor reinicia. Aceitamos e documentamos como limitação.

 Dia 02 — Teste da função `evaluateGuess` (letras repetidas)

O jogo em si sempre dava erro ao repetir a letra, como se não fosse repetido
- **Técnica:** few-shot (demos exemplos de entrada/saída esperada)
- **Prompt (resumo):** "Escreva testes para evaluateGuess. Exemplo: resposta CARRO, tentativa RARAS → [amarelo, verde, verde, cinza, cinza]."
- **Resposta da IA:** gerou os testes, incluindo um caso "OCARR deve ser tudo amarelo".
- **Auditoria da equipe:** o teste **falhou**. Analisando, vimos que o erro era do teste, não da função: em `OCARR` o 4º R coincide com o 4º R de `CARRO`, então ele é verde. Trocamos por `ROCAR`. **Lição:** a IA também erra em testes — sempre rodar e entender por que falhou.

Dia 03 - Testando o Jogo 5 letras

O jogo roda perfeitamente, diante dos requisitos, porém optei por adicionar algo mais vivo e divertido aos olhos do professor

Dia 04 - Adição dos breves detalhes

Adicionei certas brincadeiras, para mim, deixa o jogo bem mais divertido e quebra o clima um pouco
