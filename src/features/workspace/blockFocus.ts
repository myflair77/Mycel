let requested:string|null=null;
let returnScroll:number|undefined;
export function takeBlockReturnScroll(){const value=returnScroll;returnScroll=undefined;return value}
export const requestedBlockFocus=()=>requested;
export function requestBlockFocus(id:string,scroll?:number){returnScroll=scroll;requested=id;window.dispatchEvent(new CustomEvent('mycel-focus-block',{detail:id}))}
export function finishBlockFocus(id:string){if(requested===id)requested=null}
