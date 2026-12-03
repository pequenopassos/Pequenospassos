# Pequenas Partes — pedidos via WhatsApp e painel administrativo

O checkout automático do Mercado Pago foi substituído por pedidos manuais: a cliente envia o pedido pelo WhatsApp, e a loja combina Pix ou link de cartão diretamente com ela.

## 1. Atualizar o banco

No Supabase → SQL Editor, execute o arquivo `supabase/manual_orders.sql`. Ele cria a função que valida os produtos e preços no banco, registra pedidos e itens, e configura políticas para leitura/atualização somente por usuários com perfil `admin`.

O script pressupõe:
- As tabelas `orders`, `order_items` e `profiles` existentes no projeto;
- A tabela `profiles` usa `id` igual ao ID do usuário Auth e `role='admin'` para a conta administrativa;
- O catálogo foi cadastrado com `seed_catalog.sql`.

## 2. Conta administrativa

Acesse Authentication → Users no Supabase e confirme que a conta de acesso ao painel já existe. O painel usa login por e-mail e senha do Supabase Auth. A linha correspondente em `profiles` precisa ter `role = 'admin'`.

## 3. Acessar o painel

Depois de publicar o site, abra `/admin.html`. O painel lista pedidos, itens, total, contato e endereço; permite atualizar o status para aguardando pagamento, pago, em preparação, enviado ou cancelado.

## 4. Fluxo do cliente

A loja registra o pedido pelo RPC `create_manual_order`, que recalcula o total com os preços do banco. Depois abre o WhatsApp comercial com o resumo e o número do pedido. A loja envia a chave/QR Code Pix ou link de cartão manualmente.

O número configurado no site é 84 8865-1618 (link WhatsApp internacional: 558488651618). Confirme o número em um teste real antes de divulgar.

## 5. Atenção antes de abrir vendas

O estoque está inicializado em zero no catálogo e ainda não há baixa automática. Defina estoque real ou confirme que os itens são feitos sob encomenda. O painel não processa pagamentos nem confirma Pix automaticamente: a responsável atualiza o status após conferir o recebimento.
