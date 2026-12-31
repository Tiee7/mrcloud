import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, registerRoot, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {films} from './scenes.mjs';
import {locations,years} from './geography.mjs';
import deck from './deck.json';
import land from './coast.json';

const pine='#103E37', jade='#156958', gold='#F2C571', ink='#163B35', vermilion='#A74425', paper='#FAF5E8';
const flex={display:'flex',alignItems:'center'}, spread={...flex,justifyContent:'space-between'};
const serif='"Noto Serif CJK SC",serif',sans='"Noto Sans CJK SC",sans-serif';
const frameAt=t=>Math.ceil(t*24);
const enter=n=>1-(1-Math.min(1,Math.max(0,n/10)))**3;
const two=n=>String(n).padStart(2,'0');

// The equirectangular projection uses the middle latitude of each view.
function Locator({name}){
  const frame=useCurrentFrame(),{caption,west,span,center,points,foot}=locations[name];
  const xOf=x=>(x-west)*790/span;
  const yOf=y=>393+(center-y)*790/span/Math.cos(center*Math.PI/180);
  return <div style={{position:'relative',width:790,height:770,borderRadius:24,overflow:'hidden',background:'#b2d6d5'}}>
    {land.map((ring,i)=><div key={i} style={{position:'absolute',inset:0,background:'#e5e4c2',
      clipPath:'polygon('+ring.map(([x,y])=>xOf(x)+'px '+yOf(y)+'px').join(',')+')'}}/>)}
    {[20,25,30,35,40,45].filter(y=>yOf(y)>98&&yOf(y)<640).map(lat=><div key={lat} style={{position:'absolute',top:yOf(lat),width:790,
      borderTop:'2px dashed #aab79e',color:'#4f6d59',fontSize:23,paddingLeft:15}}>{lat}°N</div>)}
    <div style={{...spread,padding:'0 32px',background:pine,color:paper,position:'absolute',width:'100%',height:80,fontWeight:700,fontSize:35}}>
      <span>{caption}</span><span>↑ 北</span>
    </div>
    {points.map(([t,x,y,label,left],i)=>{
      const a=enter(frame-frameAt(t));
      return <div key={label} style={{position:'absolute',opacity:a,top:yOf(y),left:xOf(x)}}>
        <div style={{position:'absolute',left:-17,top:-17,background:i?jade:vermilion,borderRadius:'50%',width:34,height:34,border:'5px solid white',boxShadow:'0 1px 5px #564d2e88'}}/>
        <span style={{position:'absolute',whiteSpace:'nowrap',top:-33,[left?'right':'left']:28,background:i?pine:vermilion,color:paper,padding:'4px 16px 8px',fontWeight:700,fontSize:36,borderRadius:10}}>{label}</span>
      </div>
    })}
    <div style={{position:'absolute',bottom:0,background:pine,width:'100%',padding:'15px 0',textAlign:'center',color:paper,fontSize:29}}>现代海岸示意　·　不代表历史疆域<br/>{foot}</div>
  </div>
}
function Timeline(){
  const frame=useCurrentFrame();
  const y=year=>160+(year-1115)*38;
  return <div style={{position:'relative',width:790,height:770,borderRadius:24,overflow:'hidden',background:'#e2ece0',color:pine}}>
    <div style={{fontSize:36,background:pine,color:paper,textAlign:'center',fontWeight:700,padding:17}}>金兴起后，局势怎样变化？</div>
    <div style={{position:'absolute',left:269,top:y(1115),height:12*38,width:5,background:'#789d91'}}/>
    {Array.from({length:13},(_,i)=><div key={i} style={{position:'absolute',left:260,top:y(1115+i)-2,width:22,height:4,background:'#789d91'}}/>)}
    {years.map(([t,year,name],i)=>{
      const a=enter(frame-frameAt(t)),color=i===0?jade:vermilion;
      return <div key={year} style={{position:'absolute',left:0,top:y(year)-34,height:68,width:790,opacity:a,...flex,fontWeight:700,fontSize:45}}>
        <div style={{width:232,textAlign:'right',color}}>{year} 年</div>
        <div style={{marginLeft:21,marginRight:28,width:36,height:36,borderRadius:'50%',border:'5px solid white',background:color}}/>
        <div>{name}</div>
      </div>
    })}
    <div style={{position:'absolute',bottom:0,background:pine,width:'100%',padding:'17px 0',textAlign:'center',color:paper,fontSize:32}}>从上向下读　·　每小格相隔一年</div>
  </div>
}
function Panel({image}){
  const [sheet,i]=image;
  const detail=image==='T2';
  const label='AI 情境示意'+({
    T2:'　·　石碑局部',U3:'　·　东渡',D1:'　·　唐都',U1:'　·　记录见闻',
    A0:'　·　雕版印刷',C2:'　·　城防',B1:'　·　军阵',B2:'　·　查阅文书'
  }[image]||'');
  // Use only the stone detail of T2. Do not suggest a date for the background architecture.
  const ratio=790/(detail?255:610);
  const x=detail?152:(i%2?635:8),y=detail?637:(i>1?640:12);
  return <div style={{position:'relative',width:790,height:770,overflow:'hidden',borderRadius:24,background:pine}}>
    <Img src={staticFile(sheet+'.png')} style={{position:'absolute',width:1254*ratio,height:1254*ratio,left:-x*ratio,top:-y*ratio}}/>
    <div style={{position:'absolute',left:24,bottom:22,color:'#fff9e8',background:'rgba(16,41,33,.9)',borderRadius:9,padding:'7px 15px',fontSize:26}}>{label}</div>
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
      {locations[image]?<Locator name={image}/>:image==="years"?<Timeline/>:<Panel image={image}/>}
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
          <h1 style={{fontFamily:serif,fontSize:!index?75:heading.length>13?59:68,letterSpacing:0,fontWeight:700,lineHeight:1.4,whiteSpace:'pre-line',margin:(!index?'135px':'25px')+' 0 28px'}}>{heading}</h1>
          <div style={{display:'flex',flexDirection:'column',gap:16}}>
            {shown.map(([t,k,v],j)=>{
              const a=enter(frame-frameAt(t)),selected=chapter!=='随堂自测'&&j===last;
              return <div key={t} style={{...flex,gap:26,opacity:a,transform:'translateX('+((1-a)*35)+'px)',minHeight:103,background:selected?'#DFECE1':'#F0EADB',borderLeft:'7px solid '+(selected?jade:'#CDBD9A'),padding:'14px 21px 14px 25px',borderRadius:8}}>
                <div style={{fontSize:k.length>4?38:41,color:chapter==='随堂自测'?vermilion:jade,width:168,flexShrink:0,fontWeight:700,whiteSpace:'nowrap'}}>{k}</div>
                <div style={{fontSize:v.length>=16?34:v.length>=14?38:44,lineHeight:1.4,fontWeight:600}}>{v}</div>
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
    {withAudio&&<Audio src={staticFile(deck[id].sound)} volume={1}/>}
  </AbsoluteFill>
}
function Root(){
  return <>{Object.entries(deck).map(([id,d])=><Composition key={id} id={'History-'+id} component={History}
    height={1080} width={1920} fps={24} durationInFrames={Math.ceil(d.duration*24)} defaultProps={{id,withAudio:true}}/>)}</>
}
registerRoot(Root);
