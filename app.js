const money=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
let products=[],cart={},activeFilter='Todos';
const grid=document.querySelector('#productGrid'),cartItems=document.querySelector('#cartItems');
async function loadProducts(){
 try{const r=await fetch('products.json');products=await r.json()}catch(e){products=[]}
 renderProducts();
}
function renderProducts(){
 const shown=products.filter(p=>activeFilter==='Todos'||p.category===activeFilter);
 document.querySelector('#productCount').textContent=`${products.length} produtos`;
 grid.innerHTML=shown.map(p=>`<article class="product"><div class="product-image">${p.image?`<img loading="lazy" src="${p.image}" alt="${p.name}">`:`<div class="product-placeholder" role="img" aria-label="Foto de ${p.name} em breve">Foto em breve</div>`}<button class="add" aria-label="Adicionar ${p.name}" onclick="addToCart(${p.id})">+</button></div><h3>${p.name}</h3><p>${p.description}</p><div class="price">${money(p.price)}</div></article>`).join('');
 document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b.dataset.filter===activeFilter));
}
function addToCart(id){cart[id]=(cart[id]||0)+1;renderCart();openDrawer()}
function changeQty(id,delta){cart[id]=(cart[id]||0)+delta;if(cart[id]<=0)delete cart[id];renderCart()}
function renderCart(){
 const entries=Object.entries(cart);const count=entries.reduce((s,[,q])=>s+q,0);document.querySelector('#cartCount').textContent=count;
 if(!entries.length){cartItems.innerHTML='<p class="empty">Sua sacola está vazia por enquanto.</p>'}
 else{cartItems.innerHTML=entries.map(([id,q])=>{const p=products.find(x=>x.id===Number(id));return `<div class="cart-row">${p.image?`<img src="${p.image}" alt="">`:`<div class="cart-placeholder" aria-hidden="true"></div>`}<div><b>${p.name}</b><small>${money(p.price)} · ${money(p.price*q)}</small></div><div class="qty"><button onclick="changeQty(${id},-1)">−</button><span>${q}</span><button onclick="changeQty(${id},1)">+</button></div></div>`}).join('')}
 const total=entries.reduce((s,[id,q])=>s+products.find(p=>p.id===Number(id)).price*q,0);document.querySelector('#cartTotal').textContent=money(total);
}
function openDrawer(){document.querySelector('#drawer').classList.add('show');document.querySelector('#overlay').classList.add('show')}
function closePanels(){document.querySelector('#drawer').classList.remove('show');document.querySelector('#checkoutModal').classList.remove('show');document.querySelector('#overlay').classList.remove('show')}
document.querySelector('#openCart').onclick=openDrawer;document.querySelector('#closeCart').onclick=closePanels;document.querySelector('#overlay').onclick=closePanels;document.querySelector('#closeCheckout').onclick=closePanels;
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{activeFilter=b.dataset.filter;renderProducts()}));
document.querySelector('#checkoutBtn').onclick=()=>{if(!Object.keys(cart).length){alert('Adicione pelo menos um produto à sacola.');return}document.querySelector('#checkoutModal').classList.add('show');document.querySelector('#overlay').classList.add('show')};
document.querySelector('#checkoutForm').addEventListener('submit',async e=>{
 e.preventDefault();
 const form=e.currentTarget,button=form.querySelector('button[type="submit"]'),note=document.querySelector('#formNote');
 const data=new FormData(form);
 const customer={name:String(data.get('name')||'').trim(),phone:String(data.get('phone')||'').trim(),email:String(data.get('email')||'').trim(),address:String(data.get('address')||'').trim(),notes:String(data.get('notes')||'').trim()};
 const items=Object.entries(cart).map(([id,quantity])=>({id:Number(id),quantity}));
 if(!items.length){note.textContent='Sua sacola está vazia.';return}
 if(!window.SUPABASE_URL||!window.SUPABASE_PUBLISHABLE_KEY){note.textContent='Configuração do checkout indisponível. Fale com a loja pelo WhatsApp.';return}
 button.disabled=true;button.textContent='Preparando pagamento…';note.textContent='Estamos validando os produtos e preparando seu pagamento com segurança.';
 try{
  const response=await fetch(window.SUPABASE_URL+'/functions/v1/create-checkout',{method:'POST',headers:{'Content-Type':'application/json','apikey':window.SUPABASE_PUBLISHABLE_KEY,'Authorization':'Bearer '+window.SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify({customer,items})});
  const result=await response.json();
  if(!response.ok||!result.checkout_url)throw new Error(result.error||'Não foi possível iniciar o pagamento.');
  note.textContent='Pedido criado! Redirecionando para o pagamento seguro…';
  window.location.assign(result.checkout_url);
 }catch(error){note.textContent=error.message||'Não foi possível concluir. Tente novamente.';button.disabled=false;button.textContent='Revisar pedido';}
});
document.querySelector('#year').textContent=new Date().getFullYear();
// Trocar pelo WhatsApp comercial da marca quando a proprietária informar o número.
document.querySelector('#whatsLink').href='https://wa.me/?text='+encodeURIComponent('Olá! Tenho uma dúvida sobre os produtos da Pequenas Partes.');
loadProducts();renderCart();
