import {it,expect} from 'vitest';
import {getSchema,type JSONContent} from '@tiptap/core';
import {EditorState,TextSelection} from '@tiptap/pm/state';
import {extensions,selectionQuote} from '../src/features/workspace/pageExtensions';
import {editableBlocks,moveNested,levelDocument,levelCommand} from '../src/features/workspace/nestedBlocks';
import {blocksToDoc,docToBlocks,uniqueIds} from '../src/features/workspace/pageDocument';
import {dragCrop} from '../src/features/workspace/cropDrag';
const schema=getSchema(extensions());
const p=(id:string,text=id)=>({type:'paragraph',attrs:{id},content:[{type:'text',text}]});
const doc=():JSONContent=>({type:'doc',content:[{type:'callout',attrs:{id:'box',icon:'💡'},content:[p('a'),p('b')]},p('c'),p('d')]});
it('exposes and moves child blocks without dropping siblings or rich data',()=>{
 const raw=doc(),moved=moveNested(raw,'b','a','before'),node=schema.nodeFromJSON(moved);node.check();
 expect(node.firstChild!.textContent).toBe('ba');expect(raw.content![0].content?.map(n=>n.attrs?.id)).toEqual(['a','b']);
 expect(editableBlocks(node).slice(0,3).map(x=>x.id)).toEqual(['b','a','box']);
 expect(moveNested(raw,'box','a','inside')).toBe(raw);
 const restored=schema.nodeFromJSON(blocksToDoc(docToBlocks(uniqueIds(moved))));restored.check();expect(restored.textContent).toBe('bacd');
});
it('indents and outdents paragraphs and containers without changing IDs',()=>{
 let raw:any=levelDocument(doc(),'c',false);expect(raw.content[0].content.map((n:any)=>n.attrs.id)).toEqual(['a','b','c']);
 raw=levelDocument(raw,'b',true);expect(raw.content.map((n:any)=>n.attrs.id)).toEqual(['box','b','d']);
 raw=levelDocument(raw,'d',false);expect(raw.content[1].type).toBe('blockNest');schema.nodeFromJSON(raw).check();
 raw=levelDocument(raw,'d',true);schema.nodeFromJSON(raw).check();expect(raw.content.at(-1).attrs.id).toBe('d');
});
it('levels use one transaction and retain selection in the child',()=>{
 const raw=schema.nodeFromJSON(doc()),at=editableBlocks(raw).find(b=>b.id==='c')!;
 const state=EditorState.create({schema,doc:raw,selection:TextSelection.create(raw,at.pos+1)});
 let next=state;expect(levelCommand(state,false,tr=>next=state.apply(tr))).toBe(true);
 expect(next.selection.$from.parent.attrs.id).toBe('c');next.doc.check();
});
it('list inline comments use the persisted first item owner and unicode offsets',()=>{
 for(const type of ['bulletList','orderedList','taskList']){
 const item=type==='taskList'?'taskItem':'listItem',raw=schema.nodeFromJSON({type:'doc',content:[{type,attrs:{id:'owner'},content:[{type:item,attrs:{id:'child'},content:[p('p','😀 문구')]}]}]});
 const editor={state:{doc:raw,selection:{from:3,to:8}}} as any;
 const q=selectionQuote(editor)!;expect(q.blockId).toBe('owner');expect(q.quote).toBe('😀 문구');expect(q.end).toBe(4);
 }
});
it('crop moves independently on each axis and clamps corners without flipping',()=>{
 const b={left:10,right:20,top:10,bottom:20};
 expect(dragCrop(b,{x:30,y:30},{x:35,y:30},'move')).toEqual({left:15,right:15,top:10,bottom:20});
 expect(dragCrop(b,{x:30,y:30},{x:30,y:35},'move')).toEqual({left:10,right:20,top:15,bottom:15});
 expect(dragCrop(b,{x:80,y:80},{x:0,y:0},'se')).toEqual({left:10,right:80,top:10,bottom:80});
 const drawn=dragCrop(b,{x:20,y:20},{x:60,y:21},'draw');expect(100-drawn.top-drawn.bottom).toBe(10);
});
it('math and quote size survive the persisted rich block round trip',()=>{
 const raw=uniqueIds({type:'doc',content:[{type:'mathBlock',attrs:{latex:'\\frac{a}{b}'}},{type:'blockquote',attrs:{quoteSize:'larger'},content:[p('quote')]}]});
 const next=schema.nodeFromJSON(blocksToDoc(docToBlocks(raw)));next.check();expect(next.child(0).attrs.latex).toBe('\\frac{a}{b}');expect(next.child(1).attrs.quoteSize).toBe('larger');
});
