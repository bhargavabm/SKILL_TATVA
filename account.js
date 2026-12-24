(()=>{
 const el=id=>document.getElementById(id), modal=el('account'),launch=el('login'),notice=el('feedback'),form=el('identity'),code=el('otp'),field=el('address'),send=el('send'),google=el('google'),back=el('back');
 const cfg=window.RY_AUTH||{};
 const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(cfg.url)&&/^sb_publishable_[\w-]+$/.test(cfg.publishableKey);
 const hosted=location.protocol==='https:'||(['localhost','127.0.0.1'].includes(location.hostname)&&location.protocol==='http:');
 const setup=window.previewMode?'':!configured?'Account access is not connected yet. You can still explore every model and save a bag on this device.':!hosted?'Open this site on localhost or HTTPS to use accounts.':'';
 let client,user=null,signup=false,pending=null,busy=false;
 const modes=[...modal.querySelectorAll('[data-mode]')];
 function render(){
  launch.textContent=user?'Account':'Sign in';
  el('accountTitle').textContent=user?'Your account':pending?'Enter your code':signup?'Create an account':'Sign in';
  el('signed').hidden=!user;el('access').hidden=!!user;
  el('who').textContent=user?.email||'';
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===signup)));
   el('choices').hidden=!!pending||!!window.previewMode;el('destination').hidden=!!pending;
  el('verification').hidden=!pending;back.hidden=!pending;
  code.disabled=!pending||busy;field.disabled=!!pending||busy||!client;
  field.placeholder='you@example.com';
  el('hint').textContent=signup?'We’ll email you a code to create your account.':'Use the email linked to your account. We’ll send a one-time code.';
  google.textContent=signup?'Sign up with Google':'Sign in with Google';
  send.textContent=pending?(signup?'Verify and create account':'Verify and sign in'):(signup?'Send sign-up code':'Send sign-in code');
  el('to').textContent=pending?'Code sent to '+pending.email:'';
  for(const b of [...modes,back,el('logout')])b.disabled=busy;
  send.disabled=google.disabled=busy||!client;
  if(setup){field.disabled=true;notice.textContent=setup}
 }
 function reset(){pending=null;code.value='';if(client)notice.textContent='';render()}
 function open(){if(!modal.open)modal.showModal()}
 launch.onclick=()=>{el('nav').classList.remove('open');user?openDashboard():open()};
 modes.forEach(b=>b.onclick=()=>{signup=b.dataset.mode==='signup';reset()});
 back.onclick=()=>{reset();field.focus()};
 modal.oncancel=()=>Shop.stopResume();modal.onclose=()=>{if(!busy){if(!user)Shop.stopResume();signup=false;field.value='';reset()}};
 function session(s){
  if(user?.id!==s?.user?.id){if(dash.open)dash.close();clearDash()}
  user=s?.user||null;Shop.session(user,client);if(user){pending=null;field.value=code.value=''}render()}
 async function run(fn){
  if(!client||busy)return;
  busy=true;notice.textContent='Please wait…';render();
  try{await fn()}catch(e){
   notice.textContent=e.status===429?'Too many attempts. Please wait before trying again.':pending?'Check the code or go back to email to request a new one.':!signup&&e.code==='otp_disabled'?'Check your email address or choose Sign up to create an account.':'Unable to complete the request. Check your details and connection, then try again.';
  }finally{busy=false;render();if(pending&&modal.open){code.focus();code.select()}}
 }
 form.onsubmit=e=>{
  e.preventDefault();
  run(async()=>{
   if(pending){
    const {data,error}=await client.auth.verifyOtp({...pending,token:code.value.trim(),type:'email'});
    if(error||!data.session)throw error||new Error();
    session(data.session);notice.textContent='';if(modal.open)afterLogin();
   }else{
    const contact={email:field.value.trim()};
    const {error}=await client.auth.signInWithOtp({...contact,options:{shouldCreateUser:signup}});
    if(error)throw error;
    pending=contact;notice.textContent=''
   }
  })
 };
 google.onclick=()=>run(async()=>{
  const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname+location.search}});
  if(error)throw error;
 });
 el('logout').onclick=()=>run(async()=>{
  const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;
  session(null);reset();modal.close()
 });
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='dashboard.css';document.head.append(sheet);
 const dash=document.createElement('dialog');dash.id='ryDash';dash.setAttribute('aria-label','My account');document.body.appendChild(dash);
 const sections=['Profile','Addresses','My Orders','Wishlist'];
 const icons=['M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0','M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0','M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M8 4.3l9 5','M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z'];
 const kits={flex:'Robo Flex',race:'Robo Race',quest:'ROBO QUEST',craft:'Robo Craft'};
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const button=(act,label,cls='')=>'<button type="button" data-act="'+act+'" class="'+cls+'">'+label+'</button>';
 let record,orders,section,epoch=0,writing=false;
 const q=s=>dash.querySelector(s);
 function clearDash(){epoch++;record=null;orders=null;writing=false;dash.innerHTML=''}
 dash.addEventListener('close',()=>{if(!dash.open)clearDash()});
 function message(txt){q('.notice').textContent=txt}
 function heading(){
  const name=record?.full_name||user.user_metadata?.full_name||user.email.split('@')[0];
  q('.identity b').textContent=name;q('.identity span').textContent=user.email;
  q('.avatar').textContent=name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()
 }
 function afterLogin(){
  if(Shop.resume()){modal.close();return}
  openDashboard()
 }
 Shop.login=()=>open();
 Shop.dashboard=()=>{openDashboard();section=2;if(record)draw()};
 Shop.authClient=()=>client;
 function openDashboard(){
  if(!user||!client||dash.open)return;
  if(modal.open)modal.close();
  clearDash();section=0;
  dash.innerHTML='<div class="rytop"><div class="avatar"></div><div class="identity"><b></b><span></span></div>'+button('out','Sign out')+'<button type="button" data-act="close" aria-label="Close dashboard">×</button></div><div class="layout"><div class="links" role="group" aria-label="Account sections">'+sections.map((s,i)=>'<button type="button" data-act="tab'+i+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'+s+'</button>').join('')+'</div><div class="content"><h2></h2><div class="notice" role="status"></div><div class="panel"></div></div></div>';
  heading();Shop.adminLink(dash);dash.showModal();loadDashboard()
 }
 async function loadDashboard(){
  const id=++epoch,uid=user.id;
  record=null;orders=null;draw();message('Loading account…');
  try{
   const [a,b]=await Promise.all([client.from('ry_accounts').select('*').eq('user_id',uid).maybeSingle(),client.from('ry_orders').select('*').eq('user_id',uid).order('created_at',{ascending:false})]);
   if(id!==epoch||!dash.open)return;
   if(a.error||b.error)throw a.error||b.error;
   record=a.data||{user_id:uid,full_name:user.user_metadata?.full_name||'',institution:'',wishlist:[],addresses:[],revision:0};
   orders=b.data;heading();Shop.profile(record);draw()
  }catch(e){
   if(id!==epoch||!dash.open)return;
   message(['PGRST205','42P01'].includes(e?.code)?'Dashboard setup is pending. The site owner needs to run dashboard-setup.sql in Supabase.':'Unable to load your account. Check your connection and try again.');
   q('.panel').innerHTML=button('retry','Retry')
  }
 }
 function input(key,label,value,max=100,extra='required'){
  return '<label>'+label+'<input name="'+key+'" value="'+esc(value)+'" maxlength="'+max+'" '+extra+'></label>'
 }
 function draw(){
  q('h2').textContent=sections[section];message('');
  dash.querySelectorAll('.links button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===section)));
  let panel=q('.panel');panel.innerHTML='';if(!record)return;
  const {full_name,institution,addresses,wishlist}=record;
  if(section===0)panel.innerHTML='<form data-edit="profile">'+input('full_name','Full name',full_name,100,'required autocomplete="name"')+input('institution','Institution or company (optional)',institution,120,'autocomplete="organization"')+'<strong>Sign-in email</strong><p>'+esc(user.email)+'</p><button class="primary">Save profile</button></form>';
  if(section===1)panel.innerHTML=(addresses.length?addresses.map((a,i)=>'<div class="card"><b>'+esc(a.label)+'</b>'+(!i?'<span class="badge">Default</span>':'')+'<p>'+esc(a.recipient)+'<br>'+esc(a.phone)+'<br>'+esc(a.street)+' '+esc(a.area)+'<br>'+esc(a.city)+', '+esc(a.state)+' '+esc(a.pin)+', '+esc(a.country||'India')+'</p><div class="actions">'+button('edit:'+i,'Edit')+(i?button('default:'+i,'Make default'):'')+button('remove:'+i,'Delete')+'</div></div>').join(''):'<p>No saved addresses yet.</p>')+(addresses.length<12?button('edit:-1','+ Add address','primary'):'');
  if(section===2){Shop.ordersLink(panel);if(orders.length)panel.insertAdjacentHTML('beforeend','<h3>Earlier orders</h3>'+orders.map(o=>'<details><summary>'+esc(o.reference)+' · '+esc(o.status)+'</summary>'+esc(o.items)+' '+esc(o.tracking_reference)+'</details>').join(''))}


  if(section===3)panel.innerHTML='<p>'+wishlist.length+' of 4 products saved</p><div class="kits">'+Object.entries(kits).sort(([a],[b])=>Number(wishlist.includes(b))-Number(wishlist.includes(a))).map(([k,n])=>'<div class="card"><a href="robo-'+k+'.html"><img src="assets/'+(k==='flex'?'flex-preview':k)+'.webp" alt="">'+n+' ↗</a><button data-act="wish:'+k+'" aria-pressed="'+wishlist.includes(k)+'">'+(wishlist.includes(k)?'♥ Remove':'♡ Add to wishlist')+'</button></div>').join('')+'</div>';
 }
 function editAddress(i){
  const a=record.addresses[i]||{};
  q('h2').textContent=i<0?'Add address':'Edit address';
  q('.panel').innerHTML='<form data-edit="'+i+'">'+input('label','Label',a.label||'Home',32)+input('recipient','Recipient',a.recipient||record.full_name)+input('street','Flat, building and street',a.street,220)+'<div class="pair">'+input('city','City',a.city)+input('state','State or union territory',a.state)+'</div>'+input('pin','Postal code',a.pin,12)+input('country','Country',a.country||'India',60)+input('phone','Phone with country code',a.phone,16,'required type="tel" pattern="[+][1-9][0-9]{6,14}" placeholder="+91…"')+input('area','Area or landmark',a.area,100,'')+'<div class="actions"><button class="primary">Save address</button>'+button('discard','Cancel')+'</div></form>';
  q('input').focus()
 }
 async function write(changes,success,orderIndex){
  if(writing||!record)return;
  const id=epoch,uid=user.id;writing=true;
  dash.querySelectorAll('button:not([data-act=close]),input').forEach(b=>b.disabled=true);message('Saving…');
  try{
   let req;
   if(orderIndex!==undefined)req=client.from('ry_orders').update({cancellation_requested:true}).eq('user_id',uid).eq('id',orders[orderIndex].id);
   else{
    const table=client.from('ry_accounts'),rev=record.revision;
    req=rev?table.update({...changes,revision:rev+1}).eq('user_id',uid).eq('revision',rev):table.insert({...record,...changes,revision:1})
   }
   const {data,error}=await req.select().single();
   if(id!==epoch||!dash.open)return;
   if(error||!data)throw error;
   if(orderIndex!==undefined)orders[orderIndex]=data;else {record=data;if(changes.full_name)Shop.profile(record)}
   heading();draw();message(success)
  }catch(e){
   if(id===epoch&&dash.open){message('Save could not be confirmed. Reopen your account to refresh before retrying.')}
  }finally{if(id===epoch){writing=false;dash.querySelectorAll('button,input').forEach(b=>b.disabled=false)}}
 }
 dash.onsubmit=e=>{
  e.preventDefault();if(writing||!record)return;
  const values={};for(const [k,v] of new FormData(e.target)){values[k]=v.trim();if(!values[k]&&!['institution','area'].includes(k)){message('Please complete the required fields.');return}}
  const kind=e.target.dataset.edit;
  if(kind==='profile')return write(values,'Profile saved.');
  const list=record.addresses.slice();if(+kind<0)list.push(values);else list[+kind]=values;
  write({addresses:list},'Address saved.')
 };
 dash.onclick=async e=>{
  if(e.target.closest('a')){dash.close();return}
  const b=e.target.closest('[data-act]');if(!b)return;
  const [action,k]=b.dataset.act.split(':'),i=Number(k);
  if(action==='close'){dash.close();return}
  if(writing)return;
  if(action==='out'){
   const id=epoch;
   try{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;if(id===epoch){session(null);dash.close()}}
   catch{if(id===epoch&&dash.open)message('Sign-out failed. Please try again.')}return
  }
  if(action==='retry')return loadDashboard();
  if(!record)return;
  if(action.startsWith('tab')){section=Number(action.slice(3));draw();return}
  if(action==='discard')return draw();
  if(action==='edit'){message('');return editAddress(i)}
  if(action==='wish'){
   const w=record.wishlist,saved=w.includes(k);
   return write({wishlist:saved?w.filter(x=>x!==k):[...w,k]},kits[k]+(saved?' removed.':' saved.'))
  }
  if(action==='cancel'&&confirm('Send a cancellation request for order '+orders[i].reference+'?'))return write({},'Cancellation requested. The store must confirm it.',i);
  if(action==='remove'||action==='default'){
   const a=record.addresses.slice(),item=a.splice(i,1)[0];
   if(action==='default')a.unshift(item);
   else if(!confirm('Delete this saved address?'))return;
   return write({addresses:a},action==='default'?'Default address updated.':'Address deleted.')
  }
 };

 render();
 if(window.previewMode){
  client=Shop.demoClient;
  const sync=()=>session(Shop.demoUser?{user:Shop.demoUser}:null);
  sync();
  el('choices').hidden=true;form.hidden=true;el('access').insertAdjacentHTML('beforeend','<p>Local demo · use fictional details only.</p><button class="btn" id="demoLogin">Sign in as demo customer</button>');
  el('demoLogin').onclick=()=>{Shop.demoSignIn();sync();afterLogin()};return
 }
 if(setup)return;
 notice.textContent='Connecting…';
 const sdk=document.createElement('script');
 sdk.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
 sdk.onerror=()=>notice.textContent='Could not load sign-in. Check your connection and reload.';
 sdk.onload=async()=>{
  try{
   client=window.supabase.createClient(cfg.url,cfg.publishableKey,{auth:{flowType:'pkce',detectSessionInUrl:false}});
   Shop.connect(client);const params=new URLSearchParams(location.search),callback=params.get('code'),failed=params.has('error')||location.hash.startsWith('#error=');
   if(callback||failed){
    params.delete('code');params.delete('error');history.replaceState(null,'',location.pathname+(params.has('product')?'?product='+encodeURIComponent(params.get('product')):''));open();
    if(failed){Shop.stopResume();throw Error();}
    const {data,error}=await client.auth.exchangeCodeForSession(callback);
    if(error||!data.session)throw Error();session(data.session);afterLogin()
   }
   notice.textContent='';
  }catch{notice.textContent='Sign-in could not be completed. Please try again.'}
  client?.auth.onAuthStateChange((event,s)=>session(s));render()
 };
 document.head.append(sdk)
})();
