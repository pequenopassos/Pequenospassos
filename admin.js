const {createClient}=window.supabase;
const db=createClient(window.SUPABASE_URL,window.SUPABASE_PUBLISHABLE_KEY);
const $=s=>document.querySelector(s),money=v=>Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const labels={awaiting_payment:'Aguardando pagamento',paid:'Pago',preparing:'Em preparação',shipped:'Enviado',cancelled:'Cancelado'};
let allOrders=[];
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function verifyAdmin(){
 const {data:{user},error:userError}=await db.auth.getUser();
 if(userError){showLogin('Erro ao verificar o login: '+userError.message);return}
 if(!user){showLogin();return}
 const {data:profile,error}=await db.from('profiles').select('role').eq('id',user.id).maybeSingle();
 if(error){showLogin('O login funcionou ('+user.email+'), mas a leitura do perfil falhou: '+error.message);return}
 if(!profile){showLogin('Login realizado com '+user.email+', mas não foi encontrado um perfil vinculado a esse usuário.');return}
 if(String(profile.role||'').toLowerCase()!=='admin'){showLogin('Perfil encontrado para '+user.email+', mas a função retornada foi: '+(profile.role||'(vazia)')+'.');return}
 showDashboard();await loadOrders();
}
function showLogin(msg=''){$('#loginCard').hidden=false;$('#dashboard').hidden=true;$('#logoutBtn').hidden=true;$('#loginMessage').textContent=msg}
function showDashboard(){$('#loginCard').hidden=true;$('#dashboard').hidden=false;$('#logoutBtn').hidden=false}
$('#loginForm').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget);$('#loginMessage').textContent='Entrando…';const {error}=await db.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});if(error){$('#loginMessage').textContent='Não foi possível entrar. Confira e-mail e senha.';return}await verifyAdmin()});
$('#logoutBtn').onclick=async()=>{await db.auth.signOut();showLogin()};
$('#refreshBtn').onclick=loadOrders;$('#statusFilter').onchange=renderOrders;
async function loadOrders(){
 $('#ordersList').innerHTML='<p>Carregando pedidos…</p>';
 const {data,error}=await db.from('orders').select('id,customer_name,customer_phone,customer_email,delivery_address,notes,total,status,created_at,order_items(product_name,quantity,unit_price,subtotal)').order('created_at',{ascending:false});
 if(error){$('#ordersList').innerHTML='<p>Não foi possível carregar os pedidos. Verifique as políticas administrativas do banco.</p>';$('#dashboardMessage').textContent=error.message;return}
 allOrders=data||[];$('#statOrders').textContent=allOrders.length;$('#statPending').textContent=allOrders.filter(o=>['awaiting_payment','pending'].includes(o.status)).length;$('#statRevenue').textContent=money(allOrders.filter(o=>['paid','preparing','shipped'].includes(o.status)).reduce((s,o)=>s+Number(o.total||0),0));renderOrders();
}
function renderOrders(){
 const filter=$('#statusFilter').value,orders=allOrders.filter(o=>filter==='all'||o.status===filter);
 if(!orders.length){$('#ordersList').innerHTML='<p>Nenhum pedido encontrado.</p>';return}
 $('#ordersList').innerHTML=orders.map(o=>{
  const date=new Date(o.created_at).toLocaleString('pt-BR');
  const items=(o.order_items||[]).map(i=>`<div>${escapeHtml(i.product_name)} × ${i.quantity} — ${money(i.subtotal)}</div>`).join('');
  const wa='https://wa.me/55'+String(o.customer_phone||'').replace(/\D/g,'')+'?text='+encodeURIComponent('Olá, '+o.customer_name+'! Sobre seu pedido na Pequenas Partes…');
  return `<article class="order-card"><div class="order-top"><div><h3>Pedido #${o.id.slice(0,8).toUpperCase()} · ${escapeHtml(o.customer_name)}</h3><small>${date} · ${escapeHtml(o.customer_phone)}</small></div><span class="status">${labels[o.status]||escapeHtml(o.status)}</span></div><div class="order-body"><div class="order-items">${items}${o.delivery_address?`<p><b>Endereço:</b> ${escapeHtml(o.delivery_address)}</p>`:''}${o.notes?`<p><b>Observações:</b> ${escapeHtml(o.notes)}</p>`:''}</div><div class="order-total">Total<br>${money(o.total)}</div></div><div class="order-actions"><select aria-label="Status do pedido" data-order="${o.id}">${Object.entries(labels).map(([v,l])=>`<option value="${v}" ${o.status===v?'selected':''}>${l}</option>`).join('')}</select><button data-save="${o.id}">Salvar status</button><a href="${wa}" target="_blank" rel="noopener">Conversar no WhatsApp ↗</a></div></article>`;
 }).join('');
 document.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>updateStatus(b.dataset.save));
}
async function updateStatus(id){
 const select=document.querySelector(`select[data-order="${id}"]`),status=select.value;
 const {error}=await db.from('orders').update({status}).eq('id',id);
 if(error){$('#dashboardMessage').textContent='Erro ao atualizar: '+error.message;return}
 $('#dashboardMessage').textContent='Status do pedido atualizado.';await loadOrders();
}
verifyAdmin();
