'use strict';
(() => {
const $ = q => document.querySelector(q);
const main = $('#main'), popup = $('#dialog');
const paths = {
 home:'M3 10 12 3 21 10V20H15V14H9V20H3Z',
 book:'M12 5.5Q7 2 2 4V19Q7 17 12 20Q17 17 22 19V4Q17 2 12 5.5V20',
 shuffle:'M3 6H6C12 6 12 18 18 18H21M18 15L21 18 18 21M3 18H6Q8 18 10 15M14 9Q16 6 18 6H21M18 3L21 6 18 9',
 bookmark:'M6 3H18V21L12 17.1 6 21Z',
 search:'M17 10.5A6.8 6.8 0 1 1 3.4 10.5 6.8 6.8 0 1 1 17 10.5 M15 15.5 21 21.5',
 settings:'M3 7H7 M11 7H21 M3 17H13 M17 17H21 M11 7A2.2 2.2 0 1 1 6.6 7 2.2 2.2 0 1 1 11 7 M17.4 17A2.2 2.2 0 1 1 13 17 2.2 2.2 0 1 1 17.4 17',
 arrow:'M4 12H20M14 6L20 12 14 18', next:'M9 5L16 12 9 19', back:'M20 12H4M10 6L4 12 10 18',
 sound:'M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M19 5Q25 12 19 19',
 sun:'M12 2V4 M4.9 4.9 6.3 6.3 M2 12H4 M19.1 4.9 17.7 6.3 M22 12H20 M5 16A7.1 7.1 0 0 1 19 16 M2 16H22 M6 20H18',
 close:'M6 6L18 18 M6 18L18 6',check:'M4 13L9 18 20 6',clock:'M21 12A9 9 0 1 1 3 12 9 9 0 1 1 21 12M12 7V12L15 14',
 edit:'M4 16L16 4Q17 3 18 4L20 6Q21 7 20 8L8 20 3 21Z M14 6L18 10',
 stack:'M12 3L2 8 12 13 22 8Z M2 12L12 17 22 12 M2 16L12 21 22 16',
 flip:'M4 10A8.4 8.4 0 1 1 6 18M4 4V10H10',
 heart:'M12 20C9 17 2 13 2 8Q4 0 12 6Q20 0 22 8C22 13 15 17 12 20Z'
};
const icon=(key,size=19,fill=false)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
const h = value => String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const ink = s => h(s).replace(/【([^】]+)】/g,'<mark>$1</mark>');
const plain = s => s.replace(/[【】]/g,'');
const volumes = {
 b:['基礎文法','基礎','一','2012.03.23'],m:['中級文法','中級','二','2012.01.26'],
 a:['上級文法','上級','三','2012.06.13'],k:['商務敬語','敬語','四','2012.08.07']
};
const items=window.NOTEBOOK.items, index=new Map(items.map(n=>[n.id,n]));
const which = n=>n.id[0], volume = n=>volumes[which(n)];
const num = n=>n.id.slice(1).replace('plus','⁺');
const sample = n=>n.lines.find(x=>/【[^】]+】/.test(x) && !/^(意味|接続|注意|例外|用法|補足)/.test(x)) || n.lines[0];
const normalized = s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,x=>String.fromCharCode(x.charCodeAt(0)-96)).replace(/[\s～〜~【】・、。！「」〈〉（）()]/g,'');
const titles=new Map(items.map(n=>[n.id,[]]));
for(const group of window.NOTEBOOK.comparisons)for(const level of ['middle','advanced']){
  group.links[level].forEach((ids,i)=>ids.forEach(id=>titles.get(id).push(group[level][i])));
}
const hay=new Map(items.map(n=>[n.id,normalized([n.title,n.zh,n.topic,n.id,volume(n)[1]+num(n),
    which(n)+num(n),...titles.get(n.id),...n.lines,...n.fixes.flat()].join(' '))]));
const fixes = items.flatMap(n=>n.fixes.map(f=>({n,f})));
const key='osaka-notes-1';
const stamp=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
const initial=()=>({save:[],read:[],memos:{},size:1,place:null,firstDay:stamp()});
let state=initial(), timer, searchTerm='', savedY=0, restoreURL='', lastHomeDay=stamp();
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
  return {save:s.save,read:s.read,memos:s.memos,size:s.size,place:s.place,firstDay:s.firstDay};
}
try{const raw=localStorage.getItem(key);if(raw)state=validate(JSON.parse(raw))}catch(_){note('未能讀取原進度，請從備份匯入。')}
function badge(n){return `<span class="badge ${which(n)}">${volume(n)[1]}</span><small>${num(n)}</small>`}
function star(n) {
  let on=state.save.includes(n.id);
  return `<button data-star="${n.id}" aria-pressed="${on}" aria-label="${on?'取消收藏':'收藏'}" title="${on?'取消收藏':'收藏'}" class="icon star ${on?'on':''}">${icon('bookmark',20,on)}</button>`;
}
function audio(s){return `<button class="speak icon" aria-label="朗讀日文" title="朗讀日文" data-say="${h(plain(s))}">${icon('sound',18)}</button>`}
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
function to(hash){if(location.hash==='#'+hash)render();else location.hash=hash}
function nav(active) {
  $('nav').innerHTML=[['home','home','首頁'],['all','book','筆記'],['reread','flip','重讀'],['saved','bookmark','收藏']].map(([id,ic,name])=>`<a href="#${id}" ${id===active?'aria-current="page"':''}>${icon(ic,18)}${name}</a>`).join('');
}
function rows(arr){
  return arr.map(n=>`<div class="entry">
    <a href="#note/${n.id}"><span class="label">${badge(n)}</span><div><strong lang="ja">${h(n.title)}</strong><p>${h(n.zh)}</p></div>
    ${state.read.includes(n.id)?'<span class="read" title="已讀">'+icon('check',16)+'</span>':''}</a>${star(n)}</div>`).join('');
}
function empty(title,detail){return `<div class="empty">${icon('book',36)}<h3>${title}</h3><p>${detail}</p><a class="outline" href="#all">瀏覽所有筆記</a></div>`}
function home(){
  const d=new Date(), day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  const listOfDays=['m002','m004','m019','m021','m008','m015','m020','m024','m035','m005','m014','m022','m045','m062','m095','a002','m077','m081','a012','m031','b034','m074','a015','m010','m137','a001','m011','m001','m003','m025','m012'];
  const n=index.get(listOfDays[Math.abs(day-Date.parse(state.firstDay)/86400000)%listOfDays.length])||index.get('m002');
  const sentence=n.id==='m002'?n.lines.find(l=>l.includes('大阪'))||sample(n):sample(n);
  const last=index.get(state.place?.id)||items[0];
  const recent=state.read.slice(0,4).map(id=>index.get(id));
  const list=recent.length?recent:['b003','m008','a002','k001'].map(id=>index.get(id)).filter(Boolean);
  main.innerHTML=`<section class="hero">
    <div class="heroText">
    <div class="kicker">${icon('sun',21)} 今日文法 <span class="slash"></span><span>${volume(n)[1]}　${num(n)}</span></div>
    <h1 lang="ja">${h(n.title.split(/[／/]/)[0])}</h1>
    <p class="meaning">${h(n.zh)}</p>
    <div class="quote" lang="ja"><span>${ink(sentence)}</span>${audio(sentence)}</div>
    <div class="actions"><a class="primary" href="#note/${n.id}">閱讀筆記 ${icon('arrow',17)}</a>${star(n)}</div>
    </div></section>
  <div class="desk"><section class="library"><div class="sectionTitle"><h2>我的書架</h2>
    <a href="#all">全部 ${items.length} 篇 ${icon('next',14)}</a></div>
    <div class="shelf">${Object.entries(volumes).map(([v,[title,label,vol]])=>{
      const count=items.filter(t=>which(t)===v).length, read=state.read.filter(id=>id[0]===v).length;
      return `<a class="volume ${v}" href="#all/${v}"><div class="cover"><span>巻之${vol}</span></div>
      <div class="booktext"><h3>${title}</h3><p>${count} 篇<span>·</span>已讀 ${read}</p><div class="meter"><div style="width:${read/count*100}%"></div></div></div>${icon('next',16)}</a>`
    }).join('')}</div></section>
    <section class="today"><div class="sectionTitle"><h2>${state.place?'接著讀':'隨手翻閱'}</h2><span>大阪・西長堀</span></div>
      <div class="daily">
        <div class="last"><div class="label">${icon('book',17)} ${state.place?'上次讀到':'從第一篇開始'} · ${volume(last)[1]} ${num(last)}</div>
        <h3 lang="ja">${h(last.title)}</h3><p>${h(last.zh)}</p></div>
        <div class="actions"><a href="#note/${last.id}" class="primary" data-resume>${state.place?'繼續閱讀':'開始閱讀'} ${icon('arrow',17)}</a><button class="icon" data-go="random" aria-label="隨機翻一篇" title="隨機翻一篇">${icon('shuffle',20)}</button></div>
      </div>
    </section></div>
    <div class="sectionTitle"><h2>${recent.length?'最近閱讀':'選讀筆記'}</h2><div class="links"><a href="#compare">文型對照</a><a href="#changes">勘誤紀錄 ${icon('next',14)}</a></div></div>
    <div class="paper">${rows(list)}</div>`;
}
function top(title,extra='',href='home'){return `<div class="sectionTitle pageTitle"><div><a href="#${href}" class="icon" aria-label="返回">${icon('back',21)}</a><h1>${title}</h1></div>${extra}</div>`}
function tabs(path,current) {
 return `<div class="tabs">${[['','全部'],...Object.entries(volumes).map(([k,v])=>[k,v[1]])].map(([id,title])=>`<a href="#${path}${id?'/'+id:''}" ${id===current?'aria-current="page"':''}>${title}</a>`).join('')}</div>`;
}
function library(mode,v=''){
 const saved=mode==='saved',changes=mode==='changes';
 const source=saved?state.save.map(id=>index.get(id)):items;
 const arr=source.filter(n=>!v||which(n)===v), log=fixes.filter(({n})=>!v||which(n)===v);
 let links=saved?`<button class="outline" data-go="readSaved" data-book="${v}" ${!arr.length?'disabled':''}>重讀收藏</button>`:changes?'<a class="link" href="#about">校對說明</a>':'<div class="links"><a href="#compare">文型對照</a><a href="#changes">勘誤紀錄</a></div>';
 const topics=[...new Set(arr.map(n=>n.topic).filter(Boolean))];
 main.innerHTML=top(saved?'我的收藏':changes?'勘誤紀錄':'全部筆記',links)+tabs(mode,v)+`<div class="filter">
    <span id="size">${changes?log.length+' 處修訂':arr.length+' 篇筆記'}</span>
    ${!changes?`<div>${topics.length&&v?`<select id="topic" aria-label="篩選主題"><option value="">所有主題</option>${topics.map(t=>`<option>${h(t)}</option>`).join('')}</select>`:''}<button class="quiet" data-action="unread">只看未讀</button></div>`:''}</div>
    <div id="results" class="paper">${changes?log.map(({n,f})=>`<a class="correction" href="#note/${n.id}"><span class="label">${badge(n)}</span><div>${diff(f)}</div></a>`).join('')||empty('這一冊沒有勘誤','目前沒有符合的項目。'):rows(arr)||empty('還沒有收藏','按筆記旁的書籤，就能在這裡找到它。')}</div>`;
 if(changes)return;
 const toggle=$('[data-action="unread"]');
 function filter(){
   const subject=$('#topic')?.value, res=arr.filter(n=>(!subject||n.topic===subject)&&(!toggle.classList.contains('picked')||!state.read.includes(n.id)));
   $('#results').innerHTML=rows(res)||empty('沒有符合的筆記','試試其他篩選條件。');
   $('#size').textContent=res.length+' 篇筆記';
 }
 toggle.onclick=()=>{toggle.classList.toggle('picked');filter()};
 if($('#topic'))$('#topic').onchange=filter;
}
function diff([before,after,why]){return `<div class="diff"><del>${h(before)}</del> ${icon('arrow',15)} <ins>${h(after)}</ins></div><p>${h(why)}</p>`}
function search(){
 main.innerHTML=top('搜尋筆記')+`<div class="field">${icon('search',22)}<input type="search" id="query" autocomplete="off" spellcheck="false" placeholder="輸入日文、中文、例句或筆記編號" value="${h(searchTerm)}"></div><div id="matches"></div>`;
 const q=$('#query');
 function show(){
   searchTerm=q.value;
   const s=normalized(searchTerm.trim());
   let hits=items.filter(n=>s&&(hay.get(n.id).includes(s)||normalized(state.memos[n.id]||'').includes(s))).sort((a,b)=>Number(normalized(b.title).includes(s))-Number(normalized(a.title).includes(s)));
   if(!s){$('#matches').innerHTML=`<div class="suggest">試試看 ${['大阪','可能形','とともに','謙讓','敬語'].map(t=>`<button class="outline" data-query="${t}">${t}</button>`).join('')}</div>`;return}
   $('#matches').innerHTML=`<p class="filter">找到 ${hits.length} 篇</p><div class="paper">${rows(hits)||empty('沒有符合的筆記','換個關鍵字，或試試文型的一部分。')}</div>`;
 }
 q.oninput=show;show();q.focus();q.select();
}

function comment(s,n){
  if(!['m','a'].includes(which(n)))return ink(s);
  return ink(s).replace(/第(\d{1,3})條/g,(match,num)=>{
    const id=which(n)+num.padStart(3,'0');
    return index.has(id)&&id!==n.id?`<a class="ref" href="#note/${id}">${match}</a>`:match;
  });
}
function body(n){
  return n.lines.map((s,i)=>{
    const ex=/【[^】]+】/.test(s)&&!/^(\s*意味|接続|注意|例外|用法|補足)/.test(s);
    if(ex)return `<div class="example"><div lang="ja">${ink(s)}</div>${audio(s)}</div>`;
    return `<p lang="ja" class="${/^(意味|接続|注意|例外|用法|補足|ポイント|比較|参考)/.test(s)?'hint':'prose'}">${comment(s,n)}</p>`
  }).join('');
}
function detail(n){
 if(!n){to('all');return}
 const i=items.indexOf(n), prev=items[i-1], next=items[i+1];
 state.read=[n.id,...state.read.filter(x=>x!==n.id)];save();
 const back=restoreURL||'all/'+which(n);
 const ref=(n.sources||[]).filter(u=>/^https:\/\//.test(u));
 main.innerHTML=`<div class="narrow"><div class="sectionTitle pageTitle">
 <a class="link" href="#${h(back)}" data-restore>${icon('back')} ${({reread:'重讀',search:'搜尋結果',compare:'文型對照',saved:'我的收藏',changes:'勘誤紀錄',home:'首頁'})[back.split('/')[0]]||volume(n)[0]}</a>
 <div class="actions"><button class="outline" data-go="random">${icon('shuffle',17)}隨手翻閱</button>${star(n)}</div></div>
 <article class="paper lesson"><div class="label">${badge(n)} <span>${h(n.topic||'')}</span></div>
 <h1 lang="ja">${h(n.title)}</h1><p class="gloss">${h(n.zh)}</p>
 <div class="body">${body(n)}</div>
 ${n.fixes.length?`<details class="errata" ${back.startsWith('changes')?'open':''}><summary>勘誤與用法 · ${n.fixes.length}</summary>${n.fixes.map(diff).join('')}</details>`:''}
 ${ref.length?`<div class="sources">核對資料　${ref.map((u,i)=>`<a rel="noreferrer" href="${h(u)}" target="_blank">${h(new URL(u).hostname)} ${i+1} ↗</a>`).join('　')}</div>`:''}
 <label class="memo">${icon('edit',17)} 我的註記 <small>自動儲存於本機</small>
 <textarea maxlength="2000" rows="3" placeholder="寫下自己的例句、用法或記憶法…">${h(state.memos[n.id])}</textarea></label>
 <div class="origin">大阪・西長堀　${volume(n)[3]}　／　卷${volume(n)[2]}・${num(n)}</div></article>
 <div class="paging">${prev?`<a href="#note/${prev.id}">${icon('back',17)} 上一篇</a>`:'<span></span>'}
 <a href="#all/${which(n)}">本冊目錄</a>
 ${next?`<a href="#note/${next.id}">下一篇 ${icon('arrow',17)}</a>`:'<span></span>'}</div></div>`;
 $('.memo textarea').oninput=e=>{const str=e.target.value;if(str)state.memos[n.id]=str;else delete state.memos[n.id];save()};
}
function compare(){
 const extra={
   '～ようか～まいか':['猶豫要不要做某事。','留学しようかするまいか、まだ迷っている。'],
   '～というか～というか':['換個說法，一時難以形容。','驚いたというか、あきれたというか、言葉が出なかった。']
 };
 const related=(group,level)=>group[level].map((s,i)=>{
    const ids=group.links[level][i];
    if(!ids.length){
      const [meaning,example]=extra[s];
      return `<details><summary>${h(s)}</summary>補充 · ${meaning}<p lang="ja">${example} ${audio(example)}</p></details>`;
    }
    const more=ids.slice(1).map(id=>`<a class="related" href="#note/${id}">另見 ${volume(index.get(id))[1]} ${num(index.get(id))}</a>`).join('');
    return `<div><a lang="ja" href="#note/${ids[0]}">${h(s)}</a>${more}${group.topic==='対比'&&ids[0]==='m009'?'<p lang="ja">兄は静かなのに対して、弟はよくしゃべる。</p>':''}</div>`;
 }).join('');
 main.innerHTML=top('文型對照','<a class="link" href="#all">全部筆記</a>')+
 `<p class="filter">按原稿主題對照中級和上級文型，點選文型查閱相關筆記。</p>
 <div class="paper">${window.NOTEBOOK.comparisons.map(group=>`<div class="compare"><h3 lang="ja">${h(group.topic)}</h3><div><b>中級</b>${related(group,'middle')}</div><div><b>上級</b>${related(group,'advanced')}</div></div>`).join('')}</div>`;
}
function about(){
 main.innerHTML=`<div class="narrow">${top('關於這本手帖')}
 <article class="paper lesson about"><p class="kicker">大阪・西長堀　2011 — 2012</p>
 <h2>留學時抄下的日語筆記</h2>
 <p>古哲明在大阪留學時整理的四份筆記，從像九官鳥一樣跟著複誦的聽力心得，到動詞變化、文型和當時記下的日常對話。四份原稿的頁首都留著「大阪西長堀」。</p>
 <p>這一版從原來的 HTML 整理出 ${items.length} 篇筆記。文型保留原編號，插入的補記以 ⁺ 標示。動詞、敬語和詞彙表拆成短篇，另加繁中釋義和示範例句。卷別沿用原筆記的程度分類，未對應現行檢定級別。</p>
 <h3>校對方式</h3><p>四份原稿都保留在專案裡。日文誤植、接續與用字修訂可在<a href="#changes">勘誤紀錄</a>對照。標點、段落、例句編號、日期的星期與重複內容另作整理。這是 AI 協助校對的私人讀書筆記，仍可能有疏漏。</p>
 <h3>原筆記列出的參考書</h3><ul lang="ja"><li>中国語表現の仕組み（蕭橘 編著）</li><li>完全マスター2級 日本語能力試験文法問題対策</li><li>改訂版 どんなときどう使う 日本語表現文型500</li><li>新完全マスター文法 日本語能力試験 N1</li><li>ハイスコア文法1級 日本語能力試験で差をつける出題基準外の表現</li></ul>
 <h3>進度和隱私</h3><p>收藏、註記和閱讀紀錄只留在本機。網頁與 Android 各自保存，換裝置或清除資料前，請先在<a href="#settings">手帖設定</a>匯出。朗讀需要裝置有可離線使用的日語語音。</p></article></div>`;
}
// A continuous reader. Keep its order stable even as individual notes are reopened.
let readOrder=[], readerScope='', pageSize=6, observer=null, resume=false;
function reread(scope='',offset='0'){
 scope=scope==='recent'||/^saved[bmak]?$/.test(scope)||Object.keys(volumes).includes(scope)||scope==='all'?scope:(state.read.length?'recent':'all');
 if(readerScope!==scope||!readOrder.length){
    readerScope=scope;
    if(scope==='recent')readOrder=[...state.read];
    else if(scope.startsWith('saved'))readOrder=state.save.filter(id=>!scope[5]||scope[5]===id[0]);
    else readOrder=items.filter(n=>scope==='all'||which(n)===scope).map(n=>n.id);
 }
 const list=readOrder.map(id=>index.get(id));
 const start=Math.min(Math.max(0,parseInt(offset,10)||0),Math.max(0,Math.floor((list.length-1)/pageSize)*pageSize));
 const end=Math.min(start+pageSize,list.length);
 const current=list.slice(start,end);
 const options=[['recent','最近讀過'],['saved','我的收藏'],['all','全部筆記'],...Object.entries(volumes).map(([k,v])=>[k,v[0]])];
 if(scope.startsWith('saved')&&scope[5])options.push([scope,'本冊收藏']);
 const select=`<select id="scope" aria-label="重讀範圍">${options.map(([v,str])=>`<option value="${v}" ${scope===v?'selected':''}>${str}</option>`).join('')}</select>`;
 const page=off=>`#reread/${scope}/${off}`;
 const pager=`<div class="paging">
   ${start>0?`<a href="${page(start-pageSize)}">${icon('back',16)} 上一頁</a>`:'<span></span>'}
   <span>${start+1} – ${end} ／ ${list.length}</span>
   ${end<list.length?`<a href="${page(end)}">下一頁 ${icon('arrow',16)}</a>`:`<a href="${page(0)}">從頭讀 ${icon('flip',16)}</a>`}
 </div>`;
 main.innerHTML=`<div class="narrow">${top('重讀',select)}
 ${!list.length?empty('這裡還沒有筆記',scope==='recent'?'讀過的筆記會出現在這裡。':'按下書籤就可以重讀收藏。'):pager+current.map(n=>`<article data-reading="${n.id}" class="paper lesson reader">
   <div class="between"><span class="label">${badge(n)} <span>${h(n.topic||'')}</span></span>${star(n)}</div>
   <h1 lang="ja"><a href="#note/${n.id}">${h(n.title)}</a></h1><p class="gloss">${h(n.zh)}</p>
   <div class="body">${body(n)}</div>
   ${state.memos[n.id]?`<p class="personal">${h(state.memos[n.id])}</p>`:''}
   <a class="link" href="#note/${n.id}">開啟單篇與註記 ${icon('arrow',15)}</a></article>`).join('')+pager}</div>`;
 $('#scope').onchange=e=>to('reread/'+e.target.value+'/0');
 if('IntersectionObserver'in window){
   observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting&&entry.target.isConnected){
      const id=entry.target.dataset.reading;
      state.read=[id,...state.read.filter(t=>t!==id)];rememberReader();save();
    }
   },{rootMargin:'0px 0px -45% 0px'});
   document.querySelectorAll('[data-reading]').forEach(el=>observer.observe(el));
 }
}
function settings(){
 main.innerHTML=`<div class="narrow">${top('手帖設定')}
 <section class="paper prefs"><h3>內文字級</h3><div class="tabs">${[1,1.15,1.3].map((s,i)=>`<button data-zoom="${s}" aria-pressed="${s===state.size}">${['標準','大','特大'][i]}</button>`).join('')}</div>
 <p lang="ja" class="typeTest">大阪で日本語を勉強しました。</p>
 <h3>備份與轉移</h3><p>已讀 ${state.read.length} 篇，收藏 ${state.save.length} 篇，寫了 ${Object.keys(state.memos).length} 則註記。網頁與 Android 的資料各自存在裝置上。匯出後，請在另一台裝置選「匯入進度」。</p>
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
   popup.innerHTML=`<h2 id="dialog-title">匯入這份進度？</h2><p>備份內有 ${next.read.length} 篇已讀、${next.save.length} 篇收藏和 ${Object.keys(next.memos).length} 則註記。匯入會覆蓋目前裝置的紀錄。</p><div class="actions"><button class="outline" id="cancel">取消</button><button class="primary" id="confirm">覆蓋並匯入</button></div>`;
   popup.showModal();$('#cancel').onclick=()=>popup.close();$('#confirm').onclick=()=>{state=next;save();readerScope="";popup.close();render();note('已匯入進度。')};
 }catch(_){note('檔案格式不符，原有進度未變更。')}
};
let lastRoute='',priorScroll=0, originFilters=null;
function render(){
 observer?.disconnect();observer=null;
 const [page,id='',offset='0']=(location.hash.slice(1)||'home').split('/');
 if(page==='note'&&!lastRoute.startsWith('note/')){
   restoreURL=lastRoute; savedY=priorScroll;
   originFilters={unread:!!$('.quiet.picked'),topic:$('#topic')?.value};
 }
 const restore=lastRoute.startsWith('note/')&&restoreURL===(location.hash.slice(1)||'home');
 lastRoute=(location.hash.slice(1)||'home');
 if(page!=='note')restoreURL='';
 lastHomeDay=stamp();document.documentElement.style.setProperty('--scale',state.size);
 nav(page==='note'||page==='compare'||page==='changes'?'all':page);
 if(!['note','reread'].includes(page))readerScope='';
 switch(page){
 case 'search':search();break;
 case 'all':case 'saved':case 'changes':library(page,volumes[id]?id:'');break;
 case 'note':detail(index.get(id));break;
 case 'reread':reread(id,offset);break;
 case 'settings':settings();break;
 case 'about':about();break;
 case 'compare':compare();break;
 default:home();
 }
 if(restore&&originFilters){
  if(originFilters.topic&&$('#topic')){$('#topic').value=originFilters.topic;$('#topic').onchange()}
  if(originFilters.unread)$('.quiet')?.click();
 }
 const savedPlace=state.place;
 const resumeHere=resume&&page==='note'&&id===savedPlace?.id;
 resume=false;
 window.scrollTo(0,resumeHere?Math.max(0,document.documentElement.scrollHeight-innerHeight)*savedPlace.y:restore?savedY:0);
 if(page==='note'&&index.has(id)){state.place={id,y:resumeHere?savedPlace.y:0};save()}
 document.title=(page==='note'?index.get(id)?.title+' · ':'')+'大阪日語手帖';
}
document.addEventListener('click',e=>{
 const t=e.target.closest('a,button');if(!t)return;
 const {star:id,say:s,go,query:q,zoom}=t.dataset;
 if(t.matches('a[href^="#"]')){
   priorScroll=scrollY;resume=t.hasAttribute("data-resume");
   if(t.hash===location.hash){e.preventDefault();render()}
   return;
 }
 if(id){
  if(readerScope.startsWith('saved'))readerScope='';
  if(state.save.includes(id)){state.save=state.save.filter(x=>x!==id);note('已取消收藏')}
  else{state.save.unshift(id);note('已加入收藏')}
  save();if(lastRoute.startsWith('saved'))render();else t.outerHTML=star(index.get(id));return;
 }
 if(s)return say(s);

 if(q){searchTerm=q;return to('search')}
 if(zoom){state.size=+zoom;save();render();return}
 switch(go){
  case 'search':case 'settings':to(go);break;
  case 'random':{
   const others=items.filter(n=>n.id!==state.place?.id&&!n.private);
   to('note/'+others[Math.floor(Math.random()*others.length)].id);break;
  }
  case 'readSaved':readerScope='';to('reread/saved'+t.dataset.book+'/0');break;
  case 'export':backup();break;
  case 'import':$('#import').click();break;
 }
});
document.addEventListener('keydown',e=>{
 if(popup.open||e.isComposing)return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();return to('search')}
 if(e.key==='Escape'&&lastRoute!=='home')return to('home');
 if(e.target.closest('input,textarea,button,select,summary,a')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(lastRoute.startsWith('note/')){
   const i=items.findIndex(n=>n.id===lastRoute.slice(5));
   if(e.key==='ArrowRight'&&items[i+1])to('note/'+items[i+1].id);
   if(e.key==='ArrowLeft'&&items[i-1])to('note/'+items[i-1].id);
 }
});
let scrollTimer;
function rememberReader(){
 const top=innerHeight*.30;
 const nodes=[...document.querySelectorAll('[data-reading]')];
 const el=nodes.find(node=>node.getBoundingClientRect().bottom>=top);
 if(!el)return;
 const rect=el.getBoundingClientRect();
 state.place={id:el.dataset.reading,y:Math.min(1,Math.max(0,-rect.top/Math.max(1,rect.height-innerHeight+210)))};
 clearTimeout(scrollTimer);scrollTimer=setTimeout(save,180);
}
function remember(){
 if(lastRoute.startsWith('reread'))return rememberReader();
 if(!lastRoute.startsWith('note/')||!state.place||location.hash.slice(1)!==lastRoute)return;
 const max=document.documentElement.scrollHeight-innerHeight;
 state.place.y=max>0?Math.min(1,Math.max(0,scrollY/max)):0;
 clearTimeout(scrollTimer);scrollTimer=setTimeout(save,180);
}
window.addEventListener('scroll',remember,{passive:true});
window.addEventListener('pagehide',save);
window.addEventListener('hashchange',render);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();if(!document.hidden&&stamp()!==lastHomeDay&&lastRoute==='home')render()});
history.scrollRestoration='manual';
document.querySelectorAll('[data-icon]').forEach(t=>t.innerHTML=icon(t.dataset.icon,t.dataset.icon==='settings'?21:18));
render();
})();
