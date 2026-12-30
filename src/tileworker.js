// Constroi a geometria de um bloco de 256 m a partir dos dados reais da cidade
const T=256,C=4;let dem,W,H,X0,Z0
const rnd=s=>{let a=s>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hv(i,j){i=i<0?0:i>=W?W-1:i;j=j<0?0:j>=H?H-1:j;return dem[j*W+i]*.02}
function ht(x,z){const gx=(x-X0)/C,gz=(z-Z0)/C;const i=Math.floor(gx),j=Math.floor(gz),fx=gx-i,fz=gz-j;const a=hv(i,j),d=hv(i+1,j+1);if(fx>fz){const b=hv(i+1,j);return a+(b-a)*fx+(d-b)*fz}const c=hv(i,j+1);return a+(c-a)*fz+(d-c)*fx}
class Buf{constructor(){this.p=[];this.n=[];this.i=[];this.e=[]}get v(){return this.p.length/3}
  quad(a,b,c,d,n,ea,eb,ec,ed){const o=this.v;this.p.push(...a,...b,...c,...d);for(let k=0;k<4;k++)this.n.push(...n);this.e.push(...ea,...(eb||ea),...(ec||ea),...(ed||ea));this.i.push(o,o+1,o+2,o,o+2,o+3)}
  tri(a,b,c,n,e){const o=this.v;this.p.push(...a,...b,...c);this.n.push(...n,...n,...n);this.e.push(...e,...e,...e);this.i.push(o,o+1,o+2)}
  box(x,y,z,sx,sy,sz,ax,az,e,bottom){ // caixa com eixo (ax,az) para sx
    const bx=-az,bz=ax;const P=(u,v,w)=>[x+ax*u*sx+bx*w*sz,y+v*sy,z+az*u*sx+bz*w*sz],h=.5
    this.quad(P(-h,1,-h),P(-h,1,h),P(h,1,h),P(h,1,-h),[0,1,0],e);if(bottom)this.quad(P(-h,0,-h),P(h,0,-h),P(h,0,h),P(-h,0,h),[0,-1,0],e)
    this.quad(P(-h,0,h),P(h,0,h),P(h,1,h),P(-h,1,h),[bx,0,bz],e);this.quad(P(h,0,-h),P(-h,0,-h),P(-h,1,-h),P(h,1,-h),[-bx,0,-bz],e)
    this.quad(P(h,0,h),P(h,0,-h),P(h,1,-h),P(h,1,h),[ax,0,az],e);this.quad(P(-h,0,-h),P(-h,0,h),P(-h,1,h),P(-h,1,-h),[-ax,0,-az],e)}
  out(E){return{p:new Float32Array(this.p),n:new Float32Array(this.n),e:new Float32Array(this.e),i:this.v>65535?new Uint32Array(this.i):new Uint16Array(this.i),E}}}
function clip(P,ax,az,c){ // manter ax*x+az*z<=c
  const o=[];const n=P.length;for(let k=0;k<n;k+=2){const x=P[k],z=P[k+1],m=(k+2)%n,X=P[m],Z=P[m+1];const d=ax*x+az*z-c,D=ax*X+az*Z-c;if(d<=0)o.push(x,z);if((d<0&&D>0)||(d>0&&D<0)){const t=d/(d-D);o.push(x+(X-x)*t,z+(Z-z)*t)}}return o}
function gn(x,z){const e=4;const a=ht(x-e,z)-ht(x+e,z),b=ht(x,z-e)-ht(x,z+e),l=Math.hypot(a,2*e,b);return[a/l,2*e/l,b/l]}
function planar(tx,tz,tol){const i0=(tx*T-X0)/C,j0=(tz*T-Z0)/C,R=[];for(let l=0;l<7;l++){const n=1<<l,s=64>>l,f=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const I=i0+i*s,J=j0+j*s,a=hv(I,J),b=hv(I+s,J),c=hv(I,J+s),d=hv(I+s,J+s);const gx=(b-a+d-c)/2/s,gz=(c-a+d-b)/2/s,m=(a+b+c+d)/4-gx*s/2-gz*s/2;let ok=1;for(let y=0;y<=s&&ok;y++)for(let x=0;x<=s;x++)if(Math.abs(hv(I+x,J+y)-m-gx*x-gz*y)>tol){ok=0;break}f[j*n+i]=ok}R.push(f)}return R}
const PAL=[[.90,.88,.83],[.91,.89,.82],[.90,.82,.62],[.88,.70,.42],[.82,.56,.44],[.66,.76,.82],[.80,.62,.56],[.86,.80,.70],[.64,.72,.60],[.90,.74,.40],[.74,.42,.34],[.92,.91,.88]]
const PALM=[[.88,.86,.80],[.86,.78,.62],[.82,.74,.62],[.88,.76,.54],[.78,.68,.58],[.84,.68,.56],[.90,.88,.84],[.72,.70,.66]]
function build(line,det){const D=JSON.parse(line),[tx,tz]=D.k0,ox=tx*T,oz=tz*T;const G=new Buf(),S=new Uint8Array(512*512).fill(255)
  const segs=[],HH=(x,z)=>ht(ox+x,oz+z)
  // quadtree: so subdivide onde o terreno nao e plano
  const F=planar(tx,tz,det?.025:.3),minL=det?6:4
  const out=(P,yo,li)=>{const o=G.v,n=P.length/2;for(let k=0;k<P.length;k+=2){const x=P[k],z=P[k+1];G.p.push(x,HH(x,z)+yo,z);G.n.push(...gn(ox+x,oz+z));G.e.push(li)}
    let ar=0;for(let k=0;k<n;k++){const m=(k+1)%n;ar+=P[k*2]*P[m*2+1]-P[m*2]*P[k*2+1]}const up=ar<0
    for(let k=1;k<n-1;k++)up?G.i.push(o,o+k,o+k+1):G.i.push(o,o+k+1,o+k)}
  // Largo José Afonso: o recinto fica abaixo da rua, por isso o terreno abre-se ali; os pilares do portico sao parede
  const JA=tx===-2&&(tz===0||tz===1),BJ=JA?[[[-434.6,243.7],[-404.9,243.7],[-410.4,263],[-426.6,263]],[[-445.95,199.6],[-392.55,199.2],[-404.95,243.9],[-427.6,243.9]],[[-393.55,185.6],[-388.75,185.95],[-392.4,199.3],[-395.6,199.3]]].map(h=>h.map(p=>[p[0]-ox,p[1]-oz])):[]
  const dentroJ=(x,z)=>JA&&BJ.some(h=>h.every((a,k)=>{const b=h[(k+1)%h.length];return(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])>=0}))
  const abre=P=>{let L=[P];for(const h of BJ){const o=[];for(let Q of L){for(let k=0;k<h.length&&Q.length>=6;k++){const a=h[k],b=h[(k+1)%h.length],nx=b[1]-a[1],nz=-(b[0]-a[0]),c=nx*a[0]+nz*a[1];const f=clip(Q,-nx,-nz,-c);if(f.length>=6)o.push(f);Q=clip(Q,nx,nz,c)}}L=o}return L}
  if(JA&&!tz)for(const p of [[[-438.4,217],[-433.4,217],[-433.35,229.5],[-433.8,229.5]],[[-402.8,217],[-397.8,217],[-401.3,229.5],[-401.75,229.5]]])for(let k=0;k<4;k++)segs.push(p[k][0],p[k][1],p[(k+1)%4][0],p[(k+1)%4][1],0)
  const emit=(P,l,i,j,yo,li)=>{if(P.length<6)return;if(F[l][j*(1<<l)+i]||l===minL){if(l===6&&!F[6][j*64+i]){out2(clip(P,1,-1,i*C-j*C),yo,li);out2(clip(P,-1,1,-(i*C-j*C)),yo,li)}else out(P,yo,li);return}
    const s=T>>(l+1),mx=(i*2+1)*s,mz=(j*2+1)*s;const A=clip(P,1,0,mx),B=clip(P,-1,0,-mx);if(A.length>=6){emit(clip(A,0,1,mz),l+1,i*2,j*2,yo,li);emit(clip(A,0,-1,-mz),l+1,i*2,j*2+1,yo,li)}if(B.length>=6){emit(clip(B,0,1,mz),l+1,i*2+1,j*2,yo,li);emit(clip(B,0,-1,-mz),l+1,i*2+1,j*2+1,yo,li)}}
  const out2=(P,yo,li)=>{if(P.length>=6)out(P,yo,li)}
  for(const [li,V,I] of D.g){const calc=li===7,yo=calc?.14:li===16?-.07:li===11?-.12:li===15?-.1:0
    for(let t=0;t<I.length;t+=3){const a=I[t]*2,b=I[t+1]*2,c=I[t+2]*2;const x1=V[a]/100,z1=V[a+1]/100,x2=V[b]/100,z2=V[b+1]/100,x3=V[c]/100,z3=V[c+1]/100
      const mnx=Math.min(x1,x2,x3),mxx=Math.max(x1,x2,x3),mnz=Math.min(z1,z2,z3),mxz=Math.max(z1,z2,z3)
      if(det&&li!==16){ // mapa de superficies 0.5 m
        const ar=(x2-x1)*(z3-z1)-(x3-x1)*(z2-z1);if(Math.abs(ar)>1e-6)for(let j=Math.max(0,Math.ceil(mnz*2-.5));j<=Math.min(511,mxz*2-.5);j++){const pz=(j+.5)/2;for(let i=Math.max(0,Math.ceil(mnx*2-.5));i<=Math.min(511,mxx*2-.5);i++){const px=(i+.5)/2;const u=((px-x1)*(z3-z1)-(x3-x1)*(pz-z1))/ar,v=((x2-x1)*(pz-z1)-(px-x1)*(z2-z1))/ar;if(u>=-1e-4&&v>=-1e-4&&u+v<=1.0001)S[j*512+i]=li}}}
      if(JA&&mxx>58&&mnx<124&&oz+mxz>185&&oz+mnz<264){for(const Q of abre([x1,z1,x2,z2,x3,z3]))emit(Q,0,0,0,yo,li)}else emit([x1,z1,x2,z2,x3,z3],0,0,0,yo,li)}
    if(li===16){ // muralha do cais: arestas de fronteira
      const m=new Map();for(let t=0;t<I.length;t+=3)for(const [a,b] of [[I[t],I[t+1]],[I[t+1],I[t+2]],[I[t+2],I[t]]]){const k=a<b?a+'_'+b:b+'_'+a;m.set(k,m.has(k)?null:[a,b,I[t],I[t+1],I[t+2]])}
      for(const e of m.values()){if(!e)continue;const x1=V[e[0]*2]/100,z1=V[e[0]*2+1]/100,x2=V[e[1]*2]/100,z2=V[e[1]*2+1]/100
        if((x1<.02&&x2<.02)||(x1>T-.02&&x2>T-.02)||(z1<.02&&z2<.02)||(z1>T-.02&&z2>T-.02))continue
        const L=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.ceil(L/8));let nx=(z2-z1)/L,nz=-(x2-x1)/L;const cx=(V[e[2]*2]+V[e[3]*2]+V[e[4]*2])/300-x1,cz=(V[e[2]*2+1]+V[e[3]*2+1]+V[e[4]*2+1])/300-z1;if(cx*nx+cz*nz>0){nx=-nx;nz=-nz}
        segs.push(ox+x1,oz+z1,ox+x2,oz+z2,1)
        for(let k=0;k<n;k++){const a=[x1+(x2-x1)*k/n,0,z1+(z2-z1)*k/n],b=[x1+(x2-x1)*(k+1)/n,0,z1+(z2-z1)*(k+1)/n];const ya=HH(a[0],a[2])+.02,yb=HH(b[0],b[2])+.02;const f=(b[0]-a[0])*nz-(b[2]-a[2])*nx
          const A=[a[0],ya,a[2]],B=[b[0],yb,b[2]],E=[b[0],-3,b[2]],F=[a[0],-3,a[2]];f>0?G.quad(F,E,B,A,[nx,0,nz],[17]):G.quad(E,F,A,B,[nx,0,nz],[17])}}}}
  // lancis
  const K=new Buf(),stone=[.70,.68,.64,.8]
  if(det)for(const c of D.c)for(let k=0;k+3<c.length;k+=2){let x1=c[k]/100,z1=c[k+1]/100,x2=c[k+2]/100,z2=c[k+3]/100;const L=Math.hypot(x2-x1,z2-z1);if(L<.05||dentroJ((x1+x2)/2,(z1+z2)/2))continue;const dx=(x2-x1)/L,dz=(z2-z1)/L
    // descobrir o lado do passeio
    let sx=-dz,sz=dx;const mx=(x1+x2)/2,mz=(z1+z2)/2,q=(x,z)=>{const i=Math.floor(x*2),j=Math.floor(z*2);return i<0||j<0||i>511||j>511?-1:S[j*512+i]};if(q(mx+sx*.6,mz+sz*.6)!==7&&q(mx-sx*.6,mz-sz*.6)===7){sx=-sx;sz=-sz}
    const n=Math.max(1,Math.ceil(L/4));for(let s=0;s<n;s++){const ax=x1+dx*L*s/n,az=z1+dz*L*s/n,bx=x1+dx*L*(s+1)/n,bz=z1+dz*L*(s+1)/n,ya=HH(ax,az),yb=HH(bx,bz);const o=.16
      const P=[[ax,ya+.15,az],[bx,yb+.15,bz],[bx+sx*o,yb+.15,bz+sz*o],[ax+sx*o,ya+.15,az+sz*o]];const fl=dx*sz-dz*sx<0
      fl?K.quad(P[0],P[1],P[2],P[3],[0,1,0],stone):K.quad(P[1],P[0],P[3],P[2],[0,1,0],stone)
      const Q=[[ax,ya-.06,az],[bx,yb-.06,bz],P[1],P[0]];fl?K.quad(Q[1],Q[0],Q[3],Q[2],[-sx,0,-sz],stone):K.quad(Q[0],Q[1],Q[2],Q[3],[-sx,0,-sz],stone)}}
  // marcas
  const M=new Buf();if(det)for(const [x,z,dx,dz,w,ty] of D.m){const X=x/100,Z=z/100,L=Math.hypot(dx,dz)/100;if(L<.1)continue;const ux=dx/100/L,uz=dz/100/L,h=w/200,n=Math.max(1,Math.ceil(L/2.5));for(let s=0;s<n;s++){const a=L*s/n,b=L*(s+1)/n;if(gn(ox+X+ux*(a+b)/2,oz+Z+uz*(a+b)/2)[1]<.93)continue;const P=(l,sd)=>{const px=X+ux*l-uz*sd*h,pz=Z+uz*l+ux*sd*h;return[px,HH(px,pz)+.03,pz]};M.quad(P(a,-1),P(a,1),P(b,1),P(b,-1),[0,1,0],[ty])}}
  // edificios
  const Wl=new Buf(),R=new Buf(),Dt=new Buf(),Rl=new Buf()
  const wall=(a,b,ya,yb,top,n,L,w,base)=>{Wl.p.push(a[0],ya,a[1],b[0],yb,b[1],b[0],top,b[1],a[0],top,a[1]);const o=Wl.v-4;for(let k=0;k<4;k++)Wl.n.push(n[0],0,n[1]);for(const [u,v] of [[0,ya-base],[L,yb-base],[L,top-base],[0,top-base]])Wl.e.push(u,v,...w);Wl.i.push(o,o+1,o+2,o,o+2,o+3)}
  for(const b of D.b){if(b.s===43889&&b.a===2838)continue;if(b.s===13292&&b.a===993){b.r='flat';b.R=null;b.h=520;b.l=1;b.q=[90,89,86,1]}const r=rnd(b.s*7919+b.a),sd=b.s/65536;const rg=b.p.map(q=>{const o=[];for(let k=0;k<q.length;k+=2)o.push([q[k]/100,q[k+1]/100]);return o})
    let mn=1e9,av=0;for(const p of rg[0]){const h=HH(...p);mn=Math.min(mn,h);av+=h}av/=rg[0].length;let hh=b.h/100;const base=b.k==='retail'?mn:Math.max(mn,av-.6);if(b.k==='retail')hh+=av-mn;const top=base+hh;const k=b.k,lv=Math.max(1,b.l)
    if(k==='canopy'&&b.a>120&&Math.hypot(ox+rg[0][0][0],oz+rg[0][0][1])<160)continue
    if(k==='canopy'){const g=[.86,.86,.86,.4],x0=Math.min(...rg[0].map(p=>p[0])),z0=Math.min(...rg[0].map(p=>p[1]));for(let i=0;i<b.i.length;i+=3){const v=i=>rg.flat()[i];const a=v(b.i[i]),c=v(b.i[i+1]),d=v(b.i[i+2]);const up=(c[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(c[1]-a[1])<0;for(const [y,s] of [[top,1],[top-.45,-1]]){const n=[0,s,0],P=q=>[q[0],y,q[1]];(up===(s>0))?Dt.tri(P(a),P(c),P(d),n,g):Dt.tri(P(a),P(d),P(c),n,g)}}
      const q=rg[0];for(let i=0;i<q.length;i++){const a=q[i],c=q[(i+1)%q.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.1)continue;const n=[(c[1]-a[1])/L,0,-(c[0]-a[0])/L];Dt.quad([c[0],top-.45,c[1]],[a[0],top-.45,a[1]],[a[0],top,a[1]],[c[0],top,c[1]],n,b.a>150&&r()<.6?[.75,.18,.14,.4]:g);if(L>2)Dt.box(a[0]*.93+c[0]*.07-n[0]*.5,HH(...a)-.2,a[1]*.93+c[1]*.07-n[2]*.5,.25,hh,.25,1,0,[.6,.6,.6,.5])}continue}
    // estilo: 0 antigo 1 predio 2 moradia 3 pavilhao 4 publico 5 anexo 6 igreja
    const cd=Math.hypot(ox+rg[0][0][0]-150,oz+rg[0][0][1]-20);const st=k==='retail'?7:k==='hall'?3:k==='public'?4:k==='annex'?5:k==='church'||k==='mill'?6:b.l>=4?1:cd<950?0:b.l>=3?1:2
    let col=st===1?PALM[Math.floor(r()*PALM.length)]:st===3?[[.78,.79,.80],[.70,.73,.76],[.84,.82,.78],[.62,.68,.74]][Math.floor(r()*4)]:st===6?[.95,.94,.91]:st===7?(b.mall?[.62,.64,.66]:[[.88,.88,.86],[.80,.81,.82],[.90,.89,.85]][b.s%3]):PAL[Math.floor(Math.pow(r(),1.45)*PAL.length)];if(st===2&&r()<.6)col=PAL[11]
    if(b.q&&st<6&&st!==3)col=[b.q[0]/100,b.q[1]/100,b.q[2]/100]
    let az=0;if(st===0&&r()<.2&&!(b.q&&b.q[3]))az=1+Math.floor(r()*4);if(b.lm==='camara'){col=[.95,.94,.90];az=0}if(b.lm==='mercado'){col=[.93,.80,.66]}if(b.lm==='touros')col=[.92,.90,.86]
    const fh=st===3||st===6||st===7?hh:(hh-(b.l>0?.7:0))/lv;let wi=0;const parapet=b.r==='flat'?.5:0;const balT=st===1?(r()<.55?1:r()<.5?2:0):st===0&&b.l>1?(r()<.6?3:0):st===2&&b.l>1?(r()<.4?2:0):0,trim=st===1?(t=>t<.24?[col[0]*.72,col[1]*.66,col[2]*.58]:t<.40?[.56,.27,.19]:t<.50?[.42,.45,.46]:t<.60?[.74,.55,.32]:t<.72?col.map(v=>Math.min(.95,v*1.12)):[.93,.92,.9])(r()):[.93,.92,.9],marq=r()
    const bwT=st===0?2.35+sd*.5:st===1?2.9+sd*.7:st===4?3.2:st===2?3.3+sd:3.2;let front=-1,fl=0
    // arco: o edificio passa por cima da rua, com teto a 3,7 m do ponto mais alto do chao
    const vao=b.v?Math.min(top-.5,Math.max(...rg[0].map(p=>HH(...p)))+3.7):0;if(b.v){const P=rg.flat(),g=[col[0]*.8,col[1]*.8,col[2]*.8,.9];for(let i=0;i<b.i.length;i+=3){const A=P[b.i[i]],B=P[b.i[i+1]],C=P[b.i[i+2]],up=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1])<0,Q=p=>[p[0],vao,p[1]];up?Dt.tri(Q(A),Q(C),Q(B),[0,-1,0],g):Dt.tri(Q(A),Q(B),Q(C),[0,-1,0],g)}}
    for(let ri=0;ri<rg.length;ri++){const q=rg[ri];for(let i=0;i<q.length;i++){const a=q[i],c=q[(i+1)%q.length],pw=b.w[wi++]/5;const L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.05)continue;const n=[(c[1]-a[1])/L,-(c[0]-a[0])/L],dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L;
        // os aneis exteriores estao orientados com n para fora (z para sul)
        if(!b.v)segs.push(ox+a[0],oz+a[1],ox+c[0],oz+c[1],0)
        const ya=b.v?vao:HH(...a)-.4,yb=b.v?vao:HH(...c)-.4;const nb=L<2?0:Math.min(20,Math.max(1,Math.floor((L-.5)/bwT)));let mask=0,door=-1
        const mx=(a[0]+c[0])/2+n[0]*2.2,mz=(a[1]+c[1])/2+n[1]*2.2;const s=mx<0||mz<0||mx>=T||mz>=T?255:S[Math.floor(mz*2)*512+Math.floor(mx*2)];const street=s===7||s===5||s===6||(st===7&&(s===14||s===0))
        if(nb&&pw<2.5&&!b.v){if(street||L>7)door=Math.floor(r()*nb)
          if(balT&&st!==7&&(street||st===1)&&nb>1){if(balT===3){for(let j=0;j<nb;j++)if(r()<.75)mask|=1<<j}else if(st===1){const o=r()<.5?0:1;for(let j=0;j<nb;j++)if((j+o)%3===0)mask|=1<<j}else mask|=1<<Math.floor(r()*nb)}}
        const w=[L,nb,fh,b.l, st+az*8,sd,st===7?Math.round(b.bc[0]*31)*1024+Math.round(b.bc[1]*31)*32+Math.round(b.bc[2]*31):mask&65535,door, st===7?Math.max(ya,yb)+.4-base:pw,hh,st===7?(b.mall?1:0):(mask>>>16),marq<.45&&st===1?1:0, ...col, street?1:0]
        // vertices horizontais vistos de fora: b->a para face anti-horaria
        Wl.p.push(c[0],yb,c[1],a[0],ya,a[1],a[0],top+parapet,a[1],c[0],top+parapet,c[1]);const o=Wl.v-4;for(let z=0;z<4;z++)Wl.n.push(n[0],0,n[1]);for(const [u,v] of [[0,yb-base],[L,ya-base],[L,hh+parapet],[0,hh+parapet]])Wl.e.push(u,v,...w);Wl.i.push(o,o+1,o+2,o,o+2,o+3)
        if(det){ // varandas, cornijas, beirais
          const E3=trim.concat(.85),bw=nb?(L-.5)/nb:0
          if(parapet&&st!==3&&st!==7){const e=.18;Dt.quad([a[0],top+parapet,a[1]],[a[0]-n[0]*e,top+parapet,a[1]-n[1]*e],[c[0]-n[0]*e,top+parapet,c[1]-n[1]*e],[c[0],top+parapet,c[1]],[0,1,0],[.75,.74,.72,.9]);Dt.quad([a[0]-n[0]*e,top,a[1]-n[1]*e],[c[0]-n[0]*e,top,c[1]-n[1]*e],[c[0]-n[0]*e,top+parapet,c[1]-n[1]*e],[a[0]-n[0]*e,top+parapet,a[1]-n[1]*e],[-n[0],0,-n[1]],[.8,.79,.77,.9])}
          if((st===0||st===4||st===6)&&L>2&&pw<hh-1){const cx=(a[0]+c[0])/2,cz=(a[1]+c[1])/2;Dt.box(cx+n[0]*.1,top-.28,cz+n[1]*.1,L+.1,.24,.24,dx,dz,[.90,.88,.84,.85],1)}
          for(let j=0;j<nb;j++)if(mask>>>j&1)for(let f=1;f<b.l;f++){const y=base+f*fh+(b.l>0?.35:0)-.02;if(y<base+pw)continue;const u=L-(.25+bw*(j+.5)),dp=balT===3?.55:1.05,bwid=balT===3?Math.min(bw-.25,1.7):bw-.12;const X=a[0]+dx*u,Z=a[1]+dz*u
            if(marq<.45&&st===1&&((b.s+f*7+j*3)%5)<3){ // marquise envidracada
              Dt.box(X+n[0]*.5,y-.1,Z+n[1]*.5,bwid,1.05,1.0,dx,dz,E3,1);Rl.box(X+n[0]*.5,y+.95,Z+n[1]*.5,bwid-.03,1.55,.97,dx,dz,[1,0,0]);Dt.box(X+n[0]*.5,y+2.5,Z+n[1]*.5,bwid,.12,1.0,dx,dz,E3,1);continue}
            Dt.box(X+n[0]*dp/2,y-.12,Z+n[1]*dp/2,bwid,.14,dp,dx,dz,balT===3?[.86,.84,.80,.8]:E3,1)
            if(balT===1){Dt.box(X+n[0]*(dp-.05),y+.02,Z+n[1]*(dp-.05),bwid,.95,.1,dx,dz,E3);for(const s of[-1,1])Dt.box(X+dx*s*(bwid/2-.05)+n[0]*dp/2,y+.02,Z+dz*s*(bwid/2-.05)+n[1]*dp/2,.1,.95,dp-.1,dx,dz,E3)}
            else{const hR=.98,F=(p,q,nn)=>{const l=Math.hypot(q[0]-p[0],q[2]-p[2]);Rl.quad(p,q,[q[0],q[1]+hR,q[2]],[p[0],p[1]+hR,p[2]],nn,[2,0,0],[2,l,0],[2,l,1],[2,0,1])}
              const P=(s,o)=>[X+dx*s*bwid/2+n[0]*o,y+.02,Z+dz*s*bwid/2+n[1]*o];F(P(1,dp-.04),P(-1,dp-.04),[n[0],0,n[1]]);F(P(1,0),P(1,dp-.04),[dx,0,dz]);F(P(-1,dp-.04),P(-1,0),[-dx,0,-dz])}}
          // aparelhos de ar condicionado
          if(st===1&&L>5&&r()<.5&&pw<2)for(let z=0;z<1+r()*3;z++){const f=1+Math.floor(r()*(b.l-1)),u=1+r()*(L-2);if(b.l>1)Dt.box(a[0]+dx*u+n[0]*.17,base+f*fh+.6,a[1]+dz*u+n[1]*.17,.8,.55,.3,dx,dz,[.86,.86,.84,.6],1)}
        }}}
    // telhado
    if(b.R&&(b.r==='tile'||b.r==='metal')){const v=b.R.v,sl=b.r==='metal'?.12:st===6?.55:.36,eave=top-.02,ty=b.r==='metal'?1:0,tn=.82+r()*.34;let mxh=0,mp=null
      for(const f of b.R.f){const e0=f.map(i=>[v[i*3]/100,v[i*3+1]/100,v[i*3+2]/100]);// aresta base = dois vertices com tempo 0
        let bi=-1;for(let q=0;q<e0.length;q++){const A=e0[q],B=e0[(q+1)%e0.length];if(A[2]<.011&&B[2]<.011){bi=q;break}}let ux=1,uz=0,o0=e0[0];if(bi>=0){const A=e0[bi],B=e0[(bi+1)%e0.length],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1;ux=(B[0]-A[0])/l;uz=(B[1]-A[1])/l;o0=A}
        const P=e0.map(p=>[p[0],eave+p[2]*sl,p[1]]);let ar=0;for(let q=0;q<P.length;q++){const A=P[q],B=P[(q+1)%P.length];ar+=A[0]*B[2]-B[0]*A[2]}
        // normal
        let nx=0,nz=0;for(const p of e0){if(p[2]>.2){let d=(p[0]-o0[0])*-uz+(p[1]-o0[1])*ux;const s=d>0?1:-1;nx=uz*s;nz=-ux*s;break}}const nl=Math.hypot(nx*sl,1,nz*sl),N=[nx*sl/nl,1/nl,nz*sl/nl];const o=R.v
        for(let q=0;q<P.length;q++){R.p.push(...P[q]);R.n.push(...N);R.e.push((e0[q][0]-o0[0])*ux+(e0[q][1]-o0[1])*uz,e0[q][2]*1.06,ty,tn);if(P[q][1]>mxh){mxh=P[q][1];mp=P[q]}}
        // triangulacao simples por orelhas (faces do esqueleto sao monotonas)
        const id=earFan(e0);for(let q=0;q<id.length;q+=3)R.i.push(o+id[q],o+id[q+(ar>0?2:1)],o+id[q+(ar>0?1:2)])}
      // face inferior do beiral
      if(det&&ty===0&&mp&&b.a>45&&st!==6){const c=mp;const cx=c[0]+(r()-.5)*1.5,cz=c[2]+(r()-.5)*1.5;Dt.box(cx,c[1]-.6,cz,.55,1.35,.42,1,0,[.9,.88,.85,.9]);Dt.box(cx,c[1]+.75,cz,.65,.08,.52,1,0,[.62,.42,.32,.9]);if(r()<.5)antenna(Dt,c[0]+.9,c[1]-.2,c[2])}
    }else{const P=rg.flat(),o=R.v,g=.8+r()*.3,tt=2;for(const p of P){R.p.push(p[0],top,p[1]);R.n.push(0,1,0);R.e.push(p[0],p[1],tt,g)}for(let i=0;i<b.i.length;i+=3){const a=P[b.i[i]],c=P[b.i[i+1]],d=P[b.i[i+2]];const s=(c[0]-a[0])*(d[1]-a[1])-(d[0]-a[0])*(c[1]-a[1])<0;R.i.push(o+b.i[i],o+b.i[i+(s?1:2)],o+b.i[i+(s?2:1)])}
      if(det&&b.a>300&&(st===3||st===7||st===4)){const q=rg[0];let cx=0,cz=0;for(const p of q){cx+=p[0];cz+=p[1]}cx/=q.length;cz/=q.length;const n=Math.min(9,2+Math.floor(b.a/700));for(let z=0;z<n;z++){const p=q[Math.floor(r()*q.length)],f=.25+r()*.45,X=cx+(p[0]-cx)*f,Z=cz+(p[1]-cz)*f,w=1.6+r()*2.2;Dt.box(X,top,Z,w,1.1+r()*.9,1.2+r()*1.2,1,0,[.72,.73,.74,.45]);if(r()<.6)Dt.box(X+w*.5+.7,top,Z,.5,.7,.5,1,0,[.6,.61,.62,.4])}}
      if(det&&b.a>90&&st!==3&&st!==7){let cx=0,cz=0;for(const p of rg[0]){cx+=p[0];cz+=p[1]}cx/=rg[0].length;cz/=rg[0].length;if(b.l>3){Dt.box(cx,top,cz,3.6,2.5,3,1,0,[col[0]*.95,col[1]*.95,col[2]*.95,.9]);antenna(Dt,cx+1,top+2.4,cz)}for(let z=0;z<3;z++)Dt.box(cx+(r()-.5)*5,top,cz+(r()-.5)*5,.8,.7,.6,1,0,[.8,.8,.8,.6])}}
    // torre sineira das igrejas
    if(k==='church'&&b.a>90){let bi=0,bl=1e9;for(let i=0;i<rg[0].length;i++){const p=rg[0][i];if(p[0]+p[1]<bl){bl=p[0]+p[1];bi=i}}const p=rg[0][bi];let cx=0,cz=0;for(const q of rg[0]){cx+=q[0];cz+=q[1]}cx=cx/rg[0].length-p[0];cz=cz/rg[0].length-p[1];const l=Math.hypot(cx,cz),X=p[0]+cx/l*2.6,Z=p[1]+cz/l*2.6,wc=[.95,.94,.91,.9];Dt.box(X,base,Z,3.4,hh+5,3.4,1,0,wc);for(const [a,c] of [[1,0],[0,1]])Dt.box(X,base+hh+1.6,Z,a?3.5:1.2,2.2,c?3.5:1.2,1,0,[.12,.12,.14,.9]);Dt.box(X,base+hh+5,Z,3.8,.35,3.8,1,0,[.8,.78,.74,.8]);const y=base+hh+5.35,q=[[X-1.7,y,Z-1.7],[X+1.7,y,Z-1.7],[X+1.7,y,Z+1.7],[X-1.7,y,Z+1.7]],ap=[X,y+2.8,Z];for(let i=0;i<4;i++){const a=q[i],c=q[(i+1)%4];const n=[(a[0]+c[0])/2-X,1,(a[2]+c[2])/2-Z],m=Math.hypot(...n);Dt.tri(c,a,ap,n.map(v=>v/m),wc)}Dt.box(X,y+2.7,Z,.1,1.3,.1,1,0,[.2,.2,.2,.5]);Dt.box(X,y+3.4,Z,.6,.1,.1,1,0,[.2,.2,.2,.5])}}
  const abs=(L)=>L.map(e=>{const q=e.slice();q[0]=ox+q[0]/100;q[1]=oz+q[1]/100;q.push(ht(q[0],q[1]));return q})
  return{k:D.k0,det,g:G.out(1),c:K.out(4),m:M.out(1),w:Wl.out(18),r:R.out(4),d:Dt.out(4),l:Rl.out(3),S,segs:new Float32Array(segs),t:abs(D.t),L:abs(D.l),K:abs(D.k),f:abs(D.f),s:abs(D.s),lm:D.b.filter(b=>b.lm).map(b=>({n:b.lm,p:b.p[0],h:b.h}))}}
function antenna(D,x,y,z){const m=[.55,.55,.56,.4];D.box(x,y,z,.05,2.4,.05,1,0,m);D.box(x,y+2.2,z,1.3,.03,.03,1,0,m);for(let i=-3;i<4;i++)D.box(x+i*.18,y+2.2,z,.02,.02,.5-Math.abs(i)*.04,1,0,m)}
function earFan(p){const n=p.length;if(n===3)return[0,1,2];const id=[...Array(n).keys()],o=[];let a=0;for(let i=0;i<n;i++){const q=p[(i+1)%n];a+=p[i][0]*q[1]-q[0]*p[i][1]}const s=a>0?1:-1;const cr=(a,b,c)=>((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*s;let g=0
  while(id.length>3&&g++<300){let ok=false;for(let i=0;i<id.length;i++){const A=id[(i+id.length-1)%id.length],B=id[i],C=id[(i+1)%id.length];if(cr(p[A],p[B],p[C])<=1e-7)continue;let inn=false;for(const q of id){if(q===A||q===B||q===C)continue;if(cr(p[A],p[B],p[q])>=-1e-9&&cr(p[B],p[C],p[q])>=-1e-9&&cr(p[C],p[A],p[q])>=-1e-9){inn=true;break}}if(inn)continue;o.push(A,B,C);id.splice(i,1);ok=true;break}if(!ok){for(let i=1;i<id.length-1;i++)o.push(id[0],id[i],id[i+1]);return o}}
  o.push(id[0],id[1],id[2]);return o}
globalThis.onmessage=e=>{const d=e.data;if(d.init){({dem,W,H,X0,Z0}=d);return}try{const r=build(d.line,d.det);r.id=d.id;const tr=[r.S.buffer,r.segs.buffer];for(const k of'gcmwrdl')tr.push(r[k].p.buffer,r[k].n.buffer,r[k].e.buffer,r[k].i.buffer);postMessage(r,tr)}catch(err){postMessage({id:d.id,err:String(err.stack||err)})}}
if(typeof globalThis.__test!=='undefined')globalThis.__build={build,set:(d)=>{({dem,W,H,X0,Z0}=d)}}
