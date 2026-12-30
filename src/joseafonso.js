// Largo José Afonso: auditorio ao ar livre em terracota, medido na fotografia aerea de 2025 e no levantamento a laser.
// Recinto 1,7 m abaixo da rua com bancadas dos dois lados, rampas entre muros, portico aberto de 19,5 m e plataforma com degraus.
import {THREE,U} from './materials.js'
const cl=(x,a,b)=>x<a?a:x>b?b:x,lin=(x,a,b,p,q)=>p+(q-p)*cl((x-a)/(b-a),0,1)
const wo=z=>-446+(z-199.6)*.4167,wi=z=>-441.6+(z-199.7)*.4314,ex=z=>-388.8-(z-186)*.27875,ei=z=>z<199?-393.6-(z-185.5)*.1481:-395.6-(z-199)*.4,pw=z=>-452.6+(z-209.8)*.4033
const F0=1.3,PL=4.3,RU=2.95,BX=-407.5,ZS=242
// buracos convexos a abrir no terreno, no sentido dos ponteiros visto de cima
export const BURACOS=[[[-445.95,199.6],[-392.55,199.2],[-404.95,243.9],[-427.6,243.9]],[[-393.55,185.6],[-388.75,185.95],[-392.4,199.3],[-395.6,199.3]]]
export const PILARES=[[[-438.4,217],[-433.4,217],[-433.35,229.5],[-433.8,229.5]],[[-402.8,217],[-397.8,217],[-401.3,229.5],[-401.75,229.5]]]
// distancia a borda da plataforma, para os degraus de fora
const borda=(x,z)=>{const w=(x-pw(z))*.9275,n=x<wo(z)?z-209.8:99,s=((-411.1-x)*.244+(266-z)*.9698);return Math.min(w,n<99&&z<230?n:99,s)}
// altura do chao dentro do recinto; null fora
export function jafH(x,z){if(x<-453||x>-388.7||z<185.5||z>270.6)return null
  if(z<199.5)return x>ei(z)&&x<ex(z)?lin(z,186,206,2.78,F0):null
  const a=wo(z),b=ex(z);if(x>=b)return null
  if(z<243.5&&x>a){if(z<214.5){if(x<wi(z))return lin(z,200,214,2.92,F0);if(x>ei(z)&&z<212.5)return lin(z,186,206,2.78,F0);return lin(z,199.5,214.5,RU+.05,F0)}
    if(z<233)return F0;if(x>BX)return z<ZS?F0:PL;return lin(z,233,243.5,F0+.1,PL)}
  if(z<209.8||x<pw(z)&&z>=209.8)return null
  const d=borda(x,z);return d<=0?null:lin(d,0,3.6,3.05,PL)}
// carros no parque de estacionamento e araucarias altas que a fotografia mostra: juntam-se aos objetos do bloco
export function jafMais(t,ht){if(t.x!==-512)return
  if(t.z===0){let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(const x0 of[-343.9,-331.5])for(let i=0;i<11;i++){if(x0>-340&&i<1||r()<.27)continue;const z=207.9+i*2.65,x=x0+(z-206.6)*.045+(r()-.5)*.4;t.K.push([x,z,(r()<.75?90:-90)+(r()-.5)*4,Math.floor(r()*999),ht(x,z)])}}
  t.t=t.t.filter(e=>Math.hypot(e[0]+394,e[1]-266)>13);for(const[x,z,k]of[[-399,259,182],[-392.5,266,196],[-400.5,272,170],[-386,258.5,160],[-388,273,150]])if(z<256===(t.z===0))t.t.push([x,z,18,k,ht(x,z)])}
class B{constructor(){this.p=[];this.n=[];this.c=[];this.a=[];this.k=new THREE.Color;this.s=7}
  r(){this.s=(this.s*16807)%2147483647;return this.s/2147483647}
  q(A,C,D,E,n,col,r=.85,m=0,em=0,v=0){let P=[A,C,D,E].filter(Boolean);const u=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],w=[D[0]-A[0],D[1]-A[1],D[2]-A[2]];let N=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(N[0]*n[0]+N[1]*n[1]+N[2]*n[2]<0){P=P.reverse();N=N.map(t=>-t)}const L=Math.hypot(...N)||1;N=N.map(t=>t/L);this.k.set(col);const f=1+(this.r()-.5)*v,g=1+(this.r()-.5)*v*.35;
    for(let i=1;i<P.length-1;i++)for(const q of[P[0],P[i],P[i+1]]){this.p.push(...q);this.n.push(...N);this.c.push(this.k.r*f,this.k.g*f*g,this.k.b*f*g);this.a.push(r,m,0,em)}}
  // parede entre dois pontos, em paineis; b0,b1,t0,t1 = base e topo em cada ponta; n = lado visivel
  mur(A,C,b0,b1,t0,t1,n,col,o={}){const L=Math.hypot(C[0]-A[0],C[1]-A[1]),nx=Math.max(1,Math.round(L/(o.w||2.4))),H=Math.max(t0-b0,t1-b1),ny=Math.max(1,Math.round(H/(o.h||2.4)));const P=(i,j)=>{const u=i/nx,b=b0+(b1-b0)*u,t=t0+(t1-t0)*u;return[A[0]+(C[0]-A[0])*u,b+(t-b)*j/ny,A[1]+(C[1]-A[1])*u]};for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)this.q(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),n,col,o.r??.88,0,0,o.v??.07)}
  // muro com espessura: duas faces, topo e pontas
  muro(A,C,b0,b1,t0,t1,e,col,o){const L=Math.hypot(C[0]-A[0],C[1]-A[1]),nx=(C[1]-A[1])/L*e/2,nz=-(C[0]-A[0])/L*e/2,s=(p,k)=>[p[0]+nx*k,p[1]+nz*k];this.mur(s(A,1),s(C,1),b0,b1,t0,t1,[nx,0,nz],col,o);this.mur(s(A,-1),s(C,-1),b0,b1,t0,t1,[-nx,0,-nz],col,o);const v=(p,y)=>[p[0],y,p[1]];this.q(v(s(A,1),t0),v(s(C,1),t1),v(s(C,-1),t1),v(s(A,-1),t0),[0,1,0],'#e29470',.85);this.q(v(s(A,1),b0),v(s(A,-1),b0),v(s(A,-1),t0),v(s(A,1),t0),[A[0]-C[0],0,A[1]-C[1]],col);this.q(v(s(C,1),b1),v(s(C,-1),b1),v(s(C,-1),t1),v(s(C,1),t1),[C[0]-A[0],0,C[1]-A[1]],col)}
  cx(x0,y0,z0,x1,y1,z1,col,r=.8,m=0,em=0,v=0){const a=[x0,y0,z0],b=[x1,y0,z0],c=[x1,y0,z1],d=[x0,y0,z1],e=[x0,y1,z0],f=[x1,y1,z0],g=[x1,y1,z1],h=[x0,y1,z1];this.q(e,f,g,h,[0,1,0],col,r,m,em,v);this.q(a,b,c,d,[0,-1,0],col,r,m,em,v);this.q(a,b,f,e,[0,0,-1],col,r,m,em,v);this.q(d,c,g,h,[0,0,1],col,r,m,em,v);this.q(a,d,h,e,[-1,0,0],col,r,m,em,v);this.q(b,c,g,f,[1,0,0],col,r,m,em,v)}
  // barra entre dois pontos
  bar(A,C,e,col,r=.4,m=.7){const d=new THREE.Vector3(C[0]-A[0],C[1]-A[1],C[2]-A[2]),L=d.length();d.normalize();const u=Math.abs(d.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);const s=new THREE.Vector3().crossVectors(d,u).normalize(),t=new THREE.Vector3().crossVectors(s,d);const P=(q,i,j)=>[q[0]+(s.x*i+t.x*j)*e/2,q[1]+(s.y*i+t.y*j)*e/2,q[2]+(s.z*i+t.z*j)*e/2];for(const[i,j,k,l]of[[1,1,1,-1],[-1,1,-1,-1],[1,1,-1,1],[1,-1,-1,-1]])this.q(P(A,i,j),P(A,k,l),P(C,k,l),P(C,i,j),[s.x*(i+k)+t.x*(j+l),s.y*(i+k)+t.y*(j+l),s.z*(i+k)+t.z*(j+l)],col,r,m)}
  geo(){const g=new THREE.BufferGeometry;for(const[k,v,s]of[['position',this.p,3],['normal',this.n,3],['aCol',this.c,3],['aP',this.a,4]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,s));return g}}
const OR='#d67a50',LA='#b97152',LB='#bf7857',DE='#b0674a',UP=[0,1,0]
// ladrilhos entre z0 e z1, com x limitado por duas funcoes; altura constante
function lajes(b,z0,z1,xa,xb,y,cols,w=1.25,d=1.25,v=.16){const nz=Math.max(1,Math.round((z1-z0)/d));for(let j=0;j<nz;j++){const za=z0+(z1-z0)*j/nz,zb=z0+(z1-z0)*(j+1)/nz;const a0=xa(za),a1=xa(zb),b0=xb(za),b1=xb(zb),n=Math.max(1,Math.round(Math.max(b0-a0,b1-a1)/w));for(let i=0;i<n;i++){const u=i/n,t=(i+1)/n;b.q([a0+(b0-a0)*u,y,za],[a0+(b0-a0)*t,y,za],[a1+(b1-a1)*t,y,zb],[a1+(b1-a1)*u,y,zb],UP,cols[Math.floor(b.r()*cols.length)],.82,0,0,v)}}}
function bancada(b,z0,z1,n,y0,y1,xa,xb){for(let i=0;i<n;i++){const za=z0+(z1-z0)*i/n,zb=z0+(z1-z0)*(i+1)/n,up=y1>y0,h=up?y0+(y1-y0)*(i+1)/n:y0+(y1-y0)*i/n,hp=(y1-y0)/n;lajes(b,za,zb,xa,xb,h,[LA,LB,LA],1.3,2,.14);const zr=up?za:zb,yl=up?h-hp:h+hp;const x0=xa(zr),x1=xb(zr),m=Math.round((x1-x0)/2.6);for(let k=0;k<m;k++){const p=x0+(x1-x0)*k/m,q=x0+(x1-x0)*(k+1)/m;b.q([p,yl,zr],[q,yl,zr],[q,h,zr],[p,h,zr],[0,0,up?-1:1],DE,.88,0,0,.1)}}}
function mural(){const c=document.createElement('canvas');c.width=560;c.height=640;const g=c.getContext('2d');let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;const poly=(cor,...p)=>{g.fillStyle=cor;g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]);g.fill()},el=(cor,x,y,a,b,r=0)=>{g.fillStyle=cor;g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()}
  g.fillStyle='#b4553a';g.fillRect(0,0,560,640);g.fillStyle='#7c3427';g.fillRect(0,0,560,26);g.fillRect(0,0,30,640);poly('#a4452f',30,26,560,26,530,60,60,60);
  for(let i=0;i<9;i++)poly(['#c3684a','#a94d36','#b96046','#96412f'][i%4],60+R()*200,60+R()*300,200+R()*330,60+R()*200,260+R()*270,260+R()*330,60+R()*200,300+R()*300);poly('#8b98a0',360,70,530,70,530,330,420,300);poly('#a3aeb2',400,90,530,120,530,240,440,210);
  // agua e barcos ao fundo
  poly('#6f4a3c',60,520,530,480,530,614,60,614);for(let i=0;i<14;i++){g.strokeStyle=i%2?'#d59a74':'#5a372d';g.lineWidth=3;const y=520+R()*88,x=70+R()*380;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+30,y-8,x+70+R()*30,y);g.stroke()}
  // rapaz de boina com uma caixa de peixe
  poly('#4a3a34',222,440,275,440,268,560,232,560);poly('#4a3a34',290,440,340,440,336,560,300,560);el('#c99a78',250,572,17,22);el('#c99a78',318,572,17,22);el('#3a2a25',246,596,28,12);el('#3a2a25',324,596,28,12);
  poly('#6b6a66',212,340,352,340,350,452,284,430,216,452);poly('#8f8d86',208,214,356,214,364,352,200,352);poly('#74726c',256,214,308,214,282,300);poly('#7f7d77',208,216,176,300,196,330,226,262);poly('#7f7d77',356,216,390,300,368,330,340,262);
  el('#c99a78',282,166,41,50);el('#b78563',262,172,13,30);poly('#4d3b33',232,150,250,112,318,112,334,150,300,140,262,140);el('#57463d',284,118,60,26,-.08);poly('#3f312b',236,136,330,130,346,146,300,142,240,150);for(const x of[266,300])el('#2b201c',x,166,6,4);g.strokeStyle='#8a5d45';g.lineWidth=4;g.beginPath();g.moveTo(283,168);g.lineTo(280,184);g.moveTo(270,196);g.quadraticCurveTo(284,203,298,195);g.stroke();
  poly('#a87949',168,296,398,284,404,340,172,352);poly('#8a5f36',168,316,400,304,401,312,169,324);for(let i=0;i<9;i++){const x=184+i*24;el(i%2?'#cfd6d8':'#9fb0b8',x,288-i*.9-R()*6,17,6.5,-.35);poly('#8397a0',x+12,284-i,x+24,274-i,x+22,290-i);el('#222',x-9,290-i,1.8,1.8)}el('#c99a78',186,336,15,12);el('#c99a78',386,322,15,12);
  // gaivota, folhas e caixotes
  g.strokeStyle='#f0ece2';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(420,176);g.quadraticCurveTo(450,142,470,172);g.quadraticCurveTo(492,146,520,166);g.stroke();el('#f0ece2',470,178,16,7);
  poly('#7d5a3a',400,520,510,505,516,590,404,604);poly('#956d47',400,540,512,526,513,534,401,548);for(let i=0;i<120;i++){const top=i<70,x=top?330+R()*210:36+R()*56,y=top?30+R()*46*(1-(540-x)/330)+R()*18:330+R()*270;el(['#4f6b35','#6f8a3e','#90a04c','#3f5a30','#c9a23f'][Math.floor(R()*5)],x,y,6+R()*9,3+R()*4,R()*3)}
  for(let i=0;i<5200;i++){g.fillStyle=R()<.5?'rgba(255,225,195,.05)':'rgba(40,15,8,.06)';g.fillRect(R()*560,R()*640,2+R()*5,1+R()*3)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export class JoseAfonso{
  constructor(scene,W){this.W=W;const b=new B,b2=new B
    // --- chao, rampas e bancadas
    lajes(b,214.5,233,z=>wo(z)+.1,z=>ex(z),F0,[LB,LA,LB],1.7,1.7,.06);lajes(b,212.4,214.5,z=>wo(z),z=>ex(z),F0,[LB,LA],1.7,2.1,.06);lajes(b,233,ZS,()=>BX,z=>ex(z),F0,[LB,LA],2.6,2.2,.09)
    bancada(b,199.5,214.5,10,RU+.02,F0,z=>wi(z),z=>Math.min(ei(z),-395.6));bancada(b,233,243.5,12,F0,PL,z=>wo(z),()=>BX)
    const ramp=(z0,z1,xa,xb,h)=>{for(let i=0;i<10;i++){const a=z0+(z1-z0)*i/10,c=z0+(z1-z0)*(i+1)/10;b.q([xa(a),h(a),a],[xb(a),h(a),a],[xb(c),h(c),c],[xa(c),h(c),c],UP,LB,.85,0,0,.08)}}
    ramp(199.6,214.5,wo,wi,z=>lin(z,200,214,2.92,F0)+.01);ramp(185.6,212.5,ei,ex,z=>lin(z,186,206,2.78,F0)+.01)
    // --- plataforma: degraus piramidais e lajedo
    const n=8,W2=3.6/n;for(let i=0;i<n;i++){const y=3+(PL-3)*(i+1)/n,o0=i*W2,o1=(i+1)*W2,f=o=>{const k=o/.9275;const A=[pw(209.8+o)+k,209.8+o],Z=266-o/.9698,m=.2516,x0=(()=>{let z=268;for(let q=0;q<9;q++)z=Z+(-411.1-(pw(z)+k))*m;return z})(),S=[pw(x0)+k,x0],E=[-411.1,Z];return[[wo(209.8+o)-.1,209.8+o],A,S,E]};const p=f(o0),q=f(o1);for(let e=0;e<3;e++){const A=p[e],C=p[e+1],D=q[e+1],E=q[e],L=Math.hypot(C[0]-A[0],C[1]-A[1]),m=Math.max(1,Math.round(L/2.2));const nx=(C[1]-A[1])/L,nz=-(C[0]-A[0])/L,out=e===0?[0,0,-1]:e===1?[-1,0,.4]:[.2,0,1];for(let j=0;j<m;j++){const g=(P,Q,t)=>[P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t],a=g(A,C,j/m),c=g(A,C,(j+1)/m),d=g(E,D,(j+1)/m),h=g(E,D,j/m);b.q([a[0],y,a[1]],[c[0],y,c[1]],[d[0],y,d[1]],[h[0],y,h[1]],UP,LB,.85,0,0,.12);b.q([a[0],i?y-(PL-3)/n:2.4,a[1]],[c[0],i?y-(PL-3)/n:2.4,c[1]],[c[0],y,c[1]],[a[0],y,a[1]],out,DE,.9,0,0,.08)}}}
    const xp=z=>pw(z)+3.6/.9275;lajes(b,213.4,243.5,xp,z=>wo(z),PL,[LA,LB,LB],.95,.95,.10);const zf=x=>266-3.6/.9698+(-411.1-x)*.2516
    for(let j=0;j<22;j++){const za=243.5+j*1.05,zb=za+1.05;const l=z=>xp(z),r=z=>ex(z);const c0=Math.max(l(za),l(zb)),n2=Math.ceil((r(za)-c0)/1.25);for(let i=0;i<n2;i++){const x0=c0+(r(za)-c0)*i/n2,x1=c0+(r(za)-c0)*(i+1)/n2;const a=Math.min(za,zf(x0)),c=Math.min(zb,zf(x0)),d=Math.min(zb,zf(x1)),e=Math.min(za,zf(x1));if(c-a<.01&&d-e<.01)continue;b.q([x0,PL,a],[x1,PL,e],[x1,PL,d],[x0,PL,c],UP,[LA,LB,LB][Math.floor(b.r()*3)],.82,0,0,.10)}b.q([l(za)-.02,PL-.005,za],[c0+.02,PL-.005,za],[c0+.02,PL-.005,zb],[l(zb)-.02,PL-.005,zb],UP,LB,.85)}
    lajes(b,ZS,243.5,()=>BX,z=>ex(z),PL,[LA,LB],1.25,.8)
    // --- muros
    const M=(A,C,b0,b1,t0,t1,e=.42)=>{b.muro(A,C,b0,b1,t0,t1,e,OR);W.pt.seg(A[0],A[1],C[0],C[1],Math.min(b0,b1),Math.max(t0,t1))};const p=(f,z)=>[f(z),z]
    M(p(wo,199.6),p(wo,217),1.2,1.2,4.1,4.35);M(p(wo,217),p(wo,244),1,1,5.15,5.15);M(p(wi,199.7),p(wi,215.2),1.2,1.2,3.95,3.95,.36);M(p(ei,185.6),p(ei,199),1.2,1.2,3.95,3.95,.36);M(p(ei,199),p(ei,212.5),1.2,1.2,3.95,3.95,.36);M(p(ex,186),p(ex,217),1.2,1.2,4.35,4.35);M(p(ex,217),p(ex,265.6),1,1,5.15,5.15)
    b.mur([BX,ZS],[ex(ZS),ZS],1.2,1.2,PL,PL,[0,0,-1],OR);b.q([BX+.6,F0,ZS-.03],[BX+2.4,F0,ZS-.03],[BX+2.4,3.6,ZS-.03],[BX+.6,3.6,ZS-.03],[0,0,-1],'#221c1b',.5,.3);W.pt.seg(BX,ZS,ex(ZS),ZS,0,PL+.9)
    for(let i=0;i<12;i++){const a=233+10.5*i/12,c=233+10.5*(i+1)/12;if(a>=ZS)break;b.q([BX,1.2,a],[BX,1.2,c],[BX,F0+3*(i+1)/12,c],[BX,F0+3*(i+1)/12,a],[1,0,0],OR,.88,0,0,.05)}for(let i=0;i<4;i++){const a=233.6+i*2.3,c=a+2.3;W.pt.seg(BX,a,BX,c,0,lin(a+.6,233,243.5,F0,PL)+.7)}
    // corrimao
    for(let i=0;i<=8;i++){const z=233.2+i*1.22,y=lin(z,233,243.5,F0+.2,PL);b.bar([BX-.1,y,z],[BX-.1,y+1,z],.055,'#6d6f70')}for(const h of[.35,.68,1])b.bar([BX-.1,F0+.2+h,233.2],[BX-.1,lin(242.96,233,243.5,F0+.2,PL)+h,242.96],.045,'#777a7b');for(const h of[.5,1])b.bar([BX,PL+h,ZS],[ex(ZS),PL+h,ZS],.05,'#777a7b');for(let i=0;i<=3;i++){const x=BX+(ex(ZS)-BX)*i/3;b.bar([x,PL,ZS],[x,PL+1,ZS],.05,'#6d6f70')}
    // caleiras escuras junto as bancadas
    for(const z of[214.62,232.7])b.q([wo(z)+.4,F0+.012,z],[ei(212.5),F0+.012,z],[ei(212.5),F0+.012,z+.3],[wo(z)+.4,F0+.012,z+.3],UP,'#2c2624',.7,.3)
    // --- portico: moldura grossa a norte, que abre em funil ate arestas finas a sul
    const T=19.5,BN=16.8,BS=19.05,zn=217,zs=229.5,w0=-438.4,w1=-433.4,e1=-402.8,e0=-397.8,W0=-433.8,W1=-433.35,E1=-401.75,E0=-401.3,o={w:2.45,h:1.25,v:.05,r:.9}
    b.mur([w0,zn],[w1,zn],1.2,1.2,T,T,[0,0,-1],OR,o);b.mur([e1,zn],[e0,zn],1.2,1.2,T,T,[0,0,-1],OR,o);b.mur([w1,zn],[e1,zn],BN,BN,T,T,[0,0,-1],OR,o)
    b.mur([w0,zn],[W0,zs],3.9,3.9,T,T,[-1,0,.4],OR,o);b.mur([e0,zn],[E0,zs],1.2,1.2,T,T,[1,0,-.28],OR,o)
    b.mur([W0,zs],[W1,zs],1.2,1.2,T,T,[0,0,1],OR);b.mur([E1,zs],[E0,zs],1.2,1.2,T,T,[0,0,1],OR);b.mur([W1,zs],[E1,zs],BS,BS,T,T,[0,0,1],OR,o)
    for(let i=0;i<16;i++){const u=i/16,v=(i+1)/16,P=(k,z)=>z===zn?w0+(e0-w0)*k:W0+(E0-W0)*k;b.q([P(u,zn),T-.25,zn+.3],[P(v,zn),T-.25,zn+.3],[P(v,zs),T-.25,zs-.3],[P(u,zs),T-.25,zs-.3],UP,i%2?'#515256':'#54555a',.8);const Q=(k,z)=>z===zn?w1+(e1-w1)*k:W1+(E1-W1)*k;b.q([Q(u,zn),BN,zn],[Q(v,zn),BN,zn],[Q(v,zs),BS,zs],[Q(u,zs),BS,zs],[0,-1,0],i%2?'#2e2b2b':'#343130',.75)}
    for(const[A,C,n]of[[[w0,zn],[e0,zn],[0,0,-1]],[[W0,zs],[E0,zs],[0,0,1]]]){const z0=A[1],k=n[2]*-.34;b.q([A[0],T,z0],[C[0],T,z0],[C[0],T,z0+k],[A[0],T,z0+k],UP,'#e29470')}
    // galerias tecnicas nas paredes de dentro: chapa e vidro escuros em quadricula, pisos de grelha
    for(const[A,C,s]of[[[w1,zn],[W1,zs],1],[[e1,zn],[E1,zs],-1]]){const L=zs-zn,y0=F0,x=u=>A[0]+(C[0]-A[0])*u,z=u=>zn+L*u,tp=u=>BN+(BS-BN)*u;const nu=9,nv=11;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u=i/nu,v=(i+1)/nu,ya=(q,j)=>y0+(tp(q)-y0)*j/nv,g=(i+j)%5===0;b.q([x(u),ya(u,j),z(u)],[x(v),ya(v,j),z(v)],[x(v),ya(v,j+1),z(v)],[x(u),ya(u,j+1),z(u)],[s,0,0],g?'#4a4d4f':j%2?'#34373a':'#2b2e31',g?.6:.22,g?.2:.55,(i*5+j*3)%7===1?8:0,.25)}
      const q=s*.10;for(let i=0;i<=nu;i++){const u=i/nu;b.bar([x(u)+q,y0,z(u)],[x(u)+q,tp(u),z(u)],.13,'#4b4744',.55,.5)}for(let j=1;j<nv;j++){const y=y0+(BN-y0)*j/nv,c=j%2===0;if(c)b.cx(Math.min(x(0),x(0)+s*.75),y-.07,zn+.5,Math.max(x(0),x(0)+s*.75),y+.05,zs-.6,'#57514d',.6,.5);b.bar([x(0)+(c?s*.75:q),y+(c?.95:0),zn+.5],[x(1)+(c?s*.75:q),y+(c?.95:0),zs-.6],.07,'#5d5753',.5,.6);
        if(c)b2.cx(x(.5)+s*.30-.05,y-.16,zn+1.2,x(.5)+s*.30+.05,y-.09,zs-1.4,'#ffe2ad',.4,0,5)}}
    // grelha de iluminacao suspensa, em dois paineis
    const gy=13.5;for(const[a,c]of[[-431.5,-419.2],[-417.4,-403.6]]){for(let i=0;i<=8;i++){const x=a+(c-a)*i/8;b.bar([x,gy,218.6],[x,gy,227.6],.09,'#8b8784',.4,.7);if(i<8)for(let j=0;j<6;j++){const z=218.6+j*1.5;b.bar([x,gy,z],[x+(c-a)/8,gy+.55,z+1.5],.05,'#8b8784',.4,.7)}}for(let j=0;j<=6;j++){const z=218.6+j*1.5;b.bar([a,gy,z],[c,gy,z],.08,'#8b8784',.4,.7);b.bar([a,gy+.55,z],[c,gy+.55,z],.06,'#7c7875',.4,.7)}for(const x of[a+.6,c-.6])for(const z of[219.2,227])b.bar([x,gy,z],[x,17.2,z],.04,'#666',.4,.7);for(let i=0;i<4;i++){const x=a+1.6+i*(c-a-3.2)/3;b.cx(x-.2,gy-.45,222.8,x+.2,gy-.05,223.2,'#26262a',.5,.4);b2.cx(x-.15,gy-.47,222.85,x+.15,gy-.45,223.15,'#fff0d0',.4,0,5)}}
    // candeeiros por cima do mural
    for(let i=0;i<4;i++){const u=.14+i*.24,x=w0+(W0-w0)*u,z=zn+(zs-zn)*u;b.bar([x,T,z],[x-1.1,T+.35,z+.40],.06,'#3a3a3c');b2.cx(x-1.35,T+.2,z+.25,x-.95,T+.32,z+.65,'#ffdf9c',.4,0,5)}
    // bancos compridos de madeira e pilaretes ao longo da rua
    const banco=(x,z,a,L=9)=>{const c=Math.cos(a),s=Math.sin(a),P=(u,v,y)=>[x+c*u-s*v,y,z+s*u+c*v],h=W.ht(x,z)+.12;for(let k=0;k<6;k++){const v=k<4?-.32+k*.17:.33+(k-4)*.06,y=k<4?.44:.62+(k-4)*.17;b.bar(P(-L/2,v,h+y),P(L/2,v,h+y),.13,k%2?'#7c4a2c':'#8b5633',.65,0)}for(let k=0;k<=4;k++){const u=-L/2+.3+k*(L-.6)/4;b.cx(...(q=>[q[0]-.18,h-.2,q[2]-.18,q[0]+.18,h+.4,q[2]+.18])(P(u,0,0)),'#cfc9bd',.9)}W.pt.seg(...P(-L/2,0,0).filter((_,i)=>i!==1),...P(L/2,0,0).filter((_,i)=>i!==1),0,h+.5)}
    // estacionamento a nascente: riscos dos lugares, como na fotografia
    for(const[x0,x1]of[[-346.4,-341.4],[-334,-329]])for(let i=0;i<=11;i++){const z=206.6+i*2.65,k=i*2.65*.045,y=x=>W.ht(x,z)+.035;if(x0>-340&&i<1)continue;b2.q([x0+k,y(x0),z-.05],[x1+k,y(x1),z-.05],[x1+k,y(x1),z+.05],[x0+k,y(x0),z+.05],UP,'#d9d6cd',.9)}
    this.banco=banco;banco(-380,222,1.3);banco(-376,240,1.3);banco(-372,205,1.3);banco(-466,236,1.17);banco(-420,176+6,-.42,8)
    const mk=(g,n)=>{const m=new THREE.InstancedMesh(g.geo(),W.vmat,1);m.setMatrixAt(0,new THREE.Matrix4);m.frustumCulled=false;m.castShadow=n;m.receiveShadow=true;scene.add(m);return m};this.m=[mk(b,true),mk(b2,false)]
    const g=new THREE.BufferGeometry,off=-.03;g.setAttribute('position',new THREE.Float32BufferAttribute([w0+off,PL+.02,zn,W0+off,PL+.02,zs,W0+off,T,zs,w0+off,T,zn],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();this.mu=new THREE.Mesh(g,(()=>{const t=mural();return new THREE.MeshStandardMaterial({map:t,roughness:.92,side:THREE.DoubleSide,emissive:0xffd9a8,emissiveMap:t,emissiveIntensity:0})})());this.mu.receiveShadow=true;scene.add(this.mu)
    // luzes da noite: [x,z,angulo,alto,y] com cor propria
    const Q=[1,.80,.50],V=[1,.62,.40];W.luzX=[[-431,220,Q,5],[-431,226,Q,5],[-405,220,Q,5],[-405,226,Q,5],[-418,222,Q,7],[-425,223,Q,7],[-411,223,Q,7],[-441,220,V,8],[-440,226,V,8],[-420,206,Q,5],[-420,239,Q,6]].map(([x,z,c,h])=>{const e=[x,z,0,0,(jafH(x,z)??3)+h-4.75];e.cl=c;return e})
  }
  // some-se de longe, para nao pesar
  update(x,z){const v=Math.hypot(x+420,z-225)<1400;for(const m of this.m)m.visible=v;this.mu.visible=v;this.mu.material.emissiveIntensity=U.uNight.value*.16}
}
