import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {films} from './scenes.mjs';
import deck from './deck.json';

const pine='#103E37', jade='#156958', gold='#F2C571', ink='#163B35', vermilion='#A74425', paper='#FAF5E8';
const flex={display:'flex',alignItems:'center'}, spread={...flex,justifyContent:'space-between'};
const serif='"Noto Serif CJK SC",serif',sans='"Noto Sans CJK SC",sans-serif';
const frameAt=t=>Math.ceil(t*24);
const enter=n=>1-(1-Math.min(1,Math.max(0,n/10)))**3;
const two=n=>String(n).padStart(2,'0');

function Panel({image}){
  const [sheet,i]=image;
  // Each image model sheet contains four paintings. Only crop to the interior of each panel.
  const [w,h,x,y]={
    2:[1254,1254,i%2?632:4,i>1?632:4],
    3:[1536,1024,i%2?775:4,i>1?520:4],
    4:[1536,1024,i%2?775:4,i>1?505:4],
    X:[1254,1254,i%2?632:4,i>1?632:4]
  }[sheet];
  let pw=w/2-16,ph=h/2-22;
  if(sheet==="2"||sheet==="X")ph=614;
  if(sheet==='4')ph=484;
  const full=image==='31'||image==='32';
  const ratio=full?790/pw:Math.max(790/pw,770/ph);
  const cx=image==='30'?0.62:image==='40'?0.35:0.5;
  return <div style={{position:'relative',width:790,height:770,overflow:'hidden',borderRadius:24,background:pine}}>
    {full&&<div style={{position:'absolute',width:'100%',top:33,color:gold,textAlign:'center',fontSize:36,letterSpacing:9,fontFamily:serif,fontWeight:700}}>{image==='31'?'田间的筒车':'作坊里的瓷器'}</div>}
    <Img src={staticFile(sheet==='X'?'extra.png':'7B0'+sheet+'.png')} style={{position:'absolute',width:w*ratio,height:h*ratio,clipPath:full?'inset('+y*ratio+'px 0 '+(h-y-ph)*ratio+'px 0)':undefined,left:-x*ratio-(pw*ratio-790)*cx,top:-y*ratio-(ph*ratio-770)/2}}/>
    <div style={{position:'absolute',left:24,bottom:22,color:'#fff9e8',background:'rgba(16,41,33,.85)',borderRadius:9,padding:'7px 15px',fontSize:25}}>AI 情境示意</div>
  </div>
}
function History({id,withAudio}){
  const frame=useCurrentFrame(),{fps}=useVideoConfig(),{scenes,title}=films[id],{cues,start,end}=deck[id];
  const index=scenes.findLastIndex(s=>frame>=frameAt(s[0]));
  const [from,image,chapter,heading,rows,foot]=scenes[index];
  const age=frame-frameAt(from),reveal=index===0?1:enter(age);
  const cue=cues.find(([a,b])=>frameAt(a)<=frame&&frame<frameAt(b));
  const pause=frame>=frameAt(start)&&frame<frameAt(end);
  const accent=chapter==='随堂自测'?vermilion:jade;
  const shown=rows.filter(([t])=>frame>=frameAt(t));
  const last=shown.length-1;
  const chapters=scenes.length;
  const countdown=Math.min(Math.round(end-start),Math.max(1,Math.ceil((frameAt(end)-frame)/fps)));
  return <AbsoluteFill style={{fontFamily:sans,color:ink,background:paper}}>
    <div style={{...spread,height:104,padding:'0 62px',background:pine,color:paper}}>
      <div style={{...flex,gap:22,fontWeight:700,fontSize:38}}>
        <Img src={staticFile('identity.svg')} style={{width:66,height:66}}/>
        <span style={{fontFamily:serif,letterSpacing:3}}>云先生课堂</span>
        <span style={{height:39,width:2,background:'#7EA098'}}/>
        <span style={{color:gold,fontSize:32,letterSpacing:2}}>历史　七下　第 {parseInt(id.slice(-2))} 课</span>
      </div>
      <div style={{fontWeight:600,fontSize:37,letterSpacing:2}}>{title}</div>
    </div>
    <div style={{display:'flex',gap:66,padding:'42px 60px 0'}}>
      <Panel image={image}/>
      <div style={{position:'relative',width:944,height:770,paddingTop:12}}>
        <div style={{...spread,height:58}}>
          <div style={{...flex,gap:18,color:accent,fontSize:34,fontWeight:700,letterSpacing:4}}>
            <div style={{height:34,width:9,background:accent}}/>{chapter}
          </div>
          <div style={{...flex,gap:21,color:'#63716B',fontSize:27,letterSpacing:2}}>
            <div style={{display:'flex',gap:6}}>
              {scenes.map((s,n)=><div key={n} style={{width:n===index?38:13,height:8,borderRadius:6,background:n===index?vermilion:n<index?jade:'#DAD4C5'}}/>)}
            </div>{two(index+1)} / {two(chapters)}
          </div>
        </div>
        <div style={{opacity:reveal,transform:'translateY('+((1-reveal)*17)+'px)'}}>
          <h1 style={{fontFamily:serif,fontSize:!index?75:heading.length>13?61:69,letterSpacing:0,fontWeight:700,lineHeight:1.4,whiteSpace:'pre-line',margin:(!index?'135px':'25px')+' 0 28px'}}>{heading}</h1>
          <div style={{display:'flex',flexDirection:'column',gap:16}}>
            {shown.map(([t,k,v],j)=>{
              const a=enter(frame-frameAt(t)),selected=chapter!=='随堂自测'&&j===last;
              return <div key={t} style={{...flex,gap:26,opacity:a,transform:'translateX('+((1-a)*35)+'px)',minHeight:103,background:selected?'#DFECE1':'#F0EADB',borderLeft:'7px solid '+(selected?jade:'#CDBD9A'),padding:'14px 21px 14px 25px',borderRadius:8}}>
                <div style={{fontSize:k.length>4?38:41,color:chapter==='随堂自测'?vermilion:jade,width:168,flexShrink:0,fontWeight:700,whiteSpace:'nowrap'}}>{k}</div>
                <div style={{fontSize:v.length>=15?39:44,lineHeight:1.4,fontWeight:600}}>{v}</div>
              </div>
            })}
          </div>
        </div>
        <div style={{position:'absolute',bottom:8,width:'100%',borderTop:'2px solid #C8BEAA',paddingTop:22,...spread}}>
          <div style={{fontSize:35,fontWeight:600,color:vermilion}}>{foot}</div>
          {pause&&<div style={{fontSize:35,fontWeight:700,color:pine}}>还剩 {countdown} 秒</div>}
        </div>
      </div>
    </div>
    <div style={{...flex,justifyContent:'center',position:'absolute',left:0,right:0,bottom:0,height:126,background:pine,color:'white',fontSize:cue?.[2].length>26?49:53,fontWeight:600,whiteSpace:'nowrap'}}>
      {pause?<div style={{...flex,gap:34,fontSize:42,color:gold}}>独立思考
        <div style={{width:760,height:15,borderRadius:8,overflow:'hidden',background:'#597970'}}><div style={{height:'100%',width:(100*(frameAt(end)-frame)/(frameAt(end)-frameAt(start)))+'%',background:gold}}/></div>
      </div>:cue?.[2]}
    </div>
    {withAudio&&<Audio src={staticFile(id+'.mp3')} volume={1}/>}
  </AbsoluteFill>
}
function Root(){
  return <>{Object.entries(deck).map(([id,d])=><Composition key={id} id={'History-'+id} component={History}
    height={1080} width={1920} fps={24} durationInFrames={Math.ceil(d.duration*24)} defaultProps={{id,withAudio:true}}/>)}</>
}
registerRoot(Root);
