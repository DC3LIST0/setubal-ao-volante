// Modificacoes dos carros: aerofolios, saias, para-choques, difusor, jantes, pincas e luz por baixo.
// As pecas sao geradas a medida: mede-se primeiro a carrocaria de cada carro.
import {THREE} from './materials.js'
import {Parts} from './world.js'
import {CARS,carGeo,asa,mat,cx,M} from './models.js'
const MC=new Map,ALTO={g63:.66,suv:.52,carrinha:.46}
// mapa de alturas (topo) e de contornos da carrocaria, a partir dos triangulos
export function medir(k){if(MC.has(k))return MC.get(k);const S=CARS[k],g=S.m?.nua0||carGeo({...S,nua:1},0).body,by=ALTO[k]||.34,p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count;const DZ=.02,Z0=-3.2,NZ=320,XS=[0,.15,.3,.45,.6,.7,.8,.9];const T=XS.map(()=>new Float32Array(NZ).fill(-1)),B=new Float32Array(NZ).fill(9),L=new Float32Array(NZ).fill(0),NX=24,F=new Float32Array(NX).fill(-9),R=new Float32Array(NX).fill(9),FB=new Float32Array(NX).fill(9),RT=new Float32Array(NX).fill(9)
  const pt=[],a=[0,0,0],b=[0,0,0],c=[0,0,0],get=(o,i)=>{o[0]=p.getX(i);o[1]=p.getY(i);o[2]=p.getZ(i)}
  for(let i=0;i<n;i+=3){get(a,ix?ix.getX(i):i);get(b,ix?ix.getX(i+1):i+1);get(c,ix?ix.getX(i+2):i+2);const m=Math.max(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]),Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2]));const N=Math.min(60,Math.max(1,Math.ceil(m/.02)));for(let u=0;u<=N;u++)for(let v=0;v<=N-u;v++){const q=u/N,w=v/N,r=1-q-w,x=Math.abs(a[0]*r+b[0]*q+c[0]*w),y=a[1]*r+b[1]*q+c[1]*w,z=a[2]*r+b[2]*q+c[2]*w,j=Math.round((z-Z0)/DZ);if(j<0||j>=NZ)continue;for(let e=0;e<XS.length;e++)if(Math.abs(x-XS[e])<.05&&y>T[e][j])T[e][j]=y;if(x>.55&&y<B[j])B[j]=y;if(y>.16&&y<.42&&x>L[j])L[j]=x;const h=Math.round(x/.05);if(h<NX){if(z>1.2||z<-1.2)pt.push(h,y,z);if(y<by&&y>.1){if(z>1.2&&z>F[h])F[h]=z;if(z<-1.2&&z<R[h])R[h]=z}}}}
  for(let i=0;i<pt.length;i+=3){const h=pt[i],y=pt[i+1],z=pt[i+2];if(y<.08)continue;if(z>F[h]-.10&&y<FB[h])FB[h]=y;if(z<R[h]+.10&&y<RT[h])RT[h]=y}
  const o={S,XS,topo:(e,z)=>T[e][Math.round((z-Z0)/DZ)],lado:z=>L[Math.round((z-Z0)/DZ)],baixo:z=>B[Math.round((z-Z0)/DZ)],F,R,FB,RB:RT};MC.set(k,o);return o}

// ------- opcoes
export const PECAS={
  asa:[['serie','De série','Stock'],['sem','Sem asa','No wing'],['labio','Lábio','Lip'],['bico','Bico de pato','Ducktail'],['rua','Baixa','Low'],['gt','GT','GT'],['cisne','Pescoço de cisne','Swan neck'],['dupla','Dupla','Double']],
  frente:[['serie','De série','Stock'],['labio','Lábio','Lip'],['lamina','Lâmina','Splitter'],['corrida','Corrida','Race']],
  saia:[['serie','De série','Stock'],['discreta','Discretas','Subtle'],['lamina','Lâminas','Blades'],['larga','Corrida','Race']],
  tras:[['serie','De série','Stock'],['difusor','Difusor','Diffuser'],['corrida','Corrida','Race']],
  acab:[['fibra','Carbono','Carbon'],['paint','Cor do carro','Car colour'],['gloss','Preto','Black']]}
export const JANTES=[0x0c0d0f,0x3a3f45,0xc9ced2,0xf1f1ec,0xc79a3a,0x7a4a24,0xb3201c,0x1f5fb8,0xe2661c,0x1f8a4c,0xe85a9b]
export const PINCAS=[0xc4161c,0xf0b90b,0x1f55c4,0x1d9a4a,0xe85f14,0xeeeeea,0x0c0d0f]
export const NEON=[0x9a3cff,0x1f7bff,0x18e0d0,0x25e05a,0xff2a3c,0xff3fb0,0xffa21f,0xffffff]
// que carros aceitam que pecas: t = altura minima da borda de tras, hw = meia largura, teto = asa em cima do tejadilho
const ANC={svj:{t:.80,hw:.74},m2:{t:.975,hw:.70},f458:{t:.925,hw:.80},gt3rs:{t:.80,hw:.70},desportivo:{t:.905,hw:.84},berlina:{t:.915,hw:.74},classico:{t:.70,hw:.42},golf:{t:1.375,hw:.52,teto:1},compacto:{t:1.375,hw:.52,teto:1},suv:{t:1.56,hw:.58,teto:1},g63:{t:1.90,hw:.64,teto:1},carrinha:{t:1.78,hw:.66,teto:1}}
export const aceita=(k,q)=>{if(k==='f1')return q==='jantes'||q==='neon';if(!ANC[k])return false;const S=CARS[k];if(q==='sem')return!!(S.asa0||S.asaM)||k==='desportivo';if(q==='frente')return k!=='classico';if(q==='pincas')return k!=='golf'&&k!=='g63';if(q==='tras')return k!=='g63'&&k!=='classico'&&k!=='carrinha';return true}
export const semAsa=(k,m)=>!!(m&&m.asa&&m.asa!=='serie'&&aceita(k,'sem'))
// ------- geometria
// superficie entre seccoes; g diz que lados partilham o sombreado (liso) e quais fazem aresta
function pele(P,A,g,n){const N=A[0].length,p=[],ix=[];let k=0;for(let i=0;i<N;){let j=i+1;while(j<N&&g[j]===g[i])j++;const m=j-i+1,b=p.length/3;for(const r of A)for(let q=0;q<m;q++)p.push(...r[(i+q)%N]);for(let a=0;a<A.length-1;a++)for(let q=0;q<m-1;q++){const u=b+a*m+q,v=u+m;ix.push(u,u+1,v,v,u+1,v+1)}i=j}
  for(const[r,f]of[[A[0],1],[A[A.length-1],0]]){const b=p.length/3;for(const q of r)p.push(...q);for(let i=1;i<N-1;i++)f?ix.push(b,b+i+1,b+i):ix.push(b,b+i,b+i+1)}
  let v=0;for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;v+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])-p[a+1]*(p[b]*p[c+2]-p[b+2]*p[c])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c])}if(v<0)for(let i=0;i<ix.length;i+=3){k=ix[i];ix[i]=ix[i+1];ix[i+1]=k}
  const G=new THREE.BufferGeometry;G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setIndex(ix);G.computeVertexNormals();mat(P,G,n)}
// chapa vertical ao comprido do carro: contorno em (z,y)
function chapa(P,Q,x,e,n,f=0){pele(P,[Q.map(q=>[x-e/2+f*(q[1]-Q[0][1]),q[1],q[0]]),Q.map(q=>[x+e/2+f*(q[1]-Q[0][1]),q[1],q[0]])],Q.map((_,i)=>i),n)}
const pinta=(P,n)=>{const g=P.g[P.g.length-1],m=M[n],k=new THREE.Color(m[0]),c=g.attributes.aCol,a=g.attributes.aP;for(let i=0;i<c.count;i++){c.setXYZ(i,k.r,k.g,k.b);a.setXYZW(i,m[1],m[2],m[3],m[4])}}
// minimos quadrados em 1, x2, x4: borda de tras sem degraus
function curva(X,Y){const A=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];X.forEach((x,i)=>{const b=[1,x*x,x**4];for(let r=0;r<3;r++){for(let c=0;c<3;c++)A[r][c]+=b[r]*b[c]+(r===c&&r?1e-4:0);A[r][3]+=b[r]*Y[i]}});for(let i=0;i<3;i++)for(let r=0;r<3;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<4;c++)A[r][c]-=f*A[i][c]}const s=A.map((r,i)=>r[3]/r[i]);return x=>s[0]+s[1]*x*x+s[2]*x**4}
function borda(k){const q=medir(k);if(q.bd)return q.bd;const a=ANC[k],X=[],Z=[],Y=[];q.XS.forEach((x,e)=>{if(x>a.hw+.06)return;for(let z=-3;z<-.3;z+=.02)if(q.topo(e,z)>=a.t&&q.topo(e,z+.04)>=a.t-.02){X.push(x);Z.push(z);Y.push(q.topo(e,z+.02));return}});const z=curva(X,Z),y=curva(X,Y);const s=(x,w)=>{let e=0;while(e<q.XS.length-2&&q.XS[e+1]<Math.abs(x))e++;const t=Math.min(1,Math.max(0,(Math.abs(x)-q.XS[e])/(q.XS[e+1]-q.XS[e])));const f=i=>{const v=q.topo(i,w);return v>a.t-.25&&v<a.t+.35?v:null};const u=f(e),v=f(e+1);return u===null?v===null?y(x):v:v===null?u:u+(v-u)*t};return q.bd={z,y,s,hw:a.hw,teto:a.teto}}
function traseira(P,k,t,n){const b=borda(k),S=CARS[k],hw=b.hw,N=28,xs=Array.from({length:N+1},(_,i)=>(i/N*2-1)*hw)
  if(t==='labio'||t==='bico'){const g=t==='bico';pele(P,xs.map(x=>{const q=1-Math.abs(x/hw)**5,z=b.z(x),y=b.y(x);if(b.teto){const L=(g?.17:.085)*(.35+.65*q),w=b.y(x);return[[x,w-.004,z+.12],[x,w+(g?.022:.012),z+.02],[x,w+(g?.030:.010),z-L],[x,w+(g?.014:-.004),z-L-.004],[x,w-.055,z+.03]]}
      const H=(g?.105:.036)*q;return g?[[x,b.s(x,z+.26)-.012,z+.26],[x,b.s(x,z+.15)+H*.22,z+.15],[x,y+H*.62,z+.05],[x,y+H,z-.045],[x,y+H-.013,z-.05],[x,y-.045,z+.012]]:[[x,b.s(x,z+.085)-.01,z+.085],[x,y+H*.62,z+.03],[x,y+H,z-.022],[x,y+H-.010,z-.026],[x,y-.03,z+.012]]}),g&&!b.teto?[0,0,0,1,2,3]:[0,0,1,2,3],n);return}
  const f=b.teto?.52:1,O={rua:{c:.23,h:.155,w:Math.min(1.42,hw*1.86),px:hw*.60,i:.10},gt:{c:.29,h:.27,w:Math.min(1.62,S.W-.22),px:.44,i:.12},cisne:{c:.32,h:.40,w:Math.min(1.74,S.W-.14),px:.42,i:.13},dupla:{c:.30,h:.33,w:Math.min(1.68,S.W-.18),px:.46,i:.10}}[t];if(!O)return
  const px=Math.min(O.px,hw*.8),zE=b.z(0),zb=b.z(px)+(b.teto?.16:.17),yb=b.s(px,zb)-.012,yw=b.y(0)+O.h*f+.01,zw=zE+(b.teto?.02:.03);asa(P,O.c,yw,zw,O.w,O.i,t==='rua'?.018:0);pinta(P,n)
  if(t==='dupla'){asa(P,O.c*.46,yw+.085,zw-O.c*.52,O.w-.02,.42);pinta(P,n)}
  for(const s of[-1,1]){const x=s*O.w/2,c=O.c
    if(t==='rua')chapa(P,[[zw+c*.5,yw-.01],[zw+c*.35,yw+.022],[zw-c*.62,yw+.06],[zw-c*.62,yw+.015],[zw-c*.1,yw-.045],[zw+c*.4,yw-.045]],x,.014,n)
    else{const d=t==='dupla';chapa(P,[[zw+c*.62,yw-.06],[zw+c*.60,yw+.03],[zw+c*.25,yw+(d?.11:.07)],[zw-c*(d?.98:.72),yw+(d?.17:.10)],[zw-c*(d?.98:.72),yw-.02],[zw-c*.35,yw-(d?.15:.12)],[zw+c*.30,yw-(d?.15:.12)]],x,.013,n==='paint'?'paint':'fibra')}
    if(t==='cisne'){const cu=new THREE.CatmullRomCurve3([[yb-.02,zb+.10],[yb+(yw-yb)*.55,zb+.075],[yw+.055,zw+c*.42],[yw+.088,zw+c*.12],[yw+.075,zw-c*.10],[yw+.022,zw-c*.20]].map(q=>new THREE.Vector3(s*px,q[0],q[1]))),m=22,pt=cu.getPoints(m);pele(P,pt.map((q,i)=>{const a=pt[Math.max(0,i-1)],e=pt[Math.min(m,i+1)],l=Math.hypot(e.y-a.y,e.z-a.z)||1,ny=(e.z-a.z)/l,nz=-(e.y-a.y)/l,w=.055*(1-.62*i/m);return[[q.x-.008,q.y+ny*w,q.z+nz*w],[q.x+.008,q.y+ny*w,q.z+nz*w],[q.x+.008,q.y-ny*w,q.z-nz*w],[q.x-.008,q.y-ny*w,q.z-nz*w]]}),[0,1,2,3],'fibra');cx(P,.05,.012,.20,s*px,yb+.004,zb+.09,'black')}
    else{const g=t==='rua'?.05:.075;chapa(P,[[zb+g,yb],[zw+c*.20,yw-.012],[zw-c*.18,yw-.016],[zb-g*1.1,yb]],s*px,t==='rua'?.020:.014,t==='rua'?n:'fibra');if(t!=='rua')cx(P,.05,.012,g*2.6,s*px,yb+.006,zb,'black')}}}
// contorno do para-choques: pontos com a normal para fora
function contorno(V,s0){const L=[];let h=0;while(h<V.length-1&&Math.abs(V[h+1])<8&&(V[0]-V[h+1])*s0<.46)h++;const R=[];for(let i=-h;i<=h;i++){const g=j=>V[Math.min(h,Math.abs(j))];R.push([i*.05,(g(i-1)+g(i)*2+g(i+1))/4])}return R.map((p,i)=>{const a=R[Math.max(0,i-1)],b=R[Math.min(R.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[p[0],p[1],-(b[1]-a[1])/l*s0,(b[0]-a[0])/l*s0]})}
const baixo=(V,n)=>{let m=9;for(let i=0;i<n;i++)m=Math.min(m,V[i]);return m}
const fila=(C,Q)=>C.map((c,i)=>Q(i/(C.length-1)*2-1).map(([o,y])=>[c[0]+c[2]*o,y,c[1]+c[3]*o]))
function frente(P,k,t,n){const q=medir(k),C=contorno(q.F,1),y=baixo(q.FB,9),L=C.length
  if(t==='labio')pele(P,fila(C,u=>{const e=1-.5*u**6;return[[-.10,y+.060],[.006,y+.052],[.036*e,y+.010],[.030*e,y-.014],[-.14,y-.014]]}),[0,1,2,3,4],n)
  else{const X=t==='corrida'?.105:.062;pele(P,fila(C,u=>{const e=1-.25*u**4;return[[-.20,y-.002],[X*e,y-.004],[X*e+.004,y-.010],[X*e,y-.016],[-.20,y-.016]]}),[0,1,1,2,3],n)
    if(t==='lamina')pele(P,fila(C,()=>[[-.08,y+.040],[.010,y+.034],[.014,y-.004],[-.10,y-.004]]),[0,1,2,3],'gloss')
    for(const s of[-1,1]){const c=C[Math.round((L-1)*(.5+s*.17))];const a=[c[0],y+.13,c[1]-.015],b=[c[0],y-.004,c[1]+X*.86],l=Math.hypot(b[1]-a[1],b[2]-a[2]);P.cyl(.005,.005,l,a[0],(a[1]+b[1])/2,(a[2]+b[2])/2,'#c9ced2',{rx:-Math.atan2(b[2]-a[2],a[1]-b[1]),m:.9,r:.25,s:8})
      if(t==='corrida'){const e=s<0?0:L-1,f=C[e];chapa(P,[[f[1]-.16,y-.012],[f[1]-.13,y+.10],[f[1]+.03,y+.055],[f[1]+.08,y-.012]],f[0]+s*.055,.010,n)
        for(const[h,w]of[[.15,.048],[.26,.034]]){const I=s<0?C.slice(0,8):C.slice(-8);if(s>0)I.reverse();pele(P,I.map((c,i)=>{const u=i/7,o=w*Math.sin(Math.PI*Math.min(1,u*1.0+.14)),g=y+h+.075*(1-u)**1.6;return[[-.05,g],[o,g+.012*(o/w)],[o,g+.012*(o/w)-.007],[-.05,g-.007]].map(([o,y])=>[c[0]+c[2]*o,y,c[1]+c[3]*o])}),[0,1,2,3],n)}}}}}
function saias(P,k,t,n){const q=medir(k),S=CARS[k],z1=S.wb/2-S.r-.085,z0=-(S.wb/2-(S.rt||S.r)-.085);let X=0;for(let z=-.3;z<=.3;z+=.04)X=Math.max(X,q.lado(z));let y=9;for(let z=-.4;z<=.4;z+=.04)y=Math.min(y,q.baixo(z));const N=14,Z=Array.from({length:N+1},(_,i)=>z0+(z1-z0)*i/N)
  for(const s of[-1,1]){if(t!=='lamina')pele(P,Z.map((z,i)=>{const u=i/N,e=.6+.4*Math.min(1,Math.min(u,1-u)*7);return[[X-.11,y+.105],[X+.008*e,y+.090],[X+.030*e,y+.030],[X+.022*e,y-.012],[X-.12,y-.012]].map(p=>[s*p[0],p[1],z])}),[0,0,1,2,3],t==='larga'&&n==='fibra'?'paint':n)
    if(t!=='discreta'){const E=t==='larga'?.085:.062;pele(P,Z.map((z,i)=>{const u=i/N,e=E*(.35+.65*Math.min(1,(1-u)*5))*(u<.02?.9:1);return[[X-.14,y-.010],[X+e,y-.012],[X+e,y-.024],[X-.14,y-.024]].map(p=>[s*p[0],p[1],z])}),[0,1,2,3],n)
      chapa(P,[[z0+.01,y-.02],[z0+.0,y+.10],[z0+.07,y+.095],[z0+.30,y+.0],[z0+.32,y-.02]],s*(X+E-.004),.010,n);if(t==='larga')for(let i=0;i<4;i++)chapa(P,[[.10+i*.13,y-.014],[.115+i*.13,y+.028],[.15+i*.13,y-.014]],s*(X+E-.018),.008,n)}}}
function difusor(P,k,t,n){const q=medir(k),r=t==='corrida';let z=9;for(let i=0;i<6;i++)z=Math.min(z,q.R[i]);const y=baixo(q.RB,7)+.028,w=Math.min(.56,CARS[k].W/2-CARS[k].ww-.10),e=r?.085:.02,g=r?.10:.06,m=r?7:5;pele(P,[-1,1].map(s=>[[z+.42,y-g*.95],[z-e,y+.012],[z-e-.004,y-.002],[z+.42,y-g*.95-.014]].map(p=>[s*w,p[1],p[0]])),[0,1,2,3],n)
  for(let i=0;i<m;i++)chapa(P,[[z+.36,y-g*.9-.008],[z-e-.008,y+.006],[z-e-.012,y-g*.55],[z+.10,y-g*1.02],[z+.34,y-g*1.08]],(i/(m-1)*2-1)*w,.009,n)
  if(r){cx(P,.11,.045,.03,0,y+.034,z-e+.012,'black');cx(P,.085,.026,.012,0,y+.034,z-e-.006,'tail')}}
// conjunto completo de pecas de um carro; null se estiver tudo de serie
const PC=new Map
export function pecas(k,m){if(!m||!ANC[k])return null;const f=q=>m[q]&&m[q]!=='serie'&&aceita(k,q)?m[q]:0,a=f('asa'),b=f('frente'),c=f('saia'),d=f('tras'),n=m.acab||'fibra';const h=[k,a,b,c,d,n].join();if(PC.has(h))return PC.get(h);const P=new Parts;if(a&&a!=='sem')traseira(P,k,a,n);if(b)frente(P,k,b,n);if(c)saias(P,k,c,n);if(d)difusor(P,k,d,n);const g=P.g.length?P.done():null;if(PC.size>40)PC.clear();PC.set(h,g);return g}
// jantes e pincas: muda a cor dos vertices de metal da roda
export function pintaRoda(g,m){if(!m||m.jantes==null&&m.pincas==null)return g;const c=g.attributes.aCol=g.attributes.aCol.clone(),a=g.attributes.aP=g.attributes.aP.clone(),p=g.attributes.position,J=m.jantes!=null&&new THREE.Color(m.jantes),I=m.pincas!=null&&new THREE.Color(m.pincas);const cl=J&&(J.r+J.g+J.b)/3;for(let i=0;i<c.count;i++){const r=a.getX(i),t=a.getY(i);if(J&&t>=.65&&Math.abs(r-.32)>.004){c.setXYZ(i,J.r,J.g,J.b);const pr=m.jantes===0xc9ced2;a.setX(i,pr?.22:.30);a.setY(i,pr?.9:cl<.08?.55:.35)}else if(I&&t<=.12){const u=c.getX(i),v=c.getY(i),w=c.getZ(i);if(Math.max(u,v,w)-Math.min(u,v,w)>.2&&Math.hypot(p.getY(i),p.getZ(i))>.075)c.setXYZ(i,I.r,I.g,I.b)}}return g}
