function profiles(){return Object.keys(localStorage).filter(k=>k.startsWith(key(''))).map(k=>k.slice(key('').length)).filter(n=>n!==who)}
function account(){
 modal(`<h2>本机存档 · ${esc(who)}</h2><p>输入用户名新建或切换存档。仅在当前浏览器保存，无密码。换设备请先导出 JSON。</p>
 <form onsubmit="event.preventDefault();login($('uname').value)"><input id="uname" required maxlength="24" placeholder="用户名" list="names"><datalist id="names">${profiles().map(n=>'<option value="'+esc(n)+'">').join('')}</datalist> <button class="pill dark">登录</button></form>
 <div class="row"><button class="pill" onclick="backup()">导出 JSON</button><button class="pill" onclick="upload(false)">导入存档</button><button class="pill" onclick="share(this)">复制对比链接</button></div><p>链接包含你的用户名和全部收藏，只分享给信任的人。</p>`)
}
function login(n,items){
 n=n.trim()
 if(!n||n.length>24)return alert('请输入 1 到 24 个字符')
 if(!items&&!localStorage.getItem(key(n))&&who=='游客'&&Object.keys(fav).length&&confirm('将游客收藏复制到新存档？'))items=fav
 who=localStorage.fanshuName=n
 fav=items||read(n)
 localStorage.setItem(key(n),JSON.stringify(fav));panel.close();go(0)
}
const dump=()=>JSON.stringify({name:who,items:fav})
function backup(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([dump()],{type:'application/json'}));a.download='fanshu-'+encodeURIComponent(who)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function share(b){
 let url=location.href.split('#')[0]+'#vs='+encodeURIComponent(dump())
 try{await navigator.clipboard.writeText(url);b.textContent='已复制'}catch{prompt('复制对比链接',url)}
}
function validate(s){
 let {name,items}=JSON.parse(s)
 if(typeof name!='string'||!name.trim()||name.length>24||!items||typeof items!='object'||Array.isArray(items)||Object.entries(items).some(([k,v])=>!/^([ac])\d+$/.test(k)||![1,2].includes(v)))throw Error()
 return {name:name.trim(),items}
}
function upload(vs){
 let f=document.createElement('input');f.type='file';f.accept='.json'
 f.onchange=async()=>{try{
 let a=f.files[0];if(a.size>100000)throw Error()
 let p=validate(await a.text())
 if(vs){peer=p;compare()}else if(!localStorage.getItem(key(p.name))||confirm('覆盖本机同名存档「'+p.name+'」？'))login(p.name,p.items)
 }catch{alert('无法读取，请选择番薯导出的 JSON 文件')}};f.click()
}
function compare(){
 let names=profiles()
 modal(`<h2>比一比</h2><p>选择本机的另一个用户，或打开朋友的对比链接、导入对方的 JSON。</p>
 <div class="row"><select id="other"><option value="">选择本机存档</option>${names.map(n=>'<option>'+esc(n)+'</option>').join('')}</select><button class="pill" onclick="upload(true)">读取好友 JSON</button><button class="pill dark" onclick="share(this)">分享我的收藏</button></div><small>分享链接含用户名和全部收藏，仅发给信任的人。</small><div id="result"></div>`)
 $('other').onchange=e=>{let n=e.target.value;peer=n?{name:n,items:read(n)}:null;overlap()};overlap()
}
function overlap(){
 if(!peer){$('result').innerHTML='';return}
 let keys=Object.keys(peer.items).filter(k=>fav[k]),total=new Set([...Object.keys(fav),...Object.keys(peer.items)]).size
 $('result').innerHTML=`<h3 class="row">${esc(who)} × ${esc(peer.name)} · 重合度 ${Math.round(keys.length*100/(total||1))}%</h3><p>共同收藏 ${keys.length} 项 / 合计去重 ${total} 项 · ★ 双方都特别收藏</p>`+keys.map(k=>{
 let c=k[0]=='c'?C[k.slice(1)]:null,x=c?find(c.from):find(k.slice(1))
 return x?entry(x,(c?' · '+nameOf(c[0]):'')+(fav[k]+peer.items[k]==4?' ★':'')):''
 }).join('')
}
fetch('data.json').then(r=>r.json()).then(data=>{
 D=data
 for(let x of D){
 x.img = 'covers/' + x.i + '.jpg';
 (groups[x.n]??=[]).push(x)
 x.search=x.n+x.title+x.cast.map(c=>c[0]+c[2]+nameOf(c[0])+nameOf(c[2])).join('')
 for(let c of x.cast){c.from=x.i;C[c[5]]??=c}
 }
 localStorage.setItem(key(who),JSON.stringify(fav));render()
 if(location.hash.startsWith('#vs=')){
 try{peer=validate(decodeURIComponent(location.hash.slice(4)));compare()}catch{alert('对比链接无效')}
 history.replaceState(null,'',location.pathname)
 }
}).catch(e=>{$('grid').textContent='载入失败，请刷新重试';console.error(e)})


