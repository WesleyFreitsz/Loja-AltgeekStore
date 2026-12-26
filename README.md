# AltGeekStore

Loja de roupa geek de demonstração, com o caminho de compra inteiro: catálogo com filtro na URL, estoque por tamanho, sacola, cupom, checkout, Pix e acompanhamento do pedido. O painel cuida de produtos, estoque, pedidos, cupons, banners e mensagens.

Nada é cobrado nem enviado. Os produtos são desenhos feitos para o projeto, e a loja não pede cartão nem CPF.

A loja é uma cartela de adesivos: a ponta do produto levanta quando o mouse passa, comprar descola o adesivo e ele voa até a sacola. A pilha do topo é uma cena em Three.js, carregada depois da página. Sem WebGL, entra uma versão em imagem.

Feita com Next.js 16, React 19, TypeScript, Prisma, PostgreSQL, Tailwind 4 e Three.js.

Projeto de portfólio, sem fins comerciais.

## Uma decisão que vale contar

O navegador nunca diz quanto custa. A sacola guarda só o tamanho escolhido e a quantidade. Na hora do pedido, o servidor relê preço, cupom e estoque e faz tudo numa transação:

1. Baixa o estoque com um `UPDATE` que só funciona se ainda houver peça suficiente. Se duas pessoas disputam a última unidade, uma compra e a outra recebe o aviso de que acabou.
2. Grava o pedido com nome, tamanho e preço daquele momento.

A cobrança só é criada depois que a transação termina, para uma API lenta não segurar o estoque travado. Se ela falhar, o pedido continua reservado por 30 minutos e dá para gerar o Pix de novo.

O botão "Simular pagamento" passa pela mesma função que trata o webhook da Asaas. Cada evento é gravado uma vez só, o valor precisa bater com o do pedido e a mudança de situação precisa ser válida. O código está em `src/server/orders.ts` e `src/server/payments/events.ts`.

## Como rodar

Precisa de Node 22.12 ou mais novo. Não precisa instalar Postgres nem Docker: `npm run db` sobe um banco local com PGlite.

```bash
npm install
cp .env.example .env
npm run db
```

Com o banco no ar, em outro terminal:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

A loja abre em http://localhost:3103.

Para entrar no painel, preencha `ADMIN_EMAIL` e `ADMIN_PASSWORD` no `.env`, rode `npm run admin:create` e faça login. O painel fica em `/admin`.

Para conferir o código: `npm test`, `npm run lint` e `npm run typecheck`. Os testes sobem o próprio banco em memória. Para usar outro Postgres, já migrado e que possa ser apagado, informe `TEST_DATABASE_URL`.

## Variáveis de ambiente

| Variável | Para que serve |
|---|---|
| `DATABASE_URL` | Endereço do Postgres. Sem ela o app não sobe. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Usadas só por `npm run admin:create`. A senha precisa de 12 caracteres ou mais. |
| `ASAAS_API_KEY`, `ASAAS_CUSTOMER_ID`, `ASAAS_WEBHOOK_TOKEN` | Pix pelo sandbox da Asaas. Preencha as três ou deixe em branco para usar o pagamento simulado. |

O webhook da Asaas aponta para `/api/webhooks/asaas`.

Em produção, `npm run build` aplica as migrações e não cria dado nenhum. O seed se recusa a rodar com `NODE_ENV=production`.

## Limites conhecidos

- A integração com a Asaas só fala com o sandbox e ainda não foi testada com uma chave de verdade.
- Pedido vencido é fechado quando alguém consulta a loja ou um pedido. Não há tarefa agendada.
- Um Pix pago depois do vencimento não reabre o pedido. O aviso fica registrado no painel como ignorado.
- O PGlite atende uma transação por vez. A disputa pela última unidade só é testada com concorrência real no CI, que usa Postgres.
- O limite de tentativas de login por IP confia no cabeçalho `x-forwarded-for`, então precisa de um proxy que o preencha. O limite por e-mail não depende disso.
- O catálogo mostra até 60 produtos, sem paginação.
- As ilustrações de produto e banner são escolhidas de uma lista. Não há envio de imagem.
- O reflexo holográfico segue o mouse no computador e a inclinação no Android. No iPhone fica parado, porque o iOS só libera o sensor depois de um pedido de permissão.
