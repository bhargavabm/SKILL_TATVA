(()=>{
const S=Shop,$=id=>document.getElementById(id),D=$('shop'),cfg=$('options');
const rename=v=>String(v??'').replace(/\bQR\s+Quest\b/gi,'ROBO QUEST');
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₹'+Number(n).toLocaleString('en-IN');
const button=(label,fn,primary=false)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className=primary?'btn':'soft';b.onclick=fn;return b};
const btn=(label,id,main=false)=>`<button type="button" class="${main?'btn':'soft'}" id="${id}">${h(label)}</button>`;
const field=(label,k,v='',attrs='required')=>`<label>${h(label)}<input name="${k}" value="${h(v)}" ${attrs}></label>`;
const opts=(a,v)=>a.map(x=>`<option ${x===v?'selected':''}>${h(x)}</option>`).join('');
const row=(a,b)=>`<div class="between"><span>${a}</span><strong>${b}</strong></div>`;
function page(title,body){
 D.innerHTML=`<div class="shophead"><div><div class="eyebrow accent">SKILL TATVA / DEMO</div><h2 id="shopTitle">${h(title)}</h2></div><button aria-label="Close" class="soft" id="dismiss">×</button></div><div id="screen">${body}</div><p role="status" id="shopError"></p>`;
 $('dismiss').onclick=()=>D.close();if(!D.open)D.showModal();D.scrollTop=0
}
const fail=e=>{const msg=e.message||'Please try again.';if(D.open)$('shopError').textContent=msg;else alert(msg)};
const safe=fn=>async e=>{e?.preventDefault?.();const b=e?.submitter||e?.currentTarget;if(b)b.disabled=true;try{await fn(e)}catch(err){fail(err)}finally{if(b)b.disabled=false}};
async function api(op,a={}){
 if(previewMode)return S.local(op,a);
 if(!S.db)throw Error('Connect to Supabase on localhost or HTTPS, or start DEMO.html.');
 const {data,error}=op==='reply'?await S.db.functions.invoke('reply-enquiry',{body:a}):await S.db.rpc('ry8_'+op,a);
 if(error)throw Error(error.code==='PGRST202'?'Store setup required. Run setup.sql or open DEMO.html.':error.message);
 return data
}
Object.assign(S,{$,h,D,money,button,btn,field,opts,row,page,fail,safe,api});
let catalog=seed,connected=false;
const product=id=>catalog.products.find(p=>p.id===id&&p.active),item=id=>catalog.items.find(i=>i.id===id&&i.active&&product(i.product));
S.product=product;S.item=item;
const img=p=>p.image|| (seed.products.some(x=>x.id===p.id)?'assets/'+(p.id==='flex'?'flex-preview':p.id)+'.webp':'');
const key=cfg&&(new URLSearchParams(location.search).get('product')||cfg.dataset.key);
const bagKey=previewMode?'ry8.demoBag':'ry8.bag';
let bag=[];try{const a=JSON.parse(localStorage.getItem(bagKey));if(Array.isArray(a))bag=a.filter(l=>l&&typeof l.id==='string'&&Number.isSafeInteger(l.qty)&&l.qty>0)}catch{}
const save=()=>{$('count').textContent=bag.reduce((a,b)=>a+b.qty,0);try{localStorage.setItem(bagKey,JSON.stringify(bag))}catch{}};
function add(lines){
 const next=structuredClone(bag);
 for(const l of lines){
  const i=item(l.id);if(!i||(l.pref&&!product(i.product).prefs.includes(l.pref)))throw Error('A selection is no longer available.');
  const match=next.find(x=>x.id===l.id&&x.pref===l.pref);
  if(match)match.qty+=l.qty;else next.push({id:i.id,pref:l.pref||'',qty:l.qty,name:i.name});
  if(next.filter(x=>x.id===l.id).reduce((a,b)=>a+b.qty,0)>i.stock)throw Error(i.name+' · only '+i.stock+' in stock, including items already in your bag.');
 }
 bag=next;save();showBag()
}
const lines=()=>bag.map(l=>{const i=item(l.id);return {...l,name:i?.name||l.name,robot:product(i?.product)?.name,price:i?.price||0,valid:!!i&&(!l.pref||product(i.product).prefs.includes(l.pref))&&bag.filter(x=>x.id===l.id).reduce((a,b)=>a+b.qty,0)<=i.stock}});
const total=a=>a.reduce((x,l)=>x+l.price*l.qty,0);
const summary=(a,edit=false)=>a.map((l,n)=>`<div class="piece"><small>${h(rename(l.robot))} ${h(l.pref)}</small>${row(h(l.name),money(l.price*l.qty))}<div class="between"><span>${money(l.price)} × ${l.qty}</span>${edit?`<div class="stepper"><button type="button" data-n="${n}" data-d="-1" aria-label="Decrease quantity" ${l.qty===1?'disabled':''}>−</button>${l.qty}<button type="button" data-n="${n}" data-d="1" aria-label="Increase quantity">+</button><button type="button" data-n="${n}" data-d="0">Remove</button></div>`:''}</div>${l.valid===false?'<strong>Unavailable or insufficient stock</strong>':''}</div>`).join('')+row('Total',money(total(a)));
function showBag(){
 const a=lines();page('Your bag',a.length?summary(a,true)+btn('Proceed to checkout','checkout',true):'<p>Your bag is empty.</p><a href="index.html#products">Explore robots →</a>');
 D.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{
  const n=+b.dataset.n,d=+b.dataset.d,l=bag[n];
  if(d>0&&bag.filter(x=>x.id===l.id).reduce((a,b)=>a+b.qty,0)>=item(l.id)?.stock)return fail(Error('No more stock available.'));
  if(!d)bag.splice(n,1);else l.qty=Math.max(1,l.qty+d);save();showBag()
 });
 if(a.length){$('checkout').disabled=a.some(l=>!l.valid);$('checkout').onclick=S.checkout}
}
Object.assign(S,{summary,lines,add,total,showBag,clearBag(){bag=[];save()}});
function render(){
 const grid=document.querySelector('.catalog'),ps=catalog.products.filter(p=>p.active).sort((a,b)=>a.position-b.position);
 if(grid)grid.innerHTML=ps.map((p,n)=>{
 const url=seed.products.some(x=>x.id===p.id)?'robo-'+p.id+'.html':'robo-flex.html?product='+encodeURIComponent(p.id)+'#details';
 const prices=catalog.items.filter(i=>i.product===p.id&&i.active&&i.stock>0&&i.kind!=='part').map(i=>i.price);
 return `<a class="tile" href="${url}"><div class="image">${img(p)?`<img src="${h(img(p))}" alt="${h(p.name)}">`:'<div class="blank"></div>'}<small>${n+1} / ${ps.length}</small></div><div class="cap"><div><span>${h(p.category)}</span><h2>${h(p.name)}</h2></div><b>↗</b></div><p>${h(p.description)}</p><p><strong>${prices.length?'Kits from '+money(Math.min(...prices))+' · demo':catalog.items.some(i=>i.product===p.id&&i.active&&i.stock)?'Components only':'Out of stock'}</strong></p></a>`
 }).join('')||'<p>No active products.</p>';
 if(!cfg)return;
 const p=product(key),custom=key!==cfg.dataset.key;
 if(custom)for(const id of ['plex-experience','engineering','experiment','quest'])if($(id))$(id).hidden=true;
 const intro=document.querySelector('.intro');
 intro.querySelector('h1').textContent=p?.name||'Product unavailable';intro.querySelector('p').textContent=p?.description||'';
 document.title='SKILL TATVA — '+intro.querySelector('h1').textContent;
 if(!p){$('details').hidden=true;cfg.innerHTML='';return}
 $('details').hidden=false;
 $('specList').innerHTML=p.spec.split('\n').map(x=>{const [a,...b]=x.split('|');return `<div class="row"><strong>${h(a)}</strong><div>${h(b.join('|'))}</div></div>`}).join('');
 $('photo').innerHTML=p.image?`<img src="${h(p.image)}" alt="${h(p.name)} working model">`:'';
 const all=catalog.items.filter(i=>i.product===key&&i.active),parts=all.filter(i=>i.kind==='part');
 const types=['frame','kit','core'].filter(t=>all.some(i=>i.kind===t)||t==='core'&&parts.length);
 if(!types.length){cfg.innerHTML='<h3>Out of stock</h3>';return}
 cfg.innerHTML=`<h2>Configure ${h(p.name)}</h2><label>Package<select id="pack">${types.map(t=>`<option value="${t}">${t==='core'?'Core electronics':h(all.find(i=>i.kind===t).name)}</option>`).join('')}</select></label><label id="scopeBox">Electronics<select id="scope">${all.some(x=>x.kind==='core')?'<option value="core">Complete core electronics kit</option>':''}${parts.length?'<option value="part">Individual components</option>':''}</select></label><div id="pieces"></div><label id="prefBox">Build preference<select id="preference">${opts(p.prefs)}</select></label><output id="computed"></output><button class="btn" id="addLine">Save to bag +</button><p class="small">Demo prices and quantities. Individual parts are illustrative.</p><div id="configError" role="status"></div>`;
 const selected=()=>[...cfg.querySelectorAll('.pick')].filter(r=>!r.querySelector('[type=checkbox]')||r.querySelector('[type=checkbox]').checked).map(r=>({id:r.dataset.id,qty:+r.querySelector('[type=number]').value,price:item(r.dataset.id)?.price||0,pref:$('prefBox').hidden?'':$('preference').value}));
 function calc(){
  cfg.querySelectorAll('.pick').forEach(r=>{const c=r.querySelector('[type=checkbox]');const input=r.querySelector('[type=number]');if(c)input.disabled=!c.checked;
   r.querySelectorAll('[data-step]').forEach(b=>b.disabled=input.disabled||(+b.dataset.step<0?+input.value<=1:+input.value>=+input.max))});
  const a=selected();$('computed').textContent='Total · '+money(total(a));$('addLine').disabled=!a.length||a.some(l=>!item(l.id)?.stock);$('configError').textContent=''
 }
 function choose(){
  const t=$('pack').value;$('scopeBox').hidden=t!=='core';const k=t==='core'?$('scope').value:t;
  $('prefBox').hidden=k==='part'||!p.prefs.length;
  $('pieces').innerHTML=all.filter(x=>x.kind===k).map(i=>`<div class="pick" data-id="${h(i.id)}"><label>${k==='part'?`<input type="checkbox" ${i.stock?'':'disabled'}> `:''}${h(i.name)}<small>${money(i.price)} each · ${i.stock?i.stock+' available':'Out of stock'}</small></label><div class="stepper"><button aria-label="Decrease quantity" type="button" data-step="-1">−</button><input aria-label="${h(i.name)} quantity" type="number" required min="1" max="${i.stock}" value="1" ${i.stock?'':'disabled'}><button aria-label="Increase quantity" type="button" data-step="1">+</button></div></div>`).join('');calc()
 }
 cfg.onclick=e=>{
  const b=e.target.closest('[data-step]');if(!b)return;
  const v=b.parentElement.querySelector('input');if(+b.dataset.step>0)v.stepUp();else v.stepDown();calc()
 };
 $('pack').onchange=$('scope').onchange=choose;cfg.oninput=calc;choose();
 cfg.onsubmit=e=>{e.preventDefault();try{add(selected())}catch(err){$('configError').textContent=err.message}}
}
S.refresh=async(force=false)=>{
 const data=await api('catalog');connected=true;
 for(const p of data.products)if(p.id==='quest')p.name=rename(p.name);
 if(force||JSON.stringify(data)!==JSON.stringify(catalog)){catalog=data;render()}
};
S.connect=db=>{S.db=db;S.refresh().catch(()=>{})};
S.connected=()=>connected;
if(previewMode)S.connect(S.demoClient);
$('cartButton').onclick=showBag;$('menu').onclick=()=>$('nav').classList.toggle('open');
document.querySelectorAll('nav a').forEach(a=>a.onclick=()=>$('nav').classList.remove('open'));
document.querySelectorAll('.reveal').forEach(e=>e.classList.add('show'));
save();render();
setInterval(()=>{if(!document.hidden&&connected&&!D.open&&!cfg?.contains(document.activeElement))S.refresh().catch(()=>{})},30000);
})();
