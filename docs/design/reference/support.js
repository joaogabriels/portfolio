window.DCLogic=class{constructor(p){this.props=p;this.state={}}setState(p){Object.assign(this.state,typeof p==='function'?p(this.state):p);this.__r&&this.__r()}};
addEventListener('DOMContentLoaded',()=>{const root=document.querySelector('x-dc'),sc=document.querySelector('script[data-dc-script]');
const h=root.querySelector('helmet');document.head.append(...h.childNodes);h.remove();
const C=(0,eval)('('+sc.textContent.trim()+')');const c=new C({});const get=(v,k)=>k.trim().split('.').reduce((a,b)=>a?.[b],v);const binds=[];let v=c.renderVals();
root.querySelectorAll('*').forEach(e=>{for(const a of [...e.attributes]){if(!a.value.includes('{{'))continue;const m=a.value.match(/^\{\{(.*)\}\}$/);
if(a.name==='ref'){e.removeAttribute('ref');if(e.closest('sc-if'))e.__ref=m[1];get(v,m[1])(e);continue}
if(e.tagName==='SC-IF'&&a.name==='value'){binds.push({e,sc:1,k:m[1]});continue}
binds.push({e,n:a.name,t:a.value})}});
const r=()=>{v=c.renderVals();for(const b of binds){if(b.sc){const on=!!get(v,b.k);if(b.o!==on){b.o=on;b.e.style.display=on?'contents':'none'}}else{const s=b.t.replace(/\{\{(.*?)\}\}/g,(_,k)=>get(v,k));if(s!==b.o){b.o=s;b.e.setAttribute(b.n,s)}}}};
c.__r=r;r();c.componentDidMount()});
