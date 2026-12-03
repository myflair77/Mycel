
import {Node as TipNode,mergeAttributes,type Editor,type JSONContent} from '@tiptap/core';
import {TextSelection,type EditorState,type Transaction} from '@tiptap/pm/state';
import type {Node as PMNode} from '@tiptap/pm/model';
export const BlockNest=TipNode.create({name:'blockNest',group:'block',content:'block+',parseHTML:()=>[{tag:'div[data-block-nest]'}],renderHTML:({HTMLAttributes})=>['div',mergeAttributes(HTMLAttributes,{'data-block-nest':'',class:'block-nest'}),0]});
const containers=['blockquote','callout','toggleBody','noteTab','blockNest','column'];
export function editableBlocks(doc:PMNode){
 const out:{id:string;pos:number;node:PMNode}[]=[];
 const visit=(node:PMNode,pos:number,alias?:string)=>{
  if(node.type.name==='columns'){node.forEach((c,o)=>visit(c,pos+1+o));return}
  if(node.type.name==='noteTabs')node.forEach((c,o)=>visit(c,pos+1+o));
  if(['bulletList','orderedList','taskList'].includes(node.type.name)){node.forEach((c,o,i)=>{out.push({id:i===0?node.attrs.id:c.attrs.id,pos:pos+1+o,node:c})});return}
  if(containers.includes(node.type.name)||node.type.name==='toggleBlock'){
   node.forEach((c,o)=>{if(c.type.name!=='toggleTitle')visit(c,pos+1+o)});
  }
  if(!['column','toggleBody','noteTab','blockNest'].includes(node.type.name))out.push({id:alias??node.attrs.id,pos,node});
 };
 doc.forEach((n,p)=>visit(n,p));return out;
}
type Found={node:JSONContent;parent:JSONContent;index:number};
function find(doc:JSONContent,id:string):Found|undefined{for(let i=0;i<(doc.content?.length??0);i++){const node=doc.content![i];if(node.attrs?.id===id)return {node,parent:doc,index:i};const child=find(node,id);if(child)return child}}
function clean(node:JSONContent){node.content?.forEach(clean);if(containers.includes(node.type??'')&&!node.content?.length)node.content=[{type:'paragraph',attrs:{id:crypto.randomUUID()}}];}
/** Work on a copy, reject cycles, preserve every moved ID and rich child. */
export function moveNested(doc:JSONContent,source:string,target:string,where:'before'|'after'|'inside'):JSONContent{
 const copy=structuredClone(doc),a=find(copy,source),b=find(copy,target);
 if(!a||!b||source===target||find(a.node,target))return doc;
 // Move a list entry with its list wrapper when crossing block containers.
 let moving=a.node;
 if(['listItem','taskItem'].includes(moving.type??'')){
  moving={...a.parent,attrs:{...a.parent.attrs,id:crypto.randomUUID()},content:[moving]};
 }
 a.parent.content!.splice(a.index,1);
 const anchor=find(copy,target);if(!anchor)return doc;
 if(where==='inside'){
  let dest=anchor.node;
  if(dest.type==='toggleBlock')dest=dest.content!.find(n=>n.type==='toggleBody')!;
  if(!containers.includes(dest.type??''))return doc;
  if(dest.content?.length===1&&dest.content[0].type==='paragraph'&&!dest.content[0].content?.length)dest.content=[];
  (dest.content??=[]).push(moving);
 }else{
  if(['listItem','taskItem'].includes(anchor.node.type??'')){
   if(a.node.type!==anchor.node.type)return doc;
   moving=a.node;
  }
  anchor.parent.content!.splice(anchor.index+(where==='after'?1:0),0,moving);
 }
 // Remove empty list wrappers, never lose their former siblings.
 const prune=(n:JSONContent)=>{n.content=n.content?.filter(c=>!(['bulletList','orderedList','taskList'].includes(c.type??'')&&!c.content?.length));n.content?.forEach(prune)};prune(copy);clean(copy);return copy;
}
export function levelDocument(doc:JSONContent,id:string,outdent:boolean):JSONContent|null{
 const copy=structuredClone(doc),at=find(copy,id);if(!at)return null;
 if(outdent){
  const parent=find(copy,at.parent.attrs?.id);
  if(!parent||!containers.includes(at.parent.type??''))return null;
  let destination=parent;
  if(at.parent.type==='toggleBody'){const toggle=find(copy,parent.parent.attrs?.id);if(!toggle)return null;destination=toggle;}
  at.parent.content!.splice(at.index,1);destination.parent.content!.splice(destination.index+1,0,at.node);clean(copy);return copy;
 }
 if(at.index===0)return null;
 const previous=at.parent.content![at.index-1];
 if(['blockquote','callout','toggleBlock','blockNest'].includes(previous.type??''))return moveNested(copy,id,previous.attrs!.id,'inside');
 if(['listItem','taskItem'].includes(at.node.type??''))return null;
 at.parent.content!.splice(at.index-1,2,{type:'blockNest',attrs:{id:crypto.randomUUID()},content:[previous,at.node]});return copy;
}
export function replaceDocument(editor:Editor,doc:JSONContent,selectedId?:string){
 const scrolls:{el:HTMLElement;x:number;y:number}[]=[];let el:HTMLElement|null=editor.view.dom;
 while(el){if(el.scrollHeight>el.clientHeight||el.scrollWidth>el.clientWidth)scrolls.push({el,x:el.scrollLeft,y:el.scrollTop});el=el.parentElement;}
 const current=editableBlocks(editor.state.doc).find(b=>editor.state.selection.from>b.pos&&editor.state.selection.from<b.pos+b.node.nodeSize);
 const id=selectedId??current?.id,offset=current?editor.state.selection.from-current.pos:1;
 const parsed=editor.schema.nodeFromJSON(doc);parsed.check();
 let tr=editor.state.tr.replaceWith(0,editor.state.doc.content.size,parsed.content);
 const target=editableBlocks(tr.doc).find(b=>b.id===id);
 const pos=target?Math.min(target.pos+offset,target.pos+target.node.nodeSize-1):Math.min(editor.state.selection.from,tr.doc.content.size);
 tr=tr.setSelection(TextSelection.near(tr.doc.resolve(Math.max(0,pos))));
 editor.view.dispatch(tr);
 for(const s of scrolls){s.el.scrollLeft=s.x;s.el.scrollTop=s.y}
}
export function levelCommand(state:EditorState,outdent:boolean,dispatch?:(tr:Transaction)=>void){
 const block=editableBlocks(state.doc).find(b=>state.selection.from>b.pos&&state.selection.from<b.pos+b.node.nodeSize);
 if(!block)return false;const doc=levelDocument(state.doc.toJSON(),block.id,outdent);if(!doc)return false;
 const parsed=state.schema.nodeFromJSON(doc);parsed.check();
 if(dispatch){let tr=state.tr.replaceWith(0,state.doc.content.size,parsed.content);const at=editableBlocks(tr.doc).find(b=>b.id===block.id);if(at)tr=tr.setSelection(TextSelection.near(tr.doc.resolve(at.pos+1)));dispatch(tr)}
 return true;
}
