import React from 'react';
import { Image as NativeImage } from 'react-native';
export default function HushImage({source,style,resizeMode,accessibilityLabel}:any) {
 const asset=typeof source==='number'?NativeImage.resolveAssetSource(source):source;
 const uri=asset?.uri||asset?.default||'';
 return React.createElement('img',{src:uri,alt:accessibilityLabel||'',draggable:false,style:{display:'block',objectFit:resizeMode==='contain'?'contain':'cover',...(style||{})}});
}
