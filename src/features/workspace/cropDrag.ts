import {normalizeCrop,type ImageCrop} from './imageCrop';
export type Point={x:number;y:number};
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
export function dragCrop(before:ImageCrop,start:Point,end:Point,mode:string):ImageCrop{
 const dx=end.x-start.x,dy=end.y-start.y;
 if(mode==='move'){const left=clamp(before.left+dx,0,before.left+before.right),top=clamp(before.top+dy,0,before.top+before.bottom);return {...before,left,top,right:before.left+before.right-left,bottom:before.top+before.bottom-top}}
 if(mode==='draw'){let left=Math.min(start.x,end.x),top=Math.min(start.y,end.y),right=Math.max(start.x,end.x),bottom=Math.max(start.y,end.y);if(right-left<10){left=Math.min(left,90);right=left+10}if(bottom-top<10){top=Math.min(top,90);bottom=top+10}return normalizeCrop({left,top,right:100-right,bottom:100-bottom})}
 const next={...before};if(mode.includes('w'))next.left=clamp(before.left+dx,0,90-before.right);if(mode.includes('e'))next.right=clamp(before.right-dx,0,90-before.left);if(mode.includes('n'))next.top=clamp(before.top+dy,0,90-before.bottom);if(mode.includes('s'))next.bottom=clamp(before.bottom-dy,0,90-before.top);return next;
}
