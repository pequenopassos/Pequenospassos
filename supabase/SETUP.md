# Ativação do checkout — Pequenas Partes

O código do checkout e do webhook já está no repositório. **Ainda não recebe pagamentos** até concluir estes passos no projeto Supabase e na conta Mercado Pago.

## 1. Cadastrar os 28 produtos

1. Abra o projeto Supabase `pequenas-partes`.
2. Entre em **SQL Editor**.
3. Abra o arquivo `supabase/seed_catalog.sql` deste repositório, copie todo o conteúdo e execute.
4. Confira em Table Editor se as três categorias usadas pelo catálogo estão ativas e se `products` tem 28 produtos ativos. Se já existirem categorias com nomes iguais, revise possíveis duplicatas antes de usar o painel administrativo.

O cadastro usa IDs UUID fixos para manter a correspondência entre o catálogo do site e os pedidos. Reexecutar o script atualiza esses mesmos registros. Estoque foi inicializado em zero porque a quantidade disponível ainda precisa ser definida; o checkout não faz baixa automática de estoque nesta versão.

## 2. Publicar as Edge Functions

Com o Supabase CLI instalado e o projeto vinculado:

```bash
supabase link --project-ref wvxkbdiikqyssvrzybao
supabase functions deploy create-checkout
supabase functions deploy mercadopago-webhook
```

O arquivo `supabase/config.toml` já define essas duas funções sem verificação JWT, pois o checkout é iniciado por visitantes e o webhook é chamado pelo Mercado Pago. A função valida os produtos e preços no banco e usa a chave privilegiada apenas no servidor.

## 3. Configurar segredos no Supabase

No Supabase, abra **Project Settings → Edge Functions → Secrets** (ou use o comando CLI). Cadastre:

- `SUPABASE_SERVICE_ROLE_KEY`: chave secreta/service role do projeto. Nunca colocar no site ou enviar pelo chat.
- `MERCADOPAGO_ACCESS_TOKEN`: Access Token privado da aplicação Mercado Pago.
- `MERCADOPAGO_WEBHOOK_SECRET`: chave secreta de assinatura do webhook fornecida pelo Mercado Pago.

A URL do projeto já é disponibilizada como `SUPABASE_URL` no ambiente das Edge Functions. Se não estiver, cadastre também `SUPABASE_URL=https://wvxkbdiikqyssvrzybao.supabase.co`.

## 4. Configurar webhook no Mercado Pago

Na aplicação do Mercado Pago, configure notificações para o evento **Pagamentos** com esta URL:

`https://wvxkbdiikqyssvrzybao.supabase.co/functions/v1/mercadopago-webhook`

Copie a chave secreta de assinatura gerada pelo Mercado Pago para o secret `MERCADOPAGO_WEBHOOK_SECRET`. O webhook valida a assinatura e consulta o pagamento diretamente na API do Mercado Pago antes de atualizar `payments` e `orders`.

## 5. Testar antes de divulgar

- Use credenciais e usuários de teste do Mercado Pago.
- Faça uma compra de teste e confira `orders`, `order_items` e `payments`.
- Teste pagamento aprovado, pendente e recusado.
- Confira os dados de entrega, frete/retirada, política de troca e contato comercial.
- Defina o estoque real dos produtos. O site ainda não calcula frete nem baixa estoque.

**Não divulgue o checkout como ativo antes desses testes.** O site só redirecionará ao Mercado Pago depois que a função estiver publicada e os segredos estiverem configurados.
