const $=id=>document.getElementById(id), panel=$('panel'),q=$('q'),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key=n=>'fanshu:v1:'+n, read=n=>JSON.parse(localStorage.getItem(key(n))||'{}')
let who=localStorage.fanshuName||'游客', fav=read(who),D=[],C={},groups={},mine=0,tab=0,order=0,peer
const label=x=>x.n+(x.part?' · '+x.part:''), find=i=>D.find(x=>x.i==i)
const cn={'Frieren':'芙莉莲','Fern':'菲伦','Stark':'休塔尔克','Himmel':'辛美尔','Eisen':'艾泽','Heiter':'海塔','Flamme':'芙拉梅','Sein':'赞因','Denken':'邓肯','Übel':'尤蓓尔','Tanezaki, Atsumi':'种崎敦美','Ichinose, Kana':'市之濑加那','Kobayashi, Chiaki':'小林千晃','Okamoto, Nobuhiko':'冈本信彦','Gotou, Hitori':'后藤一里','Yamada, Ryou':'山田凉','Ijichi, Nijika':'伊地知虹夏','Kita, Ikuyo':'喜多郁代','Aoyama, Yoshino':'青山吉能','Hiroi, Kikuri':'广井菊里','Gojou, Satoru':'五条悟','Nakamura, Yuuichi':'中村悠一','Itadori, Yuuji':'虎杖悠仁','Fushiguro, Megumi':'伏黑惠','Kugisaki, Nobara':'钉崎野蔷薇','Forger, Anya':'阿尼亚','Forger, Yor':'约尔','Forger, Loid':'洛伊德','Hayami, Saori':'早见沙织','Hanazawa, Kana':'花泽香菜','Kamiya, Hiroshi':'神谷浩史','Matsuoka, Yoshitsugu':'松冈祯丞','Kaji, Yuuki':'梶裕贵','Uchida, Maaya':'内田真礼','Yuuki, Aoi':'悠木碧','Maomao':'猫猫','Jinshi':'壬氏','Miyamizu, Mitsuha':'宫水三叶','Tachibana, Taki':'立花泷'}
const nameOf=s=>esc(cn[s]||s.replace(',',''))

const touchLayout=matchMedia('(max-width:760px), (pointer:coarse)')
const trail=[]
let level=0, waiting=false
const session=Date.now()
function remember(){
 if(level)trail[level-1].scroll=panel.scrollTop
}
function showLevel(n,save=true){
 if(save)remember()
 level=n
 if(!n){
  if(panel.open)panel.close()
  return
 }
 const page=trail[n-1]
 if($('body')!==page.node)$('body').replaceWith(page.node)
 page.node.querySelectorAll('[data-key]').forEach(b=>b.outerHTML=heart(b.dataset.key))
 $('back').textContent=n===1?'‹ 返回列表':'‹ 返回上一级'
 $('where').textContent=page.title
 if(!panel.open)panel.showModal()
 $('back').focus({preventScroll:true})
 panel.scrollTop=page.scroll
}
function modal(html,title='',swap=false){
 const node=document.createElement('div')
 node.id='body'
 node.innerHTML=html
 const n=swap&&level?level:level+1

 trail.length=n-1
 trail.push({node,title,scroll:0})
 history[swap&&n>0&&panel.open?'replaceState':'pushState']({session,n},'')
 showLevel(n,!swap)
}
function backOne(){
 if(!waiting&&level){waiting=true;history.back()}
}
window.addEventListener('popstate',e=>{
 waiting=false
 showLevel(e.state?.session===session&&trail[e.state.n-1]?e.state.n:0)
})
panel.oncancel=e=>{e.preventDefault();backOne()}
panel.onclose=()=>{
 if(level&&!panel.open){
  const count=level
  level=0
  trail.length=0
  history.go(-count)
 }
}
panel.onclick=e=>{
 if(e.target!==panel)return
 const b=panel.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)backOne()
}
function seasons(button,id){
 if(!touchLayout.matches){button.parentNode.classList.toggle('open');return}
 const x=find(id)
 modal('<h2>'+esc(x.n)+'</h2><p>选择要查看的分季或剧场版</p>'+groups[x.n].map(y=>entry(y,' · '+y.year)).join(''),'选择分季')
}
function stats(){
 let a=0,c=0,s=0
 for(let k in fav){k[0]=='c'?c++:a++;if(fav[k]==2)s++}
 let v=Math.min(100,Math.round(100*(1-Math.exp(-(a*3+c+s*2)/65))))
 return {a,c,s,v}
}
function score(){
 let {a,c,s,v}=stats()
 modal('<h2>二次元浓度 · '+v+'%</h2><p>'+['三次元路过','片头曲不跳了','追番常驻民','光听声音就能认人','户口已迁入二次元'][Math.min(4,Math.floor(v/20))]+'</p><progress max="100" value="'+v+'"></progress><h3 class="row">'+a+' 部作品　'+c+' 个角色　'+s+' 个特别收藏</h3><p>每部作品 3 分，每个角色 1 分，特别收藏额外加 2 分。分季独立计分，同一角色只算一次。浓度 = 100 × (1 − e^(−总分 / 65))，四舍五入。纯属娱乐！</p><button class="pill dark" onclick="compare()">和朋友比一比</button>')
}
function heart(k){
 let v=fav[k]||0,t=['收藏','升级为特别收藏','取消特别收藏并移出收藏'][v]
 return `<button data-key="${k}" aria-label="${t}" title="${t}" class="heart v${v}" onclick="toggleFav('${k}')"><svg viewBox="0 0 24 24" fill="${v?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8"><path d="${v==2?'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z':'M12 21C-8 8 6-2 12 6C18-2 32 8 12 21Z'}"/></svg></button>`
}
function toggleFav(k){
 if(fav[k]==2)delete fav[k];else fav[k]=(fav[k]||0)+1
 localStorage.setItem(key(who),JSON.stringify(fav))
 document.querySelectorAll('[data-key="'+k+'"]').forEach(b=>b.outerHTML=heart(k))
 $('pct').textContent=stats().v+'%'
 if(mine)render()
}
function go(m){mine=m;tab=0;q.value='';render()}
q.oninput=render
function render(){
 $('pct').textContent=stats().v+'%'
 $('user').textContent=who=='游客'?'登录':who
 document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('on',i==mine))
 let match=s=>s.toLowerCase().includes(q.value.trim().toLowerCase())
 let list=mine?D.filter(x=>fav['a'+x.i]&&tab!=2&&(tab!=3||fav['a'+x.i]==2)):Object.values(groups).map(g=>g[0]).filter(x=>!tab||groups[x.n].some(y=>y.tags.includes(['','Action','Fantasy','Romance','Comedy'][tab])))
 list=list.filter(x=>(mine?[x]:groups[x.n]).some(y=>match(y.search)))
 if(order)list.sort((a,b)=>order==1?b.year-a.year:(b.rating||0)-(a.rating||0))
 let chars=mine&&tab!=1?Object.values(C).filter(c=>fav['c'+c[5]]&&(tab!=3||fav['c'+c[5]]==2)&&match(c[0]+c[2]+nameOf(c[0])+nameOf(c[2]))):[]
 $('heading').innerHTML=(mine?'我的收藏':'番剧图鉴')+'<small>'+list.length+(mine?' 部 · '+chars.length+' 个角色':' 个系列')+'</small>'
 $('filters').innerHTML=(mine?['全部','番剧','角色','特别收藏']:['全部','动作','奇幻','恋爱','喜剧']).map((t,i)=>`<button class="${tab==i?'on':''}" onclick="tab=${i};render()">${t}</button>`).join('')+'<select aria-label="排序" onchange="order=+this.value;render()">'+['推荐顺序','最新播出','豆瓣高分'].map((t,i)=>'<option value="'+i+'" '+(order==i?'selected':'')+'>'+t+'</option>').join('')+'</select>'
 $('grid').innerHTML=list.map((x,j)=>{
 let g=groups[x.n],t=mine?label(x):x.n
 return `<article class="card"><button class="poster" onclick="detail(${x.i})"><img loading="${j<14?'eager':'lazy'}" src="${x.img}" alt="${t}"></button>${!mine&&g.length>1?`<button class="badge" onclick="seasons(this,${x.i})">▤ ${g.length} 部</button><div class="menu">${g.map(y=>`<button onclick="detail(${y.i})">${y.part} · ${y.year}</button>`).join('')}</div>`:''}${heart('a'+x.i)}<button class="name" onclick="detail(${x.i})" title="${t}">${t}</button></article>`
 }).join('')+chars.map(face).join('')||'<p style="grid-column:1/-1">'+(q.value?'没有匹配项，换个词试试。':'这里还是空的，点封面或角色上的爱心开始收藏。')+'</p>'
}
document.addEventListener('click',e=>document.querySelectorAll('.open').forEach(a=>{if(!a.contains(e.target)||!e.target.closest('.badge'))a.classList.remove('open')}))
function face(c){
 return `<article class="card"><button class="face" onclick="voice(${c[5]})"><img src="${c[1]}" alt="${nameOf(c[0])}"><img src="${c[3]}" alt="${nameOf(c[2])}"></button>${heart('c'+c[5])}<button class="name" onclick="${level?'voice('+c[5]+')':'detail('+c.from+')'}" title="${nameOf(c[0])}">${nameOf(c[0])}</button><button class="cv" onclick="voice(${c[5]})"><small>CV ${nameOf(c[2])}</small></button></article>`
}
function entry(x,s=''){return `<button class="entry" onclick="detail(${x.i})"><img src="${x.img}"><span>${label(x)} ${s}</span></button>`}
function voice(id){
 let c=C[id]
 modal(`<div class="info"><img src="${c[3]}"><div><h2>${nameOf(c[2])}</h2><p>${esc(c[2])}</p><a href="${c[4]}" target="_blank" rel="noopener">全部配音记录 ↗</a></div></div><h3 class="row">图鉴内配音作品</h3>`+D.flatMap(x=>x.cast.filter(y=>y[4]==c[4]).map(y=>entry(x,' · '+nameOf(y[0])))).join(''),'声优作品')
}
function detail(i,swap=false){
 let x=find(i),g=groups[x.n]
 modal(`<div class="info"><div class="card" style="width:29%;flex:none"><img style="width:100%;border-radius:12px" src="${x.img}">${heart('a'+i)}</div><div><h2>${label(x)}</h2><small>${esc(x.title)} · ${x.year}</small><p>动画制作　${esc(x.studio||'暂无')}<br>出品 / 制片机构　${esc(x.producer||'暂无')}</p><a href="https://search.douban.com/movie/subject_search?search_text=${encodeURIComponent(label(x).replace(' · ',' '))}" target="_blank" rel="noopener">豆瓣评分 ${x.rating?'★ '+x.rating.toFixed(1)+'（快照）':'查分'} ↗</a>　<a href="https://myanimelist.net/anime/${i}/_/characters" target="_blank" rel="noopener">演职员 ↗</a></div></div>${g.length>1?'<div class="row">'+g.map(y=>`<button class="pill ${y==x?'dark':''}" onclick="detail(${y.i},true)">${y.part}</button>`).join('')+'</div>':''}<h3 class="row">主要角色 <small>${touchLayout.matches?'点头像或 CV 查看配音作品':'悬停看声优，点击看配音作品'}</small></h3><div class="cast">${x.cast.map(face).join('')}</div>`,'作品详情',swap)
}



