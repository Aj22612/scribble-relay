(() => {
const GAMES=[
  {name:'Scribble Relay',path:'/scribble-relay',art:'/arcade/scribble.webp',mode:'multi',players:'2–12 players',tag:'Drawing',inspired:'Gartic Phone',
   about:['Everyone writes a secret prompt. The prompts get passed around, and you draw the one you get.','Then the next person guesses your drawing, the next draws that guess, and so on. At the end, watch every chain from start to finish and see how far it drifted.']},
  {name:'Joke Jam',path:'/joke-jam',art:'/arcade/jokejam.webp',mode:'multi',players:'3–8 players',tag:'Comedy',inspired:'Quiplash',
   about:['Everyone writes answers to funny prompts in secret. Two people get each prompt, and everyone else votes on which answer is funnier.','Three sets: Open Mic, Plot Twist (with a twist on every prompt) and Encore, where the night\'s best joke comes back for one more laugh. Most points wins.']},
  {name:'Scam & Hammer',path:'/scam-hammer',art:'/arcade/scamhammer.webp',mode:'multi',players:'3–8 players',tag:'Drawing & bluffing',inspired:'Bidiots',
   about:['Everyone draws two secret titles. Each title has a hidden value. Then Ritz the raccoon auctions every painting, one at a time.','Some players get secret tips before each sale. Bid on your phone (you can\'t bid on your own art), or borrow $1,000 and pay back $1,500 at the end. Cash plus the true value of the art you own, minus loans, is your score.']},
  {name:'Far Out',path:'/far-out',art:'/arcade/farout.webp',mode:'solo',players:'Solo',tag:'Trivia',inspired:'Krillion',
   about:['You get a prompt like "Name a fruit." Type any right answer before the 25-second timer runs out.','Common answers barely move your rocket. Rare answers send it flying to deep space. Daily is the same 7 prompts for everyone each day. Unlimited you can play as much as you want.']},
  {name:'Sunset Hoops',path:'/play/hoops',art:'/play/hoops/assets/box-hoops.webp',width:876,height:436,small:540,
   mode:'multi',solo:true,players:'1–10 players',tag:'Basketball',
   about:['Pick one of 25 animals and take the court at Sunset Pier. Try your shot in Open Gym, play against the computer or start a game with friends.',
          'Move with WASD and sprint with Shift. Tap Z, X or C to change direction. Hold E and release in the green to shoot. On defense, press Space to jump for a block or rebound.']},
  {name:'Five Letter Fire',art:'/arcade/fire.webp',mode:'solo',players:'Solo',tag:'Word puzzle',inspired:'Wordle',soon:true,
   about:['Coming soon. Guess a secret five-letter word in six tries.','After each guess, the colors show which letters are in the word and which are in the right spot.']},
  {name:'Odd One Out',art:'/arcade/oddone.webp',mode:'multi',players:'Multiplayer',tag:'Bluffing',inspired:'Imposter',soon:true,
   about:['Coming soon. Everyone gets the same secret word except one player, the faker.','Take turns giving one-word clues, then vote on who you think is bluffing. The faker wins by blending in or guessing the word.']},
  {name:'Letter Dash',art:'/arcade/dash.webp',mode:'multi',players:'Multiplayer',tag:'Word race',inspired:'StopotS',soon:true,
   about:['Coming soon. Everyone gets the same random letter and a list of categories, like an animal or a food.','Fill in an answer for each one that starts with that letter. First to finish hits stop, and unique answers score the most.']},
];
const {modal,icon}=Arcade;
const $=selector=>document.querySelector(selector);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function meta(game){
  return `<span class="game-meta"><span>${icon(game.mode==='multi'?'users':'user')}${game.players}</span><span>${esc(game.tag)}</span></span>`;
}
function details(game){
  modal(`<img class="ill" src="${game.art}" alt=""><div class="inner"><h2>${esc(game.name)}</h2>
    ${meta(game)}${game.about.map(p=>'<p>'+esc(p)+'</p>').join('')}
    ${game.inspired?'<p class="credit">Inspired by '+esc(game.inspired)+'</p>':''}
    ${game.soon?'':`<div class="actions"><a href="${game.path}" class="btn go">${icon('play')} Play ${esc(game.name)}</a></div>`}</div>`);
}
GAMES.forEach((game,index)=>{
  const card=document.createElement(game.soon?'button':'article');
  card.className='cover';
  card.dataset.mode=game.mode;
  if(game.solo)card.dataset.solo='true';
  const name=esc(game.name);
  const {width=1254,height=622,small=720}=game;
  const image=`<img src="${game.art}" srcset="${game.art.replace('.webp','-sm.webp')} ${small}w, ${game.art} ${width}w" sizes="(max-width:590px) 94vw, (max-width:960px) 46vw, ${game.soon?'380px':'285px'}" width="${width}" height="${height}" alt="" loading="${game.soon?'lazy':'eager'}">`;
  if(game.soon){
    card.setAttribute('aria-haspopup','dialog');
    card.setAttribute('aria-label',game.name+' • coming soon. View details');
    card.innerHTML=`<span class="pic">${image}</span><span class="label"><span class="display next-title">${name}</span>${meta(game)}${icon('info')}</span>`;
    card.onclick=()=>details(game);
    $('#coming').appendChild(card);
  }else{
    card.setAttribute('aria-labelledby','title-'+index);
    card.innerHTML=`<a class="pic" href="${game.path}" aria-label="Play ${name}" tabindex="-1">${image}</a>
      <div class="label"><h3 id="title-${index}">${name}</h3>${meta(game)}
      <div class="flyout"><a class="btn go start" href="${game.path}" aria-label="Play ${name}">${icon('play')} Play</a>
      <button class="btn details" aria-haspopup="dialog" aria-label="How to play ${name}" title="How to play ${name}">${icon('info')}</button></div></div>`;
    if(game.path==='/play/hoops'){
      // The other Play plates have their lettering baked into the image.
      const play=card.querySelector('.start');
      play.style.setProperty('--start-plate','url("/arcade/ink-sun.webp")');
      Object.assign(play.style,{display:'flex',alignItems:'center',justifyContent:'center',color:'var(--ink)',paddingBottom:'4px'});
    }
    card.querySelector('.details').onclick=()=>details(game);
    $('#playable').appendChild(card);
  }
});
document.querySelectorAll('.filters button').forEach(b=>{
  const mode=b.dataset.f;
  b.insertAdjacentHTML('afterbegin',icon({all:'game',multi:'users',solo:'user'}[mode]));
  b.onclick=()=>{
    ArcadePrefs.filter(mode);
    document.querySelectorAll('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
    document.querySelectorAll('.cover').forEach(c=>c.hidden=mode!=='all'&&c.dataset.mode!==mode&&!(mode==='solo'&&c.dataset.solo==='true'));
    const n=document.querySelectorAll('#playable .cover:not([hidden])').length;
    $('#found').textContent=n+' available now, '+document.querySelectorAll('#coming .cover:not([hidden])').length+' coming soon.';
  };
});
const input=$('#qcode'), msg=$('#qmsg'),submit=$('#qform button');
function warn(message){
  msg.textContent=message;input.setAttribute('aria-invalid','true');input.focus();
}
input.oninput=()=>{msg.textContent='';input.removeAttribute('aria-invalid')};
$('#qform').onsubmit=async e=>{
  e.preventDefault();
  const code=input.value.trim().toUpperCase();
  if(!/^[A-Z]{4}$/.test(code))return warn('Enter the four letters from your host.');
  submit.disabled=true;submit.textContent='…';
  try{
    const res=await fetch('/api/lookup?code='+code);
    if(!res.ok)throw Error();
    const {game}=await res.json();
    if(code!==input.value.trim().toUpperCase())return;
    if(GAMES.some(g=>g.mode==='multi'&&g.path==='/'+game)){
      location.assign('/'+game+'?join='+code.toLowerCase());
    }else warn('Room not found. Check the code with your host.');
  }catch{warn('Can’t reach the arcade. Try again.')}
  finally{submit.textContent='Join';submit.disabled=false}
};
const live=$('#frnow'),list=$('#frlist');
let last='',request=0;
async function refresh(){
  if(document.hidden)return;
  const id=++request;
  if(!SA.user()||!ArcadePrefs.get('rooms')){live.hidden=true;list.replaceChildren();last='';return}
  const d=await SA.api('/api/auth/friendRooms',{}).catch(()=>null);
  if(id!==request||!d)return;
  const rooms=d.rooms||[],key=JSON.stringify(rooms);
  if(key===last)return;
  last=key;
  live.hidden=!rooms.length;
  list.innerHTML=rooms.map(r=>`<article><div class="faces">${r.friends.slice(0,4).map(f=>SA.avatar(f,34)).join('')}</div>
    <p>${r.friends.map(f=>esc(f.name)).join(', ')}
    <small>${esc(r.gameName)} · ${r.lobby?'In the lobby':'Playing'} · ${esc(r.players)} player${r.players===1?'':'s'}</small></p>
    ${r.canJoin?`<a class="btn go" href="${esc(r.url)}">${r.lobby?'Join':'Join or watch'}</a>`:'<small>Join next round</small>'}</article>`).join('');
}
function restoreGameFilter(){
  const mode=ArcadePrefs.filter();
  document.querySelector('.filters button[data-f="'+mode+'"]')?.click();
}
restoreGameFilter();
window.addEventListener('arcade-settings',({detail})=>{
  if(detail.account||detail.changed.includes('rooms'))refresh();
  if(detail.account||detail.changed.includes('remember'))restoreGameFilter();
});
SA.ready.then(refresh);SA.onChange(refresh);setInterval(refresh,15000);document.addEventListener('visibilitychange',refresh);
if(location.hash==='#games')$('#games').scrollIntoView();
})();
