(()=>{
 const root=document.documentElement,system=matchMedia('(prefers-color-scheme: dark)');
 let pref='system',toggle,buttons,group;
 function apply(value){
  pref=['light','dark'].includes(value)?value:'system';
  root.dataset.theme=pref==='system'?(system.matches?'dark':'light'):pref;
  if(!buttons)return;
  for(const button of buttons){
   const active=button.dataset.pref===pref;
   button.setAttribute('aria-pressed',String(active));
   if(active){
    toggle.textContent='';toggle.appendChild(button.querySelector('svg').cloneNode(true));
    toggle.setAttribute('aria-label','Appearance: '+button.textContent);
   }
  }
 }
 try{pref=localStorage.getItem('ry-theme')}catch{}
 apply(pref);
 system.addEventListener('change',()=>apply(pref));
 addEventListener('storage',e=>{if(e.key==='ry-theme'||e.key===null)apply(e.newValue)});
 addEventListener('DOMContentLoaded',()=>{
  toggle=document.getElementById('themeToggle');
  group=document.getElementById('appearance');
  buttons=group.querySelectorAll('button');
  const expanded=()=>toggle.getAttribute('aria-expanded')==='true';
  function close(focus=false){toggle.setAttribute('aria-expanded','false');if(focus)toggle.focus()}
  toggle.onclick=()=>{
   if(expanded())return close();
   document.getElementById('nav').classList.remove('open');
   toggle.setAttribute('aria-expanded','true');
   group.querySelector('[aria-pressed=true]').focus()
  };
  buttons.forEach(b=>b.onclick=()=>{
   apply(b.dataset.pref);
   try{localStorage.setItem('ry-theme',pref)}catch{}
   close(expanded())
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded())close(true)});
  for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{if(!toggle.parentElement.contains(e.target))close()});
  apply(pref)
 })
})();
