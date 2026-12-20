const $=q=>document.querySelector(q),main=$('main'),dlg=$('dialog'),red='#ef3340',ink='#101820',cream='#f8f1e0',white='#ffffff',black='#000000'
const paths={grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M4 5h16M4 12h16M4 19h16',dashboard:'M3 3h7v11H3zM14 3h7v6h-7zM3 18h7v3H3zM14 13h7v8h-7z',edit:'M3 7h5m4 0h9M3 17h10m4 0h4M8 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',plus:'M12 4v16M4 12h16',close:'M5 5l14 14M5 19 19 5'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const url=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)
const brandColors=svg=>svg.replace(/#ee3541/gi,red).replace(/#121921/gi,ink)
const names={'08':'Primary Horizontal','04':'Vertical Lockup','06':'Bottom Aligned','01':'Brand Mark','02':'App Icon','03':'Cutout Icon','07':'Compact Lockup','09':'Icon Lockup'}
let added=JSON.parse(localStorage.taUploads||'[]'),items,page,mode='grid',selected='01',m=red,w=ink,bg=white
const thread=red,deep=ink,flannel='#53565a'
const backdrop=()=>['white','muslin','red-muslin'].includes(page)?deep:white
const sets={original:['Full Color',red,ink],'red-muslin':['Red + Muslin',red,cream],'red-flannel':['Red + Flannel',red,flannel],red:['Red Thread',thread],ink:['Ink',deep],muslin:['Muslin',cream],flannel:['Flannel',flannel],black:['Full Black',black],white:['Full White',white]}
function paint(a,c,d){
 return a.svg.replace(/#ef3340|#101820|#f8f1e0/gi,x=>x.toLowerCase()===red?c:d)
}
function secondaryColor(a){
 if(a.source==='02')return cream
 return sets[page]?.[2]
}
function art(a){
 if(page==='original')return a.svg
 const [,c,word]=sets[page]
 if(word)return paint(a,c,secondaryColor(a))
 if(a.source==='02')return a.svg.replace(/<defs>[\s\S]*?<\/defs>/,'').replace(/<g>[\s\S]*?<\/g>/,g=>'<mask id="cut"><rect width="500" height="500" fill="white"/>'+g.replaceAll('class="st0"','fill="black"')+'</mask>').replace(/(  <rect class="st1".*?\/>)/,'').replace('</svg>','<rect mask="url(#cut)" x="100" y="100" width="300" height="300" rx="66.9" fill="'+c+'"/></svg>')
 return paint(a,c,c)
}
function save(data,name,type='image/svg+xml'){
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
const filename=a=>'TA-'+a.id+'-'+page+'.svg'
async function bundle(ext){
 let body=[],central=[],offset=0,size=0
 for(let a of items){
 let enc=new TextEncoder(),n=enc.encode(filename(a).replace('.svg','.'+ext)),b=ext==='svg'?enc.encode(art(a)):new Uint8Array(await (await raster(art(a),backdrop(),ext)).arrayBuffer()),crc=-1
 for(let v of b){crc^=v;for(let i=0;i<8;i++)crc=crc>>>1^(crc&1?0xedb88320:0)}
 let h=new Uint8Array(30),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(12,33,true);v.setUint32(14,~crc,true);v.setUint32(18,b.length,true);v.setUint32(22,b.length,true);v.setUint16(26,n.length,true)
 body.push(h,n,b);let t=new Uint8Array(46);t.set([80,75,1,2,20,0]);t.set(h.slice(4),6);new DataView(t.buffer).setUint32(42,offset,true);central.push(t,n);size+=46+n.length;offset+=30+n.length+b.length
 }
 let end=new Uint8Array(22);end.set([80,75,5,6]);let v=new DataView(end.buffer);for(let i of [8,10])v.setUint16(i,items.length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);save(new Blob([...body,...central,end]),'TA-'+page+'-'+ext+'.zip','application/zip')
}
function colorDot([,c,word]){
 return '<i aria-hidden="true" style="background:'+c+'">'+(word?'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="'+word+'"/><path d="M2.929 17.071A10 10 0 0 1 17.071 2.929Z" fill="#ef3340"/></svg>':'')+'</i>'
}
function picker(id,title,choices,index){
 const option=(name,dot='')=>dot+'<span>'+esc(name)+'</span>'
 const rows=choices.map((entry,i)=>'<button type="button" role="menuitemradio" aria-checked="'+(index===i)+'" tabindex="-1">'+option(...entry)+'</button>').join('')
 return '<button class="glass-trigger" id="'+id+'" aria-label="'+title+': '+esc(choices[index][0])+'" aria-haspopup="menu" aria-expanded="false" popovertarget="'+id+'-menu">'+option(...choices[index])+'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div popover id="'+id+'-menu" role="menu" aria-label="'+title+'" class="glass-options">'+rows+'</div>'
}
function bindPicker(id,select){
 const trigger=$('#'+id),panel=$('#'+id+'-menu'),rows=[...panel.children]
 const place=()=>{
  const r=trigger.getBoundingClientRect(),below=innerHeight-r.bottom-18,above=r.top-18
  const up=below<Math.min(350,rows.length*44+14)&&above>below
  Object.assign(panel.style,{width:r.width+'px',left:r.left+'px',maxHeight:Math.max(44,up?above:below)+'px',top:up?'auto':r.bottom+8+'px',bottom:up?innerHeight-r.top+8+'px':'auto'})
 }
 panel.ontoggle=()=>{
  const open=panel.matches(':popover-open')
  trigger.setAttribute('aria-expanded',open)
  if(!open)return
  place()
  const current=panel.querySelector('[aria-checked=true]')
  current.focus({preventScroll:true})
  panel.scrollTop=current.offsetTop-(panel.clientHeight-current.offsetHeight)/2
 }
 trigger.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();panel.showPopover()}}
 rows.forEach((row,i)=>{
  row.onclick=()=>{panel.hidePopover();trigger.focus({preventScroll:true});select(i)}
  row.onkeydown=e=>{
   const n=rows.length,next={ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key]
   if(next!==undefined){e.preventDefault();rows[next].focus()}
   if(e.key==='Tab'){panel.hidePopover();trigger.focus({preventScroll:true})}
  }
 })
}
function dismissPicker(){document.querySelector('.glass-options:popover-open')?.hidePopover()}
window.addEventListener('resize',dismissPicker)
window.addEventListener('scroll',dismissPicker)
function colorPicker(){
 const links=Object.entries(sets).map(([id,set])=>'<a href="#'+id+'"'+(page===id?' class="active" aria-current="page"':'')+'>'+colorDot(set)+set[0]+'</a>').join('')
 const dropdown=picker('colors','Color Variation',Object.values(sets).map(set=>[set[0],colorDot(set)]),Object.keys(sets).indexOf(page))
 return '<div class="color-slot"><div class="tabs" role="group" aria-label="Color Variation">'+links+'</div>'+dropdown+'</div>'
}
let tabObserver
function fitColorTabs(){
 const slot=$('.color-slot'),tabs=slot.querySelector('.tabs')
 // Measure the full row even when the dropdown is displayed.
 function fit(){
  const fits=tabs.getBoundingClientRect().width<=slot.getBoundingClientRect().width
  if(fits&&slot.querySelector(':popover-open'))dismissPicker()
  slot.classList.toggle('inline-tabs',fits)
 }
 fit()
 tabObserver=new ResizeObserver(fit)
 tabObserver.observe(slot)
 tabObserver.observe(tabs)
}
function render(){
 tabObserver?.disconnect()
 dlg.oncancel=null;dlg.close();items=Object.keys(names).map((source,i)=>({id:String(i+1).padStart(2,'0'),source,name:names[source],svg:brandColors(originals[source]),two:+source>=4||source==='02'})).concat(added.map(a=>({...a,svg:brandColors(a.svg)})))
 page=location.hash.slice(1);let pending=page==='dashboard'&&!authorized();if(pending)page='original'
 if(!Object.hasOwn(sets,page)&&!['editor','dashboard'].includes(page))page='original'
 let dark=localStorage.taDark==='yes';document.body.classList.toggle('dark',dark)
 const logoColor=dark?'#ededee':deep
 $('#brand').innerHTML='<img alt="Tailored Applications" src="'+url(brandColors(originals['08']).replaceAll(ink,logoColor).replaceAll(red,logoColor))+'">'
 const current=sets[page]?'original':page
 const tools=[['original','grid','Logo Library'],['editor','edit','Color Editor'],['dashboard','dashboard','Dashboard']]
 $('nav').innerHTML='<ul class="tools">'+tools.map(([id,k,label])=>'<li><a '+(id===current?'class="active" aria-current="page"':'')+' href="#'+id+'">'+icon(k)+label+'</a></li>').join('')+
 '</ul><ul class="guides"><li><a href="https://arkanuxui.github.io/ta-brand/" target="_blank" rel="noopener">Brand Guidelines</a></li><li><button class="soon" disabled>Post Guidelines<span class="badge">Coming Soon</span></button></li></ul>'
 $('.quick').innerHTML='<a class="symbol" href="#original" aria-label="Tailored Applications"><img alt="" src="'+url(brandColors(originals['01']))+'"></a>'+tools.map(([id,k,label])=>'<a href="#'+id+'" title="'+label+'" aria-label="'+label+'" '+(id===current?'aria-current="page"':'')+'>'+icon(k)+'</a>').join('')
 $('.theme-toggle').innerHTML=['Light','Dark'].map((label,i)=>'<button class="theme-opt" aria-pressed="'+(dark===!!i)+'">'+(i?icon('moon'):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/></svg>')+label+'</button>').join('')
 document.querySelectorAll('.theme-opt').forEach((button,i)=>button.onclick=()=>{localStorage.taDark=i?'yes':'no';render();document.querySelectorAll('.theme-opt')[i].focus()})
 if(page==='editor')return editor()
 if(page==='dashboard')return admin.dashboard()
 main.innerHTML=heading('TA Logo Library','Preview and download Tailored Applications logo variations. Choose a brand color or create your own combination, then save your logo as an SVG, JPG, or PNG.','<button class="primary" onclick="formats()">'+icon('download')+'Download All</button>')+'<div class="bar">'+colorPicker()+'<div class="views">'+['grid','list'].map(k=>'<button aria-pressed="'+(mode===k)+'" title="'+k+' view" class="'+(mode===k?'active':'')+'" onclick="mode=this.title.split(\' \')[0];render()">'+icon(k)+'</button>').join('')+'</div></div><section class="grid '+mode+'">'+items.map((a,i)=>'<article>'+card(a,i)+'</article>').join('')+'</section>'
 bindPicker('colors',i=>{location.hash=Object.keys(sets)[i]})
 fitColorTabs()
 if(pending){
  if($('.intro'))document.addEventListener('splashend',()=>{
   if(location.hash==='#dashboard'&&!admin&&!dlg.open)promptDashboard()
  },{once:true})
  else promptDashboard()
 }
}
function heading(t,p,button=''){document.title=sets[page]?t:t+' · Tailored Applications';return '<header><div><h1>'+t+'</h1><p>'+p+'</p></div>'+button+'</header>'}
function card(a,i,big=false){
 return '<button class="canvas" style="background:'+(backdrop()===deep?deep:'#f7f6f2')+'" title="'+(big?'Close':'Preview')+'" onclick="'+(big?'dlg.close()':'preview('+i+')')+'"><img alt="'+esc(a.name)+'" src="'+url(art(a))+'">'+icon(big?'close':'expand')+'</button><div class="label"><div><strong>'+esc(a.name)+'</strong><small>TA '+a.id+' &nbsp;·&nbsp; SVG / JPG / PNG</small></div><div class="row">'+(big?'<a href="#editor" onclick="choose('+i+')">'+icon('edit')+'Edit Colors</a>':'')+'<button class="square" title="Download" onclick="formats(items['+i+'])">'+icon('download')+'</button></div></div>'
}
function preview(i){dlg.innerHTML=card(items[i],i,true);dlg.showModal()}
function choose(i){selected=items[i].id;m=sets[page]?.[1]||red;if(page==='original'||page==='editor')m=red;w=secondaryColor(items[i])??(sets[page]?m:ink);bg=backdrop()}
function editor(){
 let a=items.find(x=>x.id===selected)||items[0];selected=a.id
 function field(k,label,c){return '<label>'+label+'<div class="row"><input type=color value="'+c+'" id="'+k+'"><input aria-label="'+label+' hex" id="'+k+'hex" value="'+c.toUpperCase()+'" maxlength=7></div></label>'}
 main.innerHTML=heading('Color Editor','Change colors while keeping the original logo geometry.')+'<section class="editor"><article><div class="canvas" id="stage"><img alt="Logo preview"></div><div class="label">Preview Background<div class="row">'+[white,cream,deep,black,thread,flannel].map(c=>'<button class="swatch '+(c===bg?'chosen':'')+'" title="'+c+'" style="background:'+c+'" onclick="bg=this.title;editor()"></button>').join('')+'</div></article><div class="panel"><div class="variation-field">Logo Variation'+picker('pick','Logo Variation',items.map(x=>[x.name]),items.indexOf(a))+'</div>'+field('mark',a.source==='02'?'Icon Background':'Logo Mark',m)+(a.two?field('word',a.source==='02'?'Logo Mark':'Wordmark',w):'')+field('background','Background',bg)+'<button onclick="choose(items.findIndex(x=>x.id===selected));editor()">Reset Colors</button><p>Custom colors are for exploration. JPG includes the background. SVG and PNG stay transparent.</p><button class="primary" id="export">'+icon('download')+'Download</button></div></section>'
 function draw(){document.querySelectorAll('.swatch').forEach(b=>b.classList.toggle('chosen',b.title===bg));$('#stage').style.background=bg;$('#stage img').src=url(paint(a,m,w))}
 bindPicker('pick',i=>{choose(i);editor();$('#pick').focus({preventScroll:true})})
 for(let k of a.two?['mark','word','background']:['mark','background']){
 let input=$('#'+k),hex=$('#'+k+'hex')
 input.oninput=()=>{hex.value=input.value.toUpperCase();if(k==='mark')m=input.value;else if(k==='word')w=input.value;else bg=input.value;draw()}
 hex.oninput=()=>{if(/^#?[\da-f]{6}$/i.test(hex.value)){input.value='#'+hex.value.slice(-6);input.oninput()}}
 hex.onblur=()=>hex.value=input.value.toUpperCase()
 }
 $('#export').onclick=()=>formats(a,true);draw()
}
let admin=null, lastActive=0, timer, failures=0, nextTry=0
const idleLimit=60*1000
function authorized(){
 if(!admin)return false
 if(Date.now()-lastActive<idleLimit)return true
 admin=null
 return false
}
function lockDashboard(){
 admin=null
 clearTimeout(timer)
 if(location.hash==='#dashboard'){
  dlg.close();dlg.replaceChildren()
  history.replaceState(null,'','#original')
  render()
 }
}
function checkExpiry(){
 if(!admin)return
 if(!authorized())return lockDashboard()
 clearTimeout(timer)
 timer=setTimeout(checkExpiry,idleLimit-(Date.now()-lastActive)+10)
}
for(const type of ['pointerdown','keydown','wheel','touchstart']){
 window.addEventListener(type,e=>{
  if(!admin||!e.isTrusted)return
  if(!authorized())return lockDashboard()
  lastActive=Date.now()
 },true)
}
document.addEventListener('visibilitychange',checkExpiry)
// Clear private state without changing the URL the browser is reloading.
window.addEventListener('pagehide',()=>{
 admin=null
 clearTimeout(timer)
 if(location.hash==='#dashboard'){
  dlg.close();dlg.replaceChildren();main.replaceChildren()
 }
})
window.addEventListener('pageshow',e=>{
 if(e.persisted&&location.hash==='#dashboard')render()
})
async function unlockPanel(secret){
 const [salt,iv,cipher]=sealedPanel.map(s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0)))
 const api=crypto.subtle
 const material=await api.importKey('raw',new TextEncoder().encode(secret),'PBKDF2',false,['deriveKey'])
 const key=await api.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt'])
 const plain=await api.decrypt({name:'AES-GCM',iv},key,cipher)
 const address=URL.createObjectURL(new Blob([plain],{type:'text/javascript'}))
 try{return (await import(address)).default}finally{URL.revokeObjectURL(address)}
}
function promptDashboard(){
 dlg.innerHTML='<form class="panel gate"><div class="row"><h2>Dashboard Access</h2><button type="button" aria-label="Close">'+icon('close')+'</button></div><label>Administrator Key<input required autofocus type="password" autocomplete="current-password" name="secret" spellcheck="false"></label><p>Access locks after 1 minute of inactivity.</p><p class="error" role="alert"></p><button class="primary" type="submit">Unlock Dashboard</button></form>'
 const form=dlg.querySelector('.gate'),input=form.elements.secret,submit=form.querySelector('.primary'),msg=form.querySelector('[role=alert]')
 const cancel=()=>{input.value='';if(location.hash==='#dashboard')location.replace('#original')}
 form.querySelector('button').onclick=cancel
 dlg.oncancel=cancel
 form.onsubmit=async e=>{
  e.preventDefault()
  if(submit.disabled)return
  if(!window.crypto?.subtle){msg.textContent='Please open this page over HTTPS or localhost.';return}
  if(Date.now()<nextTry){msg.textContent='Try again in '+Math.ceil((nextTry-Date.now())/1000)+' seconds.';return}
  submit.disabled=true;submit.textContent='Unlocking…';msg.textContent=''
  try{
   const attempt=unlockPanel(input.value.trim());input.value=''
   const module=await attempt
   if(!form.isConnected||!dlg.open||location.hash!=='#dashboard')return
   admin=module;lastActive=Date.now();failures=nextTry=0;checkExpiry()
   dlg.oncancel=null;dlg.close();dlg.replaceChildren();render()
  }catch(error){
   if(error.name==='OperationError'){
    if(++failures>=5)nextTry=Date.now()+30000
    msg.textContent=failures>=5?'Incorrect key. Try again in 30 seconds.':'Incorrect key. Please try again.'
   }else msg.textContent='Unable to open the Dashboard. Check your browser settings.'
   submit.disabled=false;submit.textContent='Unlock Dashboard';input.focus()
  }
 }
 dlg.showModal()
}
async function raster(svg,color,ext){
 const root=new DOMParser().parseFromString(svg,'image/svg+xml').documentElement
 const box=root.viewBox.baseVal
 const scale=1080/Math.max(box.width,box.height)
 const width=box.width*scale,height=box.height*scale
 root.setAttribute('width',width);root.setAttribute('height',height)
 const image=new Image()
 image.src=url(new XMLSerializer().serializeToString(root))
 await image.decode()
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1080
 const ctx=canvas.getContext('2d')
 if(ext==='jpg'){ctx.fillStyle=color;ctx.fillRect(0,0,1080,1080)}
 ctx.drawImage(image,(1080-width)/2,(1080-height)/2,width,height)
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error()),ext==='png'?'image/png':'image/jpeg',.98))
}
function formats(a,custom=false){
 const color=custom?bg:backdrop()
 const svg=a&&(custom?paint(a,m,w):art(a))
 const name=a&&(custom?'TA-'+selected+'-custom.svg':filename(a))
 dlg.innerHTML='<section class="panel formats"><div class="row"><strong>Download '+(a?esc(a.name):'All · ZIP')+'</strong><button title="Close" onclick="dlg.close()">'+icon('close')+'</button></div><button data-format="svg">'+icon('download')+'SVG<small>Vector</small></button><button data-format="jpg">'+icon('download')+'JPG<small>1080 × 1080 px · Background</small><i style="background:'+color+'" title="'+color+'"></i></button><button data-format="png">'+icon('download')+'PNG<small>1080 × 1080 px · Transparent</small></button><div role="status"></div></section>'
 if(!dlg.open)dlg.showModal()
 const buttons=dlg.querySelectorAll('[data-format]'),status=dlg.querySelector('[role=status]')
 for(let button of buttons)button.onclick=async()=>{
  buttons.forEach(b=>b.disabled=true)
  const ext=button.dataset.format
  status.textContent='Preparing '+ext.toUpperCase()+'…'
  try{
   if(!a)await bundle(ext)
   else if(ext==='svg')save(svg,name)
   else save(await raster(svg,color,ext),name.replace('.svg','.'+ext),ext==='png'?'image/png':'image/jpeg')
   if(status.isConnected)dlg.close()
  }catch{status.textContent='Could not export. Please try again.';buttons.forEach(b=>b.disabled=false)}
 }
}
const mobile=matchMedia('(max-width:900px)')
function menu(open){
 const showing=open&&mobile.matches
 $('.sidebar').classList.toggle('open',showing)
 $('.scrim').classList.toggle('show',showing)
 $('.menu-btn').setAttribute('aria-expanded',String(showing))
 main.inert=showing;$(".quick").inert=showing;$(".site-footer").inert=showing
 $('.menu-btn').innerHTML=icon(showing?'close':'list')
 $('.menu-btn').setAttribute('aria-label',showing?'Close menu':'Theme and guidelines')
 if(showing)$('.guides a').focus({preventScroll:true})
 else if(mobile.matches)$('.menu-btn').focus({preventScroll:true})
}
$('.menu-btn').innerHTML=icon('list')
$('.menu-btn').onclick=()=>menu(!$('.sidebar.open'))
$('.nav-close').onclick=$('.scrim').onclick=()=>menu(false)
$('.sidebar').addEventListener('click',e=>{if(e.target.closest('a')&&mobile.matches)menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.sidebar.open'))menu(false)})
mobile.addEventListener('change',()=>menu(false))
window.onhashchange=()=>{if($('.sidebar.open'))menu(false);render();scrollTo(0,0)};render()
