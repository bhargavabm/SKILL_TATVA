(()=>{
const S=Shop,{$,h,api,btn,page,field,safe,opts,button,money,states,date,ref}=S;
const statuses=['New','In progress','Replied','Closed'];
let db,tab='Overview';
const tabs=['Overview','Orders','Products','Inventory','Enquiries'];
S.manage=async()=>{
 if(!S.admin)throw Error('Administrator access required.');
 db=await api('manage');
 for(const p of db.products)if(p.id==='quest'&&/^qr\s+quest$/i.test(p.name))p.name='ROBO QUEST';
 const unread=db.tickets.filter(t=>t.status==='New').length;
 page('Admin dashboard',`<div class="tabs">${tabs.map((n,i)=>btn(n+(i===4?' · '+unread:''),'adm'+i,n===tab)).join('')}</div><div id="work"></div>`);
 tabs.forEach((n,i)=>$('adm'+i).onclick=safe(()=>go(n)));
 if(tab==='Overview'){
  const counts=[['Orders',db.orders.length],['Customers',db.customers],['Demo sales · delivered',money(db.orders.filter(o=>o.status==='Delivered').reduce((v,o)=>v+o.total,0))],['New enquiries',unread],...states.map(s=>[s,db.orders.filter(o=>o.status===s).length])];
  $('work').innerHTML='<div class="metrics">'+counts.map(([a,b])=>`<div class="piece">${a}<h3>${b}</h3></div>`).join('')+'</div><h3>Low stock · 5 or fewer</h3>'+db.items.filter(i=>i.active&&i.stock<=5&&robot(i)?.active).map(i=>S.row(h(robot(i).name)+' · '+h(i.name),i.stock||'Out of stock')).join('');
 }else listing()
};
async function go(t=tab){tab=t;await S.manage()}
const robot=i=>db.products.find(p=>p.id===i.product);
function listing(){
 const tickets=tab==='Enquiries',orders=tab==='Orders',products=tab==='Products';
 const arr=tickets?db.tickets:orders?db.orders:products?db.products:db.items;
 $('work').innerHTML=`<div class="fields"><label>Search<input id="query" type="search" placeholder="Name, ID or email"></label><label>Status<select id="filter">${opts(['All',...(tickets?statuses:orders?states:['Active','Removed'])])}</select></label>${tickets||orders?'<label>Date<input type="date" id="when"></label>':btn(products?'Add product':'Add component','newEntry',true)}</div><div id="results"></div>`;
 if($('newEntry'))$('newEntry').onclick=()=>products?productEdit():stockEdit();
 function search(){
  const term=$('query').value.toLowerCase(),filter=$('filter').value,when=$('when')?.value;
  $('results').innerHTML='';
  for(const x of arr){
   const state=x.status||(x.active?'Active':'Removed');
   if(filter!=='All'&&filter!==state)continue;
   if(when&&new Date(x.created_at).toLocaleDateString('sv-SE')!==when)continue;
   const title=tickets?'ENQ-'+x.id.slice(0,8).toUpperCase()+' · '+x.institution:orders?ref(x)+' · '+x.address.recipient:products?x.name:robot(x)?.name+' / '+x.name;
   const sub=tickets?x.customer+' · '+x.email+' · '+date(x.created_at):orders?money(x.total)+' · '+x.email+' · '+date(x.created_at):products?x.category:x.kind+' · '+money(x.price)+' · '+(x.stock?x.stock+' in stock':'Out of stock');
   if(!(title+sub+x.id).toLowerCase().includes(term))continue;
   const el=document.createElement('div');el.className='piece';
   el.innerHTML=S.row(h(title),h(state))+'<p>'+h(sub)+'</p>';
   el.append(button(tickets?'View / Reply':orders?'View / Update':'Edit',()=>tickets?ticket(x):orders?order(x):products?productEdit(x):stockEdit(x)));
   if(products||tab==='Inventory')el.append(button(x.active?'Remove':'Restore',safe(async()=>{
    if(!x.active||confirm('Hide this entry from the store? Existing orders are retained.'))await save(products?'products':'items',{...x,active:!x.active})
   })));
   $('results').append(el)
  }
  if(!$('results').children.length)$('results').textContent='No matching records.'
 }
 $('query').oninput=$('filter').onchange=search;if($('when'))$('when').onchange=search;search()
}
function edit(title,body,submit,label='Save changes'){
 page(title,`<form id="editor" class="fields">${body}<div class="wide"><button class="btn">${label}</button>${btn('Back','adminBack')}</div></form>`);
 $('adminBack').onclick=safe(()=>go());
 $('editor').onsubmit=safe(async e=>{const data=Object.fromEntries(new FormData(e.target));await submit(data)})
}
async function save(table,data){
 await api('save',(previewMode?{table,row:data}:{table_name:table,entry:table==='items'?{...data,previous:db.items.find(x=>x.id===data.id)?.stock}:data}));
 await S.refresh(true);await go()
}
function productEdit(p={id:crypto.randomUUID(),active:true,prefs:[],position:db.products.length}){
 edit('Product details',field('Product name','name',p.name,'required maxlength="90"')+field('Category','category',p.category)+
 `<label class="wide">Description<textarea name="description" required>${h(p.description)}</textarea></label>
 <label class="wide">Specifications · one Label | Explanation per line<textarea name="spec" rows="8" required>${h(p.spec)}</textarea></label>
 <label class="wide">Build preferences · comma separated<input name="prefs" value="${h(p.prefs.join(', '))}"></label>
 <label>Working model photo · up to 500 KB<input type="file" id="uploadPhoto" accept="image/jpeg,image/png,image/webp"></label><label><input type="checkbox" name="clear"> Clear current photo</label>
 <p class="wide">Set prices and stock under Inventory. New products need at least one package or component.</p>`,async v=>{
  let image=v.clear?'':p.image||'';delete v.clear;
  const f=$('uploadPhoto').files[0];
  if(f){
   if(f.size>500000||!/^image\/(png|jpeg|webp)$/.test(f.type))throw Error('Choose a JPG, PNG or WebP up to 500 KB.');
   image=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)})
  }
  await save('products',{...p,...v,image,prefs:v.prefs.split(',').map(x=>x.trim()).filter(Boolean)})
 })
}
function stockEdit(i={id:crypto.randomUUID(),active:true,kind:'part',price:0,stock:0}){
 const fixed=i.product?'disabled':'';
 edit('Price & inventory',`<label>Product<select required name="product" ${fixed}>${db.products.map(x=>`<option value="${h(x.id)}" ${i.product===x.id?'selected':''}>${h(x.name)}</option>`).join('')}</select></label>
 <label>Type<select name="kind" ${fixed}>${Object.entries({frame:'Chassis / airframe',kit:'Complete kit',core:'Core electronics kit',part:'Individual component'}).map(([k,n])=>`<option value="${k}" ${i.kind===k?'selected':''}>${n}</option>`).join('')}</select></label>`+field('Item name','name',i.name)+field('Unit price · INR','price',i.price,'required type="number" min="1" max="1000000"')+field('Available units','stock',i.stock,'required type="number" min="0" max="100000"'),async v=>{
  const entry={...i,...v,price:+v.price,stock:+v.stock};
  if(entry.kind!=='part'&&db.items.some(x=>x.id!==entry.id&&x.product===entry.product&&x.kind===entry.kind))throw Error('This package already exists. Edit or restore it in Inventory.');
  await save('items',entry)
 })
}
function order(o){
 const allowed=states.filter((s,i)=>i>=states.indexOf(o.status)&&(s!=='Cancelled'||states.indexOf(o.status)<4));
 if(['Cancelled','Delivered'].includes(o.status)){
  page(ref(o),h(o.email)+S.details(o)+btn('Back','adminBack'));$('adminBack').onclick=safe(()=>go());return
 }
 edit(ref(o),`<div class="wide">${h(o.email)}${S.details(o)}</div><label>Status<select name="status">${opts(allowed,o.status)}</select></label>`+field('Courier','courier',o.courier,'maxlength="100"')+field('Tracking ID','tracking',o.tracking,'maxlength="100"')+field('Expected delivery','eta',o.eta,'type="date"')+field('Cancellation reason','reason','','maxlength="200"'),async v=>{
  if(v.status==='Cancelled'&&(!v.reason.trim()||!confirm('Cancel this order and return its stock?')))throw Error('Enter a reason and confirm cancellation.');
  if(v.status!=='Cancelled')v.reason='';
  await api('advance',{id:o.id,...v});await S.refresh();await go()
 })
}
function ticket(t){
 const history=db.replies.filter(r=>r.ticket_id===t.id).map(r=>`<div class="piece"><b>${h(r.subject)}</b> · ${date(r.created_at)}<p class="pre">${h(r.message)}</p></div>`).join('');
 edit('Institution enquiry',`<div class="wide"><h3>${h(t.institution)}</h3><p>${h(t.customer)} · ${h(t.phone)}<br>${h(t.email)} · ${date(t.created_at)}</p><p class="pre">${h(t.requirements)}</p>${history}<select aria-label="Enquiry status" id="ticketStatus">${opts(statuses,t.status)}</select>${btn('Update status','updateTicket')}</div>
 <p class="wide">To · ${h(t.email)}</p>`+field('Subject','subject','SKILL TATVA · '+t.institution,'required maxlength="180"')+'<label class="wide">Reply<textarea rows="5" name="message" required maxlength="5000"></textarea></label>',async v=>{
  await api('reply',{id:t.id,...v});await go();$('shopError').textContent=previewMode?'Demo reply saved locally. No email sent.':'Reply accepted by email provider.'
 },previewMode?'Simulate reply':'Send email');
 $('updateTicket').onclick=safe(async()=>{await api('ticket',{id:t.id,status:$('ticketStatus').value});await go()})
}
})();
