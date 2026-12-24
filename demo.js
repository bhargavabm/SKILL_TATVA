// A separate, browser-only sandbox. No Supabase requests or real identities.
window.Shop={};
window.previewMode=false;
try{window.previewMode=sessionStorage.getItem('ryLocal')==='yes'}catch{}
if(previewMode)(()=>{
 const S=Shop,key='ry8.sandbox';
 const read=()=>JSON.parse(localStorage.getItem(key)||'null')||{...structuredClone(seed),orders:[],tickets:[],replies:[],accounts:[]};
 const write=db=>localStorage.setItem(key,JSON.stringify(db));
 const user={id:'demo',email:'builder@example.invalid',user_metadata:{full_name:'Demo Builder'}};
 S.demoSignIn=()=>{S.demoUser=user;sessionStorage.ryUser='demo'};
 if(sessionStorage.ryUser)S.demoSignIn();
 S.demoClient={
  auth:{async signOut(){S.demoUser=null;sessionStorage.removeItem('ryUser');return {}}},
  from(table){
   const db=read(),rows=table==='ry_accounts'?db.accounts:[];
   let change,version;
   return {select(){return this},eq(k,v){if(k==='revision')version=v;return this},
    order(){return {data:rows}},maybeSingle(){return {data:rows[0]}},
    insert(v){change=v;return this},update(v){change=v;return this},
    single(){if(version!==undefined&&version!==rows[0]?.revision)return {error:true};
     rows[0]={...rows[0],...change};write(db);return {data:rows[0]}}
   }
  }
 };
 S.local=async(op,a={})=>{
  const db=read(),now=new Date().toISOString(),id=crypto.randomUUID();
  if(op==='catalog')return {products:db.products,items:db.items};
  if(op==='enquire'){db.tickets.unshift({...a,id,status:'New',created_at:now});write(db);return id}
  if(!S.demoUser)throw Error('Sign in to the local demo.');
  if(op==='admin')return true;
  if(op==='orders')return db.orders;
  if(op==='manage')return {...db,customers:1};
  if(op==='save'){
   const rows=db[a.table],i=rows.findIndex(x=>x.id===a.row.id);
   if(i<0)rows.push(a.row);else rows[i]=a.row;
  }
  if(op==='place'){
   const existing=db.orders.find(x=>x.id===a.request);
   if(existing)return existing;
   const lines=a.basket.map(l=>{
    const item=db.items.find(x=>x.id===l.id&&x.active);
    const p=db.products.find(x=>x.id===item?.product&&x.active);
    if(!p||l.price!==item.price||l.qty>item.stock||l.qty<1)throw Error('Availability or pricing changed. Review your bag.');
    item.stock-=l.qty;return {...l,name:item.name,robot:p.name}
   });
   const order={id:a.request,created_at:now,email:user.email,user_id:user.id,lines,address:a.delivery,method:a.payment,status:'Placed',total:lines.reduce((v,x)=>v+x.qty*x.price,0)};
   db.orders.unshift(order);write(db);return order
  }
  if(op==='advance'){
   const o=db.orders.find(x=>x.id===a.id);
   if(!o||['Delivered','Cancelled'].includes(o.status)||S.states.indexOf(a.status)<S.states.indexOf(o.status)||(a.status==='Cancelled'&&S.states.indexOf(o.status)>=4))throw Error('Order already closed.');
   if(a.status==='Cancelled')for(const l of o.lines)db.items.find(x=>x.id===l.id).stock+=l.qty;
   Object.assign(o,a)
  }
  if(op==='ticket')db.tickets.find(t=>t.id===a.id).status=a.status;
  if(op==='reply'){
   db.replies.push({...a,ticket_id:a.id,id,created_at:now});
   db.tickets.find(t=>t.id===a.id).status='Replied'
  }
  write(db)
 };
 const bar=document.createElement('aside');bar.id='sandbox';
 bar.innerHTML='Local demo · use fictional details only. <a href="DEMO.html">Demo controls</a>';
 document.querySelector('header').after(bar)
})();
