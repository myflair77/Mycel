
import {Node,mergeAttributes} from '@tiptap/core';
import katex from 'katex';
import 'katex/dist/katex.min.css';
export const mathExamples=[['분수','\\frac{a}{b}'],['위 첨자','x^{2}'],['아래 첨자','x_{i}'],['제곱근','\\sqrt{x}'],['합','\\sum_{i=1}^{n} i'],['적분','\\int_{a}^{b} f(x)\\,dx'],['행렬','\\begin{pmatrix}a & b \\\\ c & d\\end{pmatrix}'],['극한','\\lim_{x\\to 0} f(x)'],['그리스 문자','\\alpha + \\beta'],['등식 여러 줄','\\begin{aligned}a &= b + c \\\\ d &= e\\end{aligned}']] as const;
export const MathBlock=Node.create({name:'mathBlock',group:'block',atom:true,draggable:false,
 addAttributes(){return {latex:{default:''}}},
 parseHTML:()=>[{tag:'div[data-math-block]',getAttrs:el=>({latex:el.getAttribute('data-latex')??''})}],
 renderHTML:({node,HTMLAttributes})=>['div',mergeAttributes(HTMLAttributes,{'data-math-block':'','data-latex':node.attrs.latex}),node.attrs.latex],
 addNodeView(){return ({node,editor,getPos})=>{
 let current=node;const dom=document.createElement('div');dom.className='math-block';dom.dataset.mathBlock='';dom.contentEditable='false';
 const preview=document.createElement('div'),toggle=document.createElement('button'),panel=document.createElement('div'),input=document.createElement('textarea'),help=document.createElement('aside'),close=document.createElement('button');
 preview.className='math-preview';preview.setAttribute('aria-label','수학 공식 미리보기');toggle.type=close.type='button';toggle.textContent='수학 공식 편집';close.textContent='완료';panel.className='math-editor-panel';input.setAttribute('aria-label','수학 공식 LaTeX 입력');input.spellcheck=false;input.placeholder='예: \\frac{a}{b}';help.setAttribute('aria-label','수학 공식 입력 도움말');
 const title=document.createElement('strong');title.textContent='공식 입력 도움말';help.append(title);
 for(const [label,latex] of mathExamples){const b=document.createElement('button');b.type='button';b.textContent=label;b.title=latex;b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const from=input.selectionStart,to=input.selectionEnd;input.setRangeText(latex,from,to,'end');input.focus();save()};help.append(b)}
 const save=()=>{const pos=getPos();if(!editor.isEditable||typeof pos!=='number')return;editor.view.dispatch(editor.state.tr.setNodeMarkup(pos,undefined,{...current.attrs,latex:input.value}));};
 input.oninput=save;
 input.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();input.setRangeText('  ',input.selectionStart,input.selectionEnd,'end');save()}e.stopPropagation()};
 const paint=()=>{dom.dataset.blockId=current.attrs.id;if(document.activeElement!==input)input.value=current.attrs.latex;preview.innerHTML=current.attrs.latex?katex.renderToString(current.attrs.latex,{displayMode:true,throwOnError:false,trust:false,maxExpand:500,strict:'ignore'}):'수학 공식을 입력하세요';toggle.hidden=!editor.isEditable;if(!editor.isEditable)panel.hidden=true};
 toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)input.focus({preventScroll:true})};close.onclick=()=>{panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus({preventScroll:true})};
 panel.hidden=!!current.attrs.latex;panel.append(input,help,close);dom.append(preview,toggle,panel);dom.addEventListener('mycel-editability-changed',paint);paint();
 return {dom,destroy(){dom.removeEventListener('mycel-editability-changed',paint)},update(next){if(next.type!==current.type)return false;current=next;paint();return true},stopEvent:()=>true,ignoreMutation:()=>true};
 }}
});
