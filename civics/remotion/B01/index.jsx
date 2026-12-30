import React from 'react';
import {registerRoot,Composition,AbsoluteFill,Img,staticFile,useCurrentFrame,interpolate} from 'remotion';
import cues1 from './cues1.json';
import cues3 from './cues3.json';
import scenes from './scenes.json';
const fps=25, at=t=>Math.round(t*fps);
const topics={1:'奏响中学序曲',3:'认识自己'};
const pauses={1:90.61,3:104.76};
const num=v=>String(v).padStart(2,'0');
const ink='#102f36',paper='#fcf6e9', teal='#096659',sun='#ffc979',rust='#a83b23';
const serif='"Noto Serif CJK SC",serif';
const clean='"Noto Sans CJK SC",sans-serif';
const src={1:cues1,3:cues3};
const Board=({n})=>{
 const frame=useCurrentFrame();
 const cards=scenes[n];
 const i=cards.findLastIndex(([t])=>frame>=at(t));
 const [start,art,tag,title,note,extra]=cards[i];
 const card=n===3?start>=88&&start<110:start>=86&&start<94;
 const alternate=n===3?[24.39,33.72,38.73,71.37,116.48,140.31].includes(start):[23.94,37.23,45.97,52.52,95.61,106.85,127.4].includes(start);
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
 const main=n===1?'小屿的选择':'小棋的记录';
 return <AbsoluteFill style={{backgroundColor:bg,fontFamily:clean,color:fg}}>
  <div style={{...stage(right?0:1020,0,900),height:900,overflow:'hidden'}}>
   {!card?<Img src={staticFile('art'+n+'.png')} style={{...stage(art%2?-908:-8,art>=2?-908:-8,1816),height:1816}}/>:
   <div style={{background:featured?'#195052':'#f1e5cb',height:900,padding:'120px 88px 80px',boxSizing:'border-box'}}>
    <div style={{fontSize:37,fontWeight:700,letterSpacing:4,color:accent}}>{main}</div>
    {(n===1?[['原来的愿望','在广播站练习表达'],['眼前的机会','午间新闻整理员']]:[['大组讨论','连续 3 次没发言'],['两人搭档','连续讲清 2 道难题']]).map(([a,b],j)=>
      <div key={a} style={{opacity:!j||n===1||frame>=at(92.77)?1:0,marginTop:70,borderTop:'2px solid '+(featured?'#77a09b':'#bda877'),paddingTop:33}}>
        <div style={{fontSize:35,color:accent}}>{num(j+1)}　{a}</div>
        <div style={{fontFamily:serif,fontWeight:700,fontSize:58,marginTop:18}}>{b}</div>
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
    <div style={{...stage(96,583,830),color:fg,fontWeight:500,fontSize:46,lineHeight:1.6}}>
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
const Root=()=> <>{[1,3].map(n=><Composition key={n} id={'CIVICS-EPC0'+num(n)} component={Board} defaultProps={{n}} durationInFrames={Math.ceil(src[n].at(-1)[1]*fps)} fps={fps} width={1920} height={1080}/>)}</>;
registerRoot(Root);
