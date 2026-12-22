import React from 'react';

type Props = { source?: { uri?: string }; style?: any; onLoad?: () => void; onError?: () => void; [key: string]: any };
export default function HushWebView({source, style, onLoad, onError}: Props) {
  const uri = source?.uri || 'about:blank';
  return React.createElement('iframe', {
    title: 'HUSH web page', src: uri, onLoad, onError,
    referrerPolicy: 'no-referrer-when-downgrade',
    allow: 'camera; microphone; fullscreen; clipboard-read; clipboard-write',
    style: {width:'100%',height:'100%',border:0,background:'#fff',...(style||{})}
  });
}
