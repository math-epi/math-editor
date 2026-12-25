/*! 數學式編輯器 math-editor v1.5.0
 * mathedu.tw @math.epi 提供　© 2026 math.epi　版權所有
 * 使用規則：可內嵌到任何網頁程式使用，但必須標示來源「mathedu.tw @math.epi 提供」（編輯器頁尾會固定顯示，請勿移除）；
 * 不得營利或商業使用，不得複製後當作自己的作品。程式碼裡標有「© math.epi」的註解請保留。
 * 第三方：MathLive（MIT，Arno Gourdol）執行時由 CDN 載入；MathJax（Apache-2.0）與 Compute Engine（MIT，驗算功能）亦由 CDN 載入，授權聲明見各專案。
 * 用法：先設 window.MathEditorConfig（選用），再載入本檔；輸入欄加上 class="mm-target"（可用 fieldClass 改）；window.MathEditor.open(欄位) 開啟。
 */
(function(){
'use strict';

// © math.epi
const $=(s,r=document)=>r.querySelector(s);

function h(tag,attrs,...kids){
  const e=document.createElement(tag);
  for(const k in (attrs||{})){
    const v=attrs[k];if(v==null||v===false)continue;
    if(k==='class')e.className=v;
    else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);
    else if(k==='value'||k==='checked'||k==='disabled')e[k]=v;
    else e.setAttribute(k,v===true?'':v);
  }
  for(const c of kids.flat(2)){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(String(c)));}
  return e;
}
(function(){const st=document.createElement('style');st.id='mm-base-style';st.textContent=".mm,.mk-ov,.mm-launch{--b-22d3ee:#22D3EE;--b-2d6bd0:#2D6BD0;--b-3b82f6:#3B82F6;--b-edf1f8:#EDF1F8;--b-f7f9fc:#F7F9FC;--b-ffffff:#fff;--l-1e407c:#1E407C;--l-1e4a95:#1E4A95;--l-2e3b57:#2E3B57;--l-34528a:#34528A;--l-8fb4f0:#8FB4F0;--l-9db3d6:#9DB3D6;--l-b8c4d8:#B8C4D8;--l-d8dee8:#D8DEE8;--t-111111:#111;--t-17663a:#17663A;--t-1a2233:#1A2233;--t-53607a:#53607A;--t-a4332a:#A4332A;--font-ui:system-ui,-apple-system,'Segoe UI','PingFang TC','Noto Sans TC','Microsoft JhengHei',sans-serif}\n.mm,.mm *,.mk-ov,.mk-ov *,.mm-launch{box-sizing:border-box}\n.mm,.mk-ov,.mm-launch{font-family:var(--font-ui);font-size:15px;line-height:1.6}\n.mm button,.mm input,.mm select,.mm textarea,.mk-ov button,.mk-ov input,.mk-ov select,.mk-ov textarea,.mm-launch{font:inherit;color:inherit}\n.mm button,.mk-ov button,.mm-launch{cursor:pointer}\n.mm .btn,.mk-ov .btn,.mm-launch.btn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line,#D8DEE8);background:var(--panel,#fff);color:var(--ink,#1A2233);padding:6px 12px;border-radius:7px}\n.mm .btn:hover,.mk-ov .btn:hover,.mm-launch.btn:hover{border-color:var(--accent,#1E407C);background:var(--soft,#EDF1F8)}\n.mm .btn.primary,.mk-ov .btn.primary,.mm-launch.btn.primary{background:var(--accent,#1E407C);color:var(--accent-ink,#fff);border-color:var(--accent,#1E407C);font-weight:500}\n.mm .btn.small,.mk-ov .btn.small{padding:3px 9px;font-size:12.5px}\n.mm .btn.danger,.mk-ov .btn.danger{color:var(--danger,#A4332A)}\n.mm .btn[aria-pressed=\"true\"],.mk-ov .btn[aria-pressed=\"true\"]{background:var(--accent,#1E407C);color:#fff;border-color:var(--accent,#1E407C)}\n.mm .hint,.mk-ov .hint{font-size:12.5px;color:var(--muted,#586379)}\n.mm .copybtn{border:0;background:transparent;padding:2px 4px;font:inherit;font-size:12px;color:var(--t-6b7690,#6B7690);letter-spacing:.03em;cursor:pointer;border-radius:6px}\n.mm .copybtn:hover,.mm .copybtn:focus-visible{color:var(--t-1e407c,#1E407C);text-decoration:underline}\n.mk-ov{--bg:#F4F6F9;--panel:#FFFFFF;--ink:#1A2233;--muted:#586379;--line:#D8DEE8;--accent:#1E407C;--accent-ink:#FFFFFF;--soft:#EDF1F8;--danger:#A4332A}\n";(document.head||document.documentElement).appendChild(st);})();

// © math.epi

const MM_VER='1.5.0';
const MEC=Object.assign({
  fieldClass:'mm-target',
  store:'exam-mm-',
  gkeyKey:'exam-gkeys',
  hostName:'網頁',
  docWord:'輸入欄',
  fieldWord:'輸入欄',
  where:'網頁裡',
  hotkeys:{},
  recentKey:'handout-mm-recent',
  mathLiveUrl:window.__ML_URL||'https://cdn.jsdelivr.net/npm/mathlive@0.111.4/mathlive.min.mjs',
  fontsUrl:window.__ML_FONTS||'https://cdn.jsdelivr.net/npm/mathlive@0.111.4/fonts',
  computeEngineUrl:window.__CE_URL||'https://cdn.jsdelivr.net/npm/@cortex-js/compute-engine@0.210.1/dist/esm-min/compute-engine.js',
  versionUrl:'https://cdn.jsdelivr.net/gh/math-epi/math-editor@main/version.json',
  onUpdate:null,
  calc:false,
  footerText:'mathedu.tw @math.epi 提供',
  onFooterClick:null,
  typeset:el=>{try{if(window.MathJax&&MathJax.typesetPromise)MathJax.typesetPromise([el]);}catch(e){}},
  place:()=>{},
  onFieldChange:()=>{},
  onMathReady:()=>{},
  launcher:true,
  onToggle:()=>{},
  delimiters:'dollar',
  onInsert:()=>{}
},window.MathEditorConfig||{});
const MM_PAREN=MEC.delimiters==='paren';
const mmWrapOf=w=>w==='$'?(MM_PAREN?['\\(','\\)']:['$','$']):w==='$$'?(MM_PAREN?['\\[','\\]']:['$$','$$']):['',''];
if(!/math\.epi/.test(MEC.footerText||''))MEC.footerText='mathedu.tw @math.epi 提供';
const isTarget=el=>!!el&&(el.tagName==='TEXTAREA'||(el.tagName==='INPUT'&&el.type==='text'))&&el.id!=='mmDraft'&&(typeof MEC.isField==='function'?!!MEC.isField(el):el.classList.contains(MEC.fieldClass));
const MM_RAW=String.raw`
## 常用
分數 :: \dfrac{§}{}
根號 :: \sqrt{§}
n 次方根 :: \sqrt[§]{}
次方 :: ^{§}
下標 :: _{§}
上下標 :: _{§}^{}
括號 :: \left(§\right)
中括號 :: \left[§\right]
大括號 :: \left\{§\right\}
絕對值 :: \left|§\right|
高斯（取整數） :: \lfloor §\rfloor
乘 :: \times
除 :: \div
正負 :: \pm
負正 :: \mp
點乘 :: \cdot
省略號 :: \cdots
直向省略 :: \vdots
無限大 :: \infty
中文文字 :: \text{§}
粗體 :: \mathbf{§}
空白 :: \quad
## 關係
小於等於 :: \le
大於等於 :: \ge
不等於 :: \ne
約等於 :: \approx
恆等於 :: \equiv
正比 :: \propto
遠小於 :: \ll
遠大於 :: \gg
蘊含 ⇒ :: \Rightarrow
若且唯若 ⇔ :: \Leftrightarrow
推得 ⟹ :: \implies
等價 ⟺ :: \iff
右箭頭 :: \to
左箭頭 :: \leftarrow
所以 :: \therefore
因為 :: \because
## 希臘字母
α alpha :: \alpha
β beta :: \beta
γ gamma :: \gamma
δ delta :: \delta
ε epsilon :: \varepsilon
ζ zeta :: \zeta
η eta :: \eta
θ theta :: \theta
ι iota :: \iota
κ kappa :: \kappa
λ lambda :: \lambda
μ mu :: \mu
ν nu :: \nu
ξ xi :: \xi
π pi :: \pi
ρ rho :: \rho
σ sigma :: \sigma
τ tau :: \tau
φ phi :: \varphi
χ chi :: \chi
ψ psi :: \psi
ω omega :: \omega
Γ Gamma :: \Gamma
Δ Delta :: \Delta
Θ Theta :: \Theta
Λ Lambda :: \Lambda
Ξ Xi :: \Xi
Π Pi :: \Pi
Σ Sigma :: \Sigma
Φ Phi :: \Phi
Ψ Psi :: \Psi
Ω Omega :: \Omega
## 函數與極限
正弦 sin :: \sin §
餘弦 cos :: \cos §
正切 tan :: \tan §
餘切 cot :: \cot §
正割 sec :: \sec §
餘割 csc :: \csc §
反正弦 :: \arcsin §
反餘弦 :: \arccos §
反正切 :: \arctan §
對數（底數） :: \log_{§}{}
常用對數 :: \log_{10} §
自然對數 :: \ln §
指數 e :: e^{§}
極限 :: \lim_{§ \to }
最大值 :: \max
最小值 :: \min
最大公因數 :: \gcd(§)
最小公倍數 :: \operatorname{lcm}(§)
## 求和與微積分
求和 Σ :: \sum_{§=1}^{n}
連乘 Π :: \prod_{§=1}^{n}
定積分 :: \int_{§}^{} \,dx
不定積分 :: \int § \,dx
導數 :: \dfrac{d}{dx}§
偏導數 :: \dfrac{\partial }{\partial §}
偏微分符號 :: \partial
梯度 :: \nabla
## 幾何
線段 :: \overline{§}
弧 :: \widehat{§}
直線 :: \overleftrightarrow{§}
向量（半箭頭） :: \vv{§}
射線・向量（全箭頭） :: \overrightarrow{§}
角 :: \angle §
三角形 :: \triangle §
垂直 :: \perp
平行 :: \parallel
全等 :: \cong
相似 :: \sim
度 :: ^\circ
圓 :: \odot §
內積 :: \vv{§}\cdot\vv{}
外積 :: \vv{§}\times\vv{}
向量長度 :: \bigl|\vv{§}\bigr|
平行（斜線） :: \mathrel{/\!/}
不平行 :: \npar
## 集合與邏輯
屬於 :: \in
不屬於 :: \notin
子集 :: \subset
子集（含相等） :: \subseteq
聯集 :: \cup
交集 :: \cap
空集合 :: \emptyset
實數 R :: \mathbb{R}
整數 Z :: \mathbb{Z}
自然數 N :: \mathbb{N}
有理數 Q :: \mathbb{Q}
複數 C :: \mathbb{C}
對所有 :: \forall
存在 :: \exists
集合 {x | } :: \left\{§ \,\middle|\, \right\}
補集 :: §^{c}
## 機率與組合
組合數 :: \binom{§}{}
排列 :: P^{§}_{}
階乘 :: §!
機率 :: P(§)
條件機率 :: P(§\mid )
期望值 :: E(§)
變異數 :: \mathrm{Var}(§)
平均數 :: \overline{§}
標準差 :: \sigma
## 矩陣與多行
2×2 矩陣 :: \begin{pmatrix}§ & \\ & \end{pmatrix} :: d
3×3 矩陣 :: \begin{pmatrix}§ & & \\ & & \\ & & \end{pmatrix} :: d
行列式 :: \begin{vmatrix}§ & \\ & \end{vmatrix} :: d
行向量 :: \begin{pmatrix}§ \\ \end{pmatrix}
聯立方程式 :: \begin{cases}§ \\ \end{cases} :: d
分段函數 :: f(x)=\begin{cases}§ & \text{，若 } \\ & \text{，若 }\end{cases} :: d
多行對齊 :: \begin{align*}⏎§ &= \\⏎&= ⏎\end{align*} :: env :: \begin{aligned}a&=b\\&=c\end{aligned}
## 高中常用公式
一元二次公式解 :: x=\dfrac{-b\pm\sqrt{b^2-4ac}}{2a}
兩點距離 :: \sqrt{(x_2-x_1)^2+(y_2-y_1)^2}
點到直線距離 :: \dfrac{|ax_0+by_0+c|}{\sqrt{a^2+b^2}}
直線點斜式 :: y-y_0=m(x-x_0)
圓方程式 :: (x-h)^2+(y-k)^2=r^2
正弦定理 :: \dfrac{a}{\sin A}=\dfrac{b}{\sin B}=\dfrac{c}{\sin C}=2R
餘弦定理 :: c^2=a^2+b^2-2ab\cos C
算幾不等式 :: \dfrac{a+b}{2}\ge\sqrt{ab}
柯西不等式 :: (a^2+b^2)(c^2+d^2)\ge(ac+bd)^2
二項式定理 :: (a+b)^n=\sum_{k=0}^{n}\binom{n}{k}a^{n-k}b^k
等差級數和 :: S_n=\dfrac{n(a_1+a_n)}{2}
等比級數和 :: S_n=\dfrac{a_1(1-r^n)}{1-r}
標準差公式 :: \sigma=\sqrt{\dfrac{1}{n}\sum_{i=1}^{n}(x_i-\mu)^2}
內積與夾角 :: \vv{a}\cdot\vv{b}=\bigl|\vv{a}\bigr|\bigl|\vv{b}\bigr|\cos\theta
`;
const MM=(()=>{
  const cats=[];
  for(const line of MM_RAW.split('\n')){
    if(line.startsWith('## ')){cats.push({id:'c'+cats.length,name:line.slice(3).trim(),items:[]});continue;}
    if(!line.trim()||!cats.length)continue;
    const p=line.split(' :: ');const c=cats[cats.length-1];
    c.items.push({k:c.id+'-'+c.items.length,n:p[0].trim(),t:p[1].trim().replace(/⏎/g,'\n'),d:/\bd\b/.test(p[2]||''),env:/\benv\b/.test(p[2]||''),raw:/\braw\b/.test(p[2]||''),show:p[3]?p[3].trim():''});
  }
  return cats;
})();
const MM_ALL=MM.flatMap(c=>c.items);

const MM_TAB={'常用':['√x','常用'],'關係':['≤','關係'],'希臘字母':['αβ','希臘'],'函數與極限':['lim','函數'],'求和與微積分':['∫','微積分'],'幾何':['△','幾何'],'集合與邏輯':['∈','集合'],'機率與組合':['n!','機率'],'矩陣與多行':['[ ]','矩陣'],'高中常用公式':['ƒ','公式']};
const IS_MAC=/Mac|iPhone|iPad/i.test((navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||navigator.userAgent||'');
const KEY_ALT=IS_MAC?'Option':'Alt';

// © math.epi

const GK_DEF={open:'alt|KeyM'},GK_NAME={open:'開啟數學式編輯器'};
for(const id in MEC.hotkeys){GK_DEF[id]=MEC.hotkeys[id].def;GK_NAME[id]=MEC.hotkeys[id].name;}
const MEC_XK=Object.keys(MEC.hotkeys);
let gkMap={...GK_DEF};
try{const v=JSON.parse(localStorage.getItem(MEC.gkeyKey)||'{}');if(v&&typeof v==='object')for(const i in GK_DEF)if(typeof v[i]==='string'&&/^[a-z+]*\|[A-Za-z0-9]+$/.test(v[i]))gkMap[i]=v[i];}catch(e){}
let gkRec=null;
const gkSave=()=>{try{localStorage.setItem(MEC.gkeyKey,JSON.stringify(gkMap));}catch(e){}};

const gkIs=(e,id)=>mkCombo(e)===gkMap[id];
const gkLabel=id=>mkLabel(gkMap[id]);
const gkCode=id=>gkMap[id].split('|')[1];

let gkBinds=[];

function gkBind(el,id,fn){gkBinds.push({el,id,fn});fn(gkLabel(id),el);return el;}

function gkRefresh(){
  gkBinds=gkBinds.filter(b=>b.el.isConnected);
  gkBinds.forEach(b=>b.fn(gkLabel(b.id),b.el));
  if(typeof gkStray==='function')gkStray();
}
const ML_URL=MEC.mathLiveUrl;
const ML_FONTS=MEC.fontsUrl;
let mlState='idle',mlMode='text',mlEl=null,mlPromise=null;

function mmLoadML(){
  if(mlPromise)return mlPromise;
  mlState='loading';
  mlPromise=import(ML_URL).then(m=>{
    const M=m.MathfieldElement||window.MathfieldElement;
    try{M.fontsDirectory=ML_FONTS;M.soundsDirectory=null;M.decimalSeparator='.';M.macros={...M.macros,vv:{def:'\\overrightharpoon{#1}',args:1}};}catch(e){}
    mlState='ready';return M;
  }).catch(err=>{mlState='fail';mlPromise=null;throw err;});
  return mlPromise;
}

function mlTpl(t){
  let s=t.replace(/§/,'#@').replace(/\{\}/g,'{#?}');
  s=s.replace(/\\begin\{(\w+\*?)\}([\s\S]*?)\\end\{\1\}/g,(m,env,body)=>{
    if(!/matrix|cases|align|array/.test(env))return m;
    const rows=body.split('\\\\').map(r=>r.split('&').map(c=>c.replace(/⏎/g,'').trim()===''?'#?':c).join('&'));
    return '\\begin{'+env+'}'+rows.join('\\\\')+'\\end{'+env+'}';
  });
  return mlToField(s);
}

// © math.epi
const ML_NPAR='\\mathrel{\\mkern.5mu/\\mkern-7.9mu\\class{mm-npar}{\u2572}\\mkern-7.9mu/\\mkern.5mu}';
const ML_NPAR_CSS='.mm-npar{position:relative;top:-.05em;font-size:.8em}.mm-npar *{font-family:KaTeX_AMS!important}';

function mlNpar(mf){
  try{mf.macros={...mf.macros,npar:ML_NPAR};mf.shadowRoot.append(h('style',{},ML_NPAR_CSS));}catch(e){}
}
let lastTa=null,mmReady=false,mmCat='recent',mmQuery='',mmRecent=[],mmBox=null,mmDisp=false,mmPT=0;
try{mmRecent=JSON.parse(localStorage.getItem(MEC.recentKey)||'[]');}catch(e){mmRecent=[];}

// © math.epi
function inMathAt(v,pos){
  let st=0;
  for(let i=0;i<pos;i++){
    const c=v[i];
    if(c==='\\'){const n=v[i+1];if(n==='('&&i+1<pos)st=1;else if(n==='['&&i+1<pos)st=2;else if((n===')'||n===']')&&i+1<pos)st=0;i++;continue;}
    if(c==='$'){
      if(v[i+1]==='$'&&i+1<pos){st=st===2?0:(st===0?2:st);i++;}
      else st=st===1?0:(st===0?1:st);
    }
  }
  return st>0;
}
document.addEventListener('keydown',e=>{
  const t=e.target;
  if(e.key==='}'&&t&&(t.tagName==='TEXTAREA'||t.tagName==='INPUT')&&t.selectionStart===t.selectionEnd&&t.value[t.selectionStart]==='}'&&(t.id==='mmDraft'||(isTarget(t)&&inMathAt(t.value,t.selectionStart)))){
    e.preventDefault();t.setSelectionRange(t.selectionStart+1,t.selectionStart+1);
  }
});

// © math.epi
let mmAltM=null;

let MM_STRAY='mMµｍＭ';

function gkStray(){
  let t='mMµｍＭ';
  for(const id in gkMap){
    const c=gkCode(id),m=/^Key([A-Z])$/.exec(c);
    if(m){const L=m[1];t+=L+L.toLowerCase()+String.fromCharCode(0xFF21+L.charCodeAt(0)-65)+String.fromCharCode(0xFF41+L.charCodeAt(0)-65);}
  }
  if(IS_MAC)t+='åß∫ç∂´ƒ©˙ˆ∆˚¬µ˜øπœ®†¨√∑≈¥Ωˇ';
  MM_STRAY=t;
}

function mmAltSnap(){
  const a0=document.activeElement,a=(a0&&a0._rteTa)||a0,isField=!!isTarget(a);
  const g={field:isField?a:null,text:isField?a.value:'',from:isField?a.selectionStart:0,to:isField?a.selectionEnd:0,draft:null,sel:null,used:false,timers:[]};
  if(mmBox&&!mmBox.hidden)mmAltKeep(g);
  return g;
}

function mmAltKeep(g){
  g.draft=mmRaw();
  g.sel=mlMode==='visual'&&mlEl?mlEl.selection:null;
}

function mmRaw(){
  if(mlMode==='visual'&&mlEl)return mlEl.getValue('latex');
  const d=mmDraftEl();return d?d.value:'';
}

function mmStrayM(now,old){
  const core=x=>x.replace(/\\placeholder(\[[^\]]*\])?\{\}/g,'').replace(/\\(begin|end)\{[^{}]*\}/g,'').replace(/\\[a-zA-Z]+|\\.|[{}\s^_]/g,'');
  const n=core(now),o=core(old);
  if(n.length!==o.length+1)return false;
  for(let i=0;i<n.length;i++)if(MM_STRAY.includes(n[i])&&n.slice(0,i)+n.slice(i+1)===o)return true;
  return false;
}

function mmAltTyped(g){
  const f=g.field;if(!f||f.value===g.text)return false;
  const v=f.value,head=g.text.slice(0,g.from),tail=g.text.slice(g.to);
  return v.length===head.length+tail.length+1&&v.startsWith(head)&&v.endsWith(tail)&&MM_STRAY.includes(v[head.length]);
}

function mmAltRestore(g){
  const f=g.field;
  f.value=g.text;f.setSelectionRange(g.from,g.to);f.dispatchEvent(new Event('input',{bubbles:true}));
  MEC.onFieldChange(f);
}

function mmAltClean(g){
  if(mmAltTyped(g))mmAltRestore(g);
  if(g.draft!==null&&mmRaw()!==g.draft&&mmStrayM(mmRaw(),g.draft)){
    if(mlMode==='visual'&&mlEl){
      mlEl.blur();
      mlEl.setValue(g.draft,{silenceNotifications:true});mlEl.focus();
      if(g.sel)mlEl.selection=g.sel;
    }else{const d=mmDraftEl();if(d)d.value=g.draft;}
    mmPrev();
  }
}

function mmAltMEnd(){
  const g=mmAltM;if(!g||!g.used)return;
  g.timers.forEach(clearTimeout);
  g.timers=[setTimeout(()=>mmAltClean(g),60),setTimeout(()=>{mmAltClean(g);if(mmAltM===g)mmAltM=null;},400)];
}

function gkRun(id,e){
  MEC.hotkeys[id].run(e,{
    hold:()=>{const g=mmAltM||(mmAltM=mmAltSnap());g.used=true;return g;},
    inEditor:n=>!!(mmBox&&mmBox.contains(n)),
    label:gkLabel
  });
}
window.addEventListener('keydown',e=>{
  if(e.key==='Alt'){if(!e.repeat&&!mkDlg&&!gkRec)mmAltM=mmAltSnap();return;}
  const isOpen=gkIs(e,'open'),xk=MEC_XK.find(id=>gkIs(e,id));
  if(!isOpen&&!xk){

    if(mmAltM){mmAltM.timers.forEach(clearTimeout);mmAltM=null;}
    return;
  }
  if(mkDlg||gkRec)return;
  if(xk&&!isOpen){gkRun(xk,e);return;}
  e.preventDefault();e.stopImmediatePropagation();
  if(!mmBox||e.repeat)return;
  const g=mmAltM||(mmAltM=mmAltSnap());g.used=true;
  const a0=document.activeElement,a=(a0&&a0._rteTa)||a0,isField=isTarget(a);

  if((e.isComposing||e.keyCode===229)&&a0&&a0!==document.body){

    const typed=mmAltTyped(g);
    a0.blur();
    if(typed)mmAltRestore(g);else mmAltClean(g);
  }
  if(mmBox.hidden){openMM(isField?a:null);mmAltKeep(g);}else mmFocus();
},true);
window.addEventListener('keyup',e=>{if(e.code===gkCode('open')||MEC_XK.some(id=>e.code===gkCode(id))||e.key==='Alt')mmAltMEnd();},true);
window.addEventListener('compositionend',()=>mmAltMEnd(),true);
['keypress','beforeinput','textInput'].forEach(type=>window.addEventListener(type,e=>{
  if(!mmAltM||!mmAltM.used)return;
  const ch=e.data!=null?e.data:e.key;
  if(typeof ch==='string'&&ch.length===1&&MM_STRAY.includes(ch)){e.preventDefault();e.stopImmediatePropagation();}
},true));

let imeJustEnded=false,imeTimer=0;

function imeDone(){imeJustEnded=false;clearTimeout(imeTimer);}
window.addEventListener('compositionend',()=>{imeDone();imeJustEnded=true;imeTimer=setTimeout(imeDone,500);},true);
['keyup','mousedown','touchstart','compositionstart'].forEach(type=>window.addEventListener(type,imeDone,true));
window.addEventListener('keydown',e=>{
  if(e.key!=='Enter'){imeDone();return;}
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||!(e.keyCode===229||imeJustEnded))return;
  e.preventDefault();e.stopImmediatePropagation();
},true);
window.addEventListener('beforeinput',e=>{
  if(imeJustEnded&&(e.inputType==='insertParagraph'||e.inputType==='insertLineBreak'))e.preventDefault();
},true);
document.addEventListener('keydown',e=>{
  if(mmBox&&!mmBox.hidden&&mmBox.contains(e.target)){
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();mmCommit(true);}
    else if(e.key==='Enter'&&e.altKey){e.preventDefault();mmCommit(false);}
    else if(e.key==='Escape'){e.preventDefault();closeMM();if(lastTa&&document.contains(lastTa))lastTa.focus();}
  }
});
document.addEventListener('focusin',e=>{const t=(e.target&&e.target._rteTa)||e.target;if(isTarget(t))lastTa=t;});

function mmShow(it){
  if(it.show)return it.show;
  if(/^\\text\{/.test(it.t))return '\\text{文字}';
  let s=it.t.replace(/§/g,'\\square').replace(/\{\}/g,'{\\square}').replace(/\n/g,' ');
  if(/^[\^_]/.test(s))s='\\square'+s;
  return s;
}
let mmEdit=null;

function mathRangeAt(v,pos){
  let i=0;
  while(i<v.length){
    const c=v[i];
    if(c==='\\'){
      const n=v[i+1];
      if(n==='('||n==='['){
        const cl=n==='('?'\\)':'\\]',j=v.indexOf(cl,i+2);
        if(j<0)return null;
        if(pos>i&&pos<j+2)return {start:i,end:j+2,wo:'\\'+n,wc:cl,body:v.slice(i+2,j)};
        i=j+2;continue;
      }
      i+=2;continue;
    }
    if(c==='$'){
      const w=v[i+1]==='$'?2:1,open=i;let j=i+w,close=-1;
      while(j<v.length){if(v[j]==='\\'){j+=2;continue;}if(v[j]==='$'&&(w===1||v[j+1]==='$')){close=j;break;}j++;}
      if(close<0)return null;
      if(pos>open&&pos<close+w)return {start:open,end:close+w,wo:'$'.repeat(w),wc:'$'.repeat(w),body:v.slice(open+w,close)};
      i=close+w;continue;
    }
    i++;
  }
  return null;
}

function mmMsg(t,bad){const m=mmBox&&mmBox.querySelector('.mm-f');if(m){m.textContent=t;m.style.color=bad?'var(--danger)':'';}}

function mmDraftEl(){return mmBox&&mmBox.querySelector('#mmDraft');}

function mlToField(s){
  return s.replace(/\\vv\{/g,'\\overrightharpoon{').replace(/\\(begin|end)\{align\*?\}/g,'\\$1{aligned}').replace(/\\,\\middle\|\\,/g,'\\mid ');
}

const MM_SC_OFF=['dx','dy','dt','ee','ii','jj','xx','vv','vvv','nn','nnn','uu','uuu','oo','in','xin','del','deg','of','ch','sh','th','tg','ctg','cth','cotg','lb','lt','gt','or','and','not','sub','sup','sube','supe','prop','mm','cm','km','kg','ft','mi','inch','TT'];

// © math.epi
function mlStd(s){
  return s.replace(/\\differentialD(?![A-Za-z])\s*/g,'d')
    .replace(/\\exponentialE(?![A-Za-z])\s*/g,'e').replace(/\\imaginaryI(?![A-Za-z])\s*/g,'i').replace(/\\imaginaryJ(?![A-Za-z])\s*/g,'j')
    .replace(/\\degree(?![A-Za-z])\s*/g,'^{\\circ}');
}

// © math.epi
function mlClean(s){
  return mlStd(s).replace(/\\(?:vec|overrightharpoon)(?![A-Za-z])/g,'\\vv').replace(/\\overset\{\\rightharpoonup\}\{/g,'\\vv{').replace(/\\bm\{/g,'\\mathbf{').replace(/\\operatorname\{\\mathrm\{(\w+)\}\}/g,'\\operatorname{$1}').replace(/\\middle\{\|\}/g,'\\middle|')
    .replace(/(\\vv)\\placeholder(\[[^\]]*\])?\{\}/g,'$1{}')
    .replace(/\\placeholder(\[[^\]]*\])?\{([^{}]*)\}/g,'$2')
    .replace(/\\vv\s+([A-Za-z0-9])/g,'\\vv{$1}')
    .replace(/\\left\|((?:[^{}\\|]|\\(?:vv|overrightarrow)\{[^{}]*\})*\\(?:vv|overrightarrow)\{[^{}]*\}(?:[^{}\\|]|\\(?:vv|overrightarrow)\{[^{}]*\})*)\\right\|/g,'\\bigl|$1\\bigr|')
    .replace(/\\npar(?![A-Za-z])\s*/g,'\\npar ')
    .replace(/\\(d?frac)\s*(\d)\s*(\d)/g,'\\$1{$2}{$3}')
    .replace(/\\sqrt\s*(\d)(?![\d{])/g,'\\sqrt{$1}')
    .replace(/\\(overrightarrow|overline|overleftrightarrow|widehat)\s+([A-Za-z0-9])/g,'\\$1{$2}')
    .replace(/\\\\\s*(?=\\end\{)/g,'');
}

function mmGet(){return mlMode==='visual'&&mlEl?mlClean(mlEl.getValue('latex')):(mmDraftEl()?mmDraftEl().value:'');}

function mmSetVal(s){mmSlash=null;const d=mmDraftEl();if(d)d.value=s;if(mlEl){try{mlEl.setValue(mlToField(s));}catch(e){}}}

function mmClearVal(){mmPerm=null;mmSlash=null;const d=mmDraftEl();if(d)d.value='';if(mlEl){try{mlEl.setValue('');}catch(e){}}}

function mmFocus(){if(mlMode==='visual'&&mlEl)mlEl.focus();else{const d=mmDraftEl();if(d)d.focus();}}

function mmSetMode(m,auto){
  if(m==='visual'&&mlState==='ready'&&!mlEl)mmBuildML();
  if(m==='visual'&&mlState!=='ready'){
    mmMsg('視覺輸入載入中…');
    mmLoadML().then(()=>{mmBuildML();mmSetMode('visual',auto);mmMsg('視覺輸入已就緒：點符號，或直接在方框裡打字（x^2、1/3 會自動排好）。');}).catch(()=>{mmMsg('視覺輸入載入失敗（需要連網），已維持 LaTeX 文字輸入。',true);mmSetMode('text',true);});
    return;
  }
  const d=mmDraftEl();
  if(m==='visual'&&mlEl){mlEl.setValue(mlToField(d.value));}
  else if(m==='text'&&mlEl&&mlMode==='visual'){d.value=mlClean(mlEl.getValue('latex'));}
  mlMode=m;
  if(!auto){try{localStorage.setItem(MEC.store+'mode',m);}catch(e){}}
  mmApplyMode();mmPrev();mmFocus();
}

// © math.epi
function mmApplyMode(){
  if(!mmBox)return;
  const vis=mlMode==='visual'&&!!mlEl;
  const w=mmBox.querySelector('#mmVisWrap'),d=mmDraftEl(),pv=mmBox.querySelector('#mmPrev');
  if(w)w.hidden=!vis;if(d)d.hidden=vis;if(pv)pv.hidden=vis;
  mmBox.querySelectorAll('.mm-modes button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.m==='visual')===vis)));
}

function mmSpaceAdds(mf,e){
  if(e.code!=='Space'||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.isComposing||e.keyCode===229)return false;
  if(mf.mode!=='math'||!mf.selectionIsCollapsed)return false;
  const at=mf.getElementInfo(mf.position),d=at&&at.depth;
  if(!(d>0))return true;

  for(let i=mf.position+1;i<=mf.lastOffset;i++){const up=mf.getElementInfo(i);if(up&&up.depth<d)return /^\\(left|[lr](paren|brack|brace)|[({\[|])/.test(up.latex||'');}
  return false;
}

const MM_SLASH2='\\mathrel{/\\!/}';
let mmSlash=null;

function mmSlashPar(mf,e){
  if(/^(?:Shift|Control|Alt|Meta|CapsLock)$/.test(e.key))return false;
  const st=mmSlash;mmSlash=null;
  if(e.key!=='/'||e.ctrlKey||e.metaKey||e.isComposing||mf.mode!=='math')return false;
  const v=mf.getValue('latex');
  if(st&&st.v!==v){
    mf.executeCommand('undo');
    if(mf.getValue('latex')!==st.v)mf.setValue(st.v);
    mf.position=st.p;
    mf.insert(MM_SLASH2,{format:'latex',selectionMode:'after'});
    return true;
  }
  if(mf.selectionIsCollapsed)mmSlash={v,p:mf.position};
  return false;
}

// © math.epi
const mmVk=()=>{try{return localStorage.getItem(MEC.store+'vk')==='on';}catch(e){return false;}};

function mmVkShow(on){try{if(window.mathVirtualKeyboard){if(on)window.mathVirtualKeyboard.show();else window.mathVirtualKeyboard.hide();}}catch(e){}}

function mmVkApply(){
  if(!mlEl)return;
  try{
    const sk=mlEl.shadowRoot&&mlEl.shadowRoot.querySelector('.ML__keyboard-sink');
    const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
    if(sk)sk.setAttribute('inputmode',(!mmVk()&&touch)?'text':'none');
    else requestAnimationFrame(()=>{const k=mlEl&&mlEl.shadowRoot&&mlEl.shadowRoot.querySelector('.ML__keyboard-sink');if(k)k.setAttribute('inputmode',(!mmVk()&&touch)?'text':'none');});
  }catch(e){}
  mmVkShow(mmVk()&&mmBox&&!mmBox.hidden);
}

// © math.epi

// © math.epi
const MM_CALC_ON=MEC.calc;
const CE_URL=MEC.computeEngineUrl;
let ceP=null,ceInst=null,mmCalcRes='';

function mmCeLoad(){
  if(ceInst)return Promise.resolve(ceInst);
  if(!ceP)ceP=import(CE_URL).then(M=>{ceInst=new M.ComputeEngine();return ceInst;}).catch(err=>{ceP=null;throw err;});
  return ceP;
}

function mmCalcFmt(t){
  t=String(t).replace(/\\,/g,'').replace(/\\!/g,'');
  if(/^-?\d+\.\d+$/.test(t)){const n=parseFloat(t);if(isFinite(n))t=String(parseFloat(n.toPrecision(10)));}
  return t;
}

async function mmCalc(kind){
  const box=mmBox&&mmBox.querySelector('#mmCalcRes');if(!box||!mlEl)return;
  const sel=!mlEl.selectionIsCollapsed;
  let src=sel?mlEl.getValue(mlEl.selection,'latex'):mlEl.getValue('latex');
  src=String(src||'').replace(/\\placeholder(\[[^\]]*\])?\{[^{}]*\}/g,'').replace(/\\(?:quad|qquad|;|:|,|!)/g,' ').trim();
  mmCalcRes='';mmCalcShow();
  if(!src){box.textContent='公式還是空的，請先輸入要驗算的式子。';box.className='mm-cres bad';return;}
  box.textContent='驗算中…（第一次要載入計算引擎，需要連網）';box.className='mm-cres';
  let ce;try{ce=await mmCeLoad();}catch(err){box.textContent='計算引擎載入失敗（需要連網）。';box.className='mm-cres bad';return;}
  try{
    const e=ce.parse(src);
    if(!e.isValid||/\\error|\\mathrm\{Add\}/.test(e.latex)){box.textContent='這個式子無法驗算：請檢查是否打完整、括號是否成對。';box.className='mm-cres bad';return;}
    let r;
    if(kind==='simp')r=e.simplify();
    else if(kind==='expand')r=ce.box(['Expand',e.json]).evaluate();
    else if(kind==='num')r=e.N();
    else r=e.evaluate();
    const out=mmCalcFmt(r.latex);
    const same=out.replace(/\s/g,'')===src.replace(/\\dfrac/g,'\\frac').replace(/\s/g,'');
    mmCalcRes=out;
    mmCalcShow(same?'（沒有可以再算、化簡的地方，結果和原式相同）':'',sel);
  }catch(err){box.textContent='這個式子無法驗算：'+String(err&&err.message||err).slice(0,60);box.className='mm-cres bad';}
}

function mmCalcShow(note,sel){
  const box=mmBox&&mmBox.querySelector('#mmCalcRes');if(!box)return;
  if(!mmCalcRes){box.replaceChildren();box.className='mm-cres';return;}
  const pv=h('span',{class:'mm-cpv'},mmCalcRes);
  const ins=h('button',{type:'button',class:'btn small',title:'把結果放進公式輸入框游標處（有選取就取代選取的部分）',onmousedown:e=>e.preventDefault(),onclick:()=>{if(mlEl){mlEl.focus();mlEl.insert(mmCalcRes,{format:'latex',selectionMode:'after'});mmPrev();}}},sel?'取代選取':'插入結果');
  const rep=h('button',{type:'button',class:'btn small',title:'整個公式換成這個結果',onmousedown:e=>e.preventDefault(),onclick:()=>{if(mlEl){mlEl.setValue(mmCalcRes);mlEl.focus();mmPrev();}}},'整式取代');
  box.className='mm-cres ok';
  box.replaceChildren(h('span',{class:'mm-clab'},'結果＝'),pv,ins,rep,h('span',{class:'mm-cnote'},(note||'')+' 僅供驗算參考，請自行再確認。'));
  if(window.MathJax&&MathJax.tex2svg){try{pv.replaceChildren(MathJax.tex2svg(mmCalcRes,{display:false}));}catch(e){}}
}

let mmPerm=null;
const mmSupAuto=()=>{try{return localStorage.getItem(MEC.store+'supauto')==='on';}catch(e){return false;}};

function mmBuildML(){
  if(mlEl||!mmBox||mlState!=='ready')return;
  const wrap=mmBox.querySelector('#mmVisWrap');
  const mf=document.createElement('math-field');
  mf.id='mmVis';mf.setAttribute('math-virtual-keyboard-policy','manual');mf.setAttribute('aria-label','公式輸入框');
  mf.addEventListener('input',()=>mmPrev());
  mf.addEventListener('keydown',e=>{
    if(mmSlashPar(mf,e)){e.preventDefault();e.stopPropagation();mmPrev();mmMsg('已加到公式：平行（斜線）。');return;}
    if(e.key==='Enter'){
      if(e.ctrlKey||e.metaKey){e.preventDefault();e.stopPropagation();mmCommit(true);}
      else if(e.altKey){e.preventDefault();e.stopPropagation();mmCommit(false);}
      else{e.preventDefault();e.stopPropagation();if(/\\begin\{/.test(mf.getValue('latex'))){mf.executeCommand('addRowAfter');mmPrev();}}
    }else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeMM();if(lastTa&&document.contains(lastTa))lastTa.focus();}
    else if(mmPerm&&e.key==='Tab'&&!e.shiftKey&&mmPerm.step===1){e.preventDefault();e.stopPropagation();mf.executeCommand('moveToPreviousPlaceholder');mmPerm.step=2;}
    else if(mmPerm&&(e.key==='Tab'||e.key==='ArrowRight')&&!e.shiftKey&&mmPerm.step===2){e.preventDefault();e.stopPropagation();mf.position=Math.max(0,mf.lastOffset-mmPerm.tail);mmPerm=null;}
    else if(mf.mode==='text'&&!e.isComposing&&e.keyCode!==229&&!e.shiftKey&&(e.key==='Tab'||(e.key==='ArrowRight'&&mf.position===mf.lastOffset))){e.preventDefault();e.stopPropagation();mf.executeCommand(['switchMode','math']);}
    else if(mmSpaceAdds(mf,e)){e.preventDefault();e.stopPropagation();mf.insert('\\;',{format:'latex',selectionMode:'after'});mmPrev();}
  },true);
  mf.addEventListener('pointerdown',()=>{mmPerm=null;});
  mmBox.addEventListener('pointerdown',()=>{mmSlash=null;},true);
  wrap.prepend(mf);mlEl=mf;mlNpar(mf);

  // © math.epi
  mmVkApply();
  mf.addEventListener('focusin',()=>{if(mmVk())mmVkShow(true);});

  try{mf.smartSuperscript=mmSupAuto();}catch(e){}
  try{mf.menuItems=[];}catch(e){}

  try{mf.inlineShortcuts=Object.fromEntries(Object.entries(mf.inlineShortcuts).filter(([k])=>!/^!?[A-Z]{2,}$/.test(k)&&!MM_SC_OFF.includes(k)));}catch(e){}
}

// © math.epi
document.addEventListener('selectionchange',()=>{
  if(!mlEl||document.activeElement!==mlEl)return;
  const s=getSelection();
  if(s&&!s.isCollapsed&&/^(\s*\\placeholder(\[[^\]]*\])?\{[^{}]*\})+\s*$/.test(String(s)))s.collapseToEnd();
});

function mmPrev(){
  if(mlMode==='visual'&&mlEl){
    const L=mmBox.querySelector('#mmLx');if(L){const v=mlClean(mlEl.getValue('latex'));L.textContent=v?'對應的 LaTeX：'+v:'';}
    return;
  }
  const d=mmDraftEl();if(!d)return;
  const pv=mmBox.querySelector('#mmPrev'),er=mmBox.querySelector('#mmErr');
  const v=d.value.trim();er.hidden=true;
  if(!v){pv.textContent='（公式預覽會顯示在這裡）';pv.className='mm-pv empty';return;}
  pv.className='mm-pv';
  if(!(window.MathJax&&MathJax.tex2svg)){pv.textContent='數學排版載入中…（'+v+'）';pv.className='mm-pv empty';return;}
  const seq=++mmPrevSeq;
  const done=node=>{
    if(seq!==mmPrevSeq)return;
    const bad=node.querySelector('[data-mml-node="merror"],[fill="red"],[data-mjx-error]');
    pv.replaceChildren(node);
    if(bad){er.hidden=false;er.textContent='⚠ 公式可能有錯（紅字處）：請檢查括號是否成對、指令是否寫完整。';}
  };
  const fail=err=>{if(seq!==mmPrevSeq)return;pv.textContent=v;er.hidden=false;er.textContent='⚠ 無法排版這個公式：'+String(err&&err.message||err).slice(0,80);};
  try{
    if(MathJax.tex2svgPromise)MathJax.tex2svgPromise(v,{display:true}).then(done).catch(fail);
    else done(MathJax.tex2svg(v,{display:true}));
  }catch(err){fail(err);}
}
var mmPrevSeq=0;

function mmDraftChanged(){clearTimeout(mmPT);mmPT=setTimeout(mmPrev,80);}

// © math.epi
const MM_SUBSUP={'^{§}':'^{#?}','_{§}':'_{#?}','_{§}^{}':'_{#?}^{#?}'};

// © math.epi
const MM_OVER=/\\(?:vv|overline|overleftrightarrow|overrightarrow|widehat)\{§\}/;

// © math.epi
const MM_KEEP=/^(?:§!|§\^\{c\}|e\^\{§\}|\\dfrac\{d\}\{dx\}§|\\mathbf\{§\}|\\text\{§\})$/;

function mmFieldPick(){
  const ta=lastTa;
  if(!ta||!document.contains(ta)||ta.selectionStart===ta.selectionEnd)return '';
  const t=ta.value.slice(ta.selectionStart,ta.selectionEnd).trim().replace(/^\$\$?|\$\$?$/g,'').trim();
  if(!/^[A-Za-z][A-Za-z0-9'_{}]{0,11}$/.test(t))return '';
  const cur=mmGet().trim();
  return !cur||cur===t?t:'';
}

function mmUsed(it){
  mmRecent=[it.k].concat(mmRecent.filter(x=>x!==it.k)).slice(0,16);
  try{localStorage.setItem(MEC.recentKey,JSON.stringify(mmRecent));}catch(err){}
}

function mmInsertVis(it,disp){
  mlEl.focus();mmPerm=null;
  const sub=MM_SUBSUP[it.t];
  const over=MM_OVER.test(it.t),rad=!sub&&it.t.includes('§')&&!MM_KEEP.test(it.t),empty=mlEl.selectionIsCollapsed;

  if(it.t==='\\text{§}'&&empty){
    mlEl.executeCommand(['switchMode','text']);mmUsed(it);mmPrev();
    mmMsg('已切換成中文文字：直接打中文，打完按 Tab（或在最後面按 →）回到數學式。');return;
  }

  if(it.t==='P^{§}_{}'&&empty){
    mlEl.insert(mlTpl('P^{}_{}'),{format:'latex',selectionMode:'after'});
    mmPerm={tail:mlEl.lastOffset-mlEl.position,step:1};
    mlEl.executeCommand('moveToPreviousPlaceholder');
    mmUsed(it);mmPrev();mmMsg('已加到公式：排列。先在右上填 n，按 Tab 到右下填 k，打完按 → 跳出來。');return;
  }
  const tex=sub?(empty?'#?':'#@')+sub:mlTpl((over||rad)&&empty?it.t.replace('§','#?'):it.t);
  mlEl.insert(tex,{format:'latex',selectionMode:'placeholder'});
  if(it.env)mmDisp=true;else if(it.d)mmDisp=!!disp;
  mmRecent=[it.k].concat(mmRecent.filter(x=>x!==it.k)).slice(0,16);
  try{localStorage.setItem(MEC.recentKey,JSON.stringify(mmRecent));}catch(err){}
  if(over){mmPrev();mmMsg(empty?'已加到公式：'+it.n+'。在方框裡打英文字母，打完按 → 跳出來。':'已把「'+it.n+'」加在反白的字母上。');return;}
  if(rad&&empty){mmPrev();mmMsg('已加到公式：'+it.n+'。直接在方框裡輸入，打完按 → 跳出來，Tab 換下一格。');return;}
  mmPrev();mmMsg('已加到公式：'+it.n+(sub?'。先在大框填底數，按 Tab 或 → 到小框填'+(it.t==='_{§}'?'下標':it.t==='^{§}'?'次方':'下標、次方')+'。':'。直接在方框裡輸入，Tab 或方向鍵換格。'));
}

// © math.epi
function mmInsert(it,disp){
  const pick=MM_OVER.test(it.t)?mmFieldPick():'';
  if(pick){
    const body=it.t.replace('§',pick);
    mmClearVal();
    if(mlMode==='visual'&&mlEl){mlEl.focus();mlEl.insert(mlTpl(body),{format:'latex',selectionMode:'placeholder'});}
    else{const d0=mmDraftEl();if(d0){d0.focus();d0.value=body;}}
    mmUsed(it);mmPrev();mmMsg('已把「'+it.n+'」加在反白的 '+pick+' 上，按「插入並關閉」就會取代題目裡反白的字。');
    return;
  }
  if(mlMode==='visual'&&mlEl)return mmInsertVis(it,disp);
  const d=mmDraftEl();if(!d)return;
  const v=d.value,s=d.selectionStart,e=d.selectionEnd;
  const hasMark=it.t.includes('§');
  const sel=hasMark?v.slice(s,e):'';
  const at=hasMark?s:e;
  let pre='',post='';
  if(it.env){pre=(at>0&&v[at-1]!=='\n')?'\n':'';post='\n';}
  else if(!hasMark&&/[A-Za-z]$/.test(it.t))post=' ';
  let body=it.t;const k=body.indexOf('§');let caret;
  if(k>=0){body=body.replace('§',sel);caret=pre.length+k+sel.length;}else caret=pre.length+body.length+post.length;
  d.focus();d.setRangeText(pre+body+post,at,e,'end');
  const pos=at+caret;d.setSelectionRange(pos,pos);
  if(it.env)mmDisp=true;else if(it.d)mmDisp=!!disp;
  mmRecent=[it.k].concat(mmRecent.filter(x=>x!==it.k)).slice(0,16);
  try{localStorage.setItem(MEC.recentKey,JSON.stringify(mmRecent));}catch(err){}
  mmPrev();mmMsg('已加到公式：'+it.n+'。可以繼續打字或按其他符號。');
}

function mmCommit(close){
  const d=mmDraftEl();if(!d)return;
  const f=mmGet().trim();
  if(!f){mmMsg('公式還是空的，請先在上方輸入或按符號。',true);return;}
  if(mmEdit&&document.contains(mmEdit.ta)&&mmEdit.ta.value.slice(mmEdit.start,mmEdit.end)===mmEdit.orig){
    const ed=mmEdit,ta0=ed.ta;ta0.focus();ta0.setRangeText(ed.wo+f+ed.wc,ed.start,ed.end,'end');
    ta0.dispatchEvent(new Event('input',{bubbles:true}));
    try{MEC.onInsert(ta0,f,{wrap:ed.wo+ed.wc,edited:true});}catch(e){}
    mmEdit=null;mmClearVal();mmDisp=false;mmPrev();mmMsg('已修改原本的公式。');
    if(close){closeMM();ta0.blur();}else mmFocus();return;
  }
  mmEdit=null;
  const ta=lastTa;
  if(!ta||!document.contains(ta)){mmMsg('請先點一下'+MEC.where+'要插入的欄位，再按「插入並關閉」。',true);return;}
  const mode=mmBox.querySelector('#mmMode').value;

  ta.focus();
  const v=ta.value;const s=ta.selectionStart,e=ta.selectionEnd;
  const inMath=inMathAt(v,s);let wrap='$';
  if(ta.dataset.nodollar||mode==='raw'||(mode==='auto'&&inMath&&!v.slice(s,e).includes('$')))wrap='';
  else if(mode==='display'||(mode==='auto'&&(mmDisp||f.includes('\n'))))wrap='$$';
  const gap=(wrap&&s>0&&(v[s-1]==='$'||v[s-1]==='〕'||(MM_PAREN&&(v[s-1]===')'||v[s-1]===']')&&v[s-2]==='\\')))?' ':'';
  const [wo,wc]=mmWrapOf(wrap);
  ta.setRangeText(gap+wo+f+wc,s,e,'end');
  ta.dispatchEvent(new Event('input',{bubbles:true}));
  try{MEC.onInsert(ta,f,{wrap:wo+wc,edited:false});}catch(e2){}
  mmClearVal();mmDisp=false;mmPrev();mmMsg('已插入到'+MEC.docWord+'。');
  if(close)closeMM();else mmFocus();
}

function mmItems(){
  const q=mmQuery.trim().toLowerCase();
  if(q)return MM_ALL.filter(it=>(it.n+' '+it.t).toLowerCase().includes(q));
  if(mmCat==='recent')return mmRecent.map(k=>MM_ALL.find(it=>it.k===k)).filter(Boolean);
  const pi=MM_PANELS.findIndex(p=>p.id===mmCat);if(pi>=0)return mmPanelItems(pi);
  return (MM.find(c=>c.id===mmCat)||MM[0]).items;
}

// © math.epi
const MM_PANELS=[{id:'p1',name:'我的面板1'},{id:'p2',name:'我的面板2'}];
let mmPanels=[[],[]];

function mmPanelLoad(){try{const v=JSON.parse(localStorage.getItem(MEC.store+'panels')||'null');if(Array.isArray(v))mmPanels=MM_PANELS.map((p,i)=>Array.isArray(v[i])?v[i].filter(x=>x&&typeof x.t==='string'):[]);}catch(e){}}
mmPanelLoad();
const mmPanelFind=x=>MM_ALL.find(it=>it.n===x.n&&it.t===x.t)||MM_ALL.find(it=>it.t===x.t);
const mmPanelItems=i=>[...new Set(mmPanels[i].map(mmPanelFind).filter(Boolean))];

function mmPanelToggle(i,it){
  mmPanelLoad();
  const has=mmPanelItems(i).includes(it);
  if(has)mmPanels[i]=mmPanels[i].filter(x=>mmPanelFind(x)!==it);else mmPanels[i].push({n:it.n,t:it.t});
  let saved=true;try{localStorage.setItem(MEC.store+'panels',JSON.stringify(mmPanels));}catch(e){saved=false;}
  mmRender();
  mmMsg((has?'已從「'+MM_PANELS[i].name+'」移除：':'已加到「'+MM_PANELS[i].name+'」：')+it.n+(saved?'':'（瀏覽器不允許儲存，關閉網頁後會消失）'),!saved);
}
window.addEventListener('storage',e=>{if(e.key===MEC.store+'panels'){mmPanelLoad();mmRender();}});

let mmMenuOff=null;

function mmMenuClose(){if(mmMenuOff)mmMenuOff();}

// © math.epi
function mmMenu(tile,x,y){
  mmMenuClose();
  const it=MM_ALL.find(v=>v.k===tile.dataset.k);if(!it)return;
  const back=document.activeElement;
  const item=(icon,label,fn)=>h('button',{type:'button',role:'menuitem',onmousedown:e=>e.preventDefault(),onclick:()=>{mmMenuClose();fn();}},h('i',{'aria-hidden':'true'},icon),label);
  const m=h('div',{class:'mm-menu',role:'menu','aria-label':it.n},h('div',{class:'mm-menu-h'},it.n),
    ...MM_PANELS.map((p,i)=>{const has=mmPanelItems(i).includes(it);return item(has?'−':'＋',has?'從「'+p.name+'」移除':'加到「'+p.name+'」',()=>mmPanelToggle(i,it));}),
    h('hr'),item('⌘',mmKeys[it.k]?'更改快速鍵（'+mkLabel(mmKeys[it.k])+'）':'設定快速鍵…',()=>openKeyDlg(it.k)));
  if(!IS_MAC)m.querySelector('hr+button i').textContent='⌨';
  document.body.append(m);
  const r=tile.getBoundingClientRect();if(!x&&!y){x=r.left+r.width/2;y=r.top+r.height/2;}
  m.style.left=Math.max(6,Math.min(x,innerWidth-m.offsetWidth-6))+'px';
  m.style.top=Math.max(6,y+m.offsetHeight>innerHeight-6?y-m.offsetHeight:y)+'px';
  const btns=[...m.querySelectorAll('button')];
  const out=e=>{if(!m.contains(e.target))mmMenuClose();};
  const key=e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();mmMenuClose();if(back&&document.contains(back)&&back.focus)back.focus();return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopImmediatePropagation();const at=btns.indexOf(document.activeElement),d=e.key==='ArrowDown'?1:-1;btns[at<0?(d>0?0:btns.length-1):(at+d+btns.length)%btns.length].focus();return;}
    if(!['Enter',' ','Shift'].includes(e.key))mmMenuClose();
  };
  const gone=()=>mmMenuClose();
  window.addEventListener('pointerdown',out,true);window.addEventListener('keydown',key,true);window.addEventListener('resize',gone);window.addEventListener('blur',gone);window.addEventListener('wheel',gone,{capture:true,passive:true});
  mmMenuOff=()=>{mmMenuOff=null;m.remove();window.removeEventListener('pointerdown',out,true);window.removeEventListener('keydown',key,true);window.removeEventListener('resize',gone);window.removeEventListener('blur',gone);window.removeEventListener('wheel',gone,{capture:true});};

  if(back===tile)btns[0].focus();
}

// © math.epi
let mmKeys={};
try{const v=JSON.parse(localStorage.getItem(MEC.store+'keys')||'{}');if(v&&typeof v==='object')mmKeys=v;}catch(e){}
const mkSave=()=>{try{localStorage.setItem(MEC.store+'keys',JSON.stringify(mmKeys));}catch(e){}};
const MK_PUNCT={Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',Backquote:'`'};
const mkKeyName=c=>/^Key[A-Z]$/.test(c)?c.slice(3):/^Digit\d$/.test(c)?c.slice(5):(MK_PUNCT[c]||null);
const mkCombo=e=>[e.ctrlKey&&'ctrl',e.altKey&&'alt',e.shiftKey&&'shift',e.metaKey&&'meta'].filter(Boolean).join('+')+'|'+e.code;

function mkLabel(cb){
  const [m,c]=cb.split('|');const n={ctrl:IS_MAC?'Control':'Ctrl',alt:KEY_ALT,shift:'Shift',meta:IS_MAC?'⌘':'Win'};
  return m.split('+').filter(Boolean).map(x=>n[x]).concat(mkKeyName(c)||c).join('+');
}

function mkBlocked(e,own){
  const k=mkKeyName(e.code),c=e.ctrlKey,a=e.altKey,sh=e.shiftKey,m=e.metaKey;
  if(!k)return '請搭配英文字母、數字或標點符號鍵（Enter、方向鍵、功能鍵不能用）。';
  if(!c&&!a&&!m)return '要同時按住 '+(IS_MAC?'Option 或 Control':'Alt')+'，否則一般打字就會觸發。';
  const code=e.code,cb=mkCombo(e);
  const gk=Object.keys(gkMap).find(i=>gkMap[i]===cb);
  if(gk&&gk!==own)return '這是「'+GK_NAME[gk]+'」的快速鍵。';
  if(own){const sym=mkOwner(cb);if(sym)return '這一組已經指定給符號「'+mkName(sym)+'」，請換一組，或先到數學式編輯器的「快速鍵」移除它。';}
  if(IS_MAC){
    if(m&&own){
      if(/^Digit/.test(code))return '⌘＋數字是切換分頁或螢幕截圖用的。';
      const R=sh?(a?'IJCUEQWHM':'NTWQZARIJCDBOPGK'):(a?'IJCUEQWHM':'QWTNHMACVXZSPFRLDBUIOYJGK');
      if(R.includes(k))return '⌘ 這一組是瀏覽器或 macOS 在用的（例如複製、存檔、關閉分頁）。';
    }
    else if(m)return '⌘ 的組合幾乎都被瀏覽器或 macOS 使用（例如複製、存檔、列印、關閉分頁）。';
    if(a&&!c&&['KeyE','KeyU','KeyI','KeyN','Backquote'].includes(code))return 'macOS 用這一組打重音符號。';
    if(c&&!a&&!sh){
      if(/^Digit/.test(code))return 'macOS 用 Control＋數字切換桌面。';
      if('ABDEFHKNOPTVY'.includes(k))return 'macOS 在輸入框裡用這一組移動游標或刪字。';
      if(code==='KeyU')return '這是'+MEC.hostName+'的「底線」快速鍵。';
    }
    if(c&&!a&&(code==='KeyB'||code==='KeyU'))return '這是'+MEC.hostName+'的「粗體／底線」快速鍵。';
  }else{
    if(m)return 'Windows 鍵的組合是系統在用的。';
    if(c&&!a&&own){
      if(/^Digit/.test(code))return 'Ctrl＋數字是瀏覽器切換分頁用的。';
      if((sh?'NTWQIJCRBOPADZ':'ACVXZYBUISPFNTWRLDHJOQG').includes(k))return 'Ctrl 這一組是瀏覽器或'+MEC.hostName+'在用的（例如複製、存檔、列印、粗體、分頁）。';
    }
    else if(c&&!a)return 'Ctrl 的組合幾乎都被瀏覽器、輸入法或'+MEC.hostName+'使用（例如複製、存檔、列印、粗體）。';
    if(a&&!c&&!sh){
      if(code==='KeyD')return '瀏覽器用 Alt+D 跳到網址列。';
      if(code==='KeyE'||code==='KeyF')return '瀏覽器用 Alt+'+k+' 開啟選單。';
    }
    if(a&&sh&&!c&&(code==='KeyI'||code==='KeyT'||code==='KeyB'))return '瀏覽器用 Alt+Shift+'+k+' 做其他功能。';
  }
  return '';
}

const mkShort=cb=>{const [m,c]=cb.split('|');const n=IS_MAC?{ctrl:'⌃',alt:'⌥',shift:'⇧',meta:'⌘'}:{ctrl:'C+',alt:'A+',shift:'S+',meta:'W+'};return m.split('+').filter(Boolean).map(x=>n[x]).join('')+(mkKeyName(c)||c);};
const mkOwner=cb=>Object.keys(mmKeys).find(k=>mmKeys[k]===cb);
const mkName=k=>{const it=MM_ALL.find(x=>x.k===k);return it?it.n:k;};
let mkDlg=null;

function openKeyDlg(preK){
  if(mkDlg)return;
  const back=document.activeElement;
  let sel=preK||null;
  const search=h('input',{type:'text',placeholder:'搜尋符號，例如：分數、根號、向量','aria-label':'搜尋要設定的符號'});
  const pick=h('div',{class:'mk-pick'}),rec=h('div',{class:'mk-rec',tabindex:'0'}),msg=h('div',{class:'mk-msg','aria-live':'polite'}),list=h('div',{class:'mk-list'});
  const say=(t,cls,...more)=>{msg.className='mk-msg '+(cls||'');msg.replaceChildren(t,...more);};
  const draw=()=>{
    const q=search.value.trim().toLowerCase();
    let items=q?MM_ALL.filter(it=>(it.n+' '+it.t).toLowerCase().includes(q)):(MM[0]?MM[0].items:[]);
    const cur=sel&&MM_ALL.find(x=>x.k===sel);
    if(cur&&!q&&!items.includes(cur))items=[cur,...items];
    pick.replaceChildren(...items.slice(0,60).map(it=>h('button',{type:'button','data-k':it.k,'aria-pressed':String(it.k===sel),title:it.n,onclick:()=>{sel=it.k;say('');draw();rec.focus();}},
      mmReady?h('span',{},'\\('+mmShow(it)+'\\)'):null,h('span',{},it.n))));
    if(!items.length)pick.replaceChildren(h('span',{},'找不到符合的符號'));
    if(mmReady)MEC.typeset(pick);
    rec.textContent=sel?'現在按下要給「'+mkName(sel)+'」的按鍵（建議 '+KEY_ALT+'＋字母）'+(mmKeys[sel]?'　目前：'+mkLabel(mmKeys[sel]):''):'先在上面選一個符號';
    const ks=Object.keys(mmKeys);
    list.replaceChildren(...(ks.length?ks.map(k=>h('div',{class:'mk-row'},h('span',{},mkName(k)),h('kbd',{},mkLabel(mmKeys[k])),
      h('button',{type:'button',class:'btn small','aria-label':'移除「'+mkName(k)+'」的快速鍵',onclick:()=>{delete mmKeys[k];mkSave();say('已移除「'+mkName(k)+'」的快速鍵。','ok');draw();mmRender();}},'移除'))):[h('p',{},'還沒有設定任何快速鍵。')]));
  };
  const assign=cb=>{const o=mkOwner(cb);if(o)delete mmKeys[o];mmKeys[sel]=cb;mkSave();say('已設定：'+mkName(sel)+' → '+mkLabel(cb),'ok');draw();mmRender();};
  const onKey=e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
    if(['Control','Alt','Shift','Meta','Tab','CapsLock','AltGraph'].includes(e.key))return;
    const mod=e.ctrlKey||e.altKey||e.metaKey;
    if(!mod){
      if(e.target===search||e.target.tagName==='BUTTON')return;
      e.preventDefault();e.stopImmediatePropagation();if(sel)say(mkBlocked(e),'bad');return;
    }
    if(e.target===search&&(e.metaKey||e.ctrlKey)&&!e.altKey&&['KeyA','KeyC','KeyV','KeyX','KeyZ'].includes(e.code))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat)return;
    if(!sel){say('請先選一個符號。','bad');return;}
    const cb=mkCombo(e),why=mkBlocked(e);
    if(why){say((mkKeyName(e.code)?mkLabel(cb)+' 不能用：':'')+why+'請換一組。','bad');return;}
    const o=mkOwner(cb);
    if(o&&o!==sel){say(mkLabel(cb)+' 已經指定給「'+mkName(o)+'」，請換一組。','bad',h('button',{type:'button',class:'btn small',onclick:()=>assign(cb)},'改給「'+mkName(sel)+'」'));return;}
    assign(cb);
  };
  const close=()=>{window.removeEventListener('keydown',onKey,true);mkDlg.remove();mkDlg=null;if(back&&document.contains(back)&&back.focus)back.focus();};
  search.oninput=draw;
  const x=h('button',{type:'button','aria-label':'關閉快速鍵設定',onclick:()=>close()},'×');
  mkDlg=h('div',{class:'mk-ov',id:'mmKeyDlg',onmousedown:e=>{if(e.target===mkDlg)close();}},h('div',{class:'mk',role:'dialog','aria-modal':'true','aria-label':'自訂快速鍵'},
    h('div',{class:'mk-h'},h('b',{},'自訂快速鍵'),x),
    h('div',{class:'mk-b'},
      h('p',{},'在'+MEC.fieldWord+'打字時按下快速鍵，就會打開數學式編輯器並加入那個符號。設定只存在這台電腦的瀏覽器。'),
      h('h4',{},'① 選符號'),search,pick,
      h('h4',{},'② 按下按鍵'),rec,msg,
      h('p',{},'系統與瀏覽器常用的組合會擋下來。其他軟體或瀏覽器擴充功能占用的按鍵偵測不到：如果按了沒有反應，請換一組。'),
      h('h4',{},'已設定的快速鍵'),list)));
  window.addEventListener('keydown',onKey,true);
  document.body.append(mkDlg);draw();
  (sel?rec:search).focus();
}

function mkInsert(it){
  let n=0;
  const go=()=>{
    if(mmBox.hidden)return;
    let pref='visual';try{pref=localStorage.getItem(MEC.store+'mode')||'visual';}catch(e){}
    const wait=mlState==='loading'||(pref==='visual'&&!mlEl&&mlState!=='fail');
    if(wait&&n++<80){setTimeout(go,100);return;}
    mmInsert(it,false);mmFocus();
  };
  go();
}
window.addEventListener('keydown',e=>{
  if(mkDlg||gkRec||!mmBox||e.repeat||e.isComposing&&!e.altKey||!(e.ctrlKey||e.altKey||e.metaKey))return;
  const k=mkOwner(mkCombo(e));if(!k)return;
  const it=MM_ALL.find(x=>x.k===k);if(!it)return;
  const a0=document.activeElement,a=(a0&&a0._rteTa)||a0,inPanel=!mmBox.hidden&&mmBox.contains(a0),field=isTarget(a);

  if(!inPanel&&!field&&a0&&a0!==document.body&&a0.matches&&a0.matches('input,textarea,select,[contenteditable="true"]'))return;
  if(document.querySelector('[aria-modal="true"]'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(inPanel){mmInsert(it,false);mmFocus();return;}
  if(mmBox.hidden)openMM(field?a:null);else mmFocus();
  mkInsert(it);
},true);

window.addEventListener('contextmenu',e=>{
  const t=e.target&&e.target.closest?e.target:e.target&&e.target.parentElement;if(!t)return;
  const tile=t.closest('#mm .mm-grid [data-k], #mmKeyDlg .mk-pick [data-k]');
  if(t.closest('.mm-menu')){e.preventDefault();e.stopImmediatePropagation();return;}
  if(!tile&&!(t.closest('#mm, #mmKeyDlg')&&t.closest('mjx-container')))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!tile)return;
  if(mkDlg)tile.click();else mmMenu(tile,e.clientX,e.clientY);
},true);

function mmRender(){
  if(!mmBox)return;
  const tabs=mmBox.querySelector('.mm-tabs'),grid=mmBox.querySelector('.mm-grid');
  mmMenuClose();
  const tab=(c,...kids)=>h('button',{type:'button',role:'tab','data-cat':c.id,'aria-selected':String(!mmQuery&&mmCat===c.id),'aria-label':c.name,title:/^c/.test(c.id)?c.name:null,onmousedown:e=>e.preventDefault(),onclick:()=>{mmCat=c.id;mmQuery='';mmBox.querySelector('#mmSearch').value='';mmRender();}},...kids);
  mmBox.querySelector('.mm-quick').replaceChildren(
    ...MM_PANELS.map((p,i)=>tab(p,h('i',{'aria-hidden':'true'},'★'),p.name,h('small',{'aria-hidden':'true'},String(mmPanelItems(i).length)))),
    tab({id:'recent',name:'最近使用'},h('i',{'aria-hidden':'true'},'↺'),'最近使用'));
  tabs.replaceChildren(
    h('div',{class:'mm-cats',role:'presentation'},...MM.map(c=>{const [g,n]=MM_TAB[c.name]||['∗',c.name.slice(0,3)];return tab(c,h('b',{'aria-hidden':'true'},g),h('span',{},n));})));
  const items=mmItems();
  grid.classList.toggle('mine',!mmQuery&&MM_PANELS.some(p=>p.id===mmCat));
  const mine=MM_PANELS.find(p=>p.id===mmCat);
  if(!items.length){grid.replaceChildren(h('span',{class:'hint',style:'grid-column:1/-1'},mmQuery?'找不到符合的符號':mine?'「'+mine.name+'」還是空的。點上方任一分類，在符號上按右鍵，選「加到「'+mine.name+'」」。':'還沒有最近使用的符號，從其他分類點選後會出現在這裡。'));return;}
  const tileX=it=>mmReady?h('span',{class:'mm-x'},'\\('+mmShow(it)+'\\)'):h('span',{class:'mm-t'},it.n);
  grid.replaceChildren(...items.map(it=>it.d?h('div',{class:'mm-b mm-b2'+(mmKeys[it.k]?' has-sk':''),'data-k':it.k,title:it.n+'\n'+it.t.replace(/§/g,'').replace(/\n/g,' ')+(mmKeys[it.k]?'\n快速鍵：'+mkLabel(mmKeys[it.k]):'\n按右鍵：加到我的面板、設定快速鍵')},
      mmKeys[it.k]?h('span',{class:'mm-sk'},mkShort(mmKeys[it.k])):null,tileX(it),mmReady?h('span',{class:'mm-n'},it.n):null,
      h('div',{class:'mm-2'},
        h('button',{type:'button',title:'放在句子中間，不換行（$…$）',onmousedown:e=>e.preventDefault(),onclick:()=>mmInsert(it,false)},'行內'),
        h('button',{type:'button',title:'獨立一行、置中（$$…$$）',onmousedown:e=>e.preventDefault(),onclick:()=>mmInsert(it,true)},'置中換行'))):
    h('button',{type:'button',class:'mm-b'+(mmKeys[it.k]?' has-sk':''),'data-k':it.k,title:it.n+'\n'+it.t.replace(/§/g,'').replace(/\n/g,' ')+(mmKeys[it.k]?'\n快速鍵：'+mkLabel(mmKeys[it.k]):'\n按右鍵：加到我的面板、設定快速鍵'),onmousedown:e=>e.preventDefault(),onclick:()=>mmInsert(it)},
    mmKeys[it.k]?h('span',{class:'mm-sk'},mkShort(mmKeys[it.k])):null,mmReady?h('span',{class:'mm-x'},'\\('+mmShow(it)+'\\)'):h('span',{class:'mm-t'},it.n),mmReady?h('span',{class:'mm-n'},it.n):null)));
  if(mmReady)MEC.typeset(grid);
}

// © math.epi
function openMM(ta){
  if(ta)lastTa=ta;
  if(ta&&ta._tok&&ta._tok.on)ta._tok.editAt(false);
  mmBox.hidden=false;$('#mmLaunch').hidden=true;MEC.onToggle(true);MEC.place();mmRender();
  const d=mmDraftEl();
  if(ta&&d&&!mmGet().trim()&&ta.selectionStart!==ta.selectionEnd){mmSetVal(ta.value.slice(ta.selectionStart,ta.selectionEnd).trim().replace(/^(\$\$?|\\[(\[])|(\$\$?|\\[)\]])$/g,''));}
  mmEdit=null;
  if(ta&&d&&!mmGet().trim()&&ta.selectionStart===ta.selectionEnd&&!ta.dataset.nodollar){
    const r=mathRangeAt(ta.value,ta.selectionStart);
    if(r&&r.body.trim()){mmEdit={ta,start:r.start,end:r.end,wo:r.wo,wc:r.wc,orig:ta.value.slice(r.start,r.end)};mmSetVal(r.body.trim());mmMsg('正在修改游標所在的公式，按「插入並關閉」或「連續插入」會取代原本的；按「清除」則改成新增公式。');}
  }
  mmPrev();mmFocus();
  if(!mlEl&&mlState!=='loading'){let pref='visual';try{pref=localStorage.getItem(MEC.store+'mode')||'visual';}catch(e){}if(pref==='visual')mmSetMode('visual',true);}
}

function closeMM(){mmVkShow(false);mmMenuClose();mmBox.hidden=true;$('#mmLaunch').hidden=MEC.launcher===false;MEC.onToggle(false);MEC.place();}

function initMM(){
  const style=document.createElement('style');
  style.textContent=`.mm{position:fixed;right:16px;bottom:16px;z-index:40;width:min(400px,calc(100vw - 32px));max-height:min(88dvh,720px);display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.28)}
.mm-h{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--line);cursor:move;user-select:none;touch-action:none}.mm-h .hint{flex:1}
.mm-ed{padding:8px 12px 0}.mm-edl{font-size:12px;color:var(--muted);margin-bottom:3px}
.mm-pv{min-height:56px;max-height:150px;overflow:auto;margin-top:6px;padding:6px 10px;border:1px dashed var(--line);border-radius:8px;background:var(--soft);font-size:18px;display:flex;align-items:center;justify-content:center}
.mm-pv mjx-container{margin:0!important;max-width:100%;overflow-x:auto}.mm-err{margin-top:4px;font-size:12.5px;color:var(--danger)}.mm-pv.empty{color:var(--muted);font-size:12.5px}
.mm-modes{display:flex;gap:4px;margin-bottom:6px}.mm-modes button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
#mmVisWrap math-field{display:block;width:100%;min-height:58px;font-size:22px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:var(--b-ffffff);color:var(--t-111111);--hue:215;--keyboard-toggle-display:none;--menu-toggle-display:none}
#mmVisWrap math-field::part(virtual-keyboard-toggle),#mmVisWrap math-field::part(menu-toggle){display:none}
.mm-vc{display:flex;gap:4px;align-items:center;flex-wrap:wrap;margin-top:6px}.mm-lx{margin-top:4px;font-size:11.5px;color:var(--muted);font-family:ui-monospace,Menlo,monospace;word-break:break-all;max-height:3.6em;overflow:auto}
.mm-grid .mm-b2{grid-column:span 2;cursor:default;min-height:112px}.mm-b2 .mm-x{overflow:visible;line-height:1.1;font-size:13px;min-height:78px;display:flex;align-items:center;justify-content:center}.mm-b2:hover{background:var(--panel)}.mm-2{display:flex;gap:4px;margin-top:3px}.mm-2 button{font-size:12px;padding:2px 8px;border:1px solid var(--line);background:var(--panel);border-radius:6px;cursor:pointer}.mm-2 button:hover{border-color:var(--accent);background:var(--soft)}
.mm-key{margin-left:6px;font-size:11px;opacity:.75;font-weight:400}.mm-act{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.mm-c{display:flex;gap:6px;padding:8px 12px 0}.mm-c select{width:auto;flex:none}
.mm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px;padding:8px 12px;overflow:auto;flex:1;min-height:120px}
.mm-b{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:58px;padding:4px;border:1px solid var(--line);background:var(--panel);border-radius:8px;min-width:0}
.mm-b:hover{border-color:var(--accent);background:var(--soft)}.mm-x{font-size:15px;line-height:1.3;max-width:100%;overflow:hidden}.mm-t{font-size:13px;text-align:center}.mm-n{font-size:10.5px;color:var(--muted);line-height:1.2;text-align:center}
.mm-f{padding:6px 12px 10px;font-size:12px;color:var(--muted);border-top:1px solid var(--line)}.mm-launch{position:fixed;right:16px;bottom:16px;z-index:39;box-shadow:0 4px 14px rgba(0,0,0,.2)}

.mm{--bg:var(--b-f7f9fc);--panel:var(--b-ffffff);--soft:var(--b-edf1f8);--ink:#1A2233;--muted:#53607A;--line:var(--l-d8dee8);--accent:#1E407C;--accent-ink:#FFFFFF;--danger:#A4332A;--mm-head:#14274A;--mm-btn:#1E407C;background:var(--bg);color:var(--ink);width:min(440px,calc(100vw - 32px));max-height:min(calc(100dvh - 32px),800px);border-radius:14px;overflow:auto;box-shadow:0 16px 44px rgba(12,22,44,.28)}
.mm.mm-dark{--bg:#111827;--panel:#1A2336;--soft:#202B42;--ink:#E8EEF9;--muted:#A3B1CC;--line:var(--l-2e3b57);--accent:#8FB4F0;--accent-ink:#0B1120;--danger:#FF9C90;--mm-head:#0B1120;--mm-btn:#2F5FB3;color-scheme:dark;box-shadow:0 16px 44px rgba(0,0,0,.55)}
.mm>*{flex-shrink:0}
.mm-h{position:sticky;top:0;z-index:2;background:var(--mm-head);color:#fff;border:0;padding:0 10px 0 14px;min-height:48px;gap:10px}
.mm-logo{width:26px;height:26px;border:1px solid var(--l-8fb4f0);border-radius:7px;display:flex;align-items:center;justify-content:center;color:#BFD6FF;font:17px/1 'STIX Two Text','Times New Roman',serif}
.mm-h b{font-size:15px;letter-spacing:.08em}.mm-h .mm-sp{flex:1}
.mm-h button{font:inherit;font-size:12.5px;background:transparent;color:#E4ECFA;border:1px solid #5A7099;border-radius:7px;padding:3px 10px;cursor:pointer}
.mm-h button:hover{background:rgba(255,255,255,.12)}
.mm-h .mm-close{border-color:transparent;font-size:20px;line-height:1;padding:6px 10px}
.mm-kbd{font:11px ui-monospace,'JetBrains Mono',Menlo,monospace;color:#C5D3EA;border:1px solid #5A7099;border-radius:5px;padding:1px 7px}
.mm .btn{background:var(--panel);color:var(--ink);border-color:var(--line);border-radius:8px}
.mm .btn:hover{border-color:var(--accent)}
.mm input,.mm select,.mm textarea{background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:9px}
.mm .hint{color:var(--muted)}
.mm-ed{padding:12px 16px 0}.mm-edl{display:none}
.mm-modes{display:inline-flex;gap:2px;padding:3px;background:var(--soft);border-radius:10px;margin-bottom:10px}
.mm .mm-modes .btn{border:0;background:transparent;color:var(--muted);border-radius:7px;padding:4px 14px}
.mm .mm-modes .btn[aria-pressed="true"]{background:var(--panel);color:var(--accent);font-weight:700;box-shadow:0 1px 3px rgba(0,0,0,.16)}
.mm #mmVisWrap math-field{min-height:76px;font-size:24px;padding:10px 12px;border:1.5px solid var(--accent);border-radius:10px;background:var(--panel);color:var(--ink);--caret-color:var(--accent);--selection-background-color:#2F5FB3;--selection-color:#fff;--contains-highlight-background-color:var(--soft);--placeholder-color:var(--accent);display:flex;align-items:center;justify-content:center}
.mm textarea#mmDraft{border:1.5px solid var(--accent);font-family:ui-monospace,'JetBrains Mono',Menlo,monospace;font-size:13.5px;padding:8px 10px}
.mm-calc{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:6px}.mm-cres{flex-basis:100%;font-size:12px;color:var(--muted)}.mm-cres:empty{display:none}.mm-cres.bad{color:var(--danger)}.mm-cres.ok{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;padding:4px 8px;background:var(--soft);border-radius:7px;color:var(--ink)}.mm-cpv{font-size:14px}.mm-cnote{flex-basis:100%;font-size:10.5px;color:var(--muted)}
.mm-lx{margin-top:6px;padding:5px 10px;background:var(--soft);border-radius:7px;font-size:11px}.mm-lx:empty{display:none}
.mm-pv{background:var(--panel);border:1px solid var(--line);border-radius:10px}
.mm-act{gap:8px;margin-top:10px;flex-wrap:nowrap}
.mm .mm-act .btn{min-height:40px;white-space:nowrap}
.mm .mm-act .btn.primary{flex:1;background:var(--mm-btn);border-color:var(--mm-btn);color:#fff;font-weight:700}
.mm .mm-act .mm-clr{background:transparent;border-color:transparent;color:var(--muted)}
.mm-act .mm-key{font:10.5px ui-monospace,'JetBrains Mono',Menlo,monospace;border:1px solid currentColor;border-radius:4px;padding:0 4px;opacity:.7}
.mm-c{margin-top:12px;padding:12px 16px 0;border-top:1px solid var(--line);gap:8px}.mm-c input{flex:1;min-width:0}
.mm-grid{grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(66px,max-content);gap:8px;padding:12px 16px;min-height:160px;flex:1 1 160px}
.mm-b{color:var(--ink);border-radius:10px;cursor:pointer}.mm-x{font-size:16px}
.mm .mm-2 button{color:var(--ink)}
.mm-f{padding:9px 16px;font-size:11.5px}
.mm #mmVisWrap math-field:focus,.mm #mmVisWrap math-field:focus-within,.mm textarea#mmDraft:focus{outline:2px solid var(--accent);outline-offset:1px}
.mm{overflow-x:hidden}.mm[hidden],.mm-launch[hidden],.mm-pv[hidden]{display:none!important}
@media (max-width:460px){.mm .mm-act{flex-wrap:wrap}.mm .mm-act .btn.primary{flex:1 1 100%}.mm-act .mm-key{display:none}}

.mm{--glow:rgba(47,128,237,.30);--dot:rgba(30,64,124,.13);right:12px;bottom:calc(var(--stagebar,0px) + 8px);width:min(376px,calc(100vw - 24px));height:min(640px,calc(100dvh - var(--stagebar,0px) - 16px));max-height:calc(100dvh - var(--stagebar,0px) - 16px);border-color:var(--l-9db3d6);border-radius:12px}
.mm.mm-dark{--glow:rgba(96,165,250,.38);--dot:rgba(143,180,240,.16);border-color:var(--l-34528a)}
.mm-h{min-height:40px;padding:0 6px 0 11px;gap:8px;background:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px) 0 0/100% 10px,linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px) 0 0/10px 100%,linear-gradient(100deg,#0D1B38,#1C3C76)}
.mm.mm-dark .mm-h{background:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px) 0 0/100% 10px,linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px) 0 0/10px 100%,linear-gradient(100deg,#070D1A,#14264A)}
.mm-h::after{content:'';position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,var(--b-22d3ee),var(--b-3b82f6) 55%,transparent)}
.mm-logo{width:23px;height:23px;font-size:15px;border-color:#5EC8F2;color:#D6F2FF;box-shadow:0 0 9px rgba(56,189,248,.55),inset 0 0 6px rgba(56,189,248,.35)}
.mm-h b{font-size:14px;letter-spacing:.14em}
.mm-h button{font-size:11.5px;padding:1px 8px;border-radius:5px}.mm-h .mm-close{font-size:19px;padding:5px 8px}
.mm-kbd{font-size:10px;padding:0 5px}
.mm-ed{position:relative;padding:7px 12px 0}
.mm-modes{margin-bottom:6px;padding:2px;border-radius:8px}.mm .mm-modes .btn{padding:2px 10px;font-size:12px;border-radius:6px;min-height:0}
.mm-vc{position:absolute;top:7px;right:12px;margin:0;gap:3px;flex-wrap:nowrap}.mm-vc .hint{font-size:11px;white-space:nowrap}
.mm .mm-vc .btn{font-size:11px;padding:2px 5px;min-height:0;border-radius:5px;white-space:nowrap}
.mm #mmVisWrap math-field{min-height:50px;max-height:130px;overflow:auto;font-size:20px;padding:4px 10px;border-radius:8px;background:radial-gradient(var(--dot) 1px,transparent 1.3px) 0 0/11px 11px var(--panel);box-shadow:0 0 0 3px var(--glow)}
.mm textarea#mmDraft{height:48px;min-height:42px;font-size:12.5px;padding:5px 9px;border-radius:8px;box-shadow:0 0 0 3px var(--glow)}
.mm #mmVisWrap math-field:focus,.mm #mmVisWrap math-field:focus-within,.mm textarea#mmDraft:focus{outline:1px solid var(--accent);outline-offset:0}
.mm-pv{min-height:36px;max-height:86px;margin-top:6px;padding:3px 8px;font-size:16px;border-radius:8px}.mm-pv.empty{font-size:11.5px}
.mm-sup{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:2px 10px;margin-top:5px;font-size:11.5px;color:var(--muted)}
.mm-sup label{display:inline-flex;align-items:center;gap:4px;cursor:pointer;white-space:nowrap}.mm-sup input{margin:0}
.mm-lx{margin-top:5px;padding:1px 8px;font-size:10.5px;max-height:2.9em;border-left:2px solid var(--accent);border-radius:0 5px 5px 0}
.mm-err{font-size:11.5px}
.mm-act{margin-top:7px;gap:6px}.mm .mm-act .btn{min-height:30px;padding:2px 10px;font-size:12.5px;border-radius:7px}
.mm .mm-act .btn.primary{background:linear-gradient(180deg,var(--b-2d6bd0),#1E4A95);border-color:var(--l-1e4a95);box-shadow:0 2px 10px var(--glow),inset 0 1px 0 rgba(255,255,255,.22)}
.mm-act .mm-key{font-size:9.5px;margin-left:5px}
.mm-c{margin-top:8px;padding:7px 12px 0;gap:6px}.mm .mm-c input,.mm .mm-c select{font-size:12px;padding:3px 8px;height:28px;border-radius:7px}
.mm .mm-c input:focus{outline:0;border-color:var(--accent);box-shadow:0 0 0 3px var(--glow)}
.mm-grid{grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-rows:max-content;align-content:start;gap:5px;padding:8px 12px;min-height:116px;flex:1 1 0;background:var(--soft)}
.mm-b{position:relative;gap:0;min-height:50px;padding:3px 2px;border-radius:7px;transition:border-color .12s,box-shadow .12s,transform .12s}
.mm-b::before{content:'';position:absolute;left:-1px;top:-1px;width:8px;height:8px;border:solid transparent;border-width:2px 0 0 2px;border-radius:7px 0 0 0}
button.mm-b:hover,button.mm-b:focus-visible{background:var(--panel);border-color:var(--accent);box-shadow:0 0 0 1px var(--accent),0 3px 12px var(--glow);transform:translateY(-1px)}
button.mm-b:hover::before,button.mm-b:focus-visible::before{border-color:#22D3EE}
.mm-x{font-size:13.5px;line-height:1.25}.mm-t{font-size:11.5px}.mm-n{font-size:9.5px;line-height:1.15}
.mm-grid .mm-b2{grid-column:span 3;min-height:88px}.mm-b2 .mm-x{min-height:56px;font-size:12px}.mm .mm-2 button{font-size:11px;padding:1px 7px}
.mm-f{padding:4px 12px 5px;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mm-copy{flex:none;display:flex;justify-content:flex-end;align-items:center;gap:6px;padding:0 8px 3px}.mm-upd{font-size:10.5px;line-height:1.5;color:var(--accent);font-weight:700;cursor:help}.mm-copy .copybtn{font-size:10.5px;line-height:1.5;padding:0 4px;color:var(--muted)}.mm-copy .copybtn:hover{color:var(--accent)}
@media (prefers-reduced-motion:reduce){.mm-b{transition:none}button.mm-b:hover{transform:none}}
@media (max-width:460px){.mm-ed .mm-vc{position:static;margin-top:5px}.mm-grid{grid-template-columns:repeat(5,minmax(0,1fr))}.mm-grid .mm-b2{grid-column:span 5}.mm .mm-act .btn.primary{flex:1 1 auto}.mm .mm-act{flex-wrap:nowrap}.mm-h .mm-kbd{display:none}}

.mm-h{gap:6px}.mm-h b{letter-spacing:.1em;white-space:nowrap}.mm-h button{white-space:nowrap;padding:1px 6px}
.mm-ed,.mm-c,.mm-grid,.mm-f{padding-left:10px;padding-right:10px}.mm-vc{right:10px}
.mm .mm-modes .btn{padding:2px 8px;white-space:nowrap}
.mm .mm-c select{width:136px}
.mm .mm-act .btn{padding:2px 7px}.mm-act{gap:5px}
.mm-grid{gap:4px}
.mm-sk{position:absolute;right:2px;top:1px;max-width:calc(100% - 4px);overflow:hidden;white-space:nowrap;font:600 7.5px/1.3 ui-monospace,Menlo,monospace;color:var(--accent);background:var(--soft);border-radius:3px;padding:0 2px}
.mm-b.has-sk{padding-top:10px}
@media (max-width:420px){.mm .mm-act .mm-key,.mm-vc .hint{display:none}}
.mm-launch{bottom:calc(var(--stagebar,0px) + 16px)}

.mm .mm-c .mm-find{position:relative;flex:1;min-width:0;display:flex}
.mm-find::before{content:'';position:absolute;left:10px;top:8px;width:8px;height:8px;border:1.5px solid var(--muted);border-radius:50%;pointer-events:none}
.mm-find::after{content:'';position:absolute;left:18px;top:17px;width:5px;height:1.5px;background:var(--muted);transform:rotate(45deg);pointer-events:none}
.mm .mm-c .mm-find input{width:100%;padding-left:30px}
.mm .mm-c select{width:104px}
.mm-tabs{margin:7px 10px 8px;padding:4px;border-radius:9px;border:1px solid #2B4A80;background:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px) 0 0/100% 9px,linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px) 0 0/9px 100%,linear-gradient(160deg,#0B1630,#132850);display:flex;flex-direction:column}
.mm.mm-dark .mm-tabs{background-color:#070D1A;border-color:#24406E}
.mm-cats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1px;background:rgba(94,200,242,.16)}
.mm .mm-tabs button{position:relative;font:inherit;cursor:pointer;border:0;color:#B9CBEA;white-space:nowrap;min-width:0;overflow:hidden;transition:background-color .12s,color .12s,box-shadow .12s}
.mm .mm-cats button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;height:36px;padding:0;background:#0F1F40;line-height:1}
.mm.mm-dark .mm-cats button{background:#0A1429}
.mm-cats b{font:400 14px/16px 'STIX Two Text','Cambria Math','Times New Roman',serif;color:#7DD3FC;letter-spacing:0}
.mm-cats span{font-size:10px;letter-spacing:.06em}
.mm .mm-tabs button:hover,.mm .mm-tabs button:focus-visible{background:#1D3A6E;color:#fff}
.mm .mm-tabs button[aria-selected="true"]{background:linear-gradient(180deg,#2563C9,#1A448F);color:#fff;box-shadow:inset 0 0 0 1px #5FD8F5,0 0 10px rgba(34,211,238,.45)}
.mm-tabs button[aria-selected="true"] b{color:#fff}
.mm .mm-cats button[aria-selected="true"]::after{content:'';position:absolute;left:22%;right:22%;bottom:1px;height:2px;border-radius:2px;background:#67E8F9;box-shadow:0 0 6px #22D3EE}
.mm-menu{position:fixed;z-index:100001;min-width:196px;padding:4px;border-radius:9px;border:1px solid #2F5FA8;background:linear-gradient(160deg,#0B1630,#132850);color:#E4ECFA;box-shadow:0 12px 34px rgba(0,0,0,.4),0 0 14px rgba(34,211,238,.18);font-size:12.5px}
.mm-menu .mm-menu-h{padding:3px 10px 5px;margin-bottom:3px;font-size:11px;color:#8FB4E8;border-bottom:1px solid rgba(94,200,242,.22);max-width:240px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mm-menu button{display:flex;align-items:center;gap:8px;width:100%;font:inherit;text-align:left;color:inherit;background:none;border:0;border-radius:6px;padding:5px 10px;cursor:pointer;white-space:nowrap}
.mm-menu button i{font-style:normal;width:12px;text-align:center;color:#22D3EE}
.mm-menu button:hover,.mm-menu button:focus-visible{background:#2158B3;outline:0}
.mm-menu button:hover i,.mm-menu button:focus-visible i{color:#fff}
.mm-menu hr{border:0;border-top:1px solid rgba(94,200,242,.22);margin:3px 4px}

.mm{--gold-bg:#FFF6E0;--gold-line:#EDB549;--gold-ink:#6B4300;--gold-on:#FFC53D;--gold-grid:#FFF9EB}
.mm.mm-dark{--gold-bg:#2A2110;--gold-line:#8A6A24;--gold-ink:#FFD980;--gold-on:#F5B82E;--gold-grid:#211C12}
.mm-quick{display:grid;grid-template-columns:repeat(2,minmax(0,1.25fr)) minmax(0,1fr);gap:6px;margin-top:8px;padding:8px 10px 0;border-top:1px solid var(--line)}
.mm .mm-quick button{display:flex;align-items:center;justify-content:center;gap:5px;height:30px;min-width:0;padding:0 4px;font:inherit;font-size:12px;font-weight:700;white-space:nowrap;cursor:pointer;border-radius:15px;border:1px solid var(--gold-line);background:var(--gold-bg);color:var(--gold-ink);transition:box-shadow .12s,background-color .12s}
.mm-quick i{font-style:normal;font-size:12px}
.mm-quick small{font:700 9.5px/1.5 ui-monospace,Menlo,monospace;min-width:15px;border-radius:8px;padding:0 3px;background:rgba(237,181,73,.32)}
.mm .mm-quick button[data-cat="recent"]{border-color:var(--line);background:var(--panel);color:var(--muted);font-weight:400}
.mm .mm-quick button:hover,.mm .mm-quick button:focus-visible{box-shadow:0 0 0 2px rgba(245,184,46,.45)}
.mm .mm-quick button[aria-selected="true"]{background:var(--gold-on);border-color:var(--gold-on);color:#2A1A00;font-weight:700;box-shadow:0 2px 10px rgba(245,170,30,.5)}
.mm-quick button[aria-selected="true"] small{background:rgba(255,255,255,.6)}
.mm .mm-quick+.mm-c{margin-top:6px;padding-top:0;border-top:0}
.mm .mm-grid.mine{background:var(--gold-grid);box-shadow:inset 0 2px 0 var(--gold-on)}
@media (prefers-reduced-motion:reduce){.mm .mm-tabs button,.mm .mm-quick button{transition:none}}
.mk-ov{position:fixed;inset:0;z-index:100000;background:rgba(10,18,36,.5);display:flex;align-items:center;justify-content:center;padding:10px}
.mk{width:min(560px,100%);max-height:calc(100dvh - 20px);display:flex;flex-direction:column;background:var(--b-ffffff);color:var(--t-1a2233);border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.35);overflow:hidden}
.mk-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;background:linear-gradient(100deg,#0D1B38,#1C3C76);color:#fff;border-bottom:2px solid #22D3EE}
.mk-h button{font:inherit;font-size:19px;line-height:1;background:none;border:0;color:#fff;cursor:pointer;padding:4px 8px}
.mk-b{overflow:auto;padding:10px 14px 14px;display:flex;flex-direction:column;gap:8px}.mk-b>*{flex-shrink:0}
.mk p{margin:0;font-size:13px;color:var(--t-53607a);line-height:1.6}.mk h4{margin:4px 0 0;font-size:13.5px}
.mk input{font:inherit;font-size:13.5px;padding:5px 10px;border:1px solid var(--l-d8dee8);border-radius:8px}
.mk-pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:4px;max-height:132px;overflow:auto;padding:2px}
.mk-pick button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:50px;padding:3px;border:1px solid var(--l-d8dee8);background:var(--b-ffffff);color:inherit;border-radius:7px;cursor:pointer;font-size:10px}
.mk-pick button[aria-pressed="true"]{border-color:var(--l-1e407c);background:var(--b-edf1f8);box-shadow:0 0 0 2px #1E407C}
.mk-rec{border:1.5px dashed var(--l-1e407c);border-radius:9px;background:var(--b-f7f9fc);padding:10px 12px;font-size:14px;text-align:center}
.mk-msg{min-height:1.6em;font-size:13px;line-height:1.6}.mk-msg.bad{color:var(--t-a4332a);font-weight:700}.mk-msg.ok{color:var(--t-17663a);font-weight:700}.mk-msg button{margin-left:8px}
.mk-list{display:flex;flex-direction:column;gap:4px}
.mk-row{display:flex;align-items:center;gap:10px;border:1px solid var(--l-d8dee8);border-radius:8px;padding:4px 8px;font-size:13px}
.mk-row span{flex:1;min-width:0}.mk kbd{font:600 12px ui-monospace,Menlo,monospace;border:1px solid var(--l-b8c4d8);border-bottom-width:2px;border-radius:5px;padding:1px 7px;background:var(--b-ffffff);color:var(--t-1a2233);white-space:nowrap}`;
  document.head.append(style);
  const close=h('button',{type:'button',class:'mm-close','aria-label':'關閉數學式編輯器',title:'關閉（Esc）',onclick:closeMM},'×');

  const themeBtn=h('button',{type:'button',id:'mmTheme',onmousedown:e=>e.preventDefault()});
  const setTheme=(dark,save)=>{mmBox.classList.toggle('mm-dark',dark);themeBtn.textContent=dark?'淺色':'深色';themeBtn.title='切換成'+(dark?'淺色':'深色')+'外觀';themeBtn.setAttribute('aria-label',themeBtn.title);if(save){try{localStorage.setItem(MEC.store+'theme',dark?'dark':'light');}catch(e){}}};
  themeBtn.addEventListener('click',()=>setTheme(!mmBox.classList.contains('mm-dark'),true));
  const hd=h('div',{class:'mm-h',title:'按住這一列可以拖曳移動'},h('span',{class:'mm-logo','aria-hidden':'true'},'Σ'),h('b',{},'數學式編輯器'),h('span',{class:'mm-sp'}),gkBind(h('span',{class:'mm-kbd'}),'open',(t,el)=>{el.textContent=t;}),h('button',{type:'button',id:'mmKeysBtn',title:'替常用符號設定快速鍵',onmousedown:e=>e.preventDefault(),onclick:()=>openKeyDlg()},'快速鍵'),themeBtn,close);
  const search=h('input',{type:'text',id:'mmSearch',placeholder:'搜尋：分數、根號、alpha','aria-label':'搜尋符號'});
  search.oninput=()=>{mmQuery=search.value;mmRender();};
  const mode=h('select',{id:'mmMode','aria-label':'公式符號'},h('option',{value:'auto'},MM_PAREN?'自動加 \\(…\\)':'自動加 $'),h('option',{value:'inline'},MM_PAREN?'行內 \\(…\\)':'行內 $…$'),h('option',{value:'display'},MM_PAREN?'獨立 \\[…\\]':'獨立 $$…$$'),h('option',{value:'raw'},MM_PAREN?'不加符號':'不加 $'));
  mode.title='插入時要不要加 $：\n自動加 $＝依游標位置判斷\n行內＝放在句子中間\n獨立＝單獨一行置中\n不加 $＝游標已在公式內';
  const draft=h('textarea',{id:'mmDraft',rows:2,spellcheck:false,placeholder:'在這裡輸入公式，例如 2x^2+y=1；也可以按下方符號。',oninput:mmDraftChanged});
  const pv=h('div',{id:'mmPrev',class:'mm-pv empty'},'（公式預覽會顯示在這裡）');
  const er=h('div',{id:'mmErr',class:'mm-err',hidden:true});
  const K1=IS_MAC?'⌘+Enter':'Ctrl+Enter',K2=KEY_ALT+'+Enter';
  const ins=h('button',{type:'button',class:'btn primary small',title:'快速鍵 '+K1,onclick:()=>mmCommit(true)},'插入並關閉',h('span',{class:'mm-key'},K1));
  const ins2=h('button',{type:'button',class:'btn small',title:'快速鍵 '+K2,onclick:()=>mmCommit(false)},'連續插入',h('span',{class:'mm-key'},K2));
  const clr=h('button',{type:'button',class:'btn small mm-clr',onclick:()=>{mmEdit=null;mmClearVal();mmDisp=false;mmPrev();mmFocus();}},'清除');
  const mB=(m,n)=>{const b=h('button',{type:'button',class:'btn small','data-m':m,onmousedown:e=>e.preventDefault(),onclick:()=>mmSetMode(m)},n);return b;};
  const modes=h('div',{class:'mm-modes'},mB('visual','視覺輸入'),mB('text','LaTeX 文字'));
  const ctl=(n,cmd,tip)=>h('button',{type:'button',class:'btn small',title:tip,onmousedown:e=>e.preventDefault(),onclick:()=>{if(mlEl){mlEl.focus();mlEl.executeCommand(cmd);mmPrev();}}},n);
  const supChk=h('input',{type:'checkbox',id:'mmSupAuto'});supChk.checked=mmSupAuto();
  supChk.addEventListener('change',()=>{try{localStorage.setItem(MEC.store+'supauto',supChk.checked?'on':'off');}catch(e){}if(mlEl){try{mlEl.smartSuperscript=supChk.checked;}catch(e){}mlEl.focus();}});
  const supBox=h('label',{title:'打開後：次方的第一個字是數字時，打完那一個數字就自動回到原位置（例如打 x^2+1 不用按 →）。要打多位數或 2a+1 時，按 ← 回到上標。'},supChk,'數字次方自動跳出');
  const vkChk=h('input',{type:'checkbox',id:'mmVkOn'});vkChk.checked=mmVk();
  vkChk.addEventListener('change',()=>{try{localStorage.setItem(MEC.store+'vk',vkChk.checked?'on':'off');}catch(e){}mmVkApply();if(mlEl)mlEl.focus();});
  const vkBox=h('label',{title:'打開後會顯示數學鍵盤（數字、符號、英文字母、希臘字母，沒有中文），適合平板；要打中文時請關掉，改用系統鍵盤。'},vkChk,'數學鍵盤');
  const calcBtn=(n,k,tip)=>h('button',{type:'button',class:'btn small',title:tip,onmousedown:e=>e.preventDefault(),onclick:()=>mmCalc(k)},n);
  const calcRow=h('div',{class:'mm-calc'},h('span',{class:'hint',title:'有選取就只算選取的部分；結果僅供驗算參考'},'驗算'),
    calcBtn('計算','eval','算出結果，例如 1/2＋1/3 → 5/6'),calcBtn('化簡','simp','化簡，例如 (x²−1)/(x−1) → x＋1'),calcBtn('展開','expand','展開，例如 (x＋1)³ → x³＋3x²＋3x＋1'),calcBtn('小數值','num','算成小數，例如 √2 → 1.414…'),
    h('div',{id:'mmCalcRes',class:'mm-cres',role:'status','aria-live':'polite'}));
  const visWrap=h('div',{id:'mmVisWrap',hidden:true},
    h('div',{class:'mm-vc'},h('span',{class:'hint',title:'矩陣、聯立方程式增減列與欄'},'矩陣'),ctl('＋列','addRowAfter','在目前這一列下面加一列'),ctl('＋欄','addColumnAfter','在目前這一欄右邊加一欄'),ctl('−列','removeRow','刪除目前這一列'),ctl('−欄','removeColumn','刪除目前這一欄')),
    h('div',{class:'mm-sup'},h('span',{},'空白鍵：加空白／跳出上下標'),supBox,vkBox),
    ...(MM_CALC_ON?[calcRow]:[]),
    h('div',{id:'mmLx',class:'mm-lx'}));
  const ed=h('div',{class:'mm-ed'},h('div',{class:'mm-edl'},'公式輸入框（不用打 $）'),modes,visWrap,draft,pv,er,h('div',{class:'mm-act'},ins,ins2,clr));
  mmBox=h('div',{id:'mm',class:'mm',hidden:true,role:'dialog','aria-label':'數學式編輯器'},hd,ed,h('div',{class:'mm-quick',role:'tablist','aria-label':'快速取用'}),h('div',{class:'mm-c'},h('span',{class:'mm-find'},search),mode),h('div',{class:'mm-tabs',role:'tablist'}),h('div',{class:'mm-grid'}),
    h('div',{class:'mm-f',title:'視覺輸入時，打 x^2、1/3、sqrt 也會自動排好。'+KEY_ALT+'+M 開啟；'+(IS_MAC?'⌘':'Ctrl')+'+Enter 插入並關閉；'+KEY_ALT+'+Enter 連續插入；Esc 關閉。'},'點'+MEC.fieldWord+' → 選符號或輸入 → 插入　·　右鍵：我的面板、快速鍵'),
    h('div',{class:'mm-copy'},h('span',{class:'mm-upd',id:'mmUpd',hidden:true}),h('button',{type:'button',class:'copybtn',id:'mmCopyBtn',onclick:()=>{if(MEC.onFooterClick)MEC.onFooterClick();}},MEC.footerText)));
  hd.addEventListener('pointerdown',e=>{
    if(e.target.closest('button'))return;
    const r=mmBox.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
    mmBox.style.right='auto';mmBox.style.bottom='auto';
    const mv=ev=>{mmBox.style.left=Math.max(0,Math.min(innerWidth-120,ev.clientX-dx))+'px';mmBox.style.top=Math.max(0,Math.min(innerHeight-60,ev.clientY-dy))+'px';};
    const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);};
    window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);
  });
  const launch=h('button',{type:'button',id:'mmLaunch',class:'btn primary mm-launch',onmousedown:e=>e.preventDefault(),onclick:()=>openMM()},'∑ 數學式編輯器',h('span',{class:'mm-key'},'（'+KEY_ALT+'+M）'));
  gkBind(launch,'open',(t,el)=>{el.title='快速鍵 '+t;const k=el.querySelector('.mm-key');if(k)k.textContent='（'+t+'）';});
  gkBind(mmBox.querySelector('.mm-f'),'open',(t,el)=>{el.title='視覺輸入時，打 x^2、1/3、sqrt 也會自動排好。'+t+' 開啟；'+(IS_MAC?'⌘':'Ctrl')+'+Enter 插入並關閉；'+KEY_ALT+'+Enter 連續插入；Esc 關閉。';});
  document.body.append(mmBox,launch);if(MEC.launcher===false)launch.hidden=true;MEC.place();
  let th='';try{th=localStorage.getItem(MEC.store+'theme')||'';}catch(e){}
  const ownTheme=()=>{try{return localStorage.getItem(MEC.store+'theme')||th;}catch(e){return th;}};
  const syncTheme=()=>{const v=ownTheme();setTheme(v?v==='dark':document.documentElement.classList.contains('dark'),false);};
  window.addEventListener('apptheme',syncTheme);syncTheme();
  mmCat=mmPanelItems(0).length?'p1':mmRecent.length?'recent':'c0';
  setTimeout(mmCheckUpdate,3000);
}

function mmVerCmp(a,b){
  const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);
  for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d;}
  return 0;
}

async function mmCheckUpdate(){
  if(!MEC.versionUrl||!window.fetch)return;
  try{
    const r=await fetch(MEC.versionUrl,{cache:'no-store'});if(!r.ok)return;
    const j=await r.json();
    if(!j||!/^\d+\.\d+\.\d+$/.test(j.version||'')||mmVerCmp(j.version,MM_VER)<=0)return;
    const u=mmBox&&mmBox.querySelector('#mmUpd');
    if(u){u.hidden=false;u.textContent='有新版 v'+j.version;u.title='數學式編輯器有新版本 v'+j.version+(j.note?'：'+j.note:'')+'（目前 v'+MM_VER+'）。'+(j.how||'');}
    if(typeof MEC.onUpdate==='function')MEC.onUpdate(j);
  }catch(e){}
}
window.__mjReady=()=>{try{MathJax.startup.promise.then(()=>{mmReady=true;mmRender();mmPrev();MEC.onMathReady();});}catch(e){}};
(function(){let n=0;const t=setInterval(()=>{n++;if(window.MathJax&&MathJax.tex2svg){clearInterval(t);if(!mmReady)window.__mjReady();}else if(n>200)clearInterval(t);},250);})();

function mmMountHotkeys(box){
  if(!box)return null;
  const msg=h('div',{class:'gkmsg','aria-live':'polite'});
  const say=(t,c)=>{msg.className='gkmsg '+(c||'');msg.textContent=t||'';};
  const rows={};
  const draw=()=>{for(const id in rows){const r=rows[id];r.kb.textContent=gkLabel(id);r.reset.disabled=gkMap[id]===GK_DEF[id];r.row.classList.toggle('rec',gkRec===id);r.chg.textContent=gkRec===id?'取消':'變更';}};
  let off=null;
  const stop=()=>{if(off){off();off=null;}gkRec=null;draw();};
  const start=id=>{
    if(gkRec===id){stop();say('');return;}
    stop();gkRec=id;draw();
    say('請按下「'+GK_NAME[id]+'」要用的按鍵組合（'+(IS_MAC?'建議 Option＋字母':'建議 Alt＋字母')+'；Esc 取消）。');
    const onKey=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();stop();say('');return;}
      if(['Control','Alt','Shift','Meta','Tab','CapsLock','AltGraph'].includes(e.key))return;
      e.preventDefault();e.stopImmediatePropagation();
      if(e.repeat)return;
      const cb=mkCombo(e),why=mkBlocked(e,id);
      if(why){say((mkKeyName(e.code)?mkLabel(cb)+' 不能用：':'')+why+'請換一組。','bad');return;}
      gkMap[id]=cb;gkSave();stop();gkRefresh();draw();
      say('已設定：'+GK_NAME[id]+' → '+mkLabel(cb),'ok');
    };
    window.addEventListener('keydown',onKey,true);
    off=()=>window.removeEventListener('keydown',onKey,true);
  };
  for(const id of Object.keys(GK_DEF)){
    const kb=h('kbd'),chg=h('button',{type:'button',class:'btn small',onclick:()=>start(id)},'變更'),
      reset=h('button',{type:'button',class:'btn small',onclick:()=>{stop();gkMap[id]=GK_DEF[id];gkSave();gkRefresh();draw();say('已還原預設：'+GK_NAME[id]+' → '+gkLabel(id),'ok');}},'還原預設');
    const row=h('div',{class:'gkrow'},h('b',{},GK_NAME[id]),kb,chg,reset);
    rows[id]={row,kb,chg,reset};box.append(row);
  }
  box.append(msg);gkStray();

  gkBind(box,'open',()=>draw());
  draw();
  return {cancel:()=>{stop();say('');},redraw:draw};
}

window.MathEditor={
  version:MM_VER,
  config:MEC,

  init:()=>{if(!mmBox)initMM();},
  open:el=>{if(!mmBox)initMM();openMM(el||null);},
  openFresh:el=>{if(!mmBox)initMM();mmEdit=null;mmClearVal();mmDisp=false;openMM(el||null);},

  editRange:(el,start,end,msg)=>{
    if(!mmBox)initMM();
    mmEdit=null;mmClearVal();mmDisp=false;openMM(el);
    mmEdit={ta:el,start:start,end:end,wo:'',wc:'',orig:el.value.slice(start,end)};
    mmSetVal(el.value.slice(start,end));
    mmMsg(msg||'正在修改這一段，按「插入並關閉」或「連續插入」會取代原本的；按「清除」則改成新增。');
    mmPrev();mmFocus();
  },
  close:()=>{if(mmBox)closeMM();},
  isOpen:()=>!!mmBox&&!mmBox.hidden,

  isReady:()=>mmReady,
  setMathReady:()=>{mmReady=true;if(mmBox){mmRender();mmPrev();}},

  lastField:()=>lastTa,
  setLastField:el=>{lastTa=el;},

  isField:el=>isTarget(el),
  inMath:(v,pos)=>inMathAt(v,pos),

  preload:()=>{try{mmLoadML().catch(()=>{});}catch(e){}},

  bindHotkey:(el,id,fn)=>gkBind(el,id,fn),
  hotkeyLabel:id=>gkLabel(id),
  mountHotkeys:box=>mmMountHotkeys(box)
};
// © math.epi
(function(){const go=()=>{if(!mmBox)initMM();};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();
})();
