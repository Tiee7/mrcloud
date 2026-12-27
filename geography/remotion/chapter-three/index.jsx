import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {PreviewSlide} from './slides.jsx';

const entries = [
  ['EPG011Scene', 'EPG011', '世界海陆分布', '先读比例，再认大洲和大洋', 'oceans'],
  ['EPG012Scene', 'EPG012', '世界地形与海底地形', '陆地有五种地形，海底也有高低起伏', 'relief'],
  ['EPG013Scene', 'EPG013', '等高线与地形图判读', '把线的高度、疏密和弯曲方向读出来', 'contours'],
  ['EPG014Scene', 'EPG014', '海陆变迁与证据', '把地貌线索放回地质时间里', 'drift'],
  ['EPG015Scene', 'EPG015', '板块运动、火山与地震', '用边界运动解释活动带分布', 'plates'],
];

const Root = () => (
  <>
    {entries.map(([id, episode, title, subtitle, kind]) => (
      <Composition key={id} id={id} component={PreviewSlide} durationInFrames={48} fps={24} width={1920} height={1080} defaultProps={{episode, title, subtitle, kind}} />
    ))}
  </>
);

registerRoot(Root);
