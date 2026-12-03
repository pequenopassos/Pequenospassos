# Pequenas Partes — primeira versão visual

## Conteúdo
- Loja responsiva em HTML, CSS e JavaScript.
- Catálogo inicial com 27 produtos e fotos recortadas das capturas enviadas.
- Filtros por categoria, carrinho e formulário de dados para prévia.
- Logo oficial aplicada no cabeçalho e favicon.
- Configuração pública do Supabase em `config.js`.

## Como visualizar
Abra `index.html` em um navegador ou publique os arquivos no GitHub Pages.

## Importante — ainda não é checkout de produção
Esta é a primeira versão visual. O carrinho funciona no navegador, mas o formulário ainda NÃO cria pedidos nem processa pagamentos. Antes de publicar para receber vendas, será necessário:
1. Enviar as imagens originais/recortadas para o Supabase Storage ou manter os arquivos no repositório.
2. Cadastrar os produtos no Supabase (o catálogo atual usa `products.json` como dados de demonstração).
3. Criar uma Supabase Edge Function para validar produtos, preços, estoque e criar pedidos no servidor.
4. Integrar Mercado Pago com credenciais secretas guardadas apenas nos Secrets da Edge Function e confirmar pagamentos por webhook.
5. Completar e testar políticas RLS para leitura/gestão administrativa, pedidos e pagamentos.
6. Definir o WhatsApp comercial, política de entrega/retirada, e dados de contato.

Nunca coloque `service_role`, Secret key ou token privado do Mercado Pago no frontend.
A chave `sb_publishable_...` é pública e pode ficar no frontend.
