import f from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR||'/input',P=e.MAKEFUN_OUTPUT_DIR||'/output';
const L=Math.floor,TF={TRUE:true,FALSE:false},A={e:'#VALUE!'},S={e:'#DIV/0!'},U={e:'#N/A'},H={e:'#REF!'},M={e:'#NUM!'},Z={e:'#CIRC!'},J={e:'#NAME?'},X=v=>v&&v.e,W=v=>X(v)?v:Math.trunc(v),fin=x=>isFinite(x)?x:M,K=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
let m,R=[];
const N=v=>typeof v=='number'?v:v==null?0:X(v)?v:typeof v=='boolean'?+v:(m=NT.exec(v))?m[1]/(m[2]?100:1):A;
const T=v=>typeof v=='string'?v:v==null?'':X(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):v.toPrecision(15)-0+'';
const B=v=>typeof v=='boolean'?v:X(v)?v:v==null?false:typeof v=='number'?!!v:TF[v.toUpperCase()]??A;
const G=(v,w)=>v??({number:0,string:''})[typeof w]??false;
const O=(a,b)=>{a=G(a,b);b=G(b,a);const x=K(a),y=K(b);if(x==1&y==1)a=a.toLowerCase(),b=b.toLowerCase();return x!=y?x-y:a<b?-1:a>b?1:0;};
const bin=(o,a,b)=>{if(o=='&'){const s=T(a);if(X(s))return s;const t=T(b);return X(t)?t:s+t;}if('<=>'.includes(o[0])){if(X(a))return a;if(X(b))return b;const c=O(a,b);return eval('c'+(o=='<>'?'!=':o=='='?'==':o)+'0');}const x=N(a);if(X(x))return x;const y=N(b);if(X(y))return y;if(o!='/'&&o!='^')return fin(o=='+'?x+y:o=='-'?x-y:x*y);if(o=='/')return y==0?S:fin(x/y);if(x==0)return y==0?M:y<0?S:0;const p=x**y;return p!=p?M:fin(p);};
const TK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d{1,3}(?::\$?[A-Z]\$?\d{1,3})?)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){
 const ts=[];let q,i=0;TK.lastIndex=0;
 while(q=TK.exec(src))ts.push(q);
 const op=v=>ts[i]?.[5]==v;
 const bn=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a;};
 const prim=()=>{
  const t=ts[i++];
  if(t[1])return['l',+t[1]];
  if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
  if(t[3]){let[p,r=p]=t[3].replaceAll('$','').split(':').map(at);const g=[Math.min(p[0],r[0]),Math.min(p[1],r[1]),Math.max(p[0],r[0]),Math.max(p[1],r[1])];R.push(g);return['g',g,p===r];}
  if(t[4]){const w=t[4].toUpperCase();if(op('(')){const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a];}return['l',TF[w]??J];}
  const x=cmp();i++;return x;
 };
 const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
 const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a;};
 const cmp=bn(bn(bn(bn(bn(pct,'^'),'*/'),'+-'),'&'),'<>=<=>');
 return cmp();
}
function workbook(text){
 const C=new Map(),od=[],F=[];
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
  if(s[0]=='='){R=[];x.a=parse(s.slice(1));x.q=R;x.f=1;od.push([ref,r*32+c]);F.push(r*32+c);}
  else x.v=s[0]=="'"?s.slice(1):TF[s]??(/^-?\d+\.?\d*$/.test(s)?+s:s);
  C.set(r*32+c,x);
 }
 const D={};
 for(const k of F){const s=new Set();for(const q of C.get(k).q)for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)if(C.get(r*32+c)?.f)s.add(r*32+c);D[k]=s;}
 const Y=new Set();
 for(const k of F){const s=new Set([k]),a=[k];while(a.length){const x=a.pop();for(const y of D[x])if(y==k)Y.add(k);else if(!s.has(y)){s.add(y);a.push(y);}}}
 const g=k=>{const x=C.get(k);if(!x)return null;if(!x.f)return x.v;if(Y.has(k))return Z;if(!('v' in x))x.v=V(x.a)??0;return x.v;};
 const al=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(g(r*32+c));return o;};
 const Q=n=>n[0]=='g'?n[1]:null;
 const wn=a=>W(N(V(a)));
 const ns=a=>{const o=[];for(const n of a){const q=Q(n);if(q){for(const v of al(q)){if(X(v))return v;typeof v=='number'&&o.push(v);}}else{const v=N(V(n));if(X(v))return v;o.push(v);}}return o;};
 const nm=(a,op)=>{const x=ns(a);return X(x)?x:op(x);};
 const lk=(v,l,t)=>{let f=-1;if(v==null||X(v))return f;for(const k in l){const x=l[k];if(x==null||X(x)||K(x)!=K(v))continue;const o=O(x,v);if(!t){if(!o)return+k;}else if(o*t<=0)f=+k;else break;}return f;};
 const sm=x=>x.reduce((s,y)=>s+y,0);
 const pt=(a,k)=>{if(a.length!=1)return A;let n=N(V(a[0]));if(X(n))return n;if((n=L(n))<61|n>2958465)return M;return+new Date((n-25569)*864e5).toISOString().slice(0,10).split('-')[k];};
 const sd=(a,l)=>{if(a.length<1|a.length>2)return A;const t=T(V(a[0]));if(X(t))return t;const n=a[1]?wn(a[1]):1;if(X(n))return n;if(n<0)return A;return l?t.slice(0,n):n==0?'':t.slice(-n);};
 const FN={
  SUM:a=>nm(a,x=>fin(sm(x))),
  AVERAGE:a=>nm(a,x=>x.length?fin(sm(x)/x.length):S),
  MIN:a=>nm(a,x=>x.reduce((p,q)=>p<q?p:q,x.length?x[0]:0)),
  MAX:a=>nm(a,x=>x.reduce((p,q)=>p>q?p:q,x.length?x[0]:0)),
  COUNT:a=>{let n=0;for(const x of a){const q=Q(x);if(q){for(const v of al(q))typeof v=='number'&&n++;continue;}const v=V(x);typeof v=='number'|typeof v=='boolean'?n++:typeof v=='string'&&!X(N(v))&&n++;}return n;},
  IF:a=>{if(a.length<2|a.length>3)return A;const c=B(V(a[0]));if(X(c))return c;return c?V(a[1]):a[2]?V(a[2]):false;},
  VLOOKUP:a=>{if(a.length<3|a.length>4)return A;const v=V(a[0]);if(X(v))return v;if(v==null)return U;const q=Q(a[1]);if(!q)return A;const col=wn(a[2]);if(X(col))return col;const ap=a[3]?B(V(a[3])):true;if(X(ap))return ap;if(col<1)return A;if(col>q[2]-q[0]+1)return H;const k=lk(v,al([q[0],q[1],q[0],q[3]]),+ap);return k<0?U:g((q[1]+k)*32+q[0]+col-1);},
  INDEX:a=>{if(a.length<2|a.length>3)return A;const q=Q(a[0]);if(!q)return A;let r=wn(a[1]);if(X(r))return r;let c=a[2]?wn(a[2]):1;if(X(c))return c;if(!a[2]&q[1]==q[3]&q[2]>q[0]){c=r;r=1;}if(r<1|c<1)return A;if(r>q[3]-q[1]+1|c>q[2]-q[0]+1)return H;return g((q[1]+r-1)*32+q[0]+c-1);},
  MATCH:a=>{if(a.length<2|a.length>3)return A;const v=V(a[0]);if(X(v))return v;if(v==null)return U;const q=Q(a[1]);if(!q)return A;let t=1;if(a[2]){t=wn(a[2]);if(X(t))return t;t=Math.sign(t);}if(q[1]!=q[3]&q[0]!=q[2])return U;const k=lk(v,al(q),t);return k<0?U:k+1;},
  CONCAT:a=>{let s='';for(const n of a){const q=Q(n);for(const v of q?al(q):[V(n)]){const t=T(v);if(X(t))return t;s+=t;}}return s;},
  LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
  LEN:a=>{if(a.length!=1)return A;const t=T(V(a[0]));return X(t)?t:t.length;},
  DATE:a=>{if(a.length!=3)return A;const p=a.map(wn);for(const x of p)if(X(x))return x;const[y,mo,d]=p;if(y<1900|y>9999)return M;const t=y*12+mo-1,yy=L(t/12),s=new Date(0).setUTCFullYear(yy,t-yy*12,1)/864e5+25569+d-1;return!isFinite(s)|s<61|s>2958465?M:s;},
  YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2),
 };
 function V(n){
  const k=n[0];
  if(k=='l')return n[1];
  if(k=='g')return n[2]?g(n[1][1]*32+n[1][0]):A;
  if(k=='n'){const v=V(n[2]);if(n[1]=='+')return v;const x=N(v);return X(x)?x:-x;}
  if(k=='p'){const x=N(V(n[1]));return X(x)?x:x/100;}
  if(k=='f')return FN[n[1]]?FN[n[1]](n[2]):J;
  return bin(n[1],V(n[2]),V(n[3]));
 }
 const fm=v=>X(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?v?'TRUE':'FALSE':v==null?'0':v+'';
 return od.map(p=>p[0]+'\t'+fm(g(p[1]))+'\n').join('');
}
for(const id of f.readdirSync(I).sort()){f.mkdirSync(P+'/'+id,{recursive:true});f.writeFileSync(P+'/'+id+'/values.txt',workbook(f.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
