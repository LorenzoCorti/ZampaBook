/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
const ZBBooklet=(()=>{
  function move(items,from,to){if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=items.length||to>=items.length||from===to)return items;const next=items.slice();next.splice(to,0,next.splice(from,1)[0]);return next}
  function cropRect(w,h,left,top,right,bottom){const x=Math.round(w*left/100),y=Math.round(h*top/100),endX=Math.max(x+1,Math.round(w*(1-right/100))),endY=Math.max(y+1,Math.round(h*(1-bottom/100)));if(left+right>=100||top+bottom>=100||endX>w||endY>h)throw Error('Ritaglio non valido');return {x,y,w:endX-x,h:endY-y}}
  async function canvasFrom(src){const im=new Image();im.src=src;await im.decode();const scale=Math.min(1,2400/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);return c}
  async function fromFile(file){const url=URL.createObjectURL(file);try{return await canvasFrom(url)}finally{URL.revokeObjectURL(url)}}
  function rotate(c){const out=document.createElement('canvas');out.width=c.height;out.height=c.width;const ctx=out.getContext('2d');ctx.translate(out.width,0);ctx.rotate(Math.PI/2);ctx.drawImage(c,0,0);return out}
  function cropped(c,values){const r=cropRect(c.width,c.height,...values),out=document.createElement('canvas');out.width=r.w;out.height=r.h;out.getContext('2d').drawImage(c,r.x,r.y,r.w,r.h,0,0,r.w,r.h);return out}
  function encode(c){let data=c.toDataURL('image/jpeg',.92);if(data.length>2200000)data=c.toDataURL('image/jpeg',.86);return data}
  return {move,cropRect,canvasFrom,fromFile,rotate,cropped,encode};
})();
if(typeof module!=='undefined')module.exports=ZBBooklet;
