(()=>{
const S=Shop,{$,h,D,btn,button,page,api,field,opts,safe,summary,money,row}=S;
const states=S.states=['Placed','Confirmed','Processing','Packed','Shipped','Out for delivery','Delivered','Cancelled'];
const payments=['UPI','Debit or credit card','Net banking','Cash on delivery'];
const date=S.date=x=>new Date(x).toLocaleString('en-IN');
const ref=S.ref=o=>'RY-'+o.id.slice(0,8).toUpperCase();
const payment=S.payment=o=>o.method==='Cash on delivery'?(o.status==='Delivered'?'Collected (demo)':o.status==='Cancelled'?'Cancelled':'Due on delivery'):(o.status==='Cancelled'?'Refund simulated':'Paid (demo)');
let profile,ship,cart,token,version=0;
async function account(){
 const id=S.user.id;
 const {data,error}=await S.db.from('ry_accounts').select('*').eq('user_id',id).maybeSingle();
 if(error||id!==S.user?.id)throw Error('Could not load your profile. Check the database setup.');
 return data||{user_id:id,addresses:[],full_name:S.user.user_metadata?.full_name||'',institution:'',wishlist:[],revision:0}
}
S.profile=a=>{profile=a;S.fill?.(S.user,a)};
S.session=(u,db)=>{
 if(db)S.db=db;
 if(S.user?.id===u?.id)return;
 S.user=u;S.admin=false;version++;const n=version;profile=ship=null;
 if(D.open)D.close();
 S.fill?.(u,null,true);
 if(!u)return;
 account().then(a=>{if(n===version)S.profile(a)}).catch(()=>{});
 api('admin').then(ok=>{if(n===version){S.admin=ok;S.adminLink($('ryDash'))}}).catch(()=>{})
};
S.adminLink=d=>{
 const top=d?.querySelector('.rytop');
 if(!top||!S.admin||top.querySelector('.adminLaunch'))return;
 const b=button('Admin dashboard',safe(S.manage));b.classList.add('adminLaunch');top.insertBefore(b,top.querySelector('[data-act=out]'))
};
S.stopResume=()=>{try{sessionStorage.removeItem('ryCheckout')}catch{}};
S.resume=()=>{if(sessionStorage.ryCheckout!=='yes')return false;S.stopResume();S.checkout();return true};
S.checkout=safe(async()=>{
 if(!S.user){D.close();sessionStorage.ryCheckout='yes';S.login();return}
 page('Delivery address','Loading saved addresses…');
 const before=JSON.stringify(S.lines());
 await S.refresh();
 cart=S.lines();
 if(!cart.length||cart.some(l=>!l.valid)||before!==JSON.stringify(cart)){S.showBag();throw Error('Please review current prices and availability.')}
 profile=await account();token=crypto.randomUUID();
 if(D.open)addresses()
});
const locationText=S.locationText=a=>[a.recipient,a.phone,[a.street,a.area,a.city,a.state,a.pin,a.country||'India'].filter(Boolean).join(', ')].map(h).join('<br>');
const validPhone=/^\+[1-9]\d{6,14}$/;
function addresses(){
 page('Delivery address','<div id="list"></div>'+btn('+ Add new address','newAddress')+btn('Back to bag','backBag'));
 $('backBag').onclick=S.showBag;$('newAddress').onclick=()=>edit(-1);
 profile.addresses.forEach((a,i)=>{
  const el=document.createElement('div');el.className='piece';el.innerHTML=`<b>${h(a.label)} ${i?'':'· Default'}</b><p>${locationText(a)}</p>`;
  el.append(button('Edit',()=>edit(i)),button('Deliver here',()=>{if(!validPhone.test(a.phone||''))return edit(i);ship=a;review()},true));$('list').append(el)
 });
 if(!profile.addresses.length)edit(-1)
}
function edit(i){
 const a=profile.addresses[i]||{};
 page(i<0?'Add delivery address':'Edit delivery address',`<form id="delivery" class="fields">${field('Full name','recipient',a.recipient||profile.full_name,'required maxlength="100"')}${field('Phone with country code','phone',a.phone||'+91','required type="tel" pattern="[+][1-9][0-9]{6,14}" placeholder="+919876543210"')}${field('Flat, building and street','street',a.street,'required maxlength="220"')}${field('Area or landmark','area',a.area,'maxlength="100"')}${field('City','city',a.city)}${field('State or region','state',a.state)}${field('Postal / PIN code','pin',a.pin,'required maxlength="12"')}${field('Country','country',a.country||'India')}<label>Address type<select name="label">${opts(['Home','Work','Other'],a.label)}</select></label><label class="wide"><input type="checkbox" name="save" ${i>=0?'checked':''}> Save this address to my account</label><div class="wide"><button class="btn">Review order</button>${btn('Back','backAddress')}</div></form>`);
 $('backAddress').onclick=()=>profile.addresses.length?addresses():S.showBag();
 $('delivery').onsubmit=safe(async e=>{
  const f=new FormData(e.target),persist=f.has('save');f.delete('save');
  const a=Object.fromEntries([...f].map(([k,v])=>[k,v.trim()]));
  if(Object.entries(a).some(([k,v])=>k!=='area'&&!v))throw Error('Complete the required fields.');
  if(a.country.toLowerCase()==='india'&&!/^[1-9]\d{5}$/.test(a.pin))throw Error('Enter a six-digit PIN code.');
  if(persist){
   const addresses=profile.addresses.slice();if(i<0)addresses.push(a);else addresses[i]=a;
   if(addresses.length>12)throw Error('You can save 12 addresses. Edit an existing one or uncheck Save.');
   const table=S.db.from('ry_accounts'),rev=profile.revision;
   const req=rev?table.update({addresses,revision:rev+1}).eq('user_id',S.user.id).eq('revision',rev):table.insert({...profile,addresses,revision:1});
   const {data,error}=await req.select().single();if(error||!data)throw Error('Could not save. Reopen checkout to refresh your addresses.');profile=data
  }
  ship=a;review()
 })
}
function review(){
 page('Order summary',`<div class="piece">${locationText(ship)}<br>${btn('Change address','changeShip')}</div>${summary(cart)}<p>Delivery included · demo order only</p>${btn('Proceed to payment','pay',true)}${btn('Edit bag','backBag')}`);
 $('changeShip').onclick=addresses;$('pay').onclick=pay;$('backBag').onclick=S.showBag
}
function pay(){
 page('Payment',row('Total payable',money(S.total(cart)))+`<p>Simulation only. No money will move. Never enter real banking or card details.</p><form id="method">${payments.map((m,i)=>`<label class="piece"><input type="radio" name="method" value="${m}" ${i?'':'checked'}> ${m}</label>`).join('')}<div id="channel"></div><button class="btn" id="place">Pay now</button>${btn('Back','backPay')}</form>`);
 $('backPay').onclick=review;
 const method=()=>$('method').elements.method.value;
 function channel(){
  const n=payments.indexOf(method());
  $('place').textContent=n===3?'Place order':'Pay now';
  $('channel').innerHTML=['<label>Demo UPI option<select>'+opts(['Google Pay','PhonePe','Paytm','Sample UPI ID · demo@invalid','QR preview · non-payable'])+'</select></label>','<p>Sample card •••• 4242</p>','<label>Demo bank<select>'+opts(['SBI','HDFC Bank','ICICI Bank','Axis Bank'])+'</select></label>','<p>Simulated payment at delivery.</p>'][n]
 }
 $('method').querySelectorAll('input').forEach(r=>r.onchange=channel);channel();
 $('method').onsubmit=safe(async()=>{
  const payment=method(),request=token;
  $('backPay').disabled=$('dismiss').disabled=true;D.oncancel=e=>e.preventDefault();
  $('channel').innerHTML='<p class="processing">Processing demo order…</p>';
  try{
   await new Promise(r=>setTimeout(r,650));
   const o=await api('place',{request,basket:cart.map(({id,qty,price,pref})=>({id,qty,price,pref})),delivery:ship,payment});
   S.clearBag();S.refresh().catch(()=>{});
   page('Order placed',`<h3>${ref(o)}</h3><p>${h(o.method)} · ${paymentStatus(o)}</p>${summary(o.lines)}${btn('My Orders','mine',true)}`);
   $('mine').onclick=()=>{D.close();S.dashboard()}
  }catch(e){pay();throw e}finally{D.oncancel=null;if($('dismiss'))$('dismiss').disabled=false}
 })
}
const paymentStatus=payment;
const details=S.details=o=>`<p>${date(o.created_at)} · ${h(o.status)}</p>${summary(o.lines)}<p>${h(o.method)} · ${payment(o)}</p><p>${locationText(o.address)}</p><p>Expected delivery · ${h(o.eta||'Awaiting confirmation')}</p><p>${h(o.courier)} ${h(o.tracking)}</p>${o.reason?'<p>Cancellation · '+h(o.reason)+'</p>':''}`;
S.ordersLink=panel=>{
 const host=document.createElement('div');panel.append(host);
 let filter='Active';
 async function draw(){
  const orders=await api('orders');if(!host.isConnected)return;
  host.innerHTML='';
  for(const t of ['Active','Delivered','Cancelled','All']){
   const b=button(t,()=>{filter=t;draw().catch(fail)});b.setAttribute('aria-pressed',t===filter);host.append(b)
  }
  const list=orders.filter(o=>filter==='All'||(filter==='Active'?!['Cancelled','Delivered'].includes(o.status):o.status===filter));
  if(!list.length)host.insertAdjacentHTML('beforeend','<p>No orders in this view.</p>');
  for(const o of list){
   const el=document.createElement('div');el.className='card';
   el.innerHTML=`<strong>${ref(o)} · ${money(o.total)}</strong><p>${h(o.status)} · ${date(o.created_at)}</p><small>${o.lines.map(l=>h(l.name)+' × '+l.qty).join(', ')}</small><br>`;
   el.append(button('Track order',()=>track(o,draw)),button('Buy again',safe(async()=>{await S.refresh();S.add(o.lines);$('ryDash').close()})));
   if(states.indexOf(o.status)<4)el.append(button('Cancel order',()=>cancel(o,draw)));
   host.append(el)
  }
 }
 draw().catch(e=>host.textContent=e.message);
 const timer=setInterval(()=>{if(!host.isConnected)clearInterval(timer);else if(!D.open&&!document.hidden)draw().catch(()=>{})},15000)
};
function track(o,draw){
 const timeline=o.status==='Cancelled'?'<strong>Cancelled</strong>':'<ol class="timeline">'+states.slice(0,-1).map((s,i)=>`<li class="${i<=states.indexOf(o.status)?'done':''}">${s}</li>`).join('')+'</ol>';
 page(ref(o),timeline+details(o)+btn('Refresh tracking','reloadTrack'));
 const watch=setInterval(async()=>{
  if(!D.open||!$('reloadTrack')||document.hidden){if(!D.open||!$('reloadTrack'))clearInterval(watch);return}
  try{const current=(await api('orders')).find(x=>x.id===o.id);
   if(current&&D.open&&$('reloadTrack')&&JSON.stringify(current)!==JSON.stringify(o)){clearInterval(watch);track(current,draw);await draw()}
  }catch{}
 },15000);
 D.addEventListener('close',()=>clearInterval(watch),{once:true});
 $('reloadTrack').onclick=safe(async()=>{clearInterval(watch);track((await api('orders')).find(x=>x.id===o.id),draw);await draw()})
}
function cancel(o,draw){
 page('Cancel '+ref(o)+'?',`<p>This will release the reserved quantities.</p><label>Reason<select id="reason">${opts(['Changed my mind','Wrong item or address','Delivery timing','Other'])}</select></label>${btn('Keep order','keep')}${btn('Confirm cancellation','confirmCancel',true)}`);
 $('keep').onclick=()=>D.close();$('confirmCancel').onclick=safe(async()=>{await api('advance',{id:o.id,status:'Cancelled',reason:$('reason').value});D.close();await draw();await S.refresh()})
}
})();
