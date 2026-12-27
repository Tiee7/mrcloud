import React from 'react';
import {AbsoluteFill} from 'remotion';

const C = {paper:'#f6f4ec', ink:'#18313b', muted:'#4d6871', blue:'#3a9bb2', deep:'#17677d', green:'#66966f', orange:'#e57c46', soil:'#c98951', line:'#c9d6d1', pale:'#e9efea', water:'#d8edf0'};
const text = {fontFamily:'Noto Sans CJK SC, sans-serif', color:C.ink};
const Label = ({children, style={}}) => <div style={{...text, ...style}}>{children}</div>;
const Card = ({children, style={}}) => <div style={{background:'#fffefa', border:`2px solid ${C.line}`, borderRadius:24, padding:28, boxSizing:'border-box', ...style}}>{children}</div>;
const Pill = ({children, color=C.deep}) => <div style={{display:'inline-flex', padding:'10px 18px', borderRadius:999, background:color, color:'white', fontSize:20, fontWeight:700, ...text}}>{children}</div>;
const Arrow = ({x1,y1,x2,y2,color=C.deep}) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="7" markerEnd="url(#arrow)" />;

function Oceans(){
  const continents = [
    ['北美洲',300,325],['南美洲',450,650],['欧洲',800,265],['非洲',815,500],['亚洲',1135,330],['大洋洲',1280,620],['南极洲',965,770]
  ];
  return <div style={{display:'grid', gridTemplateColumns:'260px 1fr', gap:28, height:'100%'}}>
    <Card style={{display:'flex', flexDirection:'column', justifyContent:'center', alignItems:'center', background:C.water}}>
      <Label style={{fontSize:25, color:C.muted, fontWeight:700}}>全球面积约</Label>
      <div style={{width:188, height:188, borderRadius:'50%', background:`conic-gradient(${C.blue} 0deg 255.6deg, ${C.soil} 255.6deg 360deg)`, margin:'30px 0', display:'grid', placeItems:'center'}}><div style={{width:115,height:115,borderRadius:'50%',background:'#fffefa',display:'grid',placeItems:'center'}}><Label style={{fontSize:26,fontWeight:800}}>海 / 陆</Label></div></div>
      <Label style={{fontSize:30,fontWeight:800,color:C.deep}}>海洋 71%</Label><Label style={{fontSize:30,fontWeight:800,color:C.soil}}>陆地 29%</Label><Label style={{fontSize:16,color:C.ink,marginTop:12,fontWeight:700}}>陆地：大陆 · 岛屿 · 半岛</Label><Label style={{fontSize:16,color:C.ink,marginTop:5,fontWeight:700}}>水域：洋 · 海 · 海峡</Label><Label style={{fontSize:15,color:C.muted,marginTop:10}}>七洲面积序：亚、非、北美、南美、南极、欧、大洋</Label>
    </Card>
    <Card style={{position:'relative', overflow:'hidden', background:C.water}}>
      <svg viewBox="0 0 1500 820" width="100%" height="100%" style={{position:'absolute', inset:0}}>
        <g fill={C.green} stroke="#fffefa" strokeWidth="4">
          <path d="M130 190 l90 -60 150 24 65 64 -48 40 -40 92 -92 30 -75 -55 -80 -16 -35 -80z"/>
          <path d="M395 430 l90 28 36 100 -18 120 -52 120 -55 -55 -28 -150 23 -116z"/>
          <path d="M710 205 l72 -42 81 21 38 44 -52 34 -91 -8z"/>
          <path d="M740 310 l104 -16 78 72 -30 122 -63 143 -81 -58 -39 -131z"/>
          <path d="M830 173 l150 -53 200 30 155 82 -90 71 -131 -8 -77 54 -103 -27 -67 -62 -91 -15z"/>
          <path d="M1198 508 l102 -23 73 62 -37 101 -88 18 -65 -69z"/>
          <path d="M715 744 q240 -44 500 0 l-36 46 q-200 42 -420 0z"/>
        </g>
        <g fontFamily="Noto Sans CJK SC, sans-serif" fontSize="26" fontWeight="700" fill={C.ink} textAnchor="middle">
          {continents.map(([name,x,y])=><text key={name} x={x} y={y}>{name}</text>)}
          <text x="645" y="455" fill={C.deep}>大西洋</text><text x="680" y="330" fill={C.deep}>太平洋</text><text x="1035" y="575" fill={C.deep}>印度洋</text><text x="650" y="125" fill={C.deep}>北冰洋</text>
        </g>
        <line x1="85" y1="405" x2="1385" y2="405" stroke={C.orange} strokeWidth="3" strokeDasharray="13 12"/><text x="89" y="390" fontFamily="Noto Sans CJK SC, sans-serif" fontSize="19" fill={C.ink}>赤道</text>
      </svg>
      <div style={{position:'absolute',left:18,top:16,padding:'9px 14px',borderRadius:14,background:'#fffefa',fontSize:17,fontWeight:700,color:C.ink,...text}}>东半球陆地较集中 · 西半球海洋更广 · 北极为海洋、南极为大陆</div><div style={{position:'absolute',right:20,bottom:16,fontSize:16,color:C.muted,...text}}>位置示意，非比例</div>
    </Card>
  </div>
}
function Relief(){
  const forms=[['平原','低而宽广','M0 120 Q70 112 140 120 T280 120'],['高原','高而较平','M0 120 L60 120 L80 58 L205 58 L230 120 L280 120'],['山地','高且起伏大','M0 120 L52 120 L100 40 L135 92 L179 18 L232 120 L280 120'],['丘陵','较低且圆缓','M0 120 Q55 38 104 120 Q155 42 207 120 Q245 66 280 120'],['盆地','四周高中央低','M0 120 L40 120 L68 42 Q115 112 155 114 Q199 110 235 42 L260 120 L280 120']];
  return <div style={{display:'grid',gridTemplateRows:'1fr 1fr',gap:22,height:'100%'}}>
    <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:16}}>{forms.map(([name,sub,path])=><Card key={name} style={{padding:20,textAlign:'center'}}><Label style={{fontSize:28,fontWeight:800}}>{name}</Label><Label style={{fontSize:18,color:C.muted,marginTop:4}}>{sub}</Label><svg viewBox="0 0 280 150" width="100%" height="145" style={{marginTop:15}}><path d={path} fill="none" stroke={C.soil} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round"/><line x1="0" y1="122" x2="280" y2="122" stroke={C.line} strokeWidth="3"/></svg></Card>)}</div>
    <Card style={{padding:'18px 30px',position:'relative'}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><Label style={{fontSize:26,fontWeight:800}}>海底剖面：从大陆边缘走向深海</Label><Label style={{fontSize:17,color:C.deep,fontWeight:700}}>西西伯利亚平原：亚洲北部，乌拉尔山以东</Label></div><svg viewBox="0 0 1500 250" width="100%" height="230"><path d="M0 82 L230 82 Q300 88 360 114 L485 170 L630 176 L790 175 L925 75 L1010 78 L1120 195 L1220 200 L1350 123 L1500 120 L1500 250 L0 250Z" fill={C.water}/><path d="M0 82 L230 82 Q300 88 360 114 L485 170 L630 176 L790 175 L925 75 L1010 78 L1120 195 L1220 200 L1350 123 L1500 120" fill="none" stroke={C.deep} strokeWidth="6"/><g fontFamily="Noto Sans CJK SC, sans-serif" fontSize="22" fontWeight="700" fill={C.ink} textAnchor="middle"><text x="155" y="65">大陆架</text><text x="395" y="145">大陆坡</text><text x="680" y="210">深海平原</text><text x="960" y="55">海岭</text><text x="1160" y="235">海沟</text></g></svg></Card>
  </div>
}
function Contours(){
  return <div style={{display:'grid',gridTemplateColumns:'1.3fr .9fr',gap:24,height:'100%'}}>
    <Card style={{position:'relative',overflow:'hidden'}}><Label style={{fontSize:27,fontWeight:800}}>等高线图：读高度，也读弯曲方向</Label><svg viewBox="0 0 930 650" width="100%" height="94%"><rect x="35" y="45" width="860" height="550" rx="30" fill="#f5f6ed"/><g fill="none" stroke={C.green} strokeWidth="5"><ellipse cx="380" cy="300" rx="240" ry="180"/><ellipse cx="380" cy="300" rx="190" ry="137"/><ellipse cx="380" cy="300" rx="140" ry="96"/><ellipse cx="380" cy="300" rx="86" ry="54"/></g><g fontFamily="Noto Sans CJK SC, sans-serif" fontSize="22" fill={C.ink}><text x="290" y="112">300 m</text><text x="320" y="164">400 m</text><text x="345" y="214">500 m</text><text x="375" y="268">600 m</text><text x="590" y="315">山顶</text><text x="596" y="455">疏：坡缓</text><text x="620" y="490">密：坡陡</text></g><path d="M660 194 Q740 240 690 294 Q646 340 711 388" fill="none" stroke={C.orange} strokeWidth="7"/><path d="M650 188 l18 1 -11 16z" fill={C.orange}/><text x="715" y="228" fontFamily="Noto Sans CJK SC, sans-serif" fontSize="20" fill={C.ink}>山谷 V 指向高处</text></svg></Card>
    <div style={{display:'grid',gridTemplateRows:'1fr 1fr',gap:22}}><Card><Pill>海拔 vs 相对高度</Pill><Label style={{fontSize:25,lineHeight:1.55,marginTop:14}}>海拔：点到平均海平面的垂直距离<br/>相对高度：两点之间的垂直高差</Label><div style={{height:4,background:C.line,marginTop:12}}/><Label style={{fontSize:19,color:C.deep,fontWeight:700,marginTop:12}}>例：500 米山顶与 200 米谷底，高差 300 米</Label><Label style={{fontSize:18,color:C.muted,marginTop:10}}>同图等高距固定；先读标注再逐线数值</Label></Card><Card><Pill color={C.orange}>剖面制作</Pill><Label style={{fontSize:18,color:C.ink,fontWeight:700,marginTop:12}}>鞍部在两峰之间；陡崖处等高线重合或近重合</Label><div style={{display:'flex',gap:12,alignItems:'end',height:125,marginTop:12}}>{[45,70,96,62,112,54,82,40].map((h,i)=><div key={i} style={{width:39,height:h,background:i===4?C.orange:C.blue,borderRadius:'8px 8px 0 0'}}/>)}<div style={{fontSize:16,color:C.muted,...text,marginLeft:7}}>交点高度 → 方格图</div></div></Card></div>
  </div>
}
function Drift(){
  const tiles=[['化石证据','山地岩层中发现海洋生物化石','证据：化石；推断：形成环境',C.green],['海岸与岩层','古海岸抬升、岩层序列对应','对照位置与地质年代',C.blue],['大陆曾相连','两岸轮廓与化石、岩层线索','多类线索共同支持解释',C.orange]];
  return <div style={{display:'grid',gridTemplateRows:'1fr 190px',gap:24,height:'100%'}}><div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>{tiles.map(([title,line,sub,color],i)=><Card key={title} style={{display:'flex',flexDirection:'column',justifyContent:'space-between'}}><Pill color={color}>{title}</Pill><svg viewBox="0 0 440 260" width="100%" height="230"><rect x="20" y="25" width="400" height="210" rx="24" fill={i===0?'#e8eee2':i===1?'#e2eff0':'#f4ebdf'}/>{i===0?<><path d="M60 200 L130 75 L185 152 L250 42 L340 200Z" fill="#c98951"/><path d="M74 180 Q170 155 335 173" stroke={C.deep} strokeWidth="10" fill="none"/><path d="M210 109 q18 -23 35 0 q-18 20 -35 0" fill="#fffefa" stroke={C.ink} strokeWidth="4"/></>:i===1?<><path d="M38 150 Q120 142 200 153 T400 145" fill="none" stroke={C.deep} strokeWidth="8"/><path d="M60 180 L380 180" stroke={C.soil} strokeWidth="8"/><path d="M60 205 L380 205" stroke={C.orange} strokeWidth="8"/><path d="M100 120 v60 M340 118 v62" stroke={C.green} strokeWidth="7"/></>:<><path d="M65 90 Q145 70 195 106 Q168 127 118 145 Q84 130 65 90Z" fill={C.green}/><path d="M230 106 Q285 70 367 92 Q350 132 310 147 Q260 136 230 106Z" fill={C.orange}/><path d="M185 75 q22 54 2 105 M217 75 q-22 54 -2 105" stroke={C.deep} strokeWidth="7" strokeDasharray="10 10"/></>}</svg><Label style={{fontSize:29,fontWeight:800}}>{line}</Label><Label style={{fontSize:20,color:C.muted}}>{sub}</Label></Card>)}</div><Card style={{display:'flex',alignItems:'center',justifyContent:'space-around',background:'#fffefa'}}><Pill>时间尺度</Pill><Label style={{fontSize:24,fontWeight:700}}>潮汐：小时级水边变化</Label><div style={{width:110,height:4,background:C.line}}/><Label style={{fontSize:24,fontWeight:700}}>地质变迁：漫长年代</Label><Pill color={C.orange}>先证据，后解释</Pill></Card></div>
}
function Plates(){
  return <div style={{display:'grid',gridTemplateColumns:'1.35fr .85fr',gap:24,height:'100%'}}><Card><Label style={{fontSize:28,fontWeight:800}}>三种板块边界运动</Label><div style={{display:'grid',gridTemplateRows:'repeat(3,1fr)',gap:14,marginTop:20}}>{[
    ['张裂','两侧分开','海岭 / 裂谷',C.blue,'diverge'],['汇聚','碰撞或俯冲','山脉 / 海沟',C.orange,'converge'],['错动','沿边界滑动','地震常见',C.green,'slide']
  ].map(([name,desc,result,color,type])=><div key={name} style={{display:'grid',gridTemplateColumns:'130px 1fr 170px',alignItems:'center',gap:20,background:C.pale,borderRadius:18,padding:'12px 20px'}}><Pill color={color}>{name}</Pill><svg viewBox="0 0 560 110" width="100%" height="100"><defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><polygon points="0 0, 0 6, 9 3" fill={color}/></marker></defs><rect x="20" y="37" width="210" height="35" rx="8" fill={color}/><rect x="330" y="37" width="210" height="35" rx="8" fill={color}/>{type==='diverge'?<><Arrow x1="180" y1="20" x2="100" y2="20" color={color}/><Arrow x1="380" y1="20" x2="460" y2="20" color={color}/><path d="M230 72 L255 95 L280 72 L305 95 L330 72" fill="none" stroke={C.soil} strokeWidth="7"/></>:type==='converge'?<><Arrow x1="70" y1="20" x2="200" y2="20" color={color}/><Arrow x1="490" y1="20" x2="360" y2="20" color={color}/><path d="M240 72 Q290 98 330 72" fill="none" stroke={C.deep} strokeWidth="8"/></>:<><Arrow x1="75" y1="20" x2="205" y2="20" color={color}/><Arrow x1="485" y1="90" x2="355" y2="90" color={color}/><path d="M285 25 L260 85" stroke={C.orange} strokeWidth="7" strokeDasharray="8 7"/></>}</svg><div><Label style={{fontSize:20,fontWeight:800}}>{desc}</Label><Label style={{fontSize:18,color:C.muted,marginTop:5}}>{result}</Label></div></div>)}</div></Card><div style={{display:'grid',gridTemplateRows:'1fr 1fr',gap:22}}><Card style={{background:C.water}}><Pill>常见课本六板块示意</Pill><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px 14px',marginTop:17}}>{[['亚欧','欧亚大陆一带'],['非洲','非洲附近'],['印度洋','印度洋一带'],['太平洋','太平洋一带'],['美洲','西半球'],['南极洲','南极周边']].map(([n,p])=><div key={n}><Label style={{fontSize:19,fontWeight:800}}>{n}板块</Label><Label style={{fontSize:15,color:C.muted,marginTop:3}}>{p}</Label></div>)}</div><Label style={{fontSize:15,color:C.muted,marginTop:13}}>部分现代地质图会细分印度与澳大利亚区域；按教材图例记名。</Label></Card><Card style={{background:'#fffefa'}}><Pill color={C.orange}>活动带与地震演练</Pill><Label style={{fontSize:18,lineHeight:1.5,marginTop:13}}>环太平洋 · 地中海至喜马拉雅 · 洋中脊附近</Label><Label style={{fontSize:19,lineHeight:1.45,marginTop:10}}>保护头颈，就近掩护；摇晃停止后听从老师和当地部门指引。</Label><Label style={{fontSize:15,color:C.muted,marginTop:9}}>位置图示意，不表示精确边界或实时预报。</Label></Card></div></div>
}
const visuals={oceans:Oceans, relief:Relief, contours:Contours, drift:Drift, plates:Plates};
export const PreviewSlide = ({episode,title,subtitle,kind,final=false}) => {
  const Graphic=visuals[kind];
  return <AbsoluteFill style={{background:C.paper,padding:'48px 64px',boxSizing:'border-box'}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><Label style={{fontSize:21,color:C.muted,fontWeight:700,letterSpacing:2}}>云先生的 AI 地理课 · 第三章</Label><Label style={{fontSize:19,color:C.muted,fontWeight:700}}>{episode} · {final?'课程正片':'静态分镜样张'}</Label></div>
    <div style={{marginTop:34,display:'flex',alignItems:'end',gap:26}}><Label style={{fontSize:52,fontWeight:900,lineHeight:1.15}}>{title}</Label><Label style={{fontSize:25,color:C.deep,fontWeight:700,marginBottom:5}}>{subtitle}</Label></div>
    <div style={{height:735,marginTop:35}}><Graphic/></div>
    {!final&&<div style={{position:'absolute',left:64,bottom:28,display:'flex',gap:16,alignItems:'center'}}><Pill color={C.deep}>看图 · 找证据 · 讲关系</Pill><Label style={{fontSize:17,color:C.muted}}>图示为教学示意，详细含义以图例与正文核对为准</Label></div>}
  </AbsoluteFill>;
};
