const palettes = [
  [
    "岩陶橙",
    "FCF8F4 39251E EADFD5 806A5E 503A30 A5401A FFAE45 FFF1E8 F8DDCD FAEADC F1C19E"
  ],
  [
    "石墨黄",
    "F6F6F4 20211D DFDFD9 686961 41423B 252620 FFCE18 F7F6EF FFE885 FFF7CA FFD842"
  ],
  [
    "山茶红",
    "FFF9F8 361D1D EEDFDA 826360 503232 A51F2A FF937A FFF1ED FAD8D5 FFEDE6 F3A69D"
  ],
  [
    "抹茶青柠",
    "F8F9F2 262C14 E1E5D2 6D745B 41472D 455512 C4E949 F3F8E6 E0EDB3 F1F6DD C9DC82"
  ],
  [
    "暖绿",
    "FAF9F4 1A2F23 E5E1D5 8E9182 3D4133 205337 FFBF00 F0F4F1 DDE5E0 F5F1E6 E8E3D2"
  ]
]
const themeKey='academy-theme:'+location.pathname
function applyTheme(index){
 const colors=palettes[index][1].split(' ')
 'bg ink line muted body accent light soft selected start end'.split(' ').forEach((name,i)=>{
  document.documentElement.style.setProperty('--'+name,'#'+colors[i])
 })
 document.documentElement.dataset.theme=index
}
const initial=Number(localStorage.getItem(themeKey) ?? 1)
applyTheme(palettes[initial]?initial:1)
document.querySelector('#theme').onclick=()=>{
 const section=document.querySelector('dialog section')
 section.innerHTML='<h2>选择配色</h2>'+palettes.map(([name,values],i)=>{
  const colors=values.split(' ')
  const active=Number(document.documentElement.dataset.theme)===i
  return '<button class="choice" aria-pressed="'+active+'"><span>'+[5,6,10,9,0].map(k=>'<b style="background:#'+colors[k]+'"></b>').join('')+'</span>0'+(i+1)+'　'+name+(active?'<em>当前</em>':'')+'</button>'
 }).join('')
 section.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
  applyTheme(i)
  document.querySelector('dialog').close()
  localStorage.setItem(themeKey,i)
 })
 document.querySelector('dialog').showModal()
}
