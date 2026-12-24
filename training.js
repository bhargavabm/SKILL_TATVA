(()=>{
 const get=id=>document.getElementById('rt'+id);
 const buttons=[...get('Robots').querySelectorAll('button')];
 const names=Object.fromEntries(buttons.map(b=>[b.dataset.robot,b.textContent]));
 const params=new URLSearchParams(location.search);
 let robot=buttons.some(b=>b.dataset.robot===params.get('robot'))?params.get('robot'):'all';
 const topic=get('Topic'),list=get('List'),player=get('Player');
 if([...topic.options].some(o=>o.value===params.get('topic')))topic.value=params.get('topic');
 const el=(tag,content)=>{const n=document.createElement(tag);n.textContent=content;return n};
 const label=l=>l.robot.split(' ').map(k=>names[k]).join(' / ')+' · '+l.topic;
 function poster(l){
  const image=document.createElement('img');
  image.alt=''; image.loading='lazy';image.referrerPolicy='no-referrer';
  image.onerror=()=>{image.onerror=null;const key=l.robot.split(' ')[0];image.src='assets/'+(key==='flex'?'flex-preview':key)+'.webp'};
  image.src='https://i.ytimg.com/vi/'+l.id+'/mqdefault.jpg';return image
 }
 function select(l,b){
  for(const item of list.children)item.setAttribute('aria-pressed',String(item===b));
  get('Tag').textContent=label(l);get('Name').textContent=l.title;
  get('Channel').textContent=l.channel;get('Text').textContent=l.description;
  const url='https://www.youtube.com/watch?v='+l.id;
  get('Link').href=url;
  const play=el('button','');play.type='button';play.setAttribute('aria-label','Play '+l.title);
  play.append(poster(l),el('span','▶'));
  play.onclick=()=>{
   if(location.protocol==='file:'){window.open(url,'_blank','noopener,noreferrer');return}
   const frame=document.createElement('iframe');frame.title=l.title;
   frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
   frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
   frame.src='https://www.youtube-nocookie.com/embed/'+l.id+'?autoplay=1&playsinline=1';
   player.replaceChildren(frame)
  };
  player.replaceChildren(play)
 }
 function show(update){
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.robot===robot)));
  const stage=['Assembly','Wiring','Coding','Control'];
  const lessons=window.roboLessons.filter(l=>(robot==='all'||l.robot.split(' ').includes(robot))&&(topic.value==='all'||topic.value===l.topic));
  if(robot!=='all')lessons.sort((a,b)=>stage.indexOf(a.topic)-stage.indexOf(b.topic));
  get('Count').textContent=lessons.length+(lessons.length===1?' video':' videos');
  list.replaceChildren();
  lessons.forEach((l,i)=>{
   const b=el('button',''),text=el('span','');b.type='button';
   text.append(el('small',label(l)),el('strong',l.title));
   b.append(poster(l),text);list.append(b);
   b.onclick=()=>{select(l,b);if(matchMedia('(max-width:850px)').matches)player.scrollIntoView({block:'start',behavior:'instant'})};
   if(!i)select(l,b)
  });
  list.scrollTop=0;
  if(update&&location.protocol!=='file:'){
   const link=new URL(location.href);
   for(const [key,value] of [['robot',robot],['topic',topic.value]])if(value==='all')link.searchParams.delete(key);else link.searchParams.set(key,value);
   link.hash='training';history.replaceState(history.state,'',link)
  }
 }
 buttons.forEach(b=>b.onclick=()=>{robot=b.dataset.robot;show(true)});
 topic.onchange=()=>show(true);
 window.addEventListener('hashchange',()=>{if(location.hash!=='#training'&&player.querySelector('iframe'))show(false)});
 show(false)
})();
