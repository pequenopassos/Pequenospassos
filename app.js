const money=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const WHATSAPP_STORE='558488651618';
let products=[],cart={},activeFilter='Todos';
const grid=document.querySelector('#productGrid'),cartItems=document.querySelector('#cartItems');
async function loadProducts(){try{const r=await fetch('products.json');products=await r.json()}catch(e){products=[]}renderProducts()}
function renderProducts(){
 const shown=products.filter(p=>activeFilter==='Todos'||p.category===activeFilter);
 document.querySelector('#productCount').textContent=`${products.length} produtos`;
 grid.innerHTML=shown.map(p=>`<article class="product"><div class="product-image">${p.image?`<img loading="lazy" src="${p.image}" alt="${p.name}">`:`<div class="product-placeholder" role="img" aria-label="Foto de ${p.name} em breve">Foto em breve</div>`}<button class="add" aria-label="Adicionar ${p.name}" onclick="addToCart(${p.id})">+</button></div><h3>${p.name}</h3><p>${p.description}</p><div class="price">${money(p.price)}</div></article>`).join('');
 document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b.dataset.filter===activeFilter));
}
function addToCart(id){cart[id]=(cart[id]||0)+1;renderCart();openDrawer()}
function changeQty(id,delta){cart[id]=(cart[id]||0)+delta;if(cart[id]<=0)delete cart[id];renderCart()}
function renderCart(){
 const entries=Object.entries(cart),count=entries.reduce((s,[,q])=>s+q,0);document.querySelector('#cartCount').textContent=count;
 if(!entries.length)cartItems.innerHTML='<p class="empty">Sua sacola está vazia por enquanto.</p>';
 else cartItems.innerHTML=entries.map(([id,q])=>{const p=products.find(x=>x.id===Number(id));return `<div class="cart-row">${p.image?`<img src="${p.image}" alt="">`:'<div class="cart-placeholder" aria-hidden="true"></div>'}<div><b>${p.name}</b><small>${money(p.price)} · ${money(p.price*q)}</small></div><div class="qty"><button onclick="changeQty(${id},-1)">−</button><span>${q}</span><button onclick="changeQty(${id},1)">+</button></div></div>`}).join('');
 const total=entries.reduce((s,[id,q])=>s+products.find(p=>p.id===Number(id)).price*q,0);document.querySelector('#cartTotal').textContent=money(total);
}
function openDrawer(){document.querySelector('#drawer').classList.add('show');document.querySelector('#overlay').classList.add('show')}
function closePanels(){document.querySelector('#drawer').classList.remove('show');document.querySelector('#checkoutModal').classList.remove('show');document.querySelector('#overlay').classList.remove('show')}
document.querySelector('#openCart').onclick=openDrawer;document.querySelector('#closeCart').onclick=closePanels;document.querySelector('#overlay').onclick=closePanels;document.querySelector('#closeCheckout').onclick=closePanels;
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{activeFilter=b.dataset.filter;renderProducts()}));
document.querySelector('#checkoutBtn').onclick=()=>{if(!Object.keys(cart).length){alert('Adicione pelo menos um produto à sacola.');return}document.querySelector('#checkoutModal').classList.add('show');document.querySelector('#overlay').classList.add('show')};
document.querySelector('#checkoutForm').addEventListener('submit',async e=>{
 e.preventDefault();
 const form=e.currentTarget,button=form.querySelector('button[type="submit"]'),note=document.querySelector('#formNote'),data=new FormData(form);
 const customer={name:String(data.get('name')||'').trim(),phone:String(data.get('phone')||'').trim(),email:String(data.get('email')||'').trim(),address:String(data.get('address')||'').trim(),notes:String(data.get('notes')||'').trim()};
 const items=Object.entries(cart).map(([id,quantity])=>({id:Number(id),quantity}));
 if(!items.length){note.textContent='Sua sacola está vazia.';return}
 if(!window.SUPABASE_URL||!window.SUPABASE_PUBLISHABLE_KEY){note.textContent='Não foi possível conectar ao sistema de pedidos. Tente novamente mais tarde.';return}
 button.disabled=true;button.textContent='Registrando pedido…';note.textContent='Estamos registrando seu pedido com segurança.';
 try{
  const response=await fetch(window.SUPABASE_URL+'/rest/v1/rpc/create_manual_order',{method:'POST',headers:{'Content-Type':'application/json','apikey':window.SUPABASE_PUBLISHABLE_KEY,'Authorization':'Bearer '+window.SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify({p_customer_name:customer.name,p_customer_phone:customer.phone,p_customer_email:customer.email||null,p_delivery_address:customer.address||null,p_notes:customer.notes||null,p_items:items})});
  const result=await response.json();
  if(!response.ok)throw new Error(result.message||result.error||'Não foi possível registrar seu pedido.');
  const order=Array.isArray(result)?result[0]:result;
  if(!order||!order.order_id)throw new Error('O pedido não retornou um número. Tente novamente.');
  const orderLines=items.map(({id,quantity})=>{const p=products.find(x=>x.id===id);return `• ${p.name} — ${quantity} un. — ${money(p.price*quantity)}`}).join('\n');
  const message=[
   'Olá! Gostaria de confirmar meu pedido na Pequenas Partes. 🕯️',
   '',
   `Pedido: #${String(order.order_id).slice(0,8).toUpperCase()}`,
   `Nome: ${customer.name}`,
   `WhatsApp: ${customer.phone}`,
   '',
   'Itens:',
   orderLines,
   '',
   `Total: ${money(order.total)}`,
   customer.address?`Endereço: ${customer.address}`:null,
   customer.notes?`Observações: ${customer.notes}`:null,
   '',
   'Aguardo as orientações para realizar o pagamento via Pix ou link de cartão. Obrigada!'
  ].filter(Boolean).join('\n');
  note.textContent='Pedido registrado! Abrindo o WhatsApp…';
  cart={};renderCart();form.reset();
  const url='https://wa.me/'+WHATSAPP_STORE+'?text='+encodeURIComponent(message);
  window.open(url,'_blank','noopener');
  note.textContent='Pedido registrado. Se o WhatsApp não abrir, confira se o navegador bloqueou a nova aba.';
 }catch(error){note.textContent=error.message||'Não foi possível registrar. Tente novamente.'}
 finally{button.disabled=false;button.textContent='Enviar pedido pelo WhatsApp'}
});
document.querySelector('#year').textContent=new Date().getFullYear();
document.querySelector('#whatsLink').href='https://wa.me/'+WHATSAPP_STORE+'?text='+encodeURIComponent('Olá! Tenho uma dúvida sobre os produtos da Pequenas Partes.');
loadProducts();renderCart();
