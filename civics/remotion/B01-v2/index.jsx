import React from 'react';
import {registerRoot,Composition,AbsoluteFill,Img,staticFile,useCurrentFrame,interpolate} from 'remotion';
import cues2 from './cues2.json';
import cues4 from './cues4.json';
import cues5 from './cues5.json';
import scenes from './scenes.json';
const fps=25, at=t=>Math.round(t*fps);
const topics={2:'规划初中生活',4:'做更好的自己',5:'做有梦想的少年'};
const pauses={2:102.02,4:94.62,5:98.56};
const num=v=>String(v).padStart(2,'0');
const ink='#102f36',paper='#fcf6e9', teal='#096659',sun='#ffc979',rust='#a83b23';
const serif='"Noto Serif CJK SC",serif';
const clean='"Noto Sans CJK SC",sans-serif';
const src={2:cues2,4:cues4,5:cues5};
const Board=({n})=>{
 const frame=useCurrentFrame();
 const cards=scenes[n];
 const i=cards.findLastIndex(([t])=>frame>=at(t));
 const [start,art,tag,title,note,extra]=cards[i];
 const demo=tag==='样张对比';
 const check=tag==='下次会前';
 const card=check||tag==='想一想'||demo;
 const alternate=!card&&tag!=='下一课'&&(i%5===2||i%5===3);
 const featured=!i||tag==='下一课'||tag==='想一想';
 const bg=featured?ink:alternate?'#e5eee6':paper,fg=featured?paper:ink,accent=featured?sun:alternate?teal:rust;
 const delay=frame-at(start);
 const ease=featured?1:1-Math.pow(1-Math.min(1,delay/8),3);
 const subtitle=src[n].find(([a,b])=>at(a)<=frame&&frame<at(b))?.[2];
 const tick=Math.floor((frame-at(pauses[n]))/fps),waiting=tick>=0&&tick<5;
 const right=alternate&&!card;
 const front=title.split('\n').reduce((m,s)=>Math.max(m,s.length),1);
 const type=Math.min(92,Math.floor(785/front));
 const stage=(x,y,w)=>({position:'absolute',left:x,top:y,width:w});
 const main=check?'会后核对单 · 示例':{2:'小音原来的安排',4:'小泉的处境',5:'小言的设计梦'}[n];
 const rows=check?[['发言顺序','每人先说，再共定'],['记录内容','选题建议和理由'],['检查回应','哪些意见还没讨论？']]:{
    2:[['周一、周二','题中未说明安排'],['周三','固定的班级值日'],['周四 · 放学后二十分钟','打算这时才借书'],['周五','参加校史讲解试讲']],
    4:[['长处','组织能力强'],['行为','两次替同伴选题'],['打算','永久退出小组']],
    5:[['愿望','以后想做设计师'],['观察','有老人看不清线路'],['现状','只有参赛海报设想']]
 }[n];
 const portrait=n===2&&art===0;
 // Original sheets differ in aspect ratio and row height. Crop inside each panel.
 const height=portrait?3500:n===4?1816:n===5?1870:art===1?1980:1770;
 const width=height*(n===4?1:1.5);
 const shift={2:[0,.54,.45,.42],4:[.5,.5,.5,.5],5:[.4,.41,.52,.58]}[n][art];
 const photoX=portrait?-1100:-width/2*(art%2)-(width/2-900)*shift;
 const photoY=portrait?-12:n===2?(art===1?-6:-852):-height/2*Math.floor(art/2)-(height/2-900)/2;
 return <AbsoluteFill style={{backgroundColor:bg,fontFamily:clean,color:fg}}>
  <div style={{...stage(right?0:1020,0,900),height:900,overflow:'hidden'}}>
   {!card?<Img src={staticFile('art'+n+'.png')} style={{...stage(photoX,photoY,width),height}}/>:demo?
   <div style={{background:'#ece3cb',height:900,padding:'100px 76px',boxSizing:'border-box'}}>
     <div style={{fontWeight:700,fontSize:39,color:rust}}>虚构站名　·　排版练习</div>
     {['甲　小字，字色接近底色','乙　放大字号，提高对比度'].map((label,j)=>
       <div key={j} style={{marginTop:58}}>
         <div style={{fontWeight:500,fontSize:36,marginBottom:18}}>{label}</div>
         <div style={{height:188,display:'flex',alignItems:'center',justifyContent:'center',background:'white',color:j?ink:'#b0b8bc',fontSize:j?82:39,letterSpacing:4,fontWeight:j?700:400}}>云杉小径站</div>
       </div>)}
   </div>:
   <div style={{background:'#195052',color:paper,height:900,padding:'80px 84px',boxSizing:'border-box'}}>
    <div style={{fontSize:41,fontWeight:700,letterSpacing:4,color:sun}}>{main}</div>
    {rows.map(([a,b],j)=>
      <div key={a} style={{marginTop:n===2?30:54,borderTop:'2px solid #77a09b',paddingTop:n===2?16:26}}>
        <div style={{fontSize:32,color:sun}}>{num(j+1)}　{a}</div>
        <div style={{fontFamily:serif,fontWeight:700,fontSize:n===2?48:54,marginTop:6}}>{b}</div>
      </div>)}
   </div>}
  </div>
  <div style={{...stage(right?900:0,0,1020),height:900}}>
    <div style={{...stage(95,64,820),display:'flex',alignItems:'center',fontSize:32,fontWeight:600,letterSpacing:2}}>
     <span>云先生课堂</span><span style={{opacity:.43,margin:'0 21px'}}>／</span><span style={{color:featured?'#b3d6ca':teal}}>道德与法治 · 七上</span>
     <span style={{marginLeft:'auto',fontSize:28,fontWeight:400}}>{num(i+1)}　/　{num(cards.length)}</span>
    </div>
    <div style={{...stage(95,129,830),borderBottom:'2px solid '+(featured?'#527276':'#b6c3b9')}}/>
    <div style={{...stage(95,193,825),fontSize:39,fontWeight:700,letterSpacing:3,color:accent}}>{tag}</div>
    <div style={{...stage(90,272+(1-ease)*16,855),opacity:.56+.44*ease,fontSize:type,lineHeight:1.4,fontWeight:700,fontFamily:serif,whiteSpace:'pre-wrap'}}>{title}</div>
    <div style={{...stage(96,583,830),color:fg,fontWeight:500,fontSize:Math.min(46,Math.floor(818/Math.max(note.length,extra.length))),lineHeight:1.6}}>
      <div>{note}</div><div style={{color:featured?'#c4e1d6':teal}}>{extra}</div>
    </div>
    <div style={{...stage(96,788,830),display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:30,color:featured?'#b3d6ca':'#405e60'}}>
      <span>第一单元　少年有梦</span><span>{topics[n]}　 ·　0{num(n)}</span>
    </div>
  </div>
  <div style={{...stage(0,900,1920),height:180,background:'#0b232a',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:54,fontWeight:500,letterSpacing:1}}>
    {waiting?<><span style={{color:sun,fontWeight:700,fontSize:64,marginRight:40}}>{5-tick}</span>秒　　想一想，给出你的理由</>:subtitle}
  </div>
  <div style={{...stage(0,896,1920*(i+1)/cards.length),height:5,background:featured?sun:rust}}/>
 </AbsoluteFill>;
};
const Root=()=> <>{[2,4,5].map(n=><Composition key={n} id={'CIVICS-EPC0'+num(n)} component={Board} defaultProps={{n}} durationInFrames={Math.ceil(src[n].at(-1)[1]*fps)} fps={fps} width={1920} height={1080}/>)}</>;
registerRoot(Root);
