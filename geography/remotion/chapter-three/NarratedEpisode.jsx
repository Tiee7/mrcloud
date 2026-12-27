import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PreviewSlide} from './slides.jsx';

export function NarratedEpisode({episode, title, subtitle, kind, cues, audioFile}) {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const now = frame * 1000 / fps;
  const cue = cues.find(item => item.start_ms <= now && now < item.end_ms);
  const progress = frame / Math.max(1, durationInFrames - 1);

  return <>
    <PreviewSlide episode={episode} title={title} subtitle={subtitle} kind={kind} final />
    <AbsoluteFill style={{pointerEvents:'none', justifyContent:'flex-end', boxSizing:'border-box', padding:'0 64px 24px'}}>
      {cue && <div style={{
        minHeight:78, display:'flex', alignItems:'center', justifyContent:'center',
        padding:'14px 28px', boxSizing:'border-box', borderRadius:18,
        background:'rgba(24,49,59,.94)', border:'2px solid rgba(255,255,255,.9)',
        color:'#fffefa', fontFamily:'Noto Sans CJK SC, sans-serif', fontSize:34,
        fontWeight:700, lineHeight:1.35, textAlign:'center', textShadow:'0 2px 4px rgba(0,0,0,.18)',
      }}>{cue.text}</div>}
      <div style={{height:6, marginTop:12, borderRadius:999, overflow:'hidden', background:'rgba(24,49,59,.18)'}}>
        <div style={{width:`${Math.max(0, Math.min(100, progress * 100))}%`, height:'100%', background:'#e57c46'}} />
      </div>
    </AbsoluteFill>
    <Audio src={staticFile(audioFile)} volume={1} />
  </>;
}
