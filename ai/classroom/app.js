const $=s=>document.querySelector(s)
const lessons=catalog.stages.flatMap(stage=>stage.lessons.map(l=>({...l,stage})))
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const icons={mark:'M6 3h12v18l-6-4-6 4Z',grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',check:'M4 12l5 5L20 6',next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',play:'M6 4v16l13-8Z'}
const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
$('#overview').innerHTML=icon('grid')+'课程总览'
$('#bookmarks').innerHTML=icon('mark')+'我的收藏'
const dialog=$('dialog'),key='ai-course:'+location.pathname
let state=JSON.parse(localStorage.getItem(key)||'{}'),current
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}
 catch{alert('浏览器未能保存，请复制笔记备份。')}
}
function menu(query='',favorites=false){
 const q=query.trim().toLowerCase()
 return catalog.stages.map(s=>{
 const list=s.lessons.filter(l=>(!favorites||state[l.id]?.star)&&(s.title+l.title+l.id).toLowerCase().includes(q))
 if(!list.length&&(q||favorites))return ''
 return '<details '+(q||favorites||s===current.stage?'open':'')+'><summary><i>'+s.stage_id+'</i>'+esc(s.title)+'</summary>'+
 (list.map(l=>'<a href="#'+l.id+'" class="'+(l.id===current.id?'active':'')+'"><span>'+l.id.slice(2)+'</span>'+esc(l.title)+(!l.video&&!resources[l.id]?.video&&!resources[l.id]?.embed?'<small>'+(l.transcript||resources[l.id]?.text?'图文':'待更新')+'</small>':'')+(state[l.id]?.done?' ✓':'')+'</a>').join('')||'<div class="empty">课时规划中</div>')+'</details>'
 }).join('')||'<p>暂无匹配课程</p>'
}
function refresh(){
 const done=lessons.filter(l=>state[l.id]?.done).length,pct=Math.round(done*100/lessons.length)
 $('#count').textContent=catalog.stages.length+' 阶段 · '+lessons.length+' 课'
 $('#progress').innerHTML='学习进度　'+done+' / '+lessons.length+'<b>'+pct+'%</b>'
 $('progress').value=pct/100
 $('nav').innerHTML=menu($('#search').value)
}
$('#search').oninput=refresh
function show(fav){
 $('section').innerHTML='<h2>'+(fav?'我的收藏':'课程总览')+'</h2><div class="muted">'+$('#count').textContent+' · '+$('#progress').innerText+'</div><input type="search" placeholder="搜索课程"><div id="results"></div>'
 const input=$('section input')
 input.oninput=()=>$('#results').innerHTML=menu(input.value,fav)
 input.oninput()
 $('#results').onclick=e=>{if(e.target.closest('a'))dialog.close()}
 dialog.showModal()
}
$('#overview').onclick=()=>show(false)
$('#bookmarks').onclick=()=>show(true)
$('#close').onclick=()=>dialog.close()

async function panel(index,r,data){
 document.querySelectorAll('.tabs button').forEach((b,i)=>b.classList.toggle('selected',i===index))
 const body=document.createElement('div')
 $('article').lastElementChild.replaceWith(body)
 if(index===2){
  body.innerHTML='<textarea placeholder="写下本课的想法和疑问…"></textarea><small>自动保存在当前浏览器</small>'
  const t=body.firstChild
  t.value=data.note||''
  t.oninput=()=>{data.note=t.value;save()}
 }else if(index===1){
  body.textContent=r.exercise||exercises[r.id]||'本课练习待更新'
  body.className='empty'
 }else if(r.text||r.transcript){
  body.textContent='正在加载讲义…'
  try{
   const sources=[r.text,r.transcript].filter(Boolean)
   for(const source of sources){
    const response=await fetch(source)
    if(!response.ok)throw Error()
    const lines=(await response.text()).trim().split(/\r?\n/)
    if(source===sources[0])body.replaceChildren()
    if(source===r.text && r.handout){
     const link=document.createElement('a')
     link.href=r.handout
     link.target='_blank'
     link.rel='noopener'
     link.textContent='打开可复制的提示词课件'
     body.append(link)
    }
    if(source===r.transcript){
     const title=document.createElement('h3')
     title.textContent='课堂全文'
     body.append(title)
     const sentences=lines.filter(Boolean)
     lines.length=0
     for(let i=0;i<sentences.length;i+=3)lines.push(sentences.slice(i,i+3).join(''))
    }
    for(const line of lines){
     const el=document.createElement(line.startsWith('# ')?'h3':'p')
     el.textContent=line.replace(/^# /,'')
     body.append(el)
    }
   }
  }catch{
   body.innerHTML='<p>讲义加载失败</p><button>重新加载</button>'
   body.querySelector('button').onclick=()=>panel(0,r,data)
  }
 }else body.innerHTML='<p>本课讲义待更新</p>'
}
function render(){
 current=lessons.find(l=>l.id===location.hash.slice(1))||lessons[0]
 const {id,title,stage}=current,r={...current,...resources[id]},data=state[id]??={},n=lessons.indexOf(current)
 document.title=title+' · '+catalog.title
 $('#search').value=''
 refresh()
 const selected=$('nav .active')
 if(selected && selected.getBoundingClientRect().bottom > innerHeight-40)
  selected.scrollIntoView({block:'center'})
 $('main').innerHTML=`<div class="crumb"><b>阶段 ${stage.stage_id}</b> / ${esc(stage.title)} / ${id}</div>
 <h1>${esc(title)}</h1>
 <p class="muted">${r.video ? (current.status==='视频验收通过' ? '已验收成片' : '最新成片 · 尚未登记验收') : '暂无成片'}</p>
 <div class="player"><div class="photos" aria-hidden="true">
 <svg viewBox="0 0 60 60"><path d="M9 41Q22 28 30 37L39 29 51 41M9 9H51V51H9Z"/><circle cx="23" cy="22" r="5"/></svg>
 <svg viewBox="0 0 60 60"><path d="M9 52Q14 36 35 26M15 43C2 10 36 23 48 7Q55 54 15 43Z"/></svg></div>
 <div class="cover" aria-hidden="true"><h3><span>${esc(title)}</span></h3>
 ${r.video||r.embed?'<button class="play">'+icon('play')+'播放视频</button>':'<button class="play waiting">'+(r.text||r.transcript?'阅读讲义':'查看课时')+'</button>'}</div></div>
 <div class="row actions"><button id="star"></button><button id="done"></button><div class="push"></div>
 ${n?'<button id="prev">'+icon('prev')+'上一课</button>':'<button disabled>上一课</button>'}
 ${n<lessons.length-1?'<button class="primary" id="next">下一课'+icon('next')+'</button>':''}</div>
 <article><div class="tabs row"><button>课程讲义</button><button>课后练习</button><button>学习笔记</button></div><div></div></article>`

 if($('.waiting'))$('.waiting').onclick=()=>{panel(0,r,data);$('article').scrollIntoView()}
 else $('.play').onclick=()=>{
  const media=document.createElement(r.embed?'iframe':'video')
  media.title=title
  media.allowFullscreen=true
  media.controls=true
  media.autoplay=true
  media.src=r.embed||r.video
  media.onerror=()=>{$('.player').innerHTML='<button class="play">视频加载失败，点击返回</button>';$('.play').onclick=render}
  $('.player').replaceChildren(media)
 }
 for(const [k,label,active,symbol] of [['star','收藏','已收藏','mark'],['done','标记完成','已完成','check']]){
  const b=$('#'+k)
  function update(){
   b.innerHTML=icon(symbol)+(data[k]?active:label)
   b.classList.toggle('saved',!!data[k])
   b.setAttribute('aria-pressed',!!data[k])
  }
  update()
  b.onclick=()=>{data[k]=!data[k];save();update();refresh()}
 }
 if($('#prev'))$('#prev').onclick=()=>location.hash=lessons[n-1].id
 if($('#next'))$('#next').onclick=()=>location.hash=lessons[n+1].id
 document.querySelectorAll('.tabs button').forEach((b,i)=>b.onclick=()=>panel(i,r,data))
 panel(0,r,data)
 window.scrollTo(0,0)
}
window.onhashchange=render
render()
