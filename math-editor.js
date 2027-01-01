/*! 數學式編輯器 math-editor v1.9.0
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

const MM_VER='1.9.0';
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
  manualUrl:'https://math-epi.github.io/math-editor/manual.html',
  imeHint:true,
  color:false,
  calc:false,
  fracRaise:.3,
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
常用對數 :: \log §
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

    try{window.mathVirtualKeyboard.addEventListener('geometrychange',()=>mmPlace(true));}catch(e){}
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

// © math.epi
function mlKeepRow(mf){
  const fix=o=>{
    if(Array.isArray(o))return o.map(fix);
    if(!o||typeof o!=='object')return o;
    const r={};for(const k in o)r[k]=fix(o[k]);
    const w=o.type==='array'&&Array.isArray(o.array)&&o.array[o.array.length-1];
    if(w&&w.length===1&&(!w[0].length||(w[0].length===1&&w[0][0].type==='first')))r.array.push(fix(w));
    return r;
  };
  try{const m=mf._mathfield.model,set=m.setState;m.setState=function(st,opt){let t=st;try{t={...st,content:fix(st.content)};}catch(e){}return set.call(this,t,opt);};}catch(e){}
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
    else if(e.key==='Escape'){e.preventDefault();if(mmPickEnd())return;closeMM();if(lastTa&&document.contains(lastTa))lastTa.focus();}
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

function mmIcon(it){
  if(it.show)return it.show;
  return mmShow(it).replace(/\\dfrac/g,'\\tfrac').replace(/(\\begin\{[a-z*]+\})([\s\S]*?)(\\end)/g,(m,a,b,c)=>a+b.split('\\\\').map(r=>r.split('&').map(x=>x.trim()||'\\square').join('&')).join('\\\\')+c);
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

let mmMsgT=0;
function mmMsg(t,bad){
  const m=mmBox&&mmBox.querySelector('.mm-f');if(!m)return;
  m.textContent=t;m.style.color=bad?'var(--danger)':'';

  const f=m.parentElement;f.classList.add('msg');clearTimeout(mmMsgT);mmMsgT=setTimeout(()=>f.classList.remove('msg'),6000);
}

function mmDraftEl(){return mmBox&&mmBox.querySelector('#mmDraft');}

function mlToField(s){
  return s.replace(MM_STRUT,'').replace(/\\doubleprime(?![A-Za-z])/g,'\\prime\\prime').replace(/\\vv\{/g,'\\overrightharpoon{').replace(/\\(begin|end)\{align\*?\}/g,'\\$1{aligned}').replace(/\\,\\middle\|\\,/g,'\\mid ');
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
  const run=x=>mmRowGap(mmFracUp(mmSupOut(mlClean0(x))));
  return /\\(?:textcolor|boldsymbol|bm)(?![A-Za-z])/.test(s)?mmColTidy(mmColUp(run(mmColTidy(mmStyIn(s))))):run(s);
}

// © math.epi
function mmSupOut(s){
  if(!s.includes('^'))return s;
  s=s.replace(/\\doubleprime(?![A-Za-z])/g,'\\prime\\prime');
  const end=i=>{
    if(s[i]!=='{'){const m=/^(?:\\[A-Za-z]+|\\[\s\S]|[\s\S])/.exec(s.slice(i));return i+(m?m[0].length:0);}
    for(let d=0,k=i;k<s.length;k++){if(s[k]==='\\')k++;else if(s[k]==='{')d++;else if(s[k]==='}'&&!--d)return k+1;}
    return -1;
  };
  let out='';
  for(let i=0;i<s.length;){
    if(s[i]==='\\'){out+=s.slice(i,i+2);i+=2;continue;}
    if(s[i]!=='^'){out+=s[i++];continue;}
    const from=i,parts=[];
    while(s[i]==='^'){
      let a=i+1;while(s[a]===' ')a++;
      const e=end(a);if(e<=a)return out+s.slice(from);
      parts.push(mmSupOut(s[a]==='{'?s.slice(a+1,e-1):s.slice(a,e)));i=e;
      for(let k=i;s[k]===' ';)if(s[++k]==='^')i=k;
    }
    const all=parts.filter(x=>x.trim()).join(' ');
    if(/^\s*\\prime(?:\s*\\prime)*\s*$/.test(all))out+="'".repeat(all.match(/\\prime/g).length);
    else out+=parts.length>1?'^{'+all+'}':s[from+1]==='{'?'^{'+parts[0]+'}':s.slice(from,i);
  }
  return out;
}

function mmRowGap(s){
  s=s.replace(/(\\\\\[-?[\d.]+) (?=[a-z]{2}\])/g,'$1');
  if(!/\\begin\{(?:aligned|gathered)\}/.test(s))return s;
  const st=[];
  return s.replace(/\\begin\{([^{}]*)\}|\\end\{[^{}]*\}|\\\\(\s*\[)?|\\[\s\S]|[{}]/g,(m,env,own)=>{
    if(env!==undefined||m==='{')st.push(env||m);
    else if(m.startsWith('\\end{')||m==='}')st.pop();
    else if(m==='\\\\'&&!own&&/^(?:aligned|gathered)$/.test(st[st.length-1]))return '\\\\[4pt]';
    return m;
  });
}

function mlClean0(s){
  return mlStd(s).replace(/\\(?:vec|overrightharpoon)(?![A-Za-z])/g,'\\vv').replace(/\\overset\{\\rightharpoonup\}\{/g,'\\vv{').replace(/\\bm\{/g,'\\mathbf{').replace(/\\operatorname\{\\mathrm\{(\w+)\}\}/g,'\\operatorname{$1}').replace(/\\middle\{\|\}/g,'\\middle|')
    .replace(/(\\vv)\\placeholder(\[[^\]]*\])?\{\}/g,'$1{}')
    .replace(/\\placeholder(\[[^\]]*\])?\{([^{}]*)\}/g,'$2')
    .replace(/\\vv\s+([A-Za-z0-9])/g,'\\vv{$1}')
    .replace(/\\left\|((?:[^{}\\|]|\\(?:vv|overrightarrow)\{[^{}]*\})*\\(?:vv|overrightarrow)\{[^{}]*\}(?:[^{}\\|]|\\(?:vv|overrightarrow)\{[^{}]*\})*)\\right\|/g,'\\bigl|$1\\bigr|')
    .replace(/\\npar(?![A-Za-z])\s*/g,'\\npar ')
    .replace(/\\log\s*_\{\s*\}\s*/g,'\\log ')
    .replace(/\\([dt]?frac)\s*(\d)\s*(\d)/g,'\\$1{$2}{$3}')
    .replace(/\\sqrt\s*(\d)(?![\d{])/g,'\\sqrt{$1}')
    .replace(/\\(overrightarrow|overline|overleftrightarrow|widehat)\s+([A-Za-z0-9])/g,'\\$1{$2}')
    .replace(/\\\\\s*(?=\\end\{)/g,'')

    .replace(/(?:\\\\(?:\s*\[[^\]]*\])?[\s&]*)+(?=\\end\{(?:aligned|gathered|cases)\})/g,'')
    .replace(/^\s*\\begin\{(?:aligned|gathered)\}((?:(?!\\\\|\\begin|\\end|\\&).)*)\\end\{(?:aligned|gathered)\}\s*$/,(m,t)=>t.replace(/\s*&\s*/g,'').trim());
}

var mmSame='';
function mmSysOut(s){
  if(s===mmSame)return s;
  for(let at=s.length;(at=s.lastIndexOf('\\begin{cases}',at-1))>=0;){
    let d=0,end=-1;const re=/\\(begin|end)\{cases\}/g;re.lastIndex=at;
    for(let t;(t=re.exec(s));)if(!(d+=t[1]==='begin'?1:-1)){end=re.lastIndex;break;}
    const P=end>0&&mmTagParse(s.slice(at,end));
    if(P&&P.rows.length>1&&P.rows.every(w=>w.length===1)&&P.seps.every(x=>x.trim()==='\\\\'))
      s=s.slice(0,at)+'\\left\\{\\begin{aligned}'+P.rows.map(w=>' & '+mmSgn(w[0])).join('\\\\[4pt]')+'\\end{aligned}\\right.'+s.slice(end);
    if(!at)break;
  }
  return s;
}

function mmGet(){return mlMode==='visual'&&mlEl?mmBkOut(mmCur()):(mmDraftEl()?mmDraftEl().value:'');}

const mmCur=()=>{
  const s=mlClean(mlEl.getValue('latex')),p=mmPeel(s);
  return mmRingOut(mmRing,mmWrap(p.w,mmTagOut(s===mmSame?p.s:mmSysOut(p.s))));
};

// © math.epi
const MM_COLS=[['C00000','深紅'],['FF0000','紅'],['E36C0A','橘'],['B8860B','土黃'],['00803C','綠'],['0070C0','藍'],['002060','深藍'],['7030A0','紫'],['595959','灰']];
const MM_STY='\\\\(?:textcolor\\{[^{}]*\\}|boldsymbol)',MM_STY1=new RegExp('^'+MM_STY+'(?=\\{)'),MM_STY2=new RegExp('^(?:'+MM_STY+'|\\\\(?:boxed|underline))(?=\\{)'),
  MM_STYS='^((?:'+MM_STY+'\\{)*)',MM_SGN=new RegExp(MM_STYS+'([-+]|\\\\(?:pm|mp)(?![A-Za-z]))'),MM_SGN1=new RegExp(MM_STYS+'([-+])'),MM_SGN0=new RegExp(MM_STYS+'\\{([-+])\\}');
var mmRing=[];

const mmSgn=x=>x.replace(MM_SGN,'$1{$2}');

// © math.epi
function mlBold(mf){
  const get=mf.getValue;
  mf.getValue=function(...a){
    const was=[],sty=[];
    try{for(const t of mf._mathfield.model.atoms){

      if(t.type==='array'&&t.style&&t.style.color){sty.push([t,t.style]);t.style={...t.style};delete t.style.color;delete t.style.verbatimColor;continue;}
      if(t.type==='group'){
        const k=(t.body||[]).filter(x=>x.type!=='first'),f=k[0]&&k[0].style;
        if(f)for(const q of ['color','variantStyle','variant'])if(f[q]&&!t.style[q]&&k.every(x=>x.style[q]===f[q]))t.style={...t.style,[q]:f[q]};
      }
      if(!t.style||!/^bold/.test(t.style.variantStyle||'')||(/^[\s\S]$/.test(t.value||'')&&!t.command))continue;
      const own=Object.prototype.hasOwnProperty.call(t,'value');was.push([t,own,t.value]);t.value=t.style.variant==='normal'?'a':'+';
    }}catch(e){}
    try{return get.apply(this,a);}finally{for(const [t,v] of sty)t.style=v;for(const [t,own,v] of was){if(own)t.value=v;else delete t.value;}}
  };
}

function mmEnd(s,i){
  for(let d=0,k=i;k<s.length;k++){if(s[k]==='\\')k++;else if(s[k]==='{')d++;else if(s[k]==='}'&&!--d)return k+1;}
  return -1;
}

function mmStyIn(s){
  const hex=(m,k,v)=>{
    if(!k)return v;
    if(k==='HTML')return /^\s*[\da-f]{6}\s*$/i.test(v)?'#'+v.trim().toUpperCase():null;
    const a=v.split(',').map(Number),n=k==='gray'?[a[0],a[0],a[0]]:a;if(n.length!==3||!n.every(isFinite))return null;
    return '#'+n.map(x=>Math.max(0,Math.min(255,Math.round(k==='RGB'?x:x*255))).toString(16).padStart(2,'0')).join('').toUpperCase();
  };
  s=s.replace(/\\(textcolor|mathcolor|color)(?![A-Za-z])\s*(?:\[(HTML|RGB|rgb|gray)\])?\s*\{([^{}]*)\}/g,(m,c,k,v)=>{const x=hex(m,k,v);return x===null?m:'\\'+(c==='color'?c:'textcolor')+'{'+x+'}';})
    .replace(/\\(?:bm|pmb)(?![A-Za-z])/g,'\\boldsymbol');

  for(let m,re=/\{\s*\\color(\{[^{}]*\})\s*/g;(m=re.exec(s));){const e=mmEnd(s,m.index);if(e>0)s=s.slice(0,m.index)+'{\\textcolor'+m[1]+'{'+s.slice(re.lastIndex,e-1)+'}}'+s.slice(e);}
  return s;
}

function mmColTidy(s,cur='',bold=false){
  const re=/\\textcolor\s*\{([^{}]*)\}\s*(?=\{)/y,bf=/\\boldsymbol\s*(?=\{)/y,tk=/\\[A-Za-z]+\s*|\\[\s\S]|[\s\S]/y,gap=(a,b)=>/\\[A-Za-z]+$/.test(a)&&/^[A-Za-z]/.test(b)?' ':'';
  let out='',last=null;
  for(let i=0;i<s.length;){
    bf.lastIndex=i;const k=bf.exec(s),z=k?mmEnd(s,bf.lastIndex):-1;
    if(z>0){
      const b=mmColTidy(s.slice(bf.lastIndex+1,z-1),cur,true);i=z;last=null;
      out+=bold?(/[\^_]\s*$/.test(out)||/^\s*[\^_]/.test(s.slice(z))?'{'+b+'}':gap(out,b)+b):'\\boldsymbol{'+b+'}';continue;
    }
    re.lastIndex=i;const m=re.exec(s),from=re.lastIndex,e=m?mmEnd(s,from):-1;
    if(e<0){tk.lastIndex=i;const t=tk.exec(s)[0];if(t.trim())last=null;out+=t;i+=t.length;continue;}
    const h=m[1].trim(),c=/^#[\da-f]{3}$/i.test(h)?h.replace(/[\da-f]/gi,'$&$&').toUpperCase():/^#[\da-f]+$/i.test(h)?h.toUpperCase():h,b=mmColTidy(s.slice(from+1,e-1),c,bold),up=/[\^_]\s*$/.test(out),arg=up||/^\s*[\^_]/.test(s.slice(e));
    i=e;
    if(!b.replace(/\\placeholder(?:\[[^\]]*\])?\{\}/g,'').trim())out+=arg?'{'+b+'}':b;
    else if(c===cur){out+=arg?'{'+b+'}':gap(out,b)+b;last=null;}
    else if(last&&last.c===c&&!arg){const a=out.slice(0,last.end-1);out=a+gap(a,b)+b+'}';last.end=out.length;}
    else{out+='\\textcolor{'+c+'}{'+b+'}';last=up?null:{c,end:out.length};}
  }
  return out;
}

function mmPeel(s,box){
  const w=[];
  for(;;){
    const t=s.trim(),m=(box?MM_STY2:MM_STY1).exec(t);
    if(!m||mmEnd(t,m[0].length)!==t.length)return {w,s:w.length?t:s};
    w.push(m[0]);s=t.slice(m[0].length+1,-1);
  }
}
const mmWrap=(w,s)=>w.reduceRight((x,a)=>a+'{'+x+'}',s);

function mmColUp(s){
  for(let at=s.length;at>0&&(at=s.lastIndexOf('\\begin{',at-1))>=0;){
    const head=/^\\begin\{([^{}]*)\}(?:(?<=\{(?:array|alignedat)\})\{(?:[^{}]|\{[^{}]*\})*\})?/.exec(s.slice(at)),re=/\\begin\{[^{}]*\}|\\end\{[^{}]*\}|\\\\(?:\s*\[[^\]]*\])?|\\[\s\S]|[\s\S]/g;
    if(!head)continue;
    const bits=[''];let d=0,end=-1,t;re.lastIndex=at+head[0].length;
    while((t=re.exec(s))){
      const x=t[0];
      if(!d&&x.startsWith('\\end{')){end=t.index;break;}
      if(!d&&(x==='&'||x.startsWith('\\\\'))){bits.push(x,'');continue;}
      if(x==='{'||x.startsWith('\\begin{'))d++;else if(x==='}'||x.startsWith('\\end{'))d--;
      bits[bits.length-1]+=x;
    }
    if(end<0)continue;
    const on=bits.map((x,i)=>i%2||!x.replace(/\\placeholder(?:\[[^\]]*\])?\{\}/g,'').trim()?null:mmPeel(x).w),full=on.filter(Boolean);if(!full.length)continue;
    let n=0;while(full.every(w=>w[n]&&w[n]===full[0][n]))n++;
    if(!n)continue;
    const body=bits.map((x,i)=>{if(!on[i])return x;const p=mmPeel(x);return x.match(/^\s*/)[0]+mmWrap(p.w.slice(n),p.s)+x.match(/\s*$/)[0];}).join(''),e=end+/^\\end\{[^{}]*\}/.exec(s.slice(end))[0].length;

    const l=/\\left\s*(?:\\\{|\\lbrace)\s*$/.exec(s.slice(0,at)),q=l&&/^\s*\\right\s*\./.exec(s.slice(e)),from=q?l.index:at,to=q?e+q[0].length:e;
    s=s.slice(0,from)+mmWrap(full[0].slice(0,n),s.slice(from,at)+head[0]+body+s.slice(end,e)+s.slice(e,to))+s.slice(to);
  }
  return s;
}

function mmSpread(s){
  const p=mmPeel(s,true),P=p.w.length?mmTagParse(p.s):null;if(!P)return {s,ring:[]};
  const isBox=x=>/^\\(?:boxed|underline)$/.test(x),sty=p.w.filter(x=>!isBox(x)),tag=/^(?:\\hspace\{10pt\}\s*)?\\cdots\s*\\cdots(?![A-Za-z])/;
  const arg=P.env==='array'?MM_TAG_ARR:P.env==='alignedat'?'{2}':'';
  return {ring:p.w.slice(0,p.w.map(isBox).lastIndexOf(true)+1),
    s:P.l+'\\begin{'+P.env+'}'+arg+P.rows.map((r,i)=>r.map(c=>!c||tag.test(c)?c:c.replace(/^(\\displaystyle(?![A-Za-z])\s*)?([\s\S]*)$/,(m,a,b)=>(a||'')+mmWrap(sty,b))).join(' & ')+(i<P.seps.length?P.seps[i]+' ':'')).join('')+'\\end{'+P.env+'}'+P.r};
}

function mmRingOut(ring,s){
  if(!ring.length||!s.trim())return s;
  const p=mmPeel(s),keep=ring.filter(x=>/^\\(?:boxed|underline)$/.test(x)||p.w.includes(x));
  return mmWrap(keep,mmWrap(p.w.filter(x=>!keep.includes(x)),p.s));
}

// © math.epi

// © math.epi
let mmNextSty=null,mmNextCol='';

function mmColHere(){
  const m=mlEl._mathfield.model,[f,t]=m.selection.ranges[0].slice().sort((a,b)=>a-b),a=m.at(f),on=t>f&&mmColOf(m.at(f+1));
  if(on)return on;
  if(a.type!=='first')return mmColOf(a);
  for(let k=a.parent;k;k=k.parent)if(k.style&&k.style.color&&k.style.color!=='none')return k.style.color;
  return a.parent&&a.parent.type==='array'?mmNextCol:'';
}

function mmColOf(a){
  const c=a&&a.style&&a.style.color;if(c&&c!=='none')return c;
  const list=!a?[]:a.type==='group'?a.body||[]:a.type==='array'?a.rows.flat(2):[],k=list.filter(x=>x.type!=='first').pop();
  return k?mmColOf(k):'';
}

function mlColNext(mf){
  try{
    const old=mf.onInsertStyle;
    mf.onInsertStyle=(sender,at,info)=>{
      const s={...(typeof old==='function'?old(sender,at,info):{})};
      try{const c=mmColHere();delete s.color;delete s.verbatimColor;if(c)s.color=c;}catch(e){}
      return s;
    };
  }catch(e){}
}

function mmColFix(){
  let draw=false;
  try{
    for(const a of mlEl._mathfield.model.atoms){
      if(a.type!=='array')continue;
      const all=a.rows.flat().filter(c=>!mmVoid(c)).flatMap(c=>c.filter(x=>x.type!=='first').map(mmColOf)),c=all.length&&all.every(x=>x===all[0])?all[0]:'',now=a.style.color||'';
      if(c!==now){const st={...a.style};delete st.verbatimColor;if(c)st.color=c;else delete st.color;a.style=st;a.isDirty=true;draw=true;}
    }
    if(draw)mlEl.selection=mlEl.selection;
  }catch(e){}
}
let mmColAt=null,mmColHide=()=>false;
function mmColSet(c,name){
  const say=all=>mmMsg((c?(all?'整個式子':'選取的部分')+'已改成「'+name+'」。':(all?'整個式子':'選取的部分')+'已恢復成不上色。')+(all?'只改一部分：先選取，再按顏色。':''));
  if(mlMode!=='visual'||!mlEl){
    const d=mmDraftEl(),v=d.value;let a=d.selectionStart,b=d.selectionEnd;const all=a===b;if(all){a=0;b=v.length;}
    const t=v.slice(a,b);d.focus();
    if(!t.trim()){mmMsg('先輸入式子，再選顏色。');return;}
    let n=0,low=0;for(const x of t.match(/\\[\s\S]|[{}]/g)||[]){if(x==='{')n++;else if(x==='}')low=Math.min(low,--n);}
    if(n||low||(t.match(/\\begin\{/g)||[]).length!==(t.match(/\\end\{/g)||[]).length){mmMsg('選取的範圍要包含成對的 { }。',true);return;}
    let u=mmStyIn(t).trim();for(let m;(m=/^\\textcolor\{[^{}]*\}(?=\{)/.exec(u))&&mmEnd(u,m[0].length)===u.length;)u=u.slice(m[0].length+1,-1);
    if(c)u='\\textcolor{#'+c+'}{'+u+'}';
    d.setRangeText(u,a,b,all?'end':'select');mmPrev();say(all);return;
  }
  mlEl.focus();
  const again=mmColAt&&mlEl.selectionIsCollapsed&&mmColAt.pos===mlEl.position&&mmColAt.v===mlEl.getValue('latex')?mmColAt:null;
  const all=again?again.all:mlEl.selectionIsCollapsed,rs=again?again.rs:all?[[0,mlEl.lastOffset]]:mlEl.selection.ranges.map(x=>[Math.min(...x),Math.max(...x)]);
  if(!mlEl.lastOffset||!mmCur().trim()){mmMsg('先輸入式子，再選顏色。');return;}
  const pos=all?mlEl.position:rs[rs.length-1][1];

  const M=mlEl._mathfield.model,U=mlEl._mathfield.undoManager,js=x=>JSON.stringify(x&&x.content);
  try{if(js(U.stack[U.index])!==js(M.getState()))U.snapshot();}catch(e){}
  const under=x=>{for(let t=M.at(Math.min(x[0]+1,mlEl.lastOffset)).parent;t;t=t.parent)if(t.type!=='array'&&t.style&&t.style.color)return true;return false;};

  for(const x of rs)for(const t of M.getAtoms(x,{includeChildren:true}))if(t.style)delete t.style.verbatimColor;
  for(const x of rs)mlEl.applyStyle({color:c?'#'+c:!all&&under(x)?'#000000':'none'},{range:x,operation:'set'});
  mlEl.position=pos;try{U.snapshot();}catch(e){}
  mmColAt={rs,all,pos:mlEl.position,v:mlEl.getValue('latex')};
  mmPrev();say(all);
}

// © math.epi
var mmBk=null;
const MM_BK_GAP='\\\\[8pt]';

function mmBkOut(cur){
  if(!mmBk)return cur;
  mmBk.list[mmBk.at]=cur;
  if(mmBk.src&&mmBk.list.join('\n')===mmBk.was)return mmBk.src;
  const a=mmBk.list.filter(x=>x.trim());if(a.length<2)return a[0]||'';
  return mmRingOut(mmBk.ring||[],mmColUp('\\begin{aligned}'+a.map(x=>' & '+x.trim().replace(MM_SGN1,'$1{$2}')).join(MM_BK_GAP)+'\\end{aligned}'));
}

// © math.epi
function mlBigFrac(mf){
  try{
    const M=mf._mathfield,run=M.executeCommand;
    M.executeCommand=function(c){return run.call(this,Array.isArray(c)&&c[0]==='insert'&&typeof c[1]==='string'?['insert',c[1].replace(/\\frac(?![A-Za-z])/g,'\\dfrac'),...c.slice(2)]:c);};
  }catch(e){}
}

const MM_STRUT=/\\rule\[-[\d.]+em\]\{0pt\}\{0pt\}/g;

const mmRaise=()=>Math.max(0,+MEC.fracRaise||0);

let mmSmallMem=false;
const mmSmall=()=>{try{const v=localStorage.getItem(MEC.store+'sfrac');return v?v==='small':mmSmallMem;}catch(e){return mmSmallMem;}};

const mmFracCmd=n=>n>1||mmSmall()?'\\frac':'\\tfrac';

// © math.epi
function mmFracFix(force){
  let hit=false,draw=false;
  try{
    const empty=b=>(b||[]).every(x=>x.type==='first'||x.type==='placeholder');
    for(const a of mlEl._mathfield.model.atoms){
      if(a.type!=='genfrac'||!/^\\[dt]?frac$/.test(a.command))continue;
      let n=0,up=null,top=true;
      for(let t=a;t;t=t.parent){
        if(/^su(?:per|b)script$/.test(t.parentBranch)){if(!n++)up=t.parentBranch==='superscript'&&top&&t.parent.type==='subsup'?t:null;}
        else if(!n&&t.parent&&t.parent.type!=='leftright')top=false;
      }
      const to=mmFracCmd(n);
      if(n&&a.command!==to&&(a.command==='\\dfrac'||force||(a.command==='\\frac'&&empty(a.above)&&empty(a.below)))){
        a.command=to;a.mathstyleName=to==='\\frac'?undefined:'textstyle';a.isDirty=true;hit=true;
      }
      const k=up&&n===1&&a.command==='\\tfrac'?mmRaise():0;
      if((a.mmUp||0)!==k){
        a.mmUp=k;draw=true;
        if(k)a.render=function(c){const x=Object.getPrototypeOf(this).render.call(this,c);if(x)x.depth=x.depth/(x.scale||1)+this.mmUp;return x;};else delete a.render;
      }
    }
    if(hit||draw)mlEl.selection=mlEl.selection;
  }catch(e){}
  return hit;
}

// © math.epi
function mmPaste(mf,e){
  try{
    const c=e.clipboardData;if(mf.mode!=='math'||!c||c.getData('application/json+mathlive'))return;
    const s=c.getData('application/x-latex')||c.getData('text/plain');let on=false;
    for(let a=mf._mathfield.model.at(mf.position);a;a=a.parent)if(/^su(?:per|b)script$/.test(a.parentBranch))on=true;
    const t=mmStyIn(s).replace(MM_STRUT,'').replace(/\\[dt]?frac(?![A-Za-z])/g,(m,i,x)=>on||mmInScript(x.slice(0,i))?'\\dfrac':m);
    if(t===s)return;
    const d=new DataTransfer();d.setData('text/plain',t);
    const ev=new ClipboardEvent('paste',{clipboardData:d,bubbles:true,composed:true,cancelable:true}),to=e.composedPath()[0];
    e.preventDefault();e.stopImmediatePropagation();to.dispatchEvent(ev);
  }catch(err){}
}

// © math.epi
function mmSmallSet(on){
  mmSmallMem=on;try{localStorage.setItem(MEC.store+'sfrac',on?'small':'mid');}catch(e){}
  let hit=false;
  if(mlMode==='visual'&&mlEl){
    if(mmBk){
      const at=mmBk.at,list=mmBk.list;list[at]=mmCur();
      const next=list.map(x=>{if(!/\\[dt]?frac/.test(x))return x;mmFill1(x);if(!mmFracFix(true))return x;hit=true;return mmCur();});
      mmBk.list=next;mmFill1(next[at]);
    }else hit=mmFracFix(true);
    mmPrev();
  }
  mmFocus();
  mmMsg('次方、下標裡的分數改用「'+(on?'小':'中')+'」，下次打開也照這個大小。'+(hit?'這個式子也一起改了。':'以前插入的式子不會變。'));
}

function mmInScript(s){
  const st=[];let on=0,up=false;
  for(const t of s.match(/\\[A-Za-z]+|\\[\s\S]|\S/g)||[]){
    if(t==='{'){st.push(on);on+=up?1:0;}
    else if(t==='}')on=st.pop()||0;
    up=t==='^'||t==='_';
  }
  return on+(up?1:0);
}

function mmFracUp(s){
  const h=mmRaise();if(!h||!s.includes('\\tfrac'))return s;
  const end=i=>{
    for(let d=0,k=i;k<s.length;k++){if(s[k]==='\\')k++;else if(s[k]==='{')d++;else if(s[k]==='}'&&!--d)return k+1;}
    return -1;
  };
  const arg=i=>{while(s[i]===' ')i++;return s[i]==='{'?end(i):-1;};
  let out='';
  for(let i=0;i<s.length;){
    if(s[i]==='\\'){out+=s.slice(i,i+2);i+=2;continue;}
    if(s[i]!=='^'||s[i+1]!=='{'){out+=s[i++];continue;}
    const e=end(i+1);if(e<0)return out+s.slice(i);
    if(/\\(?:sum|prod|coprod|i{0,3}int|oint|lim|max|min|limits|big(?:cup|cap|sqcup|vee|wedge))\s*(?:_(?:\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}|\\[A-Za-z]+|[^\s\\{]))?\s*$/.test(out)){out+=s.slice(i,e);i=e;continue;}
    for(let k=i;k<e;){
      if(s.startsWith('\\tfrac',k)&&!/[A-Za-z]/.test(s[k+6])){
        const a=arg(k+6),b=a>0?arg(a):-1;
        if(b>0){out+=s.slice(k,b-1)+'\\rule[-'+String(h).replace(/^0/,'')+'em]{0pt}{0pt}}';k=b;continue;}
      }
      if(s[k]==='{'&&k>i+1){const x=end(k);out+=s.slice(k,x);k=x;continue;}
      if(s[k]==='\\'){out+=s.slice(k,k+2);k+=2;continue;}
      out+=s[k++];
    }
    i=e;
  }
  return out;
}

function mmBkIn(s){
  const P=mmTagParse(s);
  if(!P||P.l||P.env!=='aligned'||P.rows.length<2||!P.rows.every(w=>w.length===2&&!w[0]&&w[1])||!P.seps.every(x=>x.replace(/\s/g,'')===MM_BK_GAP))return null;
  return P.rows.map(w=>w[1].replace(MM_SGN0,'$1$2'));
}

function mmBkGo(i){
  mmBk.list[mmBk.at]=mmCur();
  const n=mmBk.list.slice(0,i).filter(x=>!x.trim()).length;mmBk.list=mmBk.list.filter((x,j)=>j===i||x.trim());
  mmBk.at=i-n;mmSlash=null;mmAl=null;mmPick=null;mmPerm=null;mmLogG=false;mmLogT=0;mmFill1(mmBk.list[mmBk.at]);
  if(mmBk.list.length<2)mmBk=null;
  mmPrev();mmFocus();
}

function mmBkAdd(){
  const cur=mmCur();if(!cur.trim()){mmFocus();return;}
  let next=null;
  if(mmTag){const P=mmTagParse(mmPeel(mlClean(mlEl.getValue('latex'))).s),n=P?mmTagList(P.rows.map(w=>w.some(Boolean))).filter(Boolean).length:0;if(n&&mmTag.s+n<=20)next={k:mmTag.k,s:mmTag.s+n,off:[]};}
  if(!mmBk)mmBk={list:[cur],at:0,src:'',was:''};
  mmBk.list[mmBk.at]=cur;mmBk.list.splice(++mmBk.at,0,'');
  mmSlash=null;mmPick=null;mmPerm=null;mmLogG=false;mmLogT=0;mmAl={m:'eq'};mmAlK=0;mmSame='';mmRing=[];mlEl.setValue('');mmTag=next;
  mmPrev();mmFocus();mmMsg('已在下面加一組。點上面的式子可以回去改；不要這一組時，空白時按 Backspace。');
}

function mmBkBack(){
  if(!mmBk||mmCur().trim()||mlEl._mathfield.model.lastOffset>0)return false;
  mmBkGo(mmBk.at?mmBk.at-1:1);return true;
}

function mmBkDraw(){
  const up=mmBox.querySelector('#mmUp'),dn=mmBox.querySelector('#mmDn'),add=mmBox.querySelector('#mmMore');if(!up||!mlEl)return;
  mmLogTip();
  add.hidden=!(mmBk||/\\begin\{/.test(mlEl.getValue('latex')));
  [[up,mmBk?mmBk.list.slice(0,mmBk.at):[],0],[dn,mmBk?mmBk.list.slice(mmBk.at+1):[],mmBk?mmBk.at+1:0]].forEach(([box,list,from])=>{
    const key=from+'\n'+list.join('\n');box.hidden=!list.length;if(box.dataset.k===key)return;box.dataset.k=key;
    box.replaceChildren(...list.map((x,i)=>{
      const b=h('button',{type:'button',title:'點一下修改這一組','aria-label':'修改第 '+(from+i+1)+' 組式子',onmousedown:e=>e.preventDefault(),onclick:()=>mmBkGo(from+i)},x);
      try{if(window.MathJax&&MathJax.tex2svgPromise)MathJax.tex2svgPromise(x,{display:true}).then(n=>{b.replaceChildren(n);if(box===up)box.scrollTop=box.scrollHeight;}).catch(()=>{});}catch(e){}
      return b;
    }));
  });
}

function mmFill(s){
  const q=mmSpread(mmStyIn(s)),a=mmBkIn(q.s);mmBk=null;if(!a){mmFill1(s);return;}
  let fix=false;const list=a.map(x=>{if(mmFill1(x))fix=true;return mmCur();});
  mmBk={list,at:a.length-1,src:fix?'':s,was:list.join('\n'),ring:q.ring};
}

function mmFill1(s){
  mmSame='';let fix=false;const q=mmSpread(mmStyIn(s));mmRing=q.ring;
  try{
    mlEl.setValue(mlToField(mmColUp(mmTagIn(q.s))));fix=mmFracFix();mmSame=mlClean(mlEl.getValue('latex'));
    const L=mmLines(),w=L&&L.alone&&L.env.rows[L.env.rows.length-1];
    if(w)mlEl.position=L.m.offsetOf((w.filter(c=>!mmVoid(c)).pop()||w[0]).slice(-1)[0]);
  }catch(e){}
  return fix;
}

function mmSetVal(s){mmSlash=null;mmAl=null;mmPick=null;const d=mmDraftEl();if(d)d.value=s;if(mlEl)mmFill(s);else mmTagIn(s);}

function mmClearVal(){mmPerm=null;mmSlash=null;mmLine=false;mmAl={m:'eq'};mmAlK=0;mmPick=null;mmTag=null;mmBk=null;mmRing=[];const d=mmDraftEl();if(d)d.value='';if(mlEl){try{mlEl.setValue('');}catch(e){}}}

function mmFocus(){if(mlMode==='visual'&&mlEl)mlEl.focus();else{const d=mmDraftEl();if(d)d.focus();}}

function mmSetMode(m,auto){
  if(m==='visual'&&mlState==='ready'&&!mlEl)mmBuildML();
  if(m==='visual'&&mlState!=='ready'){
    mmMsg('視覺輸入載入中…');
    mmLoadML().then(()=>{mmBuildML();mmSetMode('visual',auto);mmMsg('視覺輸入已就緒：點符號，或直接在方框裡打字（x^2、1/3 會自動排好）。');}).catch(()=>{mmMsg('視覺輸入載入失敗（需要連網），已維持 LaTeX 文字輸入。',true);mmSetMode('text',true);});
    return;
  }
  const d=mmDraftEl();
  if(m==='visual'&&mlEl){mmSlash=null;mmAl=null;mmFill(d.value);}
  else if(m==='text'&&mlEl&&mlMode==='visual'){d.value=mmGet();}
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
  mmBox.querySelectorAll('.mm-vc,.mm-lx,.mm-calc').forEach(x=>{x.hidden=!vis;});if(!vis)for(const q of ['#mmAl','#mmTg','#mmTgs'])mmBox.querySelector(q).hidden=true;if(vis)mmBox.querySelector('#mmErr').hidden=true;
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

// © math.epi
const mmIsPrime=a=>!!a&&/^\\(?:double)?prime$/.test(a.command||'');

const mmSupOf=a=>a&&a.type!=='first'&&a.superscript?a.superscript.filter(x=>x.type!=='first'):[];

function mmPrimeSup(mf){
  try{
    if(!mf.selectionIsCollapsed)return false;
    const m=mf._mathfield.model,a=m.at(mf.position),n=a.rightSibling;
    const w=mmSupOf(a).length?mmSupOf(a):n&&n.type==='subsup'?mmSupOf(n):[];
    if(!mmIsPrime(w[0]))return false;
    mf.position=m.offsetOf(w[w.length-1]);return true;
  }catch(e){return false;}
}

function mmPrimeKey(mf,e){
  if(e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey||mf.mode!=='math'||!mf.selectionIsCollapsed)return false;
  if(e.key==='^')return mmPrimeSup(mf);
  if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!e.shiftKey)try{

    const m=mf._mathfield.model,right=e.key==='ArrowRight',a=m.at(mf.position+(right?1:-1)),g=a&&a.parentBranch==='superscript'&&a.parent,w=mmSupOf(g);
    if(!w.length||!w.every(mmIsPrime))return false;
    mf.position=right?m.offsetOf(g):m.offsetOf(g.superscript[0])-1;return true;
  }catch(err){return false;}
  if(e.key!=="'"&&e.key!=='Backspace')return false;
  try{
    const m=mf._mathfield.model,ins=t=>mf.insert(t,{format:'latex',selectionMode:'after'});let a=m.at(mf.position);
    if(e.key==="'"){
      mf._mathfield.flushInlineShortcutBuffer();

      if(a.parentBranch==='superscript'&&(a.type==='first'||mmIsPrime(a))){ins('\\prime');return true;}
      const n=a.rightSibling;if(!mmSupOf(a).length&&n&&n.type==='subsup')a=n;
      const w=mmSupOf(a);
      if(w.length)mf.position=m.offsetOf(w[w.length-1]);
      else{mf.position=m.offsetOf(a);mf.executeCommand('moveToSuperscript');if(m.at(mf.position).parentBranch!=='superscript')return true;}
      ins('\\prime');
      mf.position=m.offsetOf(m.at(mf.position).parent);return true;
    }

    const w=mmSupOf(a),p=w[w.length-1];if(!mmIsPrime(p))return false;
    const at=m.offsetOf(p);
    if(p.command==='\\doubleprime'||w.length>1){
      mf.selection={ranges:[[at-1,at]]};
      if(p.command==='\\doubleprime')ins('\\prime');else mf.executeCommand('deleteBackward');
      mf.position=m.offsetOf(m.at(mf.position).parent);return true;
    }
    if(a.type!=='subsup')return false;
    const b=a.subscript,sub=b&&b.length>1?mf.getValue({ranges:[[m.offsetOf(b[0]),m.offsetOf(b[b.length-1])]]},'latex'):'';
    mf.selection={ranges:[[m.offsetOf(a.leftSibling),m.offsetOf(a)]]};
    if(sub)ins('_{'+sub+'}');else mf.executeCommand('deleteBackward');
    return true;
  }catch(err){return false;}
}

let mmLogG=false;
let mmLogT=0;

function mmLogKey(mf,e){
  const was=mmLogG;if(/^(?:Shift|Control|Alt|Meta|CapsLock)$/.test(e.key))return false;
  mmLogG=e.key==='g';
  mmLogT=mmLogG?1:mmLogT===1&&/^(?:[0-9]|Backspace)$/.test(e.key)?1:0;

  if(e.key==='Backspace'&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&mf.selectionIsCollapsed)try{
    const m=mf._mathfield.model,a=m.at(mf.position);
    if(a.type!=='first'&&a.parentBranch==='subscript'&&a.parent.command==='\\log'){
      const g=a.parent,one=a.leftSibling.type==='first'&&a.isLastSibling&&!g.superscript;
      mf.selection={ranges:[one?[m.offsetOf(g.leftSibling),m.offsetOf(g)]:[m.offsetOf(a.leftSibling),mf.position]]};
      if(one){mf.insert('\\log',{format:'latex',selectionMode:'after'});mmLogG=true;}else mf.executeCommand('deleteBackward');
      return true;
    }
  }catch(err){}
  if(!was||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||!mf.selectionIsCollapsed)return false;
  try{
    const a=mf._mathfield.model.at(mf.position);if(a.command!=='\\log'||(a.rightSibling&&a.rightSibling.type==='subsup'))return false;
    if(e.code==='Space'){mmLogT=2;return true;}
    if(/^[0-9]$/.test(e.key))mf.executeCommand('moveToSubscript');
  }catch(err){}
  return false;
}

function mmLogTip(){
  const box=mmBox&&mmBox.querySelector('#mmLogTip');if(!box||!mlEl)return;
  let k=0;
  if(mmLogT)try{
    const a=mlEl._mathfield.model.at(mlEl.position);
    if(a.command==='\\log'?!(a.rightSibling&&a.rightSibling.type==='subsup'):mmLogT===1&&a.parentBranch==='subscript'&&a.parent.command==='\\log')k=mmLogT;
  }catch(e){}
  if(box.dataset.k===String(k))return;box.dataset.k=k;box.hidden=!k;if(!k)return;
  const key=t=>h('kbd',{},t),log=(b,x)=>h('i',{},'log',b?h('sub',{},b):'',x?' '+x:'');
  box.replaceChildren(...(k===2?[h('b',{},'現在輸入的數字就是真數'),h('div',{},'例如 ',key('100'),' → ',log('','100'))]:
    [h('b',{},'要打真數：先按空白鍵，再打數字'),h('div',{},key('log'),key('空白鍵'),key('100'),' → ',log('','100')),
     h('small',{},'直接打數字是底數：',log('8',''),'，打完按 → 再打真數。底數是字母時先打 _')]));
  box.classList.remove('s');if(mlEl.clientHeight<70)box.classList.add('s');
  mmSee();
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
    if(st.s)mf.selection=st.s;else mf.position=st.p;
    mf.insert(MM_SLASH2,{format:'latex',selectionMode:'after'});
    return true;
  }
  if(mf.selectionIsCollapsed)mmSlash={v,p:mf.position};
  else if(/^\\placeholder\{\}$/.test(mf.getValue(mf.selection,'latex')))mmSlash={v,p:mf.position,s:mf.selection};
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
    mmCalcRes=out.replace(/\\frac(?![A-Za-z])/g,'\\dfrac');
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

let mmLine=false;
const mmSupAuto=()=>{try{return localStorage.getItem(MEC.store+'supauto')==='on';}catch(e){return false;}};

// © math.epi
let mmSeeT=0,mmSeeM=40;

function mmSee(){
  if(mmSeeT||!mlEl)return;

  mmSeeT=requestAnimationFrame(()=>{mmSeeT=requestAnimationFrame(()=>{mmSeeT=0;try{mmSeeNow();}catch(e){}});});
}

function mmSeeFresh(){try{mlEl._mathfield.atomBoundsCache.clear();}catch(e){}}

function mmSeeNow(){
  mmSeeFresh();
  const mf=mlEl,v=mf&&mf.getBoundingClientRect();if(!v||!v.width||mlMode!=='visual')return;
  const c=mf.shadowRoot.querySelector('.ML__composition,.ML__caret,.ML__text-caret,.ML__latex-caret'),
    b=c?c.getBoundingClientRect():(mf.getElementInfo(mf.position)||{}).bounds;
  if(!b)return;

  const l=Math.max(b.left,b.right-30),mx=Math.min(mmSeeM,v.width/4),my=Math.min(mmSeeM,12,Math.max(0,(v.height-b.height)/2));
  const go=(a,z,lo,hi)=>a<lo?a-lo:z>hi?Math.min(z-hi,a-lo):0;
  const dx=go(l,b.right,v.left+mx,v.left+mf.clientWidth-mx),dy=go(b.top,b.bottom,v.top+my,v.top+mf.clientHeight-my);
  if(dx||dy)mf.scrollBy({left:dx,top:dy,behavior:'instant'});
}

function mmBuildML(){
  if(mlEl||!mmBox||mlState!=='ready')return;
  const wrap=mmBox.querySelector('#mmVisWrap');
  const mf=document.createElement('math-field');
  mf.id='mmVis';mf.setAttribute('math-virtual-keyboard-policy','manual');mf.setAttribute('aria-label','公式輸入框');
  mf.addEventListener('paste',e=>mmPaste(mf,e),true);
  mf.addEventListener('input',()=>{mmPrev();mmLogTip();mmSee();});mf.addEventListener('selection-change',()=>{mmMatrix();mmLogTip();mmSee();});
  mf.addEventListener('compositionupdate',mmSee);mf.addEventListener('keydown',()=>{mmSeeM=40;},true);
  mf.addEventListener('keydown',e=>{
    if(mmLogKey(mf,e)){e.preventDefault();e.stopPropagation();mmPrev();mmLogTip();return;}
    if(mmPrimeKey(mf,e)){e.preventDefault();e.stopPropagation();mmSlash=null;mmPrev();return;}
    if(mmSlashPar(mf,e)){e.preventDefault();e.stopPropagation();mmPrev();mmMsg('已加到公式：平行（斜線）。');return;}

    if(e.key==='Enter'&&(e.isComposing||e.keyCode===229||(mf.mode==='latex'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)))return;
    if(e.key==='Enter'){
      if(e.ctrlKey||e.metaKey){e.preventDefault();e.stopPropagation();mmCommit(true);}
      else if(e.altKey){e.preventDefault();e.stopPropagation();mmCommit(false);}
      else{e.preventDefault();e.stopPropagation();mmPerm=null;mmNewLine();mmPrev();}
    }else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(mmColHide()||mmPickEnd())return;closeMM();if(lastTa&&document.contains(lastTa))lastTa.focus();}
    else if(mmPerm&&e.key==='Tab'&&!e.shiftKey&&mmPerm.step===1){e.preventDefault();e.stopPropagation();mf.executeCommand('moveToPreviousPlaceholder');mmPerm.step=2;}
    else if(mmPerm&&(e.key==='Tab'||e.key==='ArrowRight')&&!e.shiftKey&&mmPerm.step===2){e.preventDefault();e.stopPropagation();mf.position=Math.max(0,mf.lastOffset-mmPerm.tail);mmPerm=null;}
    else if(mf.mode==='text'&&!e.isComposing&&e.keyCode!==229&&!e.shiftKey&&(e.key==='Tab'||(e.key==='ArrowRight'&&mf.position===mf.lastOffset))){e.preventDefault();e.stopPropagation();mf.executeCommand(['switchMode','math']);}
    else if((e.key==='ArrowUp'||e.key==='ArrowDown')&&!e.shiftKey&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&mmScriptGo(e.key==='ArrowUp')){e.preventDefault();e.stopPropagation();}
    else if(e.key==='Backspace'&&!e.isComposing&&(mmBkBack()||mmLineBack())){e.preventDefault();e.stopPropagation();mmPrev();}
    else if(e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&e.keyCode!==229){if(mmPick){mmPick=null;mmAlBar();}mmToRel(e.key);}
    else if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key))mmAl=null;
    else if(mmSpaceAdds(mf,e)){e.preventDefault();e.stopPropagation();mf.insert('\\;',{format:'latex',selectionMode:'after'});mmPrev();}
  },true);
  let blank=null;
  mf.addEventListener('pointerdown',e=>{
    mmSeeM=0;mmLogG=false;mmLogT=0;mmLogTip();mmPerm=null;blank=null;if(mmPickAt(e)){e.preventDefault();e.stopImmediatePropagation();return;}
    if(e.button===0&&!e.shiftKey)blank={x:e.clientX,y:e.clientY,to:mmBlankAt(e)};
  },true);

  mf.addEventListener('click',e=>{const k=blank;blank=null;if(k&&k.to>=0&&e.detail<2&&Math.hypot(e.clientX-k.x,e.clientY-k.y)<5)mf.position=k.to;});

  mf.addEventListener('focusout',()=>{if(mmPick){mmPick=null;mmAlBar();}});
  mf.addEventListener('scroll',()=>{mmSeeFresh();mmAlBar();});
  mmBox.addEventListener('pointerdown',e=>{mmSlash=null;if(!mf.contains(e.target))mmSeeM=40;},true);
  wrap.querySelector('#mmUp').after(mf);mlEl=mf;mlNpar(mf);mlKeepRow(mf);mlBigFrac(mf);mlBold(mf);mlColNext(mf);mmZoomApply();
  if(window.ResizeObserver)new ResizeObserver(mmSee).observe(mf);

  // © math.epi
  mmVkApply();
  mf.addEventListener('focusin',()=>{if(mmVk())mmVkShow(true);});

  try{mf.smartSuperscript=mmSupAuto();}catch(e){}
  try{mf.menuItems=[];}catch(e){}

  try{mf.inlineShortcuts=Object.fromEntries(Object.entries(mf.inlineShortcuts).filter(([k])=>!/^!?[A-Z]{2,}$/.test(k)&&!MM_SC_OFF.includes(k)));mf.inlineShortcuts={...mf.inlineShortcuts,frac:'\\dfrac{#?}{#?}',log:'\\log',"''":"^{\\prime\\prime}"};}catch(e){}
}

// © math.epi
const IME_ZH=/[\u3000-\u303F\u3100-\u312F\u31A0-\u31BF\u3400-\u9FFF\uF900-\uFAFF\uFF00-\uFFEFˊˇˋ˙]/;
let mmImeEl=null,mmImeAt=null,mmImeT=0;

let mmImeTx=false;

function mmImeHide(){clearTimeout(mmImeT);if(mmImeEl)mmImeEl.remove();mmImeEl=mmImeAt=null;}

function mmInText(v,pos){
  const re=/\\(?:text[a-z]*|mbox|hbox)\s*\{/g;let m;
  while((m=re.exec(v))&&re.lastIndex<=pos){
    let d=1,k=re.lastIndex;
    for(;k<v.length&&d;k++){if(v[k]==='\\')k++;else if(v[k]==='{')d++;else if(v[k]==='}')d--;}
    if(d||pos<k)return true;
  }
  return false;
}

function mmImePlace(){
  if(!mmImeEl)return;
  const r=mmImeAt.getBoundingClientRect(),w=mmImeEl.offsetWidth,t=mmImeEl.offsetHeight;
  mmImeEl.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+'px';
  mmImeEl.style.top=(r.top-t-6>=4?r.top-t-6:Math.max(4,Math.min(innerHeight-t-8,r.bottom+44)))+'px';
}

function mmImeOn(e){
  const el=e.target,d=e.data;
  if(!e.isTrusted||typeof d!=='string'||!d||(el!==mlEl&&el.id!=='mmDraft'))return;
  if(el===mlEl&&e.type==='input'&&!e.isComposing&&!IME_ZH.test(d))mmImeTx=false;
  const text=el===mlEl?el.mode==='text'||mmImeTx:mmInText(el.value,el.selectionStart);
  if(!MEC.imeHint||text||document.getElementById('imeTip')){mmImeHide();return;}
  if(!IME_ZH.test(d)){if(e.type==='input'&&!e.isComposing)mmImeHide();return;}
  if(e.type==='input'&&(d.length>1||e.inputType==='insertFromPaste'))return;
  clearTimeout(mmImeT);mmImeT=setTimeout(mmImeHide,6000);
  if(mmImeEl&&mmImeAt===el)return;
  mmImeHide();mmImeAt=el;mmImeT=setTimeout(mmImeHide,6000);
  mmImeEl=h('div',{id:'mmImeTip',class:'mm-ime'+(mmBox.classList.contains('mm-dark')?' mm-dark':''),role:'status'},h('b',{},'目前是中文輸入法'),
    h('span',{},'這裡要打英文、數字，請'+(IS_MAC?'按 Control＋空白鍵，或「中／英」鍵切換':'按 Shift 切換')));
  document.body.append(mmImeEl);mmImePlace();
}

function mmImeInit(){
  for(const t of ['compositionupdate','input'])mmBox.addEventListener(t,mmImeOn,true);
  for(const t of ['mode-change','compositionstart'])mmBox.addEventListener(t,()=>{if(mlEl&&mlEl.mode==='text'){mmImeTx=true;mmImeHide();}},true);
  mmBox.addEventListener('pointerdown',()=>{mmImeTx=false;},true);
  mmBox.addEventListener('keydown',e=>{if(!e.isComposing&&e.keyCode!==229&&/^(Arrow|Tab|Enter|Home|End)/.test(e.key))mmImeTx=false;},true);
  mmBox.addEventListener('focusout',mmImeHide,true);
  window.addEventListener('scroll',mmImePlace,true);window.addEventListener('resize',mmImePlace);
}

// © math.epi
document.addEventListener('selectionchange',()=>{
  if(!mlEl||document.activeElement!==mlEl)return;
  const s=getSelection();
  if(s&&!s.isCollapsed&&/^(\s*\\placeholder(\[[^\]]*\])?\{[^{}]*\})+\s*$/.test(String(s)))s.collapseToEnd();
});

// © math.epi
const MM_REL=/^(?:[=<>≠≤≥≈≡∼≅]|\\(?:ne|neq|lt|gt|le|leq|leqslant|ge|geq|geqslant|approx|equiv|sim|simeq|cong|fallingdotseq|doteq)(?![A-Za-z]))\s*$/;

const mmPart=(a,b)=>a<b?mlEl.getValue({ranges:[[a,b]]},'latex').trim():'';

// © math.epi
let mmAl={m:'eq'},mmPick=null,mmAlK=0;
const mmLineEnv=/^(?:aligned|align\*?|split|gathered|gather\*?)$/;

const mmIsLines=t=>t.type==='array'&&(mmLineEnv.test(t.environmentName)||(t.environmentName==='cases'&&t.rows.every(w=>w.length===1)));
const mmBrace=t=>!!t&&t.type==='leftright'&&/^(?:\\\{|\\lbrace|\{)$/.test(t.leftDelim)&&t.rightDelim==='.'&&!!t.body&&t.body.length===2&&mmIsLines(t.body[1]);
const mmVoid=c=>!c||c.every(t=>t.type==='first'||t.type==='placeholder');

function mmLines(inner){
  const m=mlEl._mathfield.model;let a=m.at(mlEl.position),env=null,cell=null;
  if(inner){const e=m.parentEnvironment;if(e&&!mmIsLines(e)&&e.environmentName!=='lines')return null;}
  for(let t=a;t;t=t.parent)if(t.parent&&mmIsLines(t.parent)&&Array.isArray(t.parentBranch)){env=t.parent;cell=t.parentBranch;break;}
  if(!env){

    const all=m.root.body.filter(t=>mmIsLines(t)||mmBrace(t));env=all.find(t=>t===a)||(all.length===1&&!inner?all[0]:null);
    if(!env)return null;if(env.type==='leftright')env=env.body[1];
  }
  if(env.rows.some(w=>w.length>2))return null;
  const span=c=>c?[m.offsetOf(c[0]),m.offsetOf(c[c.length-1])]:null;
  const rows=env.rows.map(w=>w.filter(c=>!mmVoid(c)).map(span));
  const kind=env.environmentName==='cases'?1:mmBrace(env.parent)?2:0,out=kind===2?env.parent:env;
  const gap=kind?(/\\\\(\[[^\]]*\])/.exec(mmPart(m.offsetOf(out.leftSibling),m.offsetOf(out)))||['',''])[1].replace(' ',''):'';
  return {m,env,out,kind,gap,rows,both:env.rows.map(w=>[...(kind===1?[null]:[]),...w.map(c=>mmVoid(c)?null:span(c))]),row:cell?cell[0]:env.rows.length-1,alone:out.parent===m.root&&m.root.body.length===2};
}

const mmSegTex=seg=>seg.map(x=>mmPart(x[0],x[1])).filter(Boolean).join(' ');

function mmSegAtoms(seg){
  const m=mlEl._mathfield.model,out=[];
  for(const [f,t] of seg){
    const up=m.at(f).parent,first=m.at(f).parentBranch;let at=f;
    for(let i=f+1;i<=t;i++){
      const a=m.at(i);if(a.parent!==up||(Array.isArray(first)&&String(a.parentBranch)!==String(first)))continue;
      if(a.type!=='subsup')out.push({at,to:i,key:mmPeel(mmStyIn(mmPart(at,i))).s});
      at=i;
    }
  }
  return out;
}

function mmSegCut(seg,p){
  const a=[],b=[];for(const [f,t] of seg){if(t<=p)a.push([f,t]);else if(f>=p)b.push([f,t]);else{a.push([f,p]);b.push([p,t]);}}
  return [a,b];
}

function mmAnchor(seg){
  const all=mmSegAtoms(seg),rel=all.find(x=>MM_REL.test(x.key));
  if(mmAl.m!=='pick')return rel||null;
  const same=all.filter(x=>x.key===mmAl.key);
  return same[Math.min(mmAl.n,same.length-1)]||null;
}

function mmSplit(seg,i,miss){
  const all=mmSegTex(seg);if(!all)return ['',''];
  if(mmAl.m==='left')return ['',all];
  if(mmAl.m==='right'||mmAl.m==='center')return [all,''];
  let k=mmAnchor(seg);
  if(!k&&mmAl.m==='pick'){if(miss)miss.push(i+1);k=mmSegAtoms(seg).find(x=>MM_REL.test(x.key));if(!k)return ['',all];}
  if(k){const [a,b]=mmSegCut(seg,k.at);return [mmSegTex(a),mmSegTex(b)];}

  return i&&/^(?:[-+]|\\(?:pm|mp|times|cdot|div)(?![A-Za-z]))/.test(all.replace(/^(?:\\(?:textcolor\{[^{}]*\}|bm|boldsymbol)\{)+/,''))?['',all]:[all,''];
}

function mmKeep(L,i){
  const c=L.both[i];
  return c.length===2&&c[0]&&c[1]&&(mmAl.m==='eq'||mmAl.m==='pick')?[mmPart(...c[0]),mmPart(...c[1])]:mmSplit(L.rows[i],i);
}

function mmAlRead(){
  const L=mmLines();if(mmAl&&(!L||L.kind===mmAlK))return;
  mmAl={m:'eq'};mmAlK=L?L.kind:0;if(!L)return;
  if(L.kind===1){mmAl={m:'left'};return;}
  if(/^gather/.test(L.env.environmentName)){mmAl={m:'center'};return;}
  const on=L.both.filter(c=>c[0]||c[1]);if(!on.length)return;
  if(on.every(c=>!c[0])){mmAl={m:'left'};return;}
  if(on.every(c=>!c[1])){mmAl={m:'right'};return;}
  const heads=on.filter(c=>c[1]).map(c=>mmSegAtoms([c[1]])[0]),k=heads.find(x=>x&&!MM_REL.test(x.key));
  if(k){
    const c=on.find(c=>c[1]&&mmSegAtoms([c[1]])[0].key===k.key);
    mmAl={m:'pick',key:k.key,n:c[0]?mmSegAtoms([c[0]]).filter(x=>x.key===k.key).length:0};
  }
}

function mmPut2(L,rows,go,end){
  const sys=!!L&&L.kind>0,cs=sys&&mmAl.m==='left',one=cs||mmAl.m==='center',ph='\\placeholder{}',env=cs?'cases':one?'gathered':'aligned';
  mmAlK=cs?1:sys?2:0;

  const gap=cs?(L.kind===2&&L.gap==='[4pt]'?'':L.gap):(L&&L.gap)||'[4pt]';
  const tex=(mmAlK===2?'\\left\\{':'')+'\\begin{'+env+'}'+rows.map((r,i)=>{
    let [a,b]=r;
    if(one)return [a,b].filter(Boolean).join(' ')||ph;
    if(!a&&!b){if(mmAl.m==='left')b=ph;else a=ph;}
    return a+' & '+b;
  }).join('\\\\'+gap+' ')+'\\end{'+env+'}'+(mmAlK===2?'\\right.':''),out=/\\(?:textcolor|bm|boldsymbol)(?![A-Za-z])/.test(tex)?mmColUp(mmStyIn(tex)):tex;
  const m=mlEl._mathfield.model;let e;
  if(!L||L.alone)mlEl.setValue(out,{selectionMode:'after'});
  else{
    const from=m.offsetOf(L.out.leftSibling);mlEl.selection={ranges:[[from,m.offsetOf(L.out)]]};
    mlEl.insert(out,{format:'latex',selectionMode:'after'});e=m.at(from).rightSibling;
  }
  if(!L||L.alone)e=m.root.body[1];
  if(e&&e.type==='leftright')e=e.body[1];if(!e||!e.rows)return;
  const w=e.rows[Math.max(0,Math.min(go,e.rows.length-1))],full=w.filter(c=>c.length>1),c=full[end?full.length-1:0]||w[0],f=m.offsetOf(c[0]),t=m.offsetOf(c[c.length-1]);
  if(mmVoid(c)&&t>f)mlEl.selection={ranges:[[f,t]]};else mlEl.position=end?t:f;
}

function mmNewLine(){
  try{
    mmPick=null;mmAlRead();
    const m=mlEl._mathfield.model,near=m.parentEnvironment,L=mmLines(true);
    if(!L&&near&&near.environmentName!=='lines'){mlEl.executeCommand('addRowAfter');return;}

    const up=L?L.out:m.root;let a=m.at(mlEl.position),p=mlEl.position;
    if(L&&(a===L.env||a===L.out))p=(L.rows[L.row].slice(-1)[0]||[0,p])[1];
    else{while(a.parent&&a.parent!==up)a=a.parent;p=m.offsetOf(a);}
    const seg=L?L.rows[L.row]:[[0,mlEl.lastOffset]],row=L?L.row:0;
    if(!mmSegTex(seg))return;
    if(L&&!mmSegTex(mmSegCut(seg,p)[1])&&L.rows[row+1]&&!L.rows[row+1].length){
      const c=L.env.rows[row+1][0],f=m.offsetOf(c[0]),t=m.offsetOf(c[c.length-1]);if(t>f)mlEl.selection={ranges:[[f,t]]};else mlEl.position=f;
      return;
    }
    const [x,y]=mmSegCut(seg,p),rows=L?L.rows.map((_,i)=>mmKeep(L,i)):[];
    if(!L||mmSegTex(y))rows[row]=mmSplit(x,row);

    if(L&&mmSegTex(y)&&L.both[row][0]&&L.both[row][1]&&p>L.both[row][1][0])rows[row]=[mmPart(...L.both[row][0]),mmPart(L.both[row][1][0],p)];
    rows.splice(row+1,0,mmSplit(y,row+1));
    const col=mmColOf(L&&(a===L.env||a===L.out)?m.at(p):m.at(mlEl.position));
    mmTagMove(row+1,1);mmPut2(L,rows,row+1);if(!L)mmLine=true;
    mmNextSty=col&&!mmSegTex(y)?{at:mlEl.position,n:mlEl.lastOffset,c:col}:null;
    mmMsg(mmAl.m==='eq'?'已換行。這一行可以直接從「＝」開始打；空白行按 Backspace 會刪掉。':'已換行。空白行按 Backspace 會刪掉。');
  }catch(e){mmMsg('這裡沒辦法換行，請改用「矩陣」分類的「多行對齊」。',true);}
}

function mmToRel(sym){
  const k=mmNextSty;mmNextSty=null;if(k&&k.at===mlEl.position&&k.n===mlEl.lastOffset){mmNextCol=k.c;setTimeout(()=>{mmNextCol='';},0);}
  try{
    mmAlRead();if(mmAl.m==='pick'?mmAl.key!==sym||mmAl.n>0:mmAl.m!=='eq'||!MM_REL.test(sym))return;
    const L=mmLines(true);if(!L||L.env.rows[L.row].length!==2)return;
    const m=L.m,a=m.at(mlEl.position),[c0,c1]=L.env.rows[L.row];
    if(a.parent!==L.env||a.parentBranch[1]!==0||!mmVoid(c1))return;
    if(mmVoid(c0)){if(c0.length>1){mlEl.selection={ranges:[[m.offsetOf(c0[0]),m.offsetOf(c0[c0.length-1])]]};mlEl.executeCommand('deleteBackward');}}
    else if(mlEl.position!==L.both[L.row][0][1]||mmAnchor([L.both[L.row][0]]))return;
    const N=L.env.rows[L.row][1],f=m.offsetOf(N[0]),t=m.offsetOf(N[N.length-1]);
    if(t>f)mlEl.selection={ranges:[[f,t]]};else mlEl.position=f;
  }catch(e){}
}

function mmLineBack(){
  try{
    const L=mmLines(true);if(!L)return mmRowBack();
    if(L.rows[L.row].length||L.rows.length<2||(L.row===0&&!L.rows.some(r=>r.length)))return false;
    mmAlRead();const rows=L.rows.map((_,i)=>mmKeep(L,i));rows.splice(L.row,1);mmTagMove(L.row,-1);
    if(rows.length===1&&L.alone&&!L.kind){mlEl.setValue(rows[0].filter(Boolean).join(' '));mlEl.position=mlEl.lastOffset;mmLine=false;mmAl={m:'eq'};return true;}
    mmPut2(L,rows,Math.max(0,L.row-1),L.row>0);return true;
  }catch(e){return false;}
}

function mmRowBack(){
  const m=mlEl._mathfield.model;if(!mlEl.selectionIsCollapsed&&m.at(mlEl.position).type!=='placeholder')return false;
  let t=m.at(mlEl.position);while(t&&!(t.parent&&t.parent.type==='array'&&Array.isArray(t.parentBranch)))t=t.parent;
  if(!t||t.parent.environmentName==='lines')return false;
  const env=t.parent,r=t.parentBranch[0],full=w=>w.some(c=>!mmVoid(c));
  if(full(env.rows[r])||!env.rows.some(full))return false;
  mlEl.executeCommand('removeRow');
  const w=env.rows[Math.max(0,r-1)],c=r?w[w.length-1]:w[0];mlEl.position=m.offsetOf(r?c[c.length-1]:c[0]);
  return true;
}

function mmAlSafe(run){
  const was=mlEl.getValue('latex'),pos=mlEl.position,al=mmAl,kind=mmAlK;

  const bare=s=>s.replace(/\\(?:begin|end)\{(?:aligned|align\*?|split|gathered|gather\*?|cases)\}|\\left\\(?:\{|lbrace)|\\right\.|\\placeholder\{\}|\\\\(?:\[[^\]]*\])?|\\textcolor\{[^{}]*\}|\\(?:bm|boldsymbol)(?![A-Za-z])|[{}&\s]/g,'');
  let ok=false;try{run();ok=bare(mlEl.getValue('latex'))===bare(was);}catch(e){}
  if(!ok){
    mmPick=null;mmAl=al;mmAlK=kind;
    try{mlEl.setValue(was);mlEl.position=Math.min(pos,mlEl.lastOffset);}catch(e){}
    mmMsg('這裡沒辦法這樣對齊，已還原成原本的式子，可以繼續打字。',true);
  }
  mmPrev();return ok;
}

function mmAlSet(k){
  if(!mlEl)return;mlEl.focus();
  const was=mmPick;mmPick=null;
  if(k==='pick'){
    if(!was){mmPick=true;mmMsg('點要對齊的符號，按 Esc 取消。');}
    else mmMsg('已取消指定位置。');
    mmAlBar();return;
  }
  const L=mmLines();if(!L)return;
  if(!mmAlSafe(()=>{mmAl={m:k};mmPut2(L,L.rows.map((x,i)=>mmSplit(x,i)),L.row,true);}))return;
  mmMsg({eq:'已對齊等號（<、≤ 也算）。',left:'已對齊每一行的開頭。',center:'每一行都置中。',right:'每一行都靠右。'}[k]);
}

function mmPickEnd(){
  if(!mmPick)return false;
  mmPick=null;mmAlBar();mmMsg('已取消指定位置。');return true;
}

function mmPickAt(e){
  if(!mmPick)return false;
  try{
    const L=mmLines();if(!L){mmPick=null;return false;}
    let hit=null,best=1e9;
    L.rows.forEach((seg,i)=>mmSegAtoms(seg).forEach(x=>{
      const b=(mlEl.getElementInfo(x.to)||{}).bounds;if(!b)return;
      const dx=Math.max(b.left-e.clientX,0,e.clientX-b.right),dy=Math.max(b.top-e.clientY,0,e.clientY-b.bottom),d=dx+dy*3;
      if(d<best){best=d;hit={i,x};}
    }));

    if(!hit||best>40){mmPickEnd();return false;}
    const cut=()=>{const [a,b]=mmSegCut(L.rows[hit.i],hit.x.at);return [mmSegTex(a),mmSegTex(b)];},miss=[];let rows;
    mmAlRead();mmPick=null;
    const one=mmAl.m==='pick'&&(hit.x.key===mmAl.key||!mmSegAtoms(L.rows[hit.i]).some(x=>x.key===mmAl.key));
    if(!mmAlSafe(()=>{
    if(one)rows=L.both.map((c,i)=>i===hit.i?cut():[c[0]?mmPart(...c[0]):'',c[1]?mmPart(...c[1]):'']);
    else{
      mmAl={m:'pick',key:hit.x.key,n:mmSegAtoms(L.rows[hit.i]).filter(x=>x.key===hit.x.key&&x.at<hit.x.at).length};
      rows=L.rows.map((seg,i)=>i===hit.i?cut():mmSplit(seg,i,miss));
    }
    mmPut2(L,rows,hit.i,true);
    }))return true;
    mmMsg(one?'已改這一行的對齊位置，可以繼續打字。':miss.length?'第 '+miss.join('、')+' 行沒有這個符號：再按一次「指定位置」，點那一行要對齊的地方。':'已對齊，可以繼續打字。');
  }catch(err){mmPick=null;mmAlBar();}
  return true;
}

function mmBlankAt(e){
  try{
    const L=mmLines();if(!L||L.rows.length<2)return -1;
    let to=-1,best=1e9;
    L.rows.forEach(seg=>{
      if(!seg.length)return;
      const bs=mmSegAtoms(seg).map(x=>(mlEl.getElementInfo(x.to)||{}).bounds).filter(Boolean);if(!bs.length)return;
      const l=Math.min(...bs.map(b=>b.left)),r=Math.max(...bs.map(b=>b.right)),t=Math.min(...bs.map(b=>b.top)),b=Math.max(...bs.map(b=>b.bottom));
      const dy=Math.max(t-e.clientY,0,e.clientY-b);
      if(dy<best){best=dy;to=e.clientX>r+4?seg[seg.length-1][1]:e.clientX<l-4?seg[0][0]:dy>8?seg[seg.length-1][1]:-1;}
    });
    return to;
  }catch(err){return -1;}
}

// © math.epi
var mmTag=null;
const MM_TAG_ARR='{@{}c@{\\quad}l@{}}',MM_TAG_GAP='\\hspace{10pt}',MM_TAG_DOTS='\\cdots\\cdots';
const mmTagText=(k,n)=>k==='p'||n>20?'('+n+')':String.fromCharCode(0x245F+n);

function mmTagParse(s){
  const m=/^\s*(\\left\s*(?:\\\{|\\lbrace)\s*)?\\begin\{(cases|aligned|alignedat|gathered|array)\}([\s\S]*)\\end\{\2\}\s*(\\right\s*\.)?\s*$/.exec(s);
  if(!m||!!m[1]!==!!m[4])return null;
  let body=m[3];if(m[2]==='array'){if(!body.startsWith(MM_TAG_ARR))return null;body=body.slice(MM_TAG_ARR.length);}
  if(m[2]==='alignedat'){if(!body.startsWith('{2}'))return null;body=body.slice(3);}
  const rows=[['']],seps=[],re=/\\begin\{[^{}]*\}|\\end\{[^{}]*\}|\\\\(?:\s*\[[^\]]*\])?|\\[\s\S]|[\s\S]/g;let d=0,t;
  while((t=re.exec(body))){
    const x=t[0],w=rows[rows.length-1];
    if(!d&&/^\\\\/.test(x)){seps.push(x);rows.push(['']);continue;}
    if(!d&&x==='&'){w.push('');continue;}
    if(x==='{'||x.startsWith('\\begin'))d++;else if(x==='}'||x.startsWith('\\end'))d--;
    if(d<0)return null;
    w[w.length-1]+=x;
  }
  return d?null:{l:m[1]||'',env:m[2],rows:rows.map(r=>r.map(c=>c.trim())),seps,r:m[4]||''};
}

function mmTagList(full){
  let n=mmTag?mmTag.s:1;
  return full.map((f,i)=>mmTag&&f&&!mmTag.off.includes(i)?mmTagText(mmTag.k,n++):'');
}

function mmTagOut(s){
  if(!mmTag)return s;
  const P=mmTagParse(s);if(!P||/^a.*(?:y|at)$/.test(P.env)||P.rows.length<2)return s;
  const n=P.env==='aligned'?2:1;if(P.rows.some(r=>r.length>n))return s;
  const tags=mmTagList(P.rows.map(r=>r.some(Boolean)));if(!tags.some(Boolean))return s;
  const mid=P.env==='gathered',env=mid?'array':n===2?'alignedat':P.env,pre=n===2?MM_TAG_GAP:'';
  const out=P.rows.map((r,i)=>{
    const c=r.slice();while(c.length<n)c.push('');
    if(mid&&c[0])c[0]='\\displaystyle '+c[0];
    if(tags[i])c.push(pre+MM_TAG_DOTS+(tags[i][0]==='('?tags[i]:'\\text{'+tags[i]+'}'));
    return c.join(' & ')+(i<P.seps.length?P.seps[i]+' ':'');
  }).join('');
  return P.l+'\\begin{'+env+'}'+(mid?MM_TAG_ARR:n===2?'{2}':'')+out+'\\end{'+env+'}'+P.r;
}

function mmTagIn(s){
  mmTag=null;const P=mmTagParse(s);if(!P||P.env==='gathered'||P.rows.length<2)return s;
  const at=P.env==='alignedat',n=at||P.env==='aligned'?2:1;let k='',first=0,next=0;const off=[];

  const no=()=>at?P.l+'\\begin{aligned}'+P.rows.map((r,i)=>r.join(' & ')+(i<P.seps.length?P.seps[i]+' ':'')).join('')+'\\end{aligned}'+P.r:s;
  for(let i=0;i<P.rows.length;i++){
    const r=P.rows[i];if(r.length>n+1)return no();
    const c=r[n]||'';if(!c){off.push(i);continue;}
    const m=/^(?:\\hspace\{10pt\}\s*)?\\cdots\s*\\cdots\s*(?:\\text\{([①-⑳])\}|\(([1-9]\d*)\))$/.exec(c);if(!m)return no();
    const v=m[1]?m[1].charCodeAt(0)-0x245F:+m[2];
    if(!first){first=next=v;k=m[1]?'c':'p';}
    if(v!==next||(m[1]?k!=='c':k==='c'&&v<=20))return no();
    next++;
  }
  if(!first)return no();
  mmTag={k,s:first,off};
  const mid=P.env==='array',env=mid?'gathered':at?'aligned':P.env;
  return P.l+'\\begin{'+env+'}'+P.rows.map((r,i)=>{
    const c=r.slice(0,n);while(c.length<n)c.push('');if(mid)c[0]=c[0].replace(/^\\displaystyle\s*/,'');
    return c.join(' & ')+(i<P.seps.length?P.seps[i]+' ':'');
  }).join('')+'\\end{'+env+'}'+P.r;
}

function mmTagMove(at,d){
  if(mmTag)mmTag.off=mmTag.off.filter(i=>d>0||i!==at).map(i=>i>=at?i+d:i);
}

function mmTagSet(k){
  mmTag=k?{k,s:mmTag?mmTag.s:1,off:mmTag?mmTag.off:[]}:null;
  mmPrev();mmFocus();mmMsg(k?'已標式號。點某一行的式號，可以只拿掉那一行；再點一次加回來。':'已拿掉式號。');
}

function mmTagBar(L){
  const bar=mmBox.querySelector('#mmTg'),box=mmBox.querySelector('#mmTgs');if(!bar||!box)return;
  const on=!!L&&L.alone;bar.hidden=!on;box.hidden=!on||!mmTag;
  if(!on)return;
  bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tg===(mmTag?mmTag.k:''))));
  const from=bar.querySelector('label'),num=bar.querySelector('input');
  from.hidden=!mmTag;if(mmTag&&document.activeElement!==num)num.value=mmTag.s;
  if(!mmTag)return;
  requestAnimationFrame(()=>{try{
    const N=mmLines();if(!N||!mmTag){box.hidden=true;return;}
    const o=box.parentNode.getBoundingClientRect(),q=mlEl.getBoundingClientRect(),full=N.rows.map(r=>!!r.length),tags=mmTagList(full);let right=0;
    const ys=N.rows.map(seg=>{
      let t=1e9,b=0;for(const x of mmSegAtoms(seg)){const v=(mlEl.getElementInfo(x.to)||{}).bounds;if(v){t=Math.min(t,v.top);b=Math.max(b,v.bottom);right=Math.max(right,v.right);}}
      return b?(t+b)/2-o.top:null;
    });
    box.replaceChildren(...ys.map((y,i)=>{
      if(y===null||!full[i]||y<q.top-o.top+6||y>q.bottom-o.top-6)return null;
      return h('button',{type:'button',class:tags[i]?'':'off',title:tags[i]?'拿掉這一行的式號':'加回這一行的式號',style:'top:'+y+'px',onmousedown:e=>e.preventDefault(),onclick:()=>{
        mmTag.off=tags[i]?[...mmTag.off,i]:mmTag.off.filter(x=>x!==i);mmPrev();mmFocus();
      }},...(tags[i]?['⋅⋅⋅\u2009⋅⋅⋅\u2009',h('span',tags[i][0]==='('?{}:{style:'font-size:.76em'},tags[i])]:['＋式號']));
    }).filter(Boolean));
    const em=parseFloat(getComputedStyle(mlEl).fontSize)||22;box.style.fontSize=em+'px';
    box.style.left=Math.max(0,Math.min(right-o.left+em*.85,o.width-em*3.5))+'px';
  }catch(e){box.hidden=true;}});
}

function mmAlBar(){
  const bar=mmBox&&mmBox.querySelector('#mmAl'),ln=mmBox&&mmBox.querySelector('#mmAlLn');if(!bar||!ln||!mlEl)return;
  let L=null;try{L=mlMode==='visual'?mmLines():null;}catch(e){}
  const on=!!L&&L.rows.length>1;bar.hidden=!on;mlEl.classList.toggle('mm-picking',on&&!!mmPick);ln.hidden=true;
  if(!on){mmPick=null;mmTagBar(null);return;}
  mmTagBar(L);
  mmAlRead();bar.querySelectorAll('button').forEach(b=>{
    b.setAttribute('aria-pressed',String(b.dataset.al===(mmPick?'pick':mmAl.m)));

    if(b.dataset.al==='pick'){const t=mmPick?'取消指定':'指定位置';if(b.textContent!==t)b.textContent=t;b.classList.toggle('on',!!mmPick);}
  });
  if(mmAl.m==='center')return;
  requestAnimationFrame(()=>{try{
    const N=mmLines();if(!N)return;
    const o=ln.parentNode.getBoundingClientRect(),xs=[];let top=1e9,bot=0;
    N.both.forEach(c=>{
      const a=c[1]?mmSegAtoms([c[1]])[0]:null,z=!a&&c[0]?mmSegAtoms([c[0]]).pop():null,b=(a||z)&&(mlEl.getElementInfo((a||z).to)||{}).bounds;
      for(const q of c)if(q)for(const s of mmSegAtoms([q])){const v=(mlEl.getElementInfo(s.to)||{}).bounds;if(v){top=Math.min(top,v.top);bot=Math.max(bot,v.bottom);}}
      if(b)xs.push(a?b.left:b.right);
    });
    if(!xs.length)return;
    const right=mmAl.m==='right',x=(right?Math.max(...xs)+3:Math.min(...xs)-3)-o.left;if(x<0||x>o.width)return;
    Object.assign(ln.style,{left:x+'px',top:Math.max(0,top-o.top-4)+'px',height:bot-top+8+'px'});ln.hidden=false;
  }catch(e){}});
}
var mmPrevSeq=0;

function mmPrev(){
  if(!mmBox)return;

  const seq=++mmPrevSeq,tint=v=>mmBox.classList.toggle('has-col',/\\(?:textcolor|color)(?![A-Za-z])/.test(v));mmBox.querySelector('#mmErr').hidden=true;
  if(mlMode==='visual'&&mlEl){
    mmFracFix();mmColFix();
    const L=mmBox.querySelector('#mmLx');if(L){const v=mmGet();tint(v);L.textContent=v||'（對應的 LaTeX 會顯示在這裡）';L.title=v;}mmMatrix();
    return;
  }
  const d=mmDraftEl();if(!d)return;
  const pv=mmBox.querySelector('#mmPrev'),er=mmBox.querySelector('#mmErr');
  const v=d.value.trim();er.hidden=true;tint(v);
  if(!v){pv.textContent='（公式預覽會顯示在這裡）';pv.className='mm-pv empty';return;}
  pv.className='mm-pv';
  if(!(window.MathJax&&MathJax.tex2svg)){pv.textContent='數學排版載入中…（'+v+'）';pv.className='mm-pv empty';return;}
  const done=node=>{
    if(seq!==mmPrevSeq)return;
    const bad=node.querySelector('[data-mml-node="merror"],[data-mml-node="mtext"][fill="red"],[data-mjx-error]');
    pv.replaceChildren(node);
    if(bad){er.hidden=false;er.textContent='⚠ 公式可能有錯（紅字處）：請檢查括號是否成對、指令是否寫完整。';}
  };
  const fail=err=>{if(seq!==mmPrevSeq)return;pv.textContent=v;er.hidden=false;er.textContent='⚠ 無法排版這個公式：'+String(err&&err.message||err).slice(0,80);};
  try{
    if(MathJax.tex2svgPromise)MathJax.tex2svgPromise(v,{display:true}).then(done).catch(fail);
    else done(MathJax.tex2svg(v,{display:true}));
  }catch(err){fail(err);}
}

function mmMatrix(){
  mmAlBar();mmBkDraw();
  const c=mmBox&&mmBox.querySelector('.mm-vc');if(!c||!mlEl)return;
  let on=true;

  try{const m=mlEl._mathfield.model;if('parentEnvironment' in m)on=!!m.parentEnvironment;}catch(e){}
  c.classList.toggle('on',on);
}

const MM_ZOOM=[80,100,120,140,170,200,250,300];
let mmZoom=140;try{const z=+localStorage.getItem(MEC.store+'zoom');if(MM_ZOOM.includes(z))mmZoom=z;}catch(e){}

function mmZoomApply(){
  if(!mmBox)return;
  const px=mmZoom/5+'px';if(mlEl)mlEl.style.fontSize=px;
  mmBox.querySelector('#mmPrev').style.fontSize=px;mmBox.querySelector('.mm-zoom small').textContent=mmZoom+'%';mmSee();
}

function mmZoomBy(d){
  mmZoom=MM_ZOOM[Math.max(0,Math.min(MM_ZOOM.length-1,MM_ZOOM.indexOf(mmZoom)+d))];
  try{localStorage.setItem(MEC.store+'zoom',String(mmZoom));}catch(e){}
  mmZoomApply();
}

function mmDraftChanged(){clearTimeout(mmPT);mmPT=setTimeout(mmPrev,80);}

// © math.epi
const MM_SUBSUP={'^{§}':'^{#?}','_{§}':'_{#?}','_{§}^{}':'_{#?}^{#?}'};

function mmHasBase(){
  try{return mlEl.selectionIsCollapsed&&!/^(?:first|mbin|mrel|mopen|mpunct|spacing|space)$/.test(mlEl._mathfield.model.at(mlEl.position).type);}catch(e){return false;}
}

function mmScriptAdd(up){
  if(up&&mmPrimeSup(mlEl))return;
  mlEl.executeCommand(up?'moveToSuperscript':'moveToSubscript');
  let bare=false;try{bare=mlEl._mathfield.model.at(mlEl.position).type==='first';}catch(e){}
  if(bare)mlEl.insert('#?',{format:'latex',selectionMode:'placeholder'});
}

function mmScriptGo(up){
  try{
    const m=mlEl._mathfield.model,a=m.at(mlEl.position),s=a.rightSibling,k=up?'superscript':'subscript';
    if(!mlEl.selectionIsCollapsed&&a.type!=='placeholder')return false;
    if(!s||s.type!=='subsup'||!s.branch(k))return false;
    mlEl.position=m.offsetOf(s.branch(k)[0]);
    if(m.at(mlEl.position+1).type==='placeholder')mlEl.selection={ranges:[[mlEl.position,mlEl.position+1]]};
    return true;
  }catch(e){return false;}
}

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
  if(sub&&mmHasBase()){
    const both=it.t==='_{§}^{}';
    if(both){const at=mlEl.position;mmScriptAdd(true);mlEl.position=at;}
    mmScriptAdd(it.t==='^{§}');mmUsed(it);mmPrev();
    mmMsg('已加到公式：'+it.n+'。直接打'+(both?'下標，按 Tab 到次方':it.n)+'，打完按 → 跳出來。');return;
  }
  mmPick=null;mmToRel(it.t);
  const tex=sub?(empty?'#?':'#@')+sub:mlTpl((over||rad)&&empty?it.t.replace('§','#?'):it.t);
  const col=mlEl.selectionIsCollapsed?'':mmColHere();
  mlEl.insert(tex,{format:'latex',selectionMode:'placeholder',...(col?{style:{color:col}}:{})});
  if(it.env)mmDisp=true;else if(it.d)mmDisp=!!disp;
  mmRecent=[it.k].concat(mmRecent.filter(x=>x!==it.k)).slice(0,16);
  try{localStorage.setItem(MEC.recentKey,JSON.stringify(mmRecent));}catch(err){}
  if(over){mmPrev();mmMsg(empty?'已加到公式：'+it.n+'。在方框裡打英文字母，打完按 → 跳出來。':'已把「'+it.n+'」加在反白的字母上。');return;}
  if(rad&&empty){mmPrev();mmMsg('已加到公式：'+it.n+'。直接在方框裡輸入，打完按 → 跳出來，Tab 換下一格。');return;}
  mmPrev();mmMsg('已加到公式：'+it.n+(sub?'。先在大框填底數，按 Tab、→ 或 '+(it.t==='_{§}'?'↓ 到小框填下標':it.t==='^{§}'?'↑ 到小框填次方':'↑↓ 到小框填次方、下標')+'。':'。直接在方框裡輸入，Tab 或方向鍵換格。'));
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
  const lv=mmInScript(v.slice(0,at));let body=lv?it.t.replace(/\\dfrac/g,mmFracCmd(lv)):it.t;const k=body.indexOf('§');let caret;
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
  else if(mode==='display'||(mode==='auto'&&(mmDisp||f.includes('\n')||(mmLine&&/\\begin\{(?:aligned|gathered)\}/.test(f)))))wrap='$$';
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
  const m=h('div',{class:'mm-menu'+(mmBox.classList.contains('mm-dark')?' mm-dark':''),role:'menu','aria-label':it.n},h('div',{class:'mm-menu-h'},it.n),
    ...(it.d?[item('↵','加入並置中換行（$$…$$）',()=>{mmInsert(it,true);mmFocus();}),h('hr')]:[]),
    ...MM_PANELS.map((p,i)=>{const has=mmPanelItems(i).includes(it);return item(has?'−':'＋',has?'從「'+p.name+'」移除':'加到「'+p.name+'」',()=>mmPanelToggle(i,it));}),
    h('hr'),item('⌘',mmKeys[it.k]?'更改快速鍵（'+mkLabel(mmKeys[it.k])+'）':'設定快速鍵…',()=>openKeyDlg(it.k)));
  if(!IS_MAC)m.querySelector('button:last-child i').textContent='⌨';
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
  const quick=(c,icon,label)=>{const b=tab(c,h('i',{'aria-hidden':'true'},icon),' '+label);b.title=c.name;return b;};
  mmBox.querySelector('.mm-quick').replaceChildren(...MM_PANELS.map(p=>quick(p,'★',p.name.replace('我的',''))),quick({id:'recent',name:'最近使用'},'↺','最近'));
  tabs.replaceChildren(
    h('div',{class:'mm-cats',role:'presentation'},...MM.map(c=>{const [g,n]=MM_TAB[c.name]||['∗',c.name.slice(0,3)];return tab(c,h('b',{'aria-hidden':'true'},g),h('span',{},n));})));
  const items=mmItems();
  const mine=MM_PANELS.find(p=>p.id===mmCat);

  const wide=it=>it.k.startsWith(MM[MM.length-1].id+'-');
  mmPalOpen(false);grid.scrollTop=0;
  if(!items.length){grid.replaceChildren(h('span',{class:'hint'},mmQuery?'找不到符合的符號':mine?'「'+mine.name+'」還是空的。點下方任一分類，在符號上按右鍵，選「加到「'+mine.name+'」」。':'還沒有最近使用的符號，從分類點選後會出現在這裡。'));mmPalFit();return;}
  grid.replaceChildren(...items.map(it=>h('button',{type:'button',class:'mm-b'+(wide(it)?' wide':''),'data-k':it.k,'aria-label':it.n,
      title:it.n+'\n'+it.t.replace(/§/g,'').replace(/\n/g,' ')+(mmKeys[it.k]?'\n快速鍵：'+mkLabel(mmKeys[it.k]):'\n按右鍵：加到我的面板、設定快速鍵'),onmousedown:e=>e.preventDefault(),onclick:()=>{mmPalOpen(false);mmInsert(it,false);}},
    mmKeys[it.k]?h('span',{class:'mm-sk'},mkShort(mmKeys[it.k])):null,mmReady?h('span',{class:'mm-x'},'\\('+(wide(it)?mmShow(it):mmIcon(it))+'\\)'):h('span',{class:'mm-t'},it.n))));
  if(mmReady)MEC.typeset(grid);
  mmPalFit();
}

function mmPalOpen(on){
  const p=mmBox.querySelector('.mm-pal'),b=p.querySelector('.mm-more');
  p.classList.toggle('open',on);b.textContent=on?'▴':'▾';b.setAttribute('aria-expanded',String(on));
}

// © math.epi
function mmPalFit(){
  if(!mmBox||mmBox.hidden)return;
  const grid=mmBox.querySelector('.mm-grid');
  for(const b of grid.querySelectorAll('.mm-b')){
    const x=b.querySelector('.mm-x svg');if(!x)continue;
    const hh=x.getBoundingClientRect().height,max=b.clientHeight-4;
    if(hh>max)b.style.fontSize=Math.max(6,parseFloat(getComputedStyle(b).fontSize)*max/hh)+'px';
  }
  mmBox.querySelector('.mm-more').hidden=!grid.parentElement.classList.contains('open')&&grid.scrollHeight<=grid.clientHeight+4;
}

const MM_SIZE={small:[420,640],big:[940,620]},MM_MIN=[360,380];
let mmSettle=0,mmPtr=false,mmBig=false,mmPos=null,mmOwn=null,mmPad=null;
try{const v=JSON.parse(localStorage.getItem(MEC.store+'pos')||'null');if(v&&['l','t','w','h'].every(k=>Number.isFinite(v[k])))mmPos=v;}catch(e){}

function mmPosSave(p){
  mmPos=p;if(mmBig)return;
  try{if(p)localStorage.setItem(MEC.store+'pos',JSON.stringify(p));else localStorage.removeItem(MEC.store+'pos');}catch(e){}
}

function mmFieldEl(ta){
  if(!ta||!document.contains(ta))return null;
  const ok=e=>{const r=e.getBoundingClientRect();return r.width>20&&r.height>10&&getComputedStyle(e).visibility!=='hidden';};
  const a=document.activeElement;if(a&&a._rteTa===ta)return a;

  const v=[...document.querySelectorAll('[contenteditable="true"]')].find(e=>e._rteTa===ta);if(v)return ok(v)?v:null;
  for(let el=ta,n=0;el&&el!==document.body&&n<3;el=el.parentElement,n++)if(ok(el))return el;
  return null;
}

// © math.epi
let mmGuess=null;

function mmAvoid(){
  let el=mmFieldEl(lastTa);if(el){mmGuess=null;return [lastTa,el];}
  if(mmGuess&&(el=mmFieldEl(mmGuess)))return [mmGuess,el];
  mmGuess=null;let best=0,hit=null;
  for(const ta of document.querySelectorAll('textarea,input[type="text"]')){
    if(mmBox.contains(ta)||!isTarget(ta))continue;
    const e=mmFieldEl(ta);if(!e)continue;
    const r=e.getBoundingClientRect(),l=Math.max(0,r.left),t=Math.max(0,r.top),w=Math.min(innerWidth,r.right)-l,hh=Math.min(innerHeight,r.bottom)-t;
    if(w<=20||hh<=10||w*hh<=best)continue;

    const top=document.elementsFromPoint(l+w/2,t+hh/2).find(x=>!mmBox.contains(x));
    if(!top||!(e.contains(top)||top.contains(e)))continue;
    best=w*hh;hit=[ta,e];
  }
  if(hit)mmGuess=hit[0];
  return hit||[null,null];
}

function mmFieldRect(el,ta,room){
  const r=el.getBoundingClientRect(),max=Math.max(60,room*.35);
  if(r.height<=max)return {l:r.left,r:r.right,t:r.top,h:r.height};
  const at=ta.value.length?ta.selectionEnd/ta.value.length:0;
  return {l:r.left,r:r.right,t:r.top+(r.height-max)*at,h:max};
}

// © math.epi
function mmInsets(el){
  const fr=el?el.getBoundingClientRect():{left:innerWidth/2,right:innerWidth/2};let x=(fr.left+fr.right)/2;
  let top=0,first=0,bot=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stagebar'))||0;
  x=Math.max(1,Math.min(innerWidth-2,x));

  for(let n=0;n<3;n++){
    const was=top;
    for(let e of document.elementsFromPoint(x,was+(n?14:2))){
      if(mmBox.contains(e))continue;
      for(;e&&e!==document.body;e=e.parentElement){
        const p=getComputedStyle(e).position;
        if(p==='fixed'||p==='sticky'){const r=e.getBoundingClientRect();if(r.left<=fr.left+4&&r.right>=fr.right-4&&r.top<=was+(n?14:2)&&r.height<innerHeight/3&&r.bottom<innerHeight*.45)top=Math.max(top,r.bottom);}
      }
    }
    if(!n)first=top;
    if(top===was)break;
  }
  try{const k=window.mathVirtualKeyboard;if(mmVk()&&k&&k.visible)bot=Math.max(bot,k.boundingRect.height);}catch(e){}
  return [first,bot,top];
}

function mmScroller(el){
  for(let p=el.parentElement;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement){
    const c=getComputedStyle(p);if(/auto|scroll/.test(c.overflowY)&&p.scrollHeight>p.clientHeight+1)return p;
    if(c.position==='fixed')return null;
  }
  return document.scrollingElement;
}

function mmPush(el,d){
  const sc=mmScroller(el);if(!sc||!d)return 0;
  let max=sc.scrollHeight-sc.clientHeight-sc.scrollTop;
  if(d>max&&sc===document.scrollingElement){
    const b=document.body,now=parseFloat(getComputedStyle(b).paddingBottom)||0;
    if(!mmPad)mmPad={old:b.style.paddingBottom};
    b.style.paddingBottom=now+Math.ceil(d-max)+'px';
    max=sc.scrollHeight-sc.clientHeight-sc.scrollTop;
  }
  d=Math.max(-sc.scrollTop,Math.min(max,d));
  sc.scrollBy({top:d,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  return d;
}

function mmPut(l,t,w,hh){
  Object.assign(mmBox.style,{left:l+'px',top:t+'px',width:w+'px',height:hh+'px',right:'auto',bottom:'auto'});
  mmBox.classList.toggle('is-wide',w>=820);mmBox.classList.toggle('is-short',hh<500);mmPalFit();
}

// © math.epi
let mmBot=0;
function mmPlace(again){
  if(!mmBox||mmBox.hidden)return;

  clearTimeout(mmSettle);if(again!=='settled')mmSettle=setTimeout(()=>{if(!mmPtr)mmPlace('settled');},600);
  const W=document.documentElement.clientWidth,H=innerHeight,[ta,el]=mmAvoid(),[pw,ph]=mmBig?MM_SIZE.big:MM_SIZE.small;
  const [T,B,T2]=mmInsets(el),sc=el&&mmScroller(el),
    lo=Math.max(T2,sc&&sc!==document.scrollingElement?sc.getBoundingClientRect().top:0)+8,hi=H-B-8;
  const f=el&&mmFieldRect(el,ta,hi-lo);

  const need=(a,b)=>f.t<a?f.t-a:f.t+f.h>b?f.t+f.h-b:0;

  const same=B===mmBot;mmBot=B;
  if(again&&f&&same){
    const r=mmBox.getBoundingClientRect();
    if((r.left>=f.r||r.right<=f.l||r.top>=f.t+f.h||r.bottom<=f.t)&&!need(lo,hi))return;
  }
  if(mmPos){
    const w=Math.min(mmPos.w,W-8),hh=Math.min(mmPos.h,H-B-8),l=Math.max(0,Math.min(mmPos.l,W-w)),t=Math.max(0,Math.min(mmPos.t,H-B-hh));
    const ok=!f||l>=f.r||l+w<=f.l?[lo,hi]:t-8-lo>=f.h?[lo,t-8]:hi-(t+hh+8)>=f.h?[t+hh+8,hi]:null;
    if(ok){
      const d=f?need(ok[0],ok[1]):0;
      if(!d||Math.abs(mmPush(el,d)-d)<2){mmPut(l,t,w,hh);return;}
    }
  }
  const hh=Math.min(mmPos?mmPos.h:ph,hi-T),w0=Math.min(mmPos?mmPos.w:pw,W-16);
  if(!f){mmPut(W-12-w0<4?(W-w0)/2:W-12-w0,hi-hh,w0,hh);return;}
  const minW=Math.min(w0,mmBig?640:380),right=W-f.r-24,left=f.l-24;
  if(right>=minW||left>=minW){
    const d=mmPush(el,need(lo,hi)),w=Math.min(w0,right>=minW?right:left),mid=f.t-d+f.h/2;
    mmPut(right>=minW?W-12-w:12,Math.max(T+4,Math.min(mid-hh/2,hi-hh)),w,hh);return;
  }

  const hs=Math.max(300,Math.min(hh,hi-(lo+f.h+10))),want=Math.max(0,f.t+f.h+10+hs-hi)||Math.min(0,f.t-lo),d=mmPush(el,want);
  const top=f.t-d+f.h+10,l=mmBig||W<560?(W-w0)/2:Math.max(8,Math.min(f.r-w0,W-12-w0));

  const up=f.t-d-lo-8,down=hi-top;
  if(down<hs-2&&up>=300&&up>down){const hu=Math.min(hh,up);mmPut(l,f.t-d-8-hu,w0,hu);return;}
  const hd=down>=300?Math.min(hs,down):hs;mmPut(l,Math.min(top,H-B-hd),w0,hd);
}

function mmSetBig(on){
  if(on===mmBig)return;
  if(on){mmOwn=mmPos;mmPos=null;mmBig=true;}else{mmBig=false;mmPos=mmOwn;}
  const b=mmBox.querySelector('#mmBig');b.textContent=on?'縮小':'放大';b.title=on?'縮回小視窗':'放大成寬視窗（式子會留著）';
}

function mmHome(){mmPosSave(null);mmPlace();mmFocus();}

// © math.epi
function mmDrag(e){
  const rs=e.target.dataset&&e.target.dataset.rs;
  if(e.button||(!rs&&(!e.target.closest('.mm-h')||e.target.closest('button,a'))))return;
  e.preventDefault();mmMenuClose();
  const r=mmBox.getBoundingClientRect(),x0=e.clientX,y0=e.clientY;let q=null;
  const mv=ev=>{
    const x=ev.clientX-x0,y=ev.clientY-y0;if(!q&&Math.abs(x)+Math.abs(y)<4)return;
    q={l:r.left,t:r.top,w:r.width,h:r.height};
    if(!rs){q.l=Math.max(80-r.width,Math.min(innerWidth-80,r.left+x));q.t=Math.max(0,Math.min(innerHeight-40,r.top+y));}
    else{
      const [mw,mh]=MM_MIN;
      if(rs.includes('e'))q.w=Math.max(mw,Math.min(innerWidth-r.left,r.width+x));
      if(rs.includes('w')){q.w=Math.max(mw,Math.min(r.right,r.width-x));q.l=r.right-q.w;}
      if(rs.includes('s'))q.h=Math.max(mh,Math.min(innerHeight-r.top,r.height+y));
      if(rs.includes('n')){q.h=Math.max(mh,Math.min(r.bottom,r.height-y));q.t=r.bottom-q.h;}
    }
    mmPut(q.l,q.t,q.w,q.h);
  };
  const up=()=>{
    window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);
    if(!q)return;

    q.w=Math.min(q.w,innerWidth);q.h=Math.min(q.h,innerHeight);q.l=Math.max(0,Math.min(q.l,innerWidth-q.w));q.t=Math.max(0,Math.min(q.t,innerHeight-q.h));
    mmPut(q.l,q.t,q.w,q.h);mmPosSave(q);
  };
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
}

let mmWait=false;
const mmCheck=()=>{mmWait=false;setTimeout(()=>mmPlace(true),0);};
document.addEventListener('pointerdown',()=>{mmPtr=true;},true);
for(const n of ['pointerup','pointercancel'])document.addEventListener(n,()=>{mmPtr=false;if(mmWait)mmCheck();},true);
document.addEventListener('focusin',e=>{
  if(!mmBox||mmBox.hidden||mmBox.contains(e.target)||!isTarget((e.target&&e.target._rteTa)||e.target))return;
  if(mmPtr)mmWait=true;else mmCheck();
});
window.addEventListener('resize',()=>mmPlace());

// © math.epi
function openMM(ta){
  if(ta)lastTa=ta;
  if(ta&&ta._tok&&ta._tok.on)ta._tok.editAt(false);
  mmGuess=null;mmBox.hidden=false;$('.mm-cv',mmBox).hidden=!MEC.color;$('#mmLaunch').hidden=true;MEC.onToggle(true);MEC.place();mmPlace();mmRender();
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

function closeMM(){
  mmImeTx=false;mmImeHide();mmVkShow(false);mmMenuClose();mmBox.querySelector('.mm-set').hidden=true;mmSetBig(false);mmBox.hidden=true;
  if(mmPad){document.body.style.paddingBottom=mmPad.old;mmPad=null;}
  $('#mmLaunch').hidden=MEC.launcher===false;MEC.onToggle(false);MEC.place();}

function initMM(){
  const style=document.createElement('style');
  style.textContent=`
.mm{--bg:var(--b-ffffff);--panel:var(--b-ffffff);--soft:#EAF3FC;--hov:#D6E8F9;--ink:#17263C;--muted:#50647F;--line:#C4D8EC;--accent:#175CA8;--accent-ink:#FFFFFF;--danger:#A4332A;--star:#A86A00;--dot:rgba(23,92,168,.12);
position:fixed;right:12px;bottom:calc(var(--stagebar,0px) + 8px);z-index:40;width:min(420px,calc(100vw - 16px));height:min(640px,calc(100dvh - var(--stagebar,0px) - 16px));display:flex;flex-direction:column;overflow:hidden;background:var(--bg);color:var(--ink);border:1px solid #8FB2D6;border-radius:12px;box-shadow:0 14px 40px rgba(12,32,60,.28);font-size:13px;line-height:1.4}
.mm.mm-dark{--bg:#18212E;--panel:#18212E;--soft:#212E40;--hov:#2E415A;--ink:#E8EFF9;--muted:#A9BAD1;--line:#3A4D67;--accent:#8BBDF5;--accent-ink:#0C1828;--danger:#FF9C90;--star:#F2C25A;--dot:rgba(139,189,245,.14);color-scheme:dark;border-color:#4A6588;box-shadow:0 14px 40px rgba(0,0,0,.55)}
.mm>*{flex-shrink:0}.mm[hidden],.mm-launch[hidden],.mm [hidden]{display:none!important}
.mm button{min-width:0;height:28px;padding:0 7px;border:1px solid transparent;border-radius:6px;background:none;color:inherit;line-height:1;white-space:nowrap}
.mm button:hover{background:var(--hov)}.mm button:focus-visible{outline:2px solid var(--accent);outline-offset:-1px}
.mm button[aria-selected="true"],.mm button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.mm input[type="text"],.mm select,.mm textarea{background:var(--panel);color:var(--ink);border:1px solid var(--line);font-size:13px}

.mm-h{display:flex;align-items:center;gap:2px;height:36px;padding:0 6px 0 12px;background:var(--soft);cursor:move;user-select:none;touch-action:none}
.mm-h b{flex:1;min-width:0;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mm .mm-h .mm-close{font-size:19px}
.mm-h a{flex:none;padding:0 7px;border-radius:6px;font-size:13px;line-height:28px;white-space:nowrap;color:inherit;text-decoration:none}.mm-h a:hover{background:var(--hov)}.mm-h a:focus-visible{outline:2px solid var(--accent);outline-offset:-1px}

.mm-nav{display:flex;flex-direction:column;background:var(--soft);border-bottom:1px solid var(--accent)}
.mm-c{display:flex;align-items:center;gap:4px;padding:2px 8px 4px}.mm-quick{display:flex;gap:2px}.mm-quick i{font-style:normal;color:var(--star)}.mm-quick button[aria-selected="true"] i{color:inherit}
.mm-find{flex:1;min-width:0;display:flex}.mm .mm-find input{width:100%;height:28px;min-height:0;padding:0 12px;border-radius:14px}.mm-find input::placeholder{color:var(--muted);opacity:1}
.mm-tabs{flex:1;min-width:0;padding:0 8px}.mm-cats{display:grid;grid-template-columns:repeat(10,minmax(0,1fr))}
.mm .mm-cats button{height:42px;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:0;border-radius:7px 7px 0 0;font-size:12px}
.mm-cats b{font:400 16px/1 'STIX Two Text','Cambria Math','Times New Roman',serif}

.mm-pal{position:relative;z-index:3;height:86px;border-bottom:1px solid var(--line)}
.mm-grid{position:absolute;inset:0 0 auto;height:85px;display:flex;flex-wrap:wrap;align-content:flex-start;gap:2px;padding:6px 34px 6px 8px;overflow:hidden;background:var(--panel)}
.mm-pal.open .mm-grid{height:auto;min-height:85px;max-height:250px;overflow:auto;border-bottom:1px solid var(--accent);box-shadow:0 12px 22px rgba(12,32,60,.22)}
.mm .mm-b{position:relative;display:flex;align-items:center;justify-content:center;min-width:34px;height:36px;padding:0 4px;font-size:15px}
.mm .mm-b.wide{height:44px;padding:0 8px;border-color:var(--line);font-size:13px}
.mm-x{line-height:1.1;pointer-events:none}.mm-x mjx-container{margin:0!important}.mm-t{font-size:12px}
.mm-sk{position:absolute;right:1px;top:0;max-width:calc(100% - 2px);overflow:hidden;font:600 8px/1.3 ui-monospace,Menlo,monospace;color:var(--accent);background:var(--soft);border-radius:3px;padding:0 2px}
.mm .mm-more{position:absolute;right:5px;top:29px;width:26px;padding:0;border-color:var(--line);background:var(--panel);color:var(--muted)}

.mm-tool{display:flex;align-items:center;gap:4px;height:36px;padding:0 8px;overflow:hidden}.mm-tool button{padding:0 6px}
.mm-modes,.mm-vc,.mm-zoom{display:flex;align-items:center;gap:1px}.mm-vc{padding-left:5px;border-left:1px solid var(--line);color:var(--muted)}.mm-vc.on{color:var(--accent);font-weight:700}
.mm-zoom{margin-left:auto}.mm-zoom small{min-width:36px;text-align:center;font-size:12px;color:var(--muted)}

.mm-ed{flex:1 1 0;min-height:64px;display:flex;flex-direction:column;overflow:hidden;border-block:1px solid var(--line);background:radial-gradient(var(--dot) 1px,transparent 1.4px) 0 0/16px 16px var(--panel)}
.mm-ed:focus-within{box-shadow:inset 0 0 0 2px var(--accent)}
#mmTgs{position:absolute;top:0;width:0;height:0}.mm #mmTgs button{position:absolute;left:0;transform:translateY(-50%);height:1.3em;padding:0;border:0;font:1em/1.3 STIX2,'STIX Two Math',KaTeX_Main,serif;color:var(--ink)}.mm #mmTgs button.off{height:24px;font:12px/24px system-ui,sans-serif;color:var(--muted);opacity:.7}.mm #mmTgs button:hover{background:var(--hov);opacity:1}
.mm-al label{display:inline-flex;align-items:center;gap:4px;margin-left:6px;color:var(--muted);font-size:12.5px}#mmTg span,#mmTg label{white-space:nowrap;flex:none}#mmTg label input{flex:none;box-sizing:border-box;width:46px;min-width:0;height:24px;min-height:0;margin:0;box-shadow:none;padding:0 4px;border:1px solid var(--line);border-radius:6px;background:var(--panel);color:var(--ink);font-size:13px}
#mmVisWrap{flex:1;min-height:0;display:flex;flex-direction:column;position:relative}.mm-bk{flex:0 1 auto;max-height:36%;overflow:auto;background:var(--panel)}#mmUp{border-bottom:1px dashed var(--line)}#mmDn{border-top:1px dashed var(--line)}.mm .mm-bk button{display:block;width:100%;height:auto;padding:4px 16px;border:0;border-radius:0;text-align:left;font-size:15px;color:var(--ink);background:none;overflow:hidden}.mm .mm-bk button:hover{background:var(--hov)}.mm .mm-bk mjx-container{margin:0!important;text-align:left!important;pointer-events:none}.mm #mmMore{flex:none;align-self:flex-start;height:24px;margin:2px 8px 4px;padding:0 8px;border:0;font-size:12.5px;font-weight:600;color:var(--accent);background:none}.mm #mmMore:hover{background:var(--hov)}#mmLogTip{flex:none;position:relative;z-index:1;padding:6px 12px;border-top:2px solid var(--accent);background:var(--hov);color:var(--ink);font-size:14px;line-height:1.7}#mmLogTip b{font-size:16px}#mmLogTip.s>:not(b){display:none}#mmLogTip small{font-size:13px}#mmLogTip i{font:1.1em STIX2,'STIX Two Math',KaTeX_Main,serif}#mmLogTip sub{font-size:.7em}#mmLogTip kbd{display:inline-block;margin-right:5px;padding:0 7px;border:1px solid var(--line);border-bottom-width:2px;border-radius:5px;background:var(--panel);color:var(--ink);font:13px/1.6 system-ui,sans-serif;box-shadow:none}#mmAlLn{position:absolute;width:0;border-left:1.5px dashed var(--accent);opacity:.55;pointer-events:none}.mm .mm-picking{cursor:crosshair}
.mm .mm-al button.on{background:var(--star);border-color:var(--star)}
.mm-al{display:flex;align-items:center;gap:3px;height:34px;padding:0 8px;border-top:1px solid var(--line)}.mm-al span{color:var(--muted);font-size:12.5px;padding:0 4px}.mm-al button{height:26px;padding:0 9px;border-radius:6px;font-size:13px}.mm-al button[aria-pressed=true]{background:var(--accent);color:#fff}
.mm #mmVisWrap math-field{flex:1;min-width:0;width:100%;display:flex;align-items:flex-start;justify-content:flex-start;overflow:auto;padding:12px 16px;border:0;outline:0;background:none;color:var(--ink);--hue:212;--caret-color:var(--accent);--selection-background-color:#2F6FBD;--selection-color:#fff;--contains-highlight-background-color:var(--hov);--placeholder-color:var(--accent)}
#mmVisWrap math-field::part(virtual-keyboard-toggle),#mmVisWrap math-field::part(menu-toggle){display:none}
.mm textarea#mmDraft{flex:1 1 0;width:100%;min-height:0;height:auto;padding:12px 14px;border:0;border-radius:0;outline:0;resize:none;background:none;font:15px/1.6 ui-monospace,'JetBrains Mono',Menlo,Consolas,monospace}
.mm-pv{flex:1.4 1 0;min-height:0;display:flex;align-items:safe center;justify-content:safe center;overflow:auto;padding:8px;border-top:1px dashed var(--line)}.mm-pv mjx-container{margin:0!important}.mm-pv.empty{font-size:13px!important;color:var(--muted)}
.mm-err{padding:3px 12px;font-size:12px;color:var(--danger)}
.mm-calc{display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding:3px 8px}.mm .mm-calc button{border-color:var(--line);height:26px}.mm-cres{flex-basis:100%;font-size:12px;color:var(--muted)}.mm-cres:empty{display:none}.mm-cres.bad{color:var(--danger)}.mm-cres.ok{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;padding:4px 8px;background:var(--soft);border-radius:7px;color:var(--ink)}.mm-cpv{font-size:14px}.mm-cnote{flex-basis:100%;font-size:11px;color:var(--muted)}
.mm-lx{height:24px;padding:3px 12px;font:12px/18px ui-monospace,Menlo,Consolas,monospace;color:var(--muted);background:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

.mm-cv{padding-left:5px;border-left:1px solid var(--line)}.mm-cv i{display:inline-block;width:10px;height:10px;margin-left:4px;border-radius:50%;background:conic-gradient(#C00000 33%,#0070C0 0 66%,#00803C 0)}
.mm-colp{position:absolute;z-index:8;width:232px;padding:8px;background:var(--panel);border:1px solid var(--accent);border-radius:9px;box-shadow:0 10px 28px rgba(12,32,60,.3)}.mm-colp div{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.mm .mm-colp div button,.mm .mm-colp label{position:relative;display:block;height:30px;border:1px solid #fff;border-radius:6px;box-shadow:0 0 0 1px var(--line)}.mm .mm-colp div button:hover,.mm .mm-colp label:hover{box-shadow:0 0 0 2px var(--accent)}
.mm-colp label{overflow:hidden;font-size:11px;line-height:28px;text-align:center;background:var(--panel);cursor:pointer}.mm .mm-colp input{position:absolute;inset:0;width:100%;height:100%;min-height:0;padding:0;border:0;opacity:0;cursor:pointer}.mm .mm-colp>button{width:100%;margin-top:7px;border-color:var(--line)}.mm-colp p{margin:6px 2px 0;font-size:12px;color:var(--muted);white-space:normal}
.mm.mm-dark.has-col .mm-ed{--panel:#fff;--soft:#EAF3FC;--hov:#D6E8F9;--ink:#17263C;--muted:#50647F;--line:#C4D8EC;--accent:#175CA8;--danger:#A4332A;--dot:rgba(23,92,168,.12);color:var(--ink);color-scheme:light}

.mm-act{display:flex;align-items:center;gap:6px;padding:7px 8px 5px}.mm .mm-act select{flex:none;width:104px;height:32px;min-height:0;padding:0 4px;border-radius:7px}
.mm .mm-act button{height:32px}.mm .mm-act .mm-go{flex:1;background:var(--accent);color:var(--accent-ink);font-size:14px;font-weight:700}.mm .mm-act .mm-go:hover{filter:brightness(1.1)}.mm .mm-act .mm-go2{border-color:var(--accent);color:var(--accent)}
.mm-key{margin-left:6px;font:11px ui-monospace,Menlo,monospace;opacity:.8}.mm .mm-act .mm-key{display:none}
.mm-foot{display:flex;align-items:center;gap:10px;height:20px;padding:0 22px 4px 10px;font-size:12px;color:var(--muted);white-space:nowrap}
.mm.mm:not(.is-wide) .msg .mm-copy{display:none}.mm-f{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.mm-copy{flex:none;display:flex;gap:6px;max-width:55%}.mm .mm-copy .copybtn{height:16px;padding:0 2px;border:0;font-size:12px;color:var(--muted);overflow:hidden;text-overflow:ellipsis}.mm-upd{color:var(--accent);font-weight:700;cursor:help}

.mm-set{position:absolute;right:6px;top:36px;z-index:8;display:grid;gap:2px;padding:6px;background:var(--panel);border:1px solid var(--accent);border-radius:9px;box-shadow:0 10px 28px rgba(12,32,60,.3)}
.mm-set label{display:flex;align-items:center;gap:7px;padding:5px 8px;cursor:pointer}.mm-set input{width:auto;margin:0;accent-color:var(--accent)}.mm-set button{text-align:left}.mm-sf{display:flex;align-items:center;gap:4px;padding:5px 8px}.mm-sf span{margin-right:auto}.mm .mm-sf button{min-width:34px;text-align:center}.mm-set p{max-width:240px;margin:2px 8px 4px;font-size:12px;color:var(--muted);white-space:normal}

.mm-rs{position:absolute;z-index:7;touch-action:none}.mm-rs.e,.mm-rs.w{top:36px;bottom:18px;width:6px;cursor:ew-resize}.mm-rs.e{right:0}.mm-rs.w{left:0}.mm-rs.n,.mm-rs.s{left:18px;right:18px;height:5px;cursor:ns-resize}.mm-rs.n{top:0}.mm-rs.s{bottom:0}
.mm-rs.se,.mm-rs.sw{bottom:0;width:18px;height:18px}.mm-rs.sw{left:0;cursor:nesw-resize}.mm-rs.se{right:0;cursor:nwse-resize;background:linear-gradient(135deg,transparent 55%,var(--muted) 56% 62%,transparent 63% 74%,var(--muted) 75% 81%,transparent 82%)}

.mm.is-wide .mm-nav{flex-direction:row-reverse;align-items:center}.mm.is-wide .mm-find{flex:none;width:130px}
.mm.is-wide .mm-act select{width:150px;margin-right:auto}.mm.is-wide .mm-act .mm-go{flex:none;padding:0 22px}.mm.is-wide .mm-act .mm-key{display:inline}
.mm.is-short .mm-pal{height:46px}.mm.is-short .mm-pal:not(.open) .mm-grid{height:45px}.mm.is-short .mm-more{top:9px}
.mm-launch{position:fixed;right:16px;bottom:calc(var(--stagebar,0px) + 16px);z-index:39;box-shadow:0 4px 14px rgba(0,0,0,.2)}
@media (max-width:400px){.mm-h{gap:0;padding:0 2px 0 8px}.mm .mm-h button,.mm-h a{padding:0 5px}.mm-vc,.mm-tool{gap:0}.mm-tool button{padding:0 4px}.mm .mm-cats button{font-size:11px}}
.mm-menu{position:fixed;z-index:100001;min-width:196px;padding:4px;border-radius:9px;border:1px solid #175CA8;background:#fff;color:#17263C;box-shadow:0 10px 28px rgba(12,32,60,.3);font-size:12.5px}
.mm-menu .mm-menu-h{padding:3px 10px 5px;margin-bottom:3px;font-size:11px;color:#50647F;border-bottom:1px solid #C4D8EC;max-width:240px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.mm-menu button{display:flex;align-items:center;gap:8px;width:100%;font:inherit;text-align:left;color:inherit;background:none;border:0;border-radius:6px;padding:5px 10px;cursor:pointer;white-space:nowrap}
.mm-menu button i{font-style:normal;width:12px;text-align:center;color:#175CA8}
.mm-menu button:hover,.mm-menu button:focus-visible{background:#D6E8F9;outline:0}
.mm-menu hr{border:0;border-top:1px solid #C4D8EC;margin:3px 4px}
.mm-menu.mm-dark{border-color:#8BBDF5;background:#18212E;color:#E8EFF9}.mm-menu.mm-dark .mm-menu-h{color:#A9BAD1;border-color:#3A4D67}.mm-menu.mm-dark button i{color:#8BBDF5}.mm-menu.mm-dark button:hover,.mm-menu.mm-dark button:focus-visible{background:#2E415A}.mm-menu.mm-dark hr{border-color:#3A4D67}
.mm-ime{position:fixed;z-index:99999;pointer-events:none;display:flex;flex-wrap:wrap;gap:2px 8px;align-items:baseline;max-width:min(460px,calc(100vw - 16px));padding:6px 12px;border-radius:10px;background:#FFF4DB;color:#8A5C00;border:1.5px solid currentColor;box-shadow:0 6px 18px rgba(0,0,0,.25);font:13px/1.5 system-ui,-apple-system,'PingFang TC','Noto Sans TC','Microsoft JhengHei',sans-serif}.mm-ime.mm-dark{background:#3A2E12;color:#F0C96A}@media print{.mm-ime{display:none}}
.mk-ov{position:fixed;inset:0;z-index:100000;background:rgba(10,18,36,.5);display:flex;align-items:center;justify-content:center;padding:10px}
.mk{width:min(560px,100%);max-height:calc(100dvh - 20px);display:flex;flex-direction:column;background:var(--b-ffffff);color:var(--t-1a2233);border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.35);overflow:hidden}
.mk-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;background:#175CA8;color:#fff}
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

  const themeChk=h('input',{type:'checkbox',id:'mmTheme'});
  const setTheme=(dark,save)=>{mmBox.classList.toggle('mm-dark',dark);themeChk.checked=dark;if(save){try{localStorage.setItem(MEC.store+'theme',dark?'dark':'light');}catch(e){}}};
  themeChk.addEventListener('change',()=>setTheme(themeChk.checked,true));
  const hb=(attrs,...kids)=>h('button',{type:'button',onmousedown:e=>e.preventDefault(),...attrs},...kids);
  const setBtn=hb({id:'mmSetBtn',title:'次方裡分數的大小、數學鍵盤、數字次方自動跳出、深色外觀','aria-expanded':'false',onclick:()=>{sfDraw();setShow(set.hidden);}},'設定');
  const hd=h('div',{class:'mm-h',title:'按住這一列可以拖曳移動；按兩下回到自動位置',ondblclick:e=>{if(!e.target.closest('button,a'))mmHome();}},h('b',{},'Σ 數學式編輯器'),

    MEC.manualUrl?h('a',{id:'mmHelp',href:MEC.manualUrl,target:'_blank',rel:'noopener',draggable:'false',title:'在新分頁打開使用手冊（式子會留著）'},'使用教學'):null,
    hb({id:'mmKeysBtn',title:'替常用符號設定快速鍵',onclick:()=>openKeyDlg()},'快速鍵'),setBtn,
    hb({id:'mmBig',title:'放大成寬視窗（式子會留著）',onclick:()=>{mmSetBig(!mmBig);mmPlace();mmFocus();}},'放大'),close);
  const search=h('input',{type:'text',id:'mmSearch',placeholder:'搜尋：分數、根號、alpha','aria-label':'搜尋符號'});
  search.oninput=()=>{mmQuery=search.value;mmRender();};
  const mode=h('select',{id:'mmMode','aria-label':'公式符號'},h('option',{value:'auto'},MM_PAREN?'自動加 \\(…\\)':'自動加 $'),h('option',{value:'inline'},MM_PAREN?'行內 \\(…\\)':'行內 $…$'),h('option',{value:'display'},MM_PAREN?'獨立 \\[…\\]':'獨立 $$…$$'),h('option',{value:'raw'},MM_PAREN?'不加符號':'不加 $'));
  mode.title='插入時要不要加 $：\n自動加 $＝依游標位置判斷\n行內＝放在句子中間\n獨立＝單獨一行置中\n不加 $＝游標已在公式內';
  const draft=h('textarea',{id:'mmDraft',rows:2,spellcheck:false,placeholder:'在這裡輸入公式，例如 2x^2+y=1；也可以按上方符號。',oninput:mmDraftChanged});
  const pv=h('div',{id:'mmPrev',class:'mm-pv empty'},'（公式預覽會顯示在這裡）');
  const er=h('div',{id:'mmErr',class:'mm-err',hidden:true});
  const K1=IS_MAC?'⌘+Enter':'Ctrl+Enter',K2=KEY_ALT+'+Enter';
  const ins=h('button',{type:'button',class:'mm-go',title:'快速鍵 '+K1,onclick:()=>mmCommit(true)},'插入並關閉',h('span',{class:'mm-key'},K1));
  const ins2=h('button',{type:'button',class:'mm-go2',title:'快速鍵 '+K2,onclick:()=>mmCommit(false)},'連續插入',h('span',{class:'mm-key'},K2));
  const clr=h('button',{type:'button',class:'mm-clr',onclick:()=>{mmEdit=null;mmClearVal();mmDisp=false;mmPrev();mmFocus();}},'清除');
  const mB=(m,n)=>{const b=h('button',{type:'button','data-m':m,title:m==='visual'?'直接看著式子輸入':'改用文字輸入 LaTeX',onmousedown:e=>e.preventDefault(),onclick:()=>mmSetMode(m)},n);return b;};
  const modes=h('div',{class:'mm-modes'},mB('visual','視覺'),mB('text','LaTeX'));
  const ctl=(n,cmd,tip)=>h('button',{type:'button',title:tip+'（游標要在矩陣或聯立方程式裡）',onmousedown:e=>e.preventDefault(),onclick:()=>{if(mlEl){mlEl.focus();mlEl.executeCommand(cmd);mmPrev();}}},n);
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
  const visWrap=h('div',{id:'mmVisWrap',hidden:true},h('div',{id:'mmUp',class:'mm-bk',hidden:true}),h('div',{id:'mmDn',class:'mm-bk',hidden:true}),h('div',{id:'mmLogTip',hidden:true,role:'status','aria-live':'polite'}),h('button',{type:'button',id:'mmMore',hidden:true,title:'在這一組式子下面，再加一組聯立方程式或其他式子',onmousedown:e=>e.preventDefault(),onclick:mmBkAdd},'＋ 在下面加式子'),h('div',{id:'mmAlLn',hidden:true}),h('div',{id:'mmTgs',hidden:true}));

  const colBtn=hb({id:'mmCol',title:'改式子的顏色：先選取就只改那一段，沒選取就改整個式子','aria-expanded':'false',onclick:()=>colShow(colP.hidden)},'顏色',h('i',{}));
  const colPick=h('input',{type:'color',value:'#0070C0','aria-label':'自己選顏色'});colPick.addEventListener('change',()=>{const c=colPick.value.slice(1).toUpperCase();colShow(false);mmColSet(c,'#'+c);});
  const colP=h('div',{class:'mm-colp',hidden:true,role:'group','aria-label':'式子的顏色'},
    h('div',{},...MM_COLS.map(([c,n])=>hb({style:'background:#'+c,title:n,'aria-label':n,onclick:()=>{colShow(false);mmColSet(c,n);}})),h('label',{title:'自己選顏色'},'自選',colPick)),
    hb({onclick:()=>{colShow(false);mmColSet('','');}},'不上色'),h('p',{},'先選取：只改那一段。沒選取：改整個式子。'));
  const colShow=on=>{
    colP.hidden=!on;colBtn.setAttribute('aria-expanded',String(on));if(!on)return;
    const o=mmBox.getBoundingClientRect(),b=colBtn.getBoundingClientRect(),z=o.width/mmBox.offsetWidth||1;
    colP.style.left=Math.max(6,Math.min((b.left-o.left)/z,mmBox.clientWidth-colP.offsetWidth-6))+'px';
    colP.style.top=Math.max(40,Math.min((b.bottom-o.top)/z+2,mmBox.clientHeight-colP.offsetHeight-6))+'px';
  };
  mmColHide=()=>{const on=!colP.hidden;colShow(false);return on;};
  const tool=h('div',{class:'mm-tool'},modes,
    h('div',{class:'mm-vc'},ctl('＋列','addRowAfter','在目前這一列下面加一列'),ctl('＋欄','addColumnAfter','在目前這一欄右邊加一欄'),ctl('−列','removeRow','刪除目前這一列'),ctl('−欄','removeColumn','刪除目前這一欄')),
    h('div',{class:'mm-cv',hidden:!MEC.color},colBtn),
    h('div',{class:'mm-zoom'},hb({title:'式子縮小（不影響插入的公式）','aria-label':'式子縮小',onclick:()=>mmZoomBy(-1)},'－'),h('small',{}),hb({title:'式子放大（不影響插入的公式）','aria-label':'式子放大',onclick:()=>mmZoomBy(1)},'＋')));

  const sfB=(on,n,tip)=>hb({title:tip,'data-sf':on?'small':'mid',onclick:()=>{mmSmallSet(on);sfDraw();}},n);
  const sfBox=h('div',{class:'mm-sf',role:'group','aria-label':'次方、下標裡的分數大小'},h('span',{},'次方裡的分數'),sfB(false,'中','分子、分母和一般次方的字一樣大'),sfB(true,'小','分子、分母比一般次方的字再小一號'));
  const sfDraw=()=>sfBox.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.sf==='small')===mmSmall())));
  const set=h('div',{class:'mm-set',hidden:true,onmousedown:e=>e.preventDefault()},sfBox,vkBox,supBox,h('label',{},themeChk,'深色外觀'),h('p',{},'空白鍵：加空白／跳出上下標'),hb({onclick:()=>{setShow(false);mmHome();}},'回到自動位置與大小'));
  const setShow=on=>{set.hidden=!on;setBtn.setAttribute('aria-expanded',String(on));};
  document.addEventListener('pointerdown',e=>{if(!set.hidden&&!set.contains(e.target)&&!setBtn.contains(e.target))setShow(false);if(!colP.hidden&&!colP.contains(e.target)&&!colBtn.contains(e.target))colShow(false);if(!grid.contains(e.target)&&!more.contains(e.target)&&!(e.target.closest&&e.target.closest('.mm-menu')))mmPalOpen(false);},true);
  const grid=h('div',{class:'mm-grid'}),more=hb({class:'mm-more',title:'展開這一類的全部符號','aria-label':'展開全部符號','aria-expanded':'false',onclick:()=>mmPalOpen(!grid.parentElement.classList.contains('open'))},'▾');
  const status=h('span',{class:'mm-f'},'點'+MEC.fieldWord+' → 選符號或輸入 → 插入　·　右鍵：我的面板、快速鍵');

  const tip=h('span',{class:'mm-f',hidden:true,'aria-hidden':'true'});
  grid.addEventListener('mouseover',e=>{const b=e.target.closest('[data-k]'),it=b&&MM_ALL.find(x=>x.k===b.dataset.k);tip.textContent=it?it.n+(mmKeys[it.k]?'　'+mkLabel(mmKeys[it.k]):''):'';tip.hidden=!it;status.hidden=!!it;});

  let fitT=0;new MutationObserver(()=>{cancelAnimationFrame(fitT);fitT=requestAnimationFrame(mmPalFit);}).observe(grid,{childList:true,subtree:true});
  const untip=()=>{tip.hidden=true;status.hidden=false;};grid.addEventListener('mouseleave',untip);grid.addEventListener('click',untip);
  mmBox=h('div',{id:'mm',class:'mm',hidden:true,role:'dialog','aria-label':'數學式編輯器',onpointerdown:mmDrag},hd,
    h('div',{class:'mm-nav'},h('div',{class:'mm-c'},h('div',{class:'mm-quick',role:'tablist','aria-label':'快速取用'}),h('span',{class:'mm-find'},search)),h('div',{class:'mm-tabs',role:'tablist','aria-label':'符號分類'})),
    h('div',{class:'mm-pal'},grid,more),tool,
    h('div',{class:'mm-al',id:'mmAl',role:'group','aria-label':'每一行怎麼對齊',hidden:true},h('span',{},'對齊'),...[['eq','等號','每一行的＝、<、≤ 對在一起'],['left','開頭','每一行從同一個位置開始'],['center','置中','每一行都放在中間'],['right','靠右','每一行的結尾對在一起'],['pick','指定位置','點式子裡的一個符號，每一行都對齊它']].map(([k,n,tip])=>h('button',{type:'button','data-al':k,title:tip,onmousedown:e=>e.preventDefault(),onclick:()=>mmAlSet(k)},n))),
    h('div',{class:'mm-al',id:'mmTg',role:'group','aria-label':'每一行後面標式號',hidden:true},h('span',{},'式號'),...[['','不標','不標式號'],['c','①②③','每一行後面標 ……①、……②'],['p','(1)(2)(3)','每一行後面標 ……(1)、……(2)']].map(([k,n,tip])=>h('button',{type:'button','data-tg':k,title:tip,onmousedown:e=>e.preventDefault(),onclick:()=>mmTagSet(k)},n)),
      h('label',{hidden:true},'從',h('input',{type:'number',min:1,max:20,'aria-label':'式號從幾號開始',oninput:e=>{const v=Math.round(+e.target.value);if(mmTag&&v>=1&&v<=20){mmTag.s=v;mmPrev();}},onblur:e=>{if(mmTag)e.target.value=mmTag.s;}}),'開始')),
    h('div',{class:'mm-ed'},visWrap,draft,pv,er),...(MM_CALC_ON?[calcRow]:[]),h('div',{id:'mmLx',class:'mm-lx',hidden:true}),
    h('div',{class:'mm-act'},mode,clr,ins2,ins),
    h('div',{class:'mm-foot'},status,tip,h('div',{class:'mm-copy'},h('span',{class:'mm-upd',id:'mmUpd',hidden:true}),h('button',{type:'button',class:'copybtn',id:'mmCopyBtn',onclick:()=>{if(MEC.onFooterClick)MEC.onFooterClick();}},MEC.footerText))),
    set,colP,...['n','e','w','s','se','sw'].map(d=>h('div',{class:'mm-rs '+d,'data-rs':d})));
  const launch=h('button',{type:'button',id:'mmLaunch',class:'btn primary mm-launch',onmousedown:e=>e.preventDefault(),onclick:()=>openMM()},'∑ 數學式編輯器',h('span',{class:'mm-key'},'（'+KEY_ALT+'+M）'));
  gkBind(launch,'open',(t,el)=>{el.title='快速鍵 '+t;const k=el.querySelector('.mm-key');if(k)k.textContent='（'+t+'）';});
  gkBind(mmBox.querySelector('.mm-f'),'open',(t,el)=>{el.title='視覺輸入時，打 x^2、1/3、sqrt 也會自動排好。'+t+' 開啟；'+(IS_MAC?'⌘':'Ctrl')+'+Enter 插入並關閉；'+KEY_ALT+'+Enter 連續插入；Esc 關閉。';});
  document.body.append(mmBox,launch);mmImeInit();if(MEC.launcher===false)launch.hidden=true;MEC.place();
  let th='';try{th=localStorage.getItem(MEC.store+'theme')||'';}catch(e){}
  const ownTheme=()=>{try{return localStorage.getItem(MEC.store+'theme')||th;}catch(e){return th;}};
  const syncTheme=()=>{const v=ownTheme();setTheme(v?v==='dark':document.documentElement.classList.contains('dark'),false);};
  window.addEventListener('apptheme',syncTheme);syncTheme();mmZoomApply();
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

  get hasImeTip(){return !!MEC.imeHint;},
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
