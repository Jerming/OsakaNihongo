'use strict';
(() => {
const $ = q => document.querySelector(q);
const main = $('#main'), popup = $('#dialog');
const paths = {
 top:'M5 4h14M12 21V8m-6 6 6-6 6 6',
 bottom:'M5 20h14M12 3v13m-6-6 6 6 6-6',
 sidebar:'M5 4H19Q22 4 22 7V17Q22 20 19 20H5Q2 20 2 17V7Q2 4 5 4ZM9 4V20M5 8H6 M5 11H6 M5 14H6',
 prev:'M15.5 4.5 8 12 15.5 19.5',down:'M5 9L12 16 19 9',
 more:'M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M7.5 12h.3m4 0h.3m4 0h.3',
 filter:'M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M6.5 9H17.5M8.5 12H15.5M10.5 15H13.5',
 info:'M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M11 11H12V17M11 17H13M12 7V7.5',
 book:'M12 5.5Q7 2 2 4V19Q7 17 12 20Q17 17 22 19V4Q17 2 12 5.5V20',
 bookmark:'M6 3H18V21L12 17.1 6 21Z',
 search:'M17 10.5A6.8 6.8 0 1 1 3.4 10.5 6.8 6.8 0 1 1 17 10.5 M15 15.5 21 21.5',
 settings:'M3 7H7 M11 7H21 M3 17H13 M17 17H21 M11 7A2.2 2.2 0 1 1 6.6 7 2.2 2.2 0 1 1 11 7 M17.4 17A2.2 2.2 0 1 1 13 17 2.2 2.2 0 1 1 17.4 17',
 arrow:'M4 12H20M14 6L20 12 14 18', next:'M9 5L16 12 9 19', back:'M20 12H4M10 6L4 12 10 18',
 sound:'M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M19 5Q25 12 19 19',
 edit:'M4 16L16 4Q17 3 18 4L20 6Q21 7 20 8L8 20 3 21Z M14 6L18 10',
 stack:'M12 3L2 8 12 13 22 8Z M2 12L12 17 22 12 M2 16L12 21 22 16',
 flip:'M4 10A8.4 8.4 0 1 1 6 18M4 4V10H10',
};
const icon=(key,size=19,fill=false)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
const h = value => String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const tag=/\{([^{}|]+)\|([ぁ-ゖー]+)\}/g;
const unmark=s=>s.replace(tag,'$1');
const kanaText=s=>s.replace(tag,'$2');
const ruby=s=>h(s).replace(tag,'<ruby>$1<rt>$2</rt></ruby>');
const annotatedTitle=s=>window.NOTEBOOK.headings[s]??s;
const ink = s => ruby(s).replace(/【([^】]+)】([、。，！？」]*)/g,(_,v,end)=>
  v.replace(/<rt>.*?<\/rt>|<[^>]*>/g,'').length<=9?'<span class="term"><mark>'+v+'</mark>'+end+'</span>':'<mark>'+v+'</mark>'+end);
const plain = s => s.replace(/[【】]/g,'');
const volumes = {
 b:['基礎文法','基礎','一','2012.03.23'],m:['中級文法','中級','二','2012.01.26'],
 a:['上級文法','上級','三','2012.06.13'],k:['商務敬語','敬語','四','2012.08.07']
};
const items=window.NOTEBOOK.items, index=new Map(items.map(n=>[n.id,n]));
// Keep speech, navigation, copying and saved data independent of the ruby markup.
for(const n of items){
  n.annotated=n.lines;
  n.lines=n.lines.map(unmark);
}
const which = n=>n.id[0], volume = n=>volumes[which(n)];
const num = n=>n.id.slice(1).replace('plus','⁺');
const normalized = s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,x=>String.fromCharCode(x.charCodeAt(0)-96)).replace(/[\s～〜~【】・、。！「」〈〉（）()]/g,'');
const titles=new Map(items.map(n=>[n.id,[]]));
for(const group of window.NOTEBOOK.comparisons)for(const level of ['middle','advanced']){
  group.links[level].forEach((ids,i)=>ids.forEach(id=>titles.get(id).push(group[level][i])));
}
const hay=new Map(items.map(n=>[n.id,normalized([n.title,n.zh,n.topic,n.id,volume(n)[1]+num(n),
    which(n)+num(n),...titles.get(n.id),...n.lines,...n.fixes.flat(),kanaText(annotatedTitle(n.title)),...n.annotated.map(s=>plain(kanaText(s)))].join(' '))]));
// Resolve the printed number, independent of filters or position in the book.
function byNumber(q){
  const match=q.match(/^(基礎(?:文法)?|中級(?:文法)?|上級(?:文法)?|商務敬語|敬語|[bmak])?[#第]?(\d{1,3})(\+|plus|-\d{1,2})?[條篇]?$/);
  if(!match)return null;
  const [,prefix,digits,suffix='']=match;
  const key=Object.keys(volumes).find(k=>prefix===k||volumes[k].slice(0,2).includes(prefix));
  const base=digits.padStart(3,'0');
  const code=base+(suffix.startsWith('-')?'-'+suffix.slice(1).padStart(2,'0'):suffix?'plus':'');
  const hits=items.filter(n=>{
    if(key&&which(n)!==key)return false;
    const id=n.id.slice(1);
    return id===code||(!suffix&&(id===base+'plus'||id.startsWith(base+'-')))||(code==='139-01'&&n.id==='a139');
  });
  return hits.length?hits.sort((a,b)=>Number(which(b)===book)-Number(which(a)===book)):null;
}
const fixes = items.flatMap(n=>n.fixes.map(f=>({n,f})));
const key='osaka-notes-1';
const stamp=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const initial=()=>({save:[],read:[],memos:{},ruby:true,size:1,place:null,firstDay:stamp()});
let state=initial(),timer;
function note(text){clearTimeout(timer);$('#toast').textContent=text;$('#toast').className='active';timer=setTimeout(()=>$('#toast').className='',2450)}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch(_){note('無法儲存，請先匯出進度。')}}
function validate(s){
  const ok = u=>typeof u==='string'&&index.has(u);
  const date = d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d));
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);
  if(!obj(s)||![1,1.15,1.3].includes(s.size)) throw Error();
  for(const k of ['save','read'])if(!Array.isArray(s[k])||!s[k].every(ok)||new Set(s[k]).size!==s[k].length) throw Error();
  if(!obj(s.memos)||!date(s.firstDay))throw Error();
  if(s.place!==null&&(!obj(s.place)||!ok(s.place.id)||!Number.isFinite(s.place.y)||s.place.y<0||s.place.y>1))throw Error();
  for(const [id,v] of Object.entries(s.memos))if(!ok(id)||typeof v!=='string'||v.length>2000)throw Error();
  return {save:s.save,read:s.read,memos:s.memos,ruby:s.ruby!==false,size:s.size,place:s.place,firstDay:s.firstDay};
}
try{const raw=localStorage.getItem(key);if(raw)state=validate(JSON.parse(raw))}catch(_){note('未能讀取原進度，請從備份匯入。')}
function star(n) {
  let on=state.save.includes(n.id);
  return `<button data-star="${n.id}" aria-pressed="${on}" aria-label="${on?'移除書籤':'加入書籤'}" title="${on?'移除書籤':'加入書籤'}" class="icon star ${on?'on':''}">${icon('bookmark',22,on)}</button>`;
}
function audio(s){return `<button class="speak icon" aria-label="朗讀日文" title="朗讀日文" data-say="${h(plain(s))}">${icon('sound',19)}</button>`}
function say(s){
  if(window.Osaka){window.Osaka.say(s);return}
  if(!window.speechSynthesis)return note('此瀏覽器不支援語音。');
  const synth=window.speechSynthesis;
  const v=synth.getVoices().find(v=>/^ja\b/i.test(v.lang)&&v.localService);
  if(!v)return note('請先在系統安裝日文離線語音。');
  synth.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='ja-JP';u.voice=v;u.rate=.9;
  u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error)) note('無法播放日文語音。')};synth.speak(u);
}
if(window.speechSynthesis)window.speechSynthesis.getVoices();

const query=$('#query'),list=$('#results'),menu=$('#actions');
const compact=matchMedia('(max-width: 760px)');
let active=index.get(state.place?.id)||index.get('m002');
let scope='all',book=which(active),subject='',visible=[],activePage='',returnTo='';
let listOrigin='',readerBack=0,prevRoute='';
const tabsByMode={all:'全部',saved:'bookmark'};
const numLabel=n=>volume(n)[0]+' '+num(n);
function to(path){
  if(location.hash==='#'+path)render();
  else location.hash=path;
}
function toolbarButton(action,label,ic){
  return `<button data-go="${action}" aria-label="${label}" title="${label}" class="icon">${icon(ic,22)}</button>`;
}
// The index scrolls independently of the document, including on narrow screens.
function jumpControls(scroller, label){
  const bar=document.createElement('div');
  bar.className='jumps';
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label',label);
  bar.hidden=true;
  function button(edge,title){
    const b=document.createElement('button');
    b.className='icon';
    b.title=title;
    b.setAttribute('aria-label',title);
    b.innerHTML=icon(edge,20);
    b.onclick=()=>{scroller.scrollTop=edge==='top'?0:scroller.scrollHeight};
    bar.append(b);
    return b;
  }
  const top=button('top','回到頂端'),bottom=button('bottom','跳到底部');
  // WebView rounds the two heights independently, but scrollTop can be fractional.
  const tolerance=2;
  function update(){
    const end=scroller.scrollHeight-scroller.clientHeight;
    bar.hidden=end<=2*tolerance;
    top.disabled=scroller.scrollTop<=tolerance;
    bottom.disabled=scroller.scrollTop>=end-tolerance;
  }
  const doc=scroller===document.scrollingElement;
  (doc?window:scroller).addEventListener('scroll',update,{passive:true});
  if('ResizeObserver' in window)new ResizeObserver(update).observe(doc?main:scroller);
  return {bar,update};
}
const indexJumps=jumpControls(list,'目錄捲動');
const pageJumps=jumpControls(document.scrollingElement,'內文捲動');
$('#filters').before(indexJumps.bar);
function updateJumps(){indexJumps.update();pageJumps.update()}
window.addEventListener('resize',updateJumps);
function scrollToSelected(){
  const link=$('#results [aria-current]');
  if(!link)return;
  const r=link.getBoundingClientRect(),box=list.getBoundingClientRect();
  if(r.top<box.top||r.bottom>box.bottom)list.scrollTop+=r.top-box.top-Math.max(0,(box.height-r.height)/2);
}
function loadScope(filter='',group='all'){
  book=Object.keys(volumes).includes(filter)?filter:'';
  scope=group;subject='';query.value='';
}
function bookLabels(notes){
  const counts={};
  for(const n of notes)counts[which(n)]=(counts[which(n)]||0)+1;
  return Object.entries(volumes).map(([id,[title]])=>[id,`${title} (${counts[id]||0})`]);
}
const allBooks=bookLabels(items);
function optionsHTML(options){
  return options.map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
}
function setSide(ensure=false){
  $('nav').innerHTML=Object.entries(tabsByMode).map(([mode,label])=>`<button data-mode="${mode}" aria-pressed="${scope===mode}">${label}</button>`).join('');
  const q=normalized(query.value.trim());
  let pool=scope==='saved'?state.save.map(id=>index.get(id)):items;
  const books=scope==='saved'?bookLabels(pool):allBooks;
  const select=$('#book');
  select.innerHTML=optionsHTML([['',`所有筆記 (${pool.length})`],...books]);
  select.value=book;
  $('.selector span').textContent=q?'搜尋結果':select.selectedOptions[0].textContent;
  $('.filters').classList.toggle('searching',!!q);
  const topics=[...new Set(pool.filter(n=>!book||which(n)===book).map(n=>n.topic).filter(Boolean))];
  if(!topics.includes(subject))subject='';
  $('#topic').innerHTML='<option value="">全部主題</option>'+topics.map(t=>`<option>${h(t)}</option>`).join('');
  $('#topic').value=subject;
  $('#filters').classList.toggle('changed',!!subject);
  $('#filters').hidden=!topics.length;
  if(q){
    const numbered=byNumber(q);
    pool=numbered?numbered.filter(n=>pool.includes(n)):pool.filter(n=>hay.get(n.id).includes(q)||normalized(state.memos[n.id]||'').includes(q))
      .sort((a,b)=>Number(normalized(b.title).includes(q))-Number(normalized(a.title).includes(q)));
  }else{
    pool=pool.filter(n=>(!book||which(n)===book)&&(!subject||n.topic===subject));
  }
  visible=pool;
  const y=list.scrollTop;
  list.innerHTML=pool.map(n=>`<a class="entry" href="#note/${n.id}" ${(activePage==='note'||activePage==='list')&&n===active?'aria-current="page"':''}>
    <span><span class="number">${q||!book?volume(n)[1]+' ':''}${num(n)}</span><b lang="ja">${h(n.title)}</b>${state.save.includes(n.id)?icon('bookmark',14,true):''}</span>
    <small>${h(n.zh)}</small></a>`).join('')||
    `<div class="empty">${q?'找不到相符的筆記':scope==='saved'&&!state.save.length?'還沒有書籤。點一下筆記右上角的書籤圖示即可加入。':'沒有符合的筆記'}<button data-mode="all">顯示全部筆記</button></div>`;
  list.scrollTop=y;
  if(ensure)scrollToSelected();
  if(activePage==='note')paging();
  requestAnimationFrame(updateJumps);
}
function paging(){
  const pool=visible.includes(active)?visible:items;
  const i=pool.indexOf(active),prev=pool[i-1],next=pool[i+1];
  $('footer').innerHTML=`<div class="pages">
    ${prev?`<a href="#note/${prev.id}" title="${h(prev.title)}">${icon('prev',17)}上一篇</a>`:'<span></span>'}
    <button data-go="list" title="開啟目錄" aria-label="開啟目錄">${i+1} / ${pool.length}</button>
    ${next?`<a href="#note/${next.id}" title="${h(next.title)}">下一篇${icon('next',17)}</a>`:'<span></span>'}
  </div>`;
}
function openList(focus=false){
  if(compact.matches){
    if(activePage!=='list')to(focus?'search':'list');
    else if(focus)query.focus();
  }else{
    document.body.classList.remove('collapsed');scrollToSelected();
    if(focus){query.focus();query.select()}
  }
}
function closeList(){
  if(activePage==='list'&&listOrigin&&history.length>1)history.back();
  else to('note/'+active.id);
}
$('#book').onchange=e=>{loadScope(e.target.value,scope);list.scrollTop=0;setSide()};
query.oninput=()=>{list.scrollTop=0;setSide()};
query.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'&&visible.length){query.blur();to('note/'+visible[0].id)}
};
function showMenu(html,anchor){
  menu.innerHTML=html;
  const r=anchor.getBoundingClientRect();
  menu.style.right=Math.max(10,innerWidth-r.right)+'px';
  menu.style.top=(r.bottom+6)+'px';
  menu.showModal();
}
menu.addEventListener('click',e=>{
  if(e.target!==menu)return;
  const r=menu.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)menu.close();
});
$('#topic').onchange=e=>{subject=e.target.value;list.scrollTop=0;setSide()};
function options(anchor){
  const entry=(path,label,key)=>`<a href="#${path}">${icon(key,20)}${label}</a>`;
  const group=scope==='saved'?'saved'+book:book||'all';
  const order=visible.findIndex(n=>n===active);
  const offset=Math.max(0,Math.floor(order/pageSize)*pageSize);
  showMenu(`<div class="menuGroup textsize"><span>字級</span>${[1,1.15,1.3].map((size,i)=>`<button data-zoom="${size}" aria-label="${['標準','大','特大'][i]}" style="font-size:${15+3*i}px" aria-pressed="${state.size===size}">字</button>`).join('')}</div>
  ${entry('reread/'+group+'/'+(query.value||subject?0:offset),'連續重讀','book')}
  ${activePage==='note'?`<button data-go="memo">${icon('edit',20)}我的註記</button>`:''}
  <hr>${entry('compare','文型對照','stack')}${entry('changes','勘誤紀錄','flip')}
  <hr>${entry('settings','設定與備份','settings')}${entry('about','關於手帖','info')}`,anchor);
}
function furiganaButton(){
  const label=state.ruby?'隱藏振假名':'顯示振假名';
  return `<button class="icon furigana" lang="zh-Hant" data-go="ruby" aria-pressed="${state.ruby}" aria-label="${label}" title="${label}"><span aria-hidden="true" lang="ja">漢</span></button>`;
}
function toggleReading(btn){
  // Keep the same example in view when the extra line spacing changes.
  const edge=$('header').getBoundingClientRect().bottom;
  const anchor=[...main.querySelectorAll('h1,.body>*,.compare')].find(el=>el.getBoundingClientRect().bottom>edge);
  const before=anchor?.getBoundingClientRect().top;
  state.ruby=!state.ruby;
  document.body.classList.toggle('hide-ruby',!state.ruby);
  btn.outerHTML=furiganaButton();
  const replacement=$('[data-go=ruby]');
  replacement.focus({preventScroll:true});
  if(anchor&&scrollY>0)window.scrollBy(0,anchor.getBoundingClientRect().top-before);
  remember();save();
}
function header(){
  const reader=activePage==='note', back=returnTo.split('/')[0];
  const from={changes:'勘誤紀錄',compare:'文型對照',reread:'重讀'}[back];
  const left=reader&&from?`<a href="#${h(returnTo)}">${icon('prev',19)}${from}</a>`:
    reader?`<button class="mobile" data-go="list">${icon('prev',20)}目錄</button>${toolbarButton('toggle','顯示或隱藏目錄','sidebar')}`:
    `<a href="#note/${active.id}">${icon('prev',19)}返回筆記</a>`;
  $('header').innerHTML=`<div class="headLeft">${left}
   ${reader?`<span class="trail">${numLabel(active)} ${icon('next',12)} ${h(active.topic)}</span>`:''}</div>
   <div class="headRight">${reader||activePage==='reread'||activePage==='compare'?furiganaButton():''}${reader?star(active):''}${toolbarButton('more','更多選項','more')}</div>`;
  $('.headRight').prepend(pageJumps.bar);
}
function empty(title,detail){return `<div class="empty"><h3>${title}</h3><p>${detail}</p><a href="#all">瀏覽所有筆記</a></div>`}
function top(title,extra=''){return `<div class="sectionTitle"><h1>${title}</h1>${extra}</div>`}
function badge(n){return `<span class="badge">${numLabel(n)}</span>`}
function corrections(v){
 const log=fixes.filter(({n})=>!v||which(n)===v);
 main.innerHTML=top('勘誤紀錄')+tabs('changes',v)+log.map(({n,f})=>`<a class="correction" href="#note/${n.id}">${badge(n)} · ${h(n.title)}<div>${diff(f)}</div></a>`).join('');
}
function heading(n){
 const title=annotatedTitle(n.title);
 const [first,...rest]=title.split('／');
 if(!rest.length||n.title.length<=11)return ruby(title);
 return ruby(first)+'<span class="variants">'+rest.map(s=>'<span>'+ruby(s)+'</span>').join(' ／ ')+'</span>';
}
function detail(n){
 const refs=(n.sources||[]).filter(u=>/^https:\/\//.test(u));
 const edited=n.fixes.length||refs.length;
 const fixing=returnTo.startsWith('changes');

 main.innerHTML=`<article class="lesson"><div class="context">${numLabel(n)}　${h(n.topic)}</div><h1 lang="ja">${heading(n)}</h1>
 <p class="gloss">${h(n.zh)}</p><div class="body">${body(n)}</div>
 ${edited?`<details class="errata" ${fixing?'open':''}><summary>${n.fixes.length?'勘誤與用法':'核對資料'}</summary>${n.fixes.map(diff).join('')}
 ${refs.map((u,i)=>`<a class="source" target="_blank" rel="noreferrer" href="${h(u)}">${h(new URL(u).hostname)} ${i+1} ↗</a>`).join('')}</details>`:''}
 <details class="memo" ${state.memos[n.id]?'open':''}><summary>我的註記</summary>
 <textarea maxlength="2000" rows="3" aria-label="我的註記" placeholder="加上自己的例句或心得…">${h(state.memos[n.id])}</textarea></details>
 <p class="origin">大阪・西長堀　${volume(n)[3]}　·　${numLabel(n)}</p></article>`;
 $('.memo textarea').oninput=e=>{const str=e.target.value;if(str)state.memos[n.id]=str;else delete state.memos[n.id];save()};
}
function tabs(path,current) {
 return `<div class="tabs">${[['','全部'],...Object.entries(volumes).map(([k,v])=>[k,v[1]])].map(([id,title])=>`<a href="#${path}${id?'/'+id:''}" ${id===current?'aria-current="page"':''}>${title}</a>`).join('')}</div>`;
}
function diff([before,after,why]){return `<div class="diff"><del>${h(before)}</del> ${icon('arrow',15)} <ins>${h(after)}</ins></div><p>${h(why)}</p>`}
function comment(s,n){
  if(!['m','a'].includes(which(n)))return ink(s);
  return ink(s).replace(/第(\d{1,3})條/g,(match,num)=>{
    const id=which(n)+num.padStart(3,'0');
    return index.has(id)&&id!==n.id?`<a class="ref" href="#note/${id}">${match}</a>`:match;
  });
}
function body(n){
  let exampleIndex=0;
  const kana=which(n)==='m'||which(n)==='a';
  return n.lines.map((s,i)=>{
    const annotated=n.annotated[i];
    const group=s.match(/^([A-F])．(.{1,20}?)(?:　(.*))?$/);
    if(group)return `<h2 class="sense"><span class="number">${group[1]}</span> ${h(group[2])}</h2>${group[3]?`<p class="reference">${comment(annotated.slice(annotated.indexOf('　')+1),n)}</p>`:''}`;
    const ex=/【[^】]+】/.test(s)&&!/^(\s*意味|接続|注意|例外|用法|補足)/.test(s);
    if(ex){
      const marker=kana?`<span class="kana">${String.fromCodePoint(0x32d0+exampleIndex++)}</span>`:'';
      return `<div class="example"><div lang="ja">${marker}${ink(annotated)}</div>${audio(s)}</div>`;
    }
    return `<p lang="ja" class="${/^(意味|接続|注意|例外|用法|補足|ポイント|比較|参考)/.test(s)?'hint':'prose'}">${comment(annotated,n)}</p>`
  }).join('');
}
function compare(){
 const extra={
   '～ようか～まいか':['猶豫要不要做某事。','{留学|りゅうがく}しようかするまいか、まだ{迷|まよ}っている。'],
   '～というか～というか':['換個說法，一時難以形容。','{驚|おどろ}いたというか、あきれたというか、{言葉|ことば}が{出|で}なかった。']
 };
 const related=(group,level)=>group[level].map((s,i)=>{
    const ids=group.links[level][i];
    if(!ids.length){
      const [meaning,example]=extra[s];
      return `<details><summary>${h(s)}</summary>補充 · ${meaning}<p lang="ja">${ruby(example)} ${audio(unmark(example))}</p></details>`;
    }
    const more=ids.slice(1).map(id=>`<a class="related" href="#note/${id}">另見 ${volume(index.get(id))[1]} ${num(index.get(id))}</a>`).join('');
    return `<div><a lang="ja" href="#note/${ids[0]}"><span class="number">${num(index.get(ids[0]))}</span> ${ruby(annotatedTitle(s))}</a>${more}${group.topic==='対比'&&ids[0]==='m009'?'<p lang="ja"><ruby>兄<rt>あに</rt></ruby>は<ruby>静<rt>しず</rt></ruby>かなのに<ruby>対<rt>たい</rt></ruby>して、<ruby>弟<rt>おとうと</rt></ruby>はよくしゃべる。</p>':''}</div>`;
 }).join('');
 main.innerHTML=top('文型對照')+
 `<p class="filter">按原稿主題對照中級和上級文型，點選文型查閱相關筆記。</p>
 <div class="paper">${window.NOTEBOOK.comparisons.map(group=>`<div class="compare"><h3 lang="ja">${ruby(annotatedTitle(group.topic))}</h3><div><b>中級</b>${related(group,'middle')}</div><div><b>上級</b>${related(group,'advanced')}</div></div>`).join('')}</div>`;
}
function about(){
 main.innerHTML=`<div class="narrow">${top('關於這本手帖')}
 <div class="apk">
 <a href="https://github.com/Jerming/OsakaNihongo/releases/latest/download/OsakaNihongo.apk" rel="noreferrer">${icon('bottom',20)}下載最新版 APK</a>
 <div>Android 8.0 以上。同簽章的舊版可直接覆蓋安裝，保留書籤和註記。</div>
 </div>
 <article class="paper lesson about"><p class="kicker">大阪・西長堀　2011.10 — 2012</p>
 <h2>留學時抄下的日語筆記</h2>
 <p>作者在 2011 年 10 月～2012 年大阪留學時整理的四份筆記，從「像九官鳥一樣跟著複誦」的聽力心得，到動詞變化、文型和當時記下的日常對話。四份原稿的頁首都留著「大阪西長堀」。</p>
 <p>這一版從原來的 HTML 整理出 ${items.length} 篇筆記。文型保留原編號，插入的補記以 ⁺ 標示。動詞、敬語和詞彙表拆成短篇，另加繁中釋義和示範例句。卷別沿用原筆記的程度分類，未對應現行檢定級別。</p>
 <h3>校對方式</h3><p>四份原稿另外封存。日文誤植、接續與用字修訂可在<a href="#changes">勘誤紀錄</a>對照。標點、段落、例句編號、日期的星期與重複內容另作整理。這些留學筆記由 AI 協助校對，讀音與解說仍可能有疏漏。</p>
 <h3>原筆記列出的參考書</h3>
 <p>下列印次和日期出自大阪筆記的頁首。原稿未逐句記載出處。</p>
 <ul><li>中級　<a lang="ja" href="https://www.3anet.co.jp/np/books/6402/" target="_blank" rel="noreferrer">完全マスター2級 日本語能力試験文法問題対策</a>（舊制 2 級，2011 年 2 月 10 日第 24 刷）<br>ISBN 9784883190881</li>
 <li>上級　<a lang="ja" href="https://www.3anet.co.jp/np/books/3600/" target="_blank" rel="noreferrer">新完全マスター文法 日本語能力試験 N1</a>（2011 年 8 月 25 日第 2 刷）<br>ISBN 9784883195640</li>
 <li>中級、上級　<span lang="ja">改訂版 どんなときどう使う 日本語表現文型500</span>（2011 年 2 月 8 日改訂版第 2 刷）</li>
 <li>中級、上級　<span lang="ja">ハイスコア文法1級 日本語能力試験で差をつける出題基準外の表現</span></li>
 <li>基礎　<span lang="ja">中国語表現の仕組み</span>（蕭橘，2010 年初版）</li></ul>
 <h3>振假名</h3><p>點右上角「漢」可切換讀音。讀音由 Sudachi 與 AI 輔助整理，離線可用。多音字可能有其他讀法，部分人名未標音。</p>
 <h3>進度和隱私</h3><p>書籤、註記和閱讀紀錄只留在本機。網頁與 Android 各自保存，換裝置或清除資料前，請先在<a href="#settings">手帖設定</a>匯出。朗讀需要裝置有可離線使用的日語語音。</p></article></div>`;
}
const pageSize=6;
let observer=null;
function markRead(id){
  if(!state.read.includes(id))state.read.push(id);
}
function setRereadOptions(value){
 const options=[['all',`全部筆記 (${items.length})`],['saved',`bookmark (${state.save.length})`],...allBooks];
 if(value.startsWith('saved')&&value[5]){
   const count=state.save.filter(id=>id[0]===value[5]).length;
   options.push([value,`本冊 bookmark (${count})`]);
 }
 const select=$('#scope');
 select.innerHTML=optionsHTML(options);
 select.value=value;
}
function reread(scope='',offset='0'){
 const bookmarks=/^saved[bmak]?$/.test(scope);
 if(!bookmarks&&!Object.keys(volumes).includes(scope))scope='all';
 const list=bookmarks
   ?state.save.filter(id=>!scope[5]||scope[5]===id[0]).map(id=>index.get(id))
   :items.filter(n=>scope==='all'||which(n)===scope);
 const start=Math.min(Math.max(0,parseInt(offset,10)||0),Math.max(0,Math.floor((list.length-1)/pageSize)*pageSize));
 const end=Math.min(start+pageSize,list.length);
 const current=list.slice(start,end);
 const select='<select id="scope" aria-label="重讀範圍"></select>';
 const page=off=>`#reread/${scope}/${off}`;
 const pager=`<div class="paging">
   ${start>0?`<a href="${page(start-pageSize)}">${icon('back',16)} 上一頁</a>`:'<span></span>'}
   <span>${start+1} – ${end} ／ ${list.length}</span>
   ${end<list.length?`<a href="${page(end)}">下一頁 ${icon('arrow',16)}</a>`:`<a href="${page(0)}">從頭讀 ${icon('flip',16)}</a>`}
 </div>`;
 main.innerHTML=`<div class="narrow">${top('重讀',select)}
 ${!list.length?empty('這裡還沒有書籤','在筆記右上角加入書籤，就能在這裡重讀。'):pager+current.map(n=>`<article data-reading="${n.id}" class="paper lesson reader">
   <div class="between"><span class="label">${badge(n)} <span>${h(n.topic||'')}</span></span>${star(n)}</div>
   <h1 lang="ja"><a href="#note/${n.id}">${heading(n)}</a></h1><p class="gloss">${h(n.zh)}</p>
   <div class="body">${body(n)}</div>
   ${state.memos[n.id]?`<p class="personal">${h(state.memos[n.id])}</p>`:''}
   <a class="link" href="#note/${n.id}">開啟單篇與註記 ${icon('arrow',15)}</a></article>`).join('')+pager}</div>`;
 setRereadOptions(scope);
 $('#scope').onchange=e=>to('reread/'+e.target.value+'/0');
 if('IntersectionObserver'in window){
   observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting&&entry.target.isConnected){
      const id=entry.target.dataset.reading;
      markRead(id);rememberReader();save();
    }
   },{rootMargin:'0px 0px -45% 0px'});
   document.querySelectorAll('[data-reading]').forEach(el=>observer.observe(el));
 }
}
function settings(){
 main.innerHTML=`<div class="narrow">${top('手帖設定')}
 <section class="paper prefs"><h3>內文字級</h3><div class="tabs">${[1,1.15,1.3].map((s,i)=>`<button data-zoom="${s}" aria-pressed="${s===state.size}">${['標準','大','特大'][i]}</button>`).join('')}</div>
 <p lang="ja" class="typeTest">大阪で日本語を勉強しました。</p>
 <h3>備份與轉移</h3><p>已讀 ${state.read.length} 篇，書籤 ${state.save.length} 筆，寫了 ${Object.keys(state.memos).length} 則註記。網頁與 Android 的資料各自存在裝置上。匯出後，請在另一台裝置選「匯入進度」。</p>
 <div class="actions"><button class="primary" data-go="export">匯出進度</button><button class="outline" data-go="import">匯入進度</button></div>
 <a class="link" href="#about">關於手帖與資料來源 ${icon('arrow',16)}</a></section></div>`;
}
function backup(){
 const file=JSON.stringify({type:'osaka-notes',version:1,data:state});
 if(window.Osaka)return window.Osaka.backup(file);
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([file],{type:'application/json'}));a.download='osaka-'+stamp()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
$('#import').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
   if(f.size>6e6)throw Error();
   const input=JSON.parse(await f.text());
   if(input.type!=='osaka-notes'||input.version!==1)throw Error();
   const next=validate(input.data);
   popup.innerHTML=`<h2 id="dialog-title">匯入這份進度？</h2><p>備份內有 ${next.read.length} 篇已讀、 ${next.save.length} 筆書籤和 ${Object.keys(next.memos).length} 則註記。匯入會覆蓋目前裝置的紀錄。</p><div class="actions"><button class="outline" id="cancel">取消</button><button class="primary" id="confirm">覆蓋並匯入</button></div>`;
   popup.showModal();$('#cancel').onclick=()=>popup.close();$('#confirm').onclick=()=>{state=next;save();popup.close();loadScope(state.place?.id[0]||'');to('home');note('已匯入進度。')};
 }catch(_){note('檔案格式不符，原有進度未變更。')}
};

let scrollTimer;
function remember(){
 if(activePage==='reread')return rememberReader();
 if(activePage!=='note'||state.place?.id!==active.id)return;
 const max=document.documentElement.scrollHeight-innerHeight;
 state.place.y=max>0?Math.min(1,Math.max(0,scrollY/max)):0;
 clearTimeout(scrollTimer);scrollTimer=setTimeout(save,180);
}
function rememberReader(){
 const top=innerHeight*.30;
 const nodes=[...document.querySelectorAll('[data-reading]')];
 const el=nodes.find(node=>node.getBoundingClientRect().bottom>=top);
 if(!el)return;
 const rect=el.getBoundingClientRect();
 state.place={id:el.dataset.reading,y:Math.min(1,Math.max(0,-rect.top/Math.max(1,rect.height-innerHeight+210)))};
 clearTimeout(scrollTimer);scrollTimer=setTimeout(save,180);
}

function render(){
 document.body.classList.toggle('hide-ruby',!state.ruby);
 observer?.disconnect();observer=null;
 if(menu.open)menu.close();
 const parts=location.hash.slice(1).split('/');
 let [page,id='',off='0']=parts;
 const previous=activePage;
 const from=prevRoute;
 const route=parts.join('/');
 prevRoute=route||'home';
 const saved=state.place;
 const browse=['all','saved','list','search'].includes(page);
 if(browse){
   if(page==='saved'||page==='all')loadScope(id,page);
   if(compact.matches){
     activePage='list';
     document.body.classList.add('listing');
     if(previous!=='list')listOrigin=from;
     setSide(page==='list');
     if(page==='search')query.focus();
     return;
   }
   document.body.classList.remove('collapsed');
   if(previous){setSide();if(page==='search')query.focus();return}
 }
 document.body.classList.remove('listing');
 if(!['note','reread','about','settings','compare','changes'].includes(page)||page==='note'&&!index.has(id)){
   page='note';id=saved?.id||active.id;
 }
 const goBack=!!returnTo&&previous==='note'&&returnTo===route;
 if(page==='note'&&['changes','compare','reread'].includes(previous)){
    returnTo=from;readerBack=scrollY;
 }else if(previous!=='note'||page!=='note')returnTo='';
 activePage=page;
 document.documentElement.style.setProperty('--scale',state.size);
 if(page==='note'){
   active=index.get(id);
   if(!visible.includes(active)&&previous!=='list'){
     loadScope(which(active));
   }
   detail(active);
   markRead(active.id);
 }else{
   $('footer').innerHTML='';
   if(page==='changes')corrections(volumes[id]?id:'');
   if(page==='compare')compare();
   if(page==='settings')settings();
   if(page==='reread')reread(id,off);
   if(page==='about')about();
 }
 header();setSide(true);
 if(browse&&page==='note'&&parts[0]==='search')query.focus();
 const restore=page==='note'&&saved?.id===active.id&&previous!=='note';
 const y=restore?saved.y:0;
 if(page==='note'){state.place={id:active.id,y};save()}
 window.scrollTo(0,goBack?readerBack:y*Math.max(0,document.documentElement.scrollHeight-innerHeight));
 if(page==='note'&&returnTo.startsWith('changes'))$('.errata')?.scrollIntoView({block:'center'});
 document.title=(page==='note'?numLabel(active)+' '+active.title+' · ':'')+'大阪日語手帖';
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a');if(!t)return;
 const {star:id,say:s,go,mode,zoom}=t.dataset;
 if(menu.open&&menu.contains(t)&&!zoom)menu.close();
 if(t.matches('a[href^="#"]')){
    if(t.hash===location.hash){e.preventDefault();render()}
    return;
 }
 if(id){
   if(state.save.includes(id))state.save=state.save.filter(x=>x!==id);
   else state.save.unshift(id);
   save();t.outerHTML=star(index.get(id));setSide();
   if(activePage==='reread')setRereadOptions($('#scope').value);
   return;
 }
 if(s)return say(s);
 if(mode){loadScope('',mode);list.scrollTop=0;setSide();return}
 if(zoom){
   state.size=+zoom;save();document.documentElement.style.setProperty('--scale',state.size);
   document.querySelectorAll('[data-zoom]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.zoom===zoom));
   return;
 }
 switch(go){
 case 'more':options(t);break;
 case 'ruby':toggleReading(t);break;
 case 'toggle':document.body.classList.toggle('collapsed');scrollToSelected();break;
 case 'close':closeList();break;
 case 'list':openList();break;
 case 'memo':$('.memo').open=true;$('.memo textarea').focus();break;
 case 'export':backup();break;
 case 'import':$('#import').click();break;
 }
});
document.addEventListener('keydown',e=>{
 if(popup.open||menu.open||e.isComposing)return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openList(true);return}
 if(e.key==='Escape'&&activePage==='list'){closeList();return}
 if(e.target.closest('input,textarea,select,summary')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(activePage==='note'){
   if(e.key==='ArrowRight')$('.pages a:last-child')?.click();
   if(e.key==='ArrowLeft')$('.pages a:first-child')?.click();
 }
});
window.addEventListener('scroll',remember,{passive:true});
window.addEventListener('pagehide',save);
window.addEventListener('hashchange',render);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
compact.addEventListener('change',()=>{
  if(!compact.matches&&activePage==='list')to('note/'+active.id);
});
history.scrollRestoration='manual';
document.querySelectorAll('[data-icon]').forEach(t=>t.innerHTML=icon(t.dataset.icon,t.dataset.icon==='down'?13:18));
render();
})();
