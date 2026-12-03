PEQUENAS PARTES | VELAS AROMÁTICAS

Loja virtual com catálogo de 28 produtos, carrinho e pedidos enviados pelo WhatsApp.

SITE
https://pequenopassos.github.io/Pequenospassos/

FLUXO DE PEDIDOS
A cliente escolhe os produtos, informa seus dados, o pedido é registrado no Supabase e o site abre uma conversa com o WhatsApp comercial da loja com o resumo e total. A responsável combina o pagamento via Pix (chave/QR Code) ou envia link de cartão manualmente.

PAINEL ADMINISTRATIVO
https://pequenopassos.github.io/Pequenospassos/admin.html
Login com usuário do Supabase Auth que tenha perfil role='admin'. O painel lista pedidos, valores, itens e permite atualizar status.

CONFIGURAÇÃO PENDENTE
1. Executar supabase/manual_orders.sql no SQL Editor do Supabase.
2. Confirmar que a conta administrativa existe em Authentication e possui linha correspondente em profiles com role='admin'.
3. Testar um pedido completo e o acesso ao painel antes de divulgar a loja.

IMPORTANTE
O pagamento não é processado automaticamente. A loja confirma manualmente o recebimento do Pix ou do link de cartão e atualiza o status no painel. O estoque está inicializado em zero no catálogo e ainda precisa ser configurado conforme os produtos disponíveis ou feitos sob encomenda.

WhatsApp comercial configurado: 84 8865-1618 (558488651618).