# Pequenas Partes — loja virtual

## Conteúdo
- Loja responsiva em HTML, CSS e JavaScript.
- Catálogo com 28 produtos e filtros por categoria.
- Carrinho com quantidades e subtotal.
- Formulário conectado à Edge Function de checkout (após publicação/configuração).
- Código de checkout Mercado Pago e webhook em `supabase/functions/`.
- SQL de cadastro do catálogo em `supabase/seed_catalog.sql`.
- Guia de ativação em `supabase/SETUP.md`.

## Publicação
O site está preparado para GitHub Pages. A vitrine e o carrinho funcionam no navegador.

## Situação do pagamento
**O checkout ainda não está ativo para vendas.** O código foi preparado, mas ainda é necessário executar o SQL de catálogo no Supabase, publicar as Edge Functions, cadastrar os Secrets privados e configurar o webhook do Mercado Pago. Siga o passo a passo em `supabase/SETUP.md` e faça compras de teste antes de divulgar.

O estoque foi inicializado em zero como valor provisório e precisa ser ajustado conforme a disponibilidade real. O checkout não calcula frete nem baixa estoque automaticamente.

Nunca coloque `service_role`, Secret key ou token privado do Mercado Pago no frontend ou em mensagens. A chave `sb_publishable_...` é pública e pode permanecer no frontend.
