// Ceu com nuvens em volume: o hemisferio e desenhado aos poucos num mapa octaedrico (varias fatias por ciclo) e o domo mistura os dois ultimos.
import {THREE,U} from './materials.js'
const V3=THREE.Vector3
// ruido 3D que se repete: R = Perlin-Worley (forma), G = Worley fino (recorte)
function ruido3(N=64){let s=1234567;const rnd=()=>{s=Math.imul(s^s>>>15,2246822519)+0x9E3779B9|0;return((s^s>>>13)>>>0)/4294967296}
  const wor=f=>{const P=new Float32Array(f*f*f*3);for(let i=0;i<P.length;i++)P[i]=rnd();const o=new Float32Array(N*N*N),c=N/f;let k=0;for(let z=0;z<N;z++){const cz=z/c|0,fz=z/c-cz;for(let y=0;y<N;y++){const cy=y/c|0,fy=y/c-cy;for(let x=0;x<N;x++){const cx=x/c|0,fx=x/c-cx;let m=9;for(let a=-1;a<2;a++){const zz=(cz+a+f)%f*f;for(let b=-1;b<2;b++){const yy=(zz+(cy+b+f)%f)*f;for(let d=-1;d<2;d++){const q=(yy+(cx+d+f)%f)*3;const ex=d+P[q]-fx,ey=b+P[q+1]-fy,ez=a+P[q+2]-fz,e=ex*ex+ey*ey+ez*ez;if(e<m)m=e}}}o[k++]=1-Math.min(1,Math.sqrt(m))}}}return o}
  const per=f=>{const G=new Float32Array(f*f*f*3);for(let i=0;i<G.length;i+=3){const t=rnd()*6.2832,z=rnd()*2-1,r=Math.sqrt(1-z*z);G[i]=r*Math.cos(t);G[i+1]=r*Math.sin(t);G[i+2]=z}const o=new Float32Array(N*N*N),c=N/f,S=t=>t*t*t*(t*(t*6-15)+10);let k=0;const g=(X,Y,Z,x,y,z)=>{const q=((Z%f*f+Y%f)*f+X%f)*3;return G[q]*x+G[q+1]*y+G[q+2]*z},L=(a,b,t)=>a+(b-a)*t;for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/c|0,Y=y/c|0,Z=z/c|0,a=x/c-X,b=y/c-Y,d=z/c-Z,u=S(a),v=S(b),w=S(d);o[k++]=L(L(L(g(X,Y,Z,a,b,d),g(X+1,Y,Z,a-1,b,d),u),L(g(X,Y+1,Z,a,b-1,d),g(X+1,Y+1,Z,a-1,b-1,d),u),v),L(L(g(X,Y,Z+1,a,b,d-1),g(X+1,Y,Z+1,a-1,b,d-1),u),L(g(X,Y+1,Z+1,a,b-1,d-1),g(X+1,Y+1,Z+1,a-1,b-1,d-1),u),v),w)}return o}
  const w4=wor(4),w8=wor(8),w16=wor(16),p4=per(4),p8=per(8),p16=per(16),D=new Uint8Array(N*N*N*2);for(let i=0;i<w4.length;i++){const p=.5+.62*(p4[i]+p8[i]*.5+p16[i]*.25),w=w4[i]*.625+w8[i]*.25+w16[i]*.125;const r=w+(1-w)*Math.max(0,p)*.75;D[i*2]=255*Math.min(1,Math.max(0,(r-.32)/.68));D[i*2+1]=255*Math.min(1,w8[i]*.6+w16[i]*.4)}
  const t=new THREE.Data3DTexture(D,N,N,N);t.format=THREE.RGFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;return t}
export const OCT=`vec2 octa(vec3 d){d.y=max(d.y,0.);vec2 p=d.xz/(abs(d.x)+abs(d.z)+d.y);return vec2(p.x+p.y,p.x-p.y)*.5+.5;}`
const FS=`precision highp float;precision highp sampler3D;varying vec2 vU;uniform sampler3D t3;uniform sampler2D uNoise;uniform vec3 sd,sc,az,ah;uniform float cov,t,cir,flash,jt,kk;uniform sampler2D ant;
const float R=6371000.,H0=1250.,H1=3300.;
float esf(float y,float h){return -R*y+sqrt(R*R*y*y+2.*R*h+h*h);}
float base(vec3 p,out float h){float a=length(p.xz);float alt=p.y+a*a/(2.*R);h=(alt-H0)/(H1-H0);return alt;}
float gc,gt;bool cobre(vec2 q){float g=texture2D(uNoise,q/41000.).r*.62+texture2D(uNoise,q/17000.+.37).g*.38;float c=smoothstep(mix(.53,.10,cov),mix(.72,.42,cov),g);gc=max(c,cov*cov*.85);if(gc<.02)return false;gt=mix(.35+.65*texture2D(uNoise,q/26000.+.61).b,.55,cov);return true;}
float den(vec3 p,float lod,bool fino){float h;base(p,h);if(h<0.||h>gt)return 0.;vec2 q=p.xz+vec2(t*9.,t*4.);float c=gc,tipo=gt;float perf=smoothstep(0.,.07,h)*(1.-smoothstep(tipo*.45,tipo,h));
  vec3 w=vec3(q.x,p.y-t*2.,q.y);float b=textureLod(t3,w/vec3(3900.,3500.,3900.),lod).r;float d=b*perf-(1.-c*.80);if(d<=0.)return 0.;d/=c*.80;
  if(fino){float f=textureLod(t3,w/900.+vec3(0.,t*.0011,0.),lod*.8).g;f=mix(1.-f,f,clamp(h*5.,0.,1.));d-=(1.-f)*.34*(1.-d);}
  return clamp(d,0.,1.);}
float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(12.566*k*sqrt(k));}
void main(){vec2 e=vU*2.-1.;vec2 p=vec2(e.x+e.y,e.x-e.y)*.5;vec3 d=vec3(p.x,1.-abs(p.x)-abs(p.y),p.y);d=normalize(d);float y=max(d.y,.004);d=normalize(vec3(d.x,y,d.z));
  float T=1.;vec3 L=vec3(0.);float mu=dot(d,sd);float t0=esf(y,H0),t1=min(esf(y,H1),t0+14000.);
  if(t0<62000.){const int N=PASSOS;float st=(t1-t0)/float(N);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453+jt);float s=t0+st*j;float lod=clamp(log2(t0/9000.),0.,3.);
    float ph=mix(hg(mu,.78),hg(mu,-.18),.42)*3.1+.10;float ph2=hg(mu,.35)*2.6+.12;
    for(int i=0;i<N;i++){vec3 q=d*s;float D=cobre(q.xz+vec2(t*9.,t*4.))?den(q,lod,true):0.;if(D>.001){float od=0.,l=85.*(.6+.8*fract(j*7.13+float(i)*.618));for(int k=0;k<4;k++){od+=den(q+sd*l*1.4,lod+float(k)*.4,k<1)*l*1.4;l*=2.;}
        float h;base(q,h);float ex=.0105*mix(1.,1.15,cov);float be=exp(-od*ex),bm=exp(-od*ex*.24)*.42,bl=exp(-od*ex*.06)*.16;float po=1.-.72*exp(-D*9.)*(1.-.5*max(mu,0.));
        vec3 sol=sc*(be*ph+bm*ph2+bl)*po;vec3 amb=mix(ah,az,clamp(h*1.25,0.,1.))*(.34+.66*smoothstep(0.,.55,h));vec3 li=sol*2.35+amb+flash*vec3(.7,.8,1.)*D;
        float a=exp(-D*st*ex*1.25);L+=T*(1.-a)*li;T*=a;if(T<.015){T=0.;break;}}
      s+=st;}
    float di=exp(-t0/26000.);L=L*di;T=mix(1.,T,di);}
  // cirros altos, em fios
  float tc=esf(y,8600.);vec2 w=(d.xz*tc+vec2(t*16.,t*5.))/61000.;vec2 wr=w+(texture2D(uNoise,w*1.7).rg-.5)*.16;float a1=texture2D(uNoise,vec2(wr.x*.8+wr.y*.45,wr.y*3.4-wr.x*1.1)).r,a2=texture2D(uNoise,vec2(wr.x*2.3+wr.y,wr.y*9.-wr.x*3.)).g,a3=texture2D(uNoise,w*.9+.2).b;float ci=smoothstep(.42,.86,a1*.62+a2*.38)*smoothstep(.36,.66,a3)*cir*exp(-tc/105000.);
  vec3 lc=sc*(.50+hg(mu,.62)*.9)+az*.50;L+=T*ci*lc;T*=1.-ci;
  vec4 o=vec4(L,T);gl_FragColor=kk<.999?mix(texture2D(ant,vU),o,kk):o;}`
export class Nuvens{constructor(R,q){const n=this.n=q==='baixa'?512:q==='media'?896:1280;this.R=R;this.F=q==='baixa'?20:40;const mk=()=>{const t=new THREE.WebGLRenderTarget(n,n,{type:THREE.HalfFloatType,depthBuffer:false});t.scissorTest=true;return t};this.a=mk();this.b=mk();this.c=mk();this.i=0
    this.u={t3:{value:ruido3()},uNoise:U.uNoise,sd:{value:new V3(0,1,0)},sc:{value:new V3},az:{value:new V3},ah:{value:new V3},cov:{value:0},t:{value:0},cir:{value:.5},flash:{value:0},jt:{value:0},kk:{value:1},ant:{value:null}}
    this.m=new THREE.ShaderMaterial({uniforms:this.u,defines:{PASSOS:q==='baixa'?22:40},depthTest:false,depthWrite:false,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:FS});this.s=new THREE.Scene;const g=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.m);g.frustumCulled=false;this.s.add(g);this.k=new THREE.Camera;this.o={cA:{value:this.a.texture},cB:{value:this.b.texture},cM:{value:1}}}
  tem(){const i=this.u.uNoise.value?.image;return !!(i&&(i.width||i.complete))}
  tira(t,y0,h){const R=this.R,old=R.getRenderTarget(),ac=R.autoClear;t.scissor.set(0,y0,this.n,h);R.autoClear=false;R.setRenderTarget(t);R.render(this.s,this.k);R.setRenderTarget(old);R.autoClear=ac}
  estado(e){const u=this.u;u.sd.value.copy(e.sd);u.sc.value.set(...e.sc);u.az.value.set(...e.az);u.ah.value.set(...e.ah);u.cov.value=e.cov;u.cir.value=e.cir;u.t.value=e.t}
  update(e,force){if(!this.tem())return;if(force||!this.pronto){this.estado(e);const N=this.F>20?10:5;for(let k=0;k<N;k++){this.u.jt.value=(k*.618034)%1;this.u.kk.value=1/(k+1);this.u.ant.value=this.a.texture;this.tira(this.b,0,this.n);const x=this.a;this.a=this.b;this.b=x}this.u.kk.value=1;{const x=this.a;this.a=this.b;this.b=x}this.i=0;this.pronto=1;this.o.cA.value=this.a.texture;this.o.cB.value=this.b.texture;this.o.cM.value=1;this.novo=1;this.ci=0;return}
    if(this.i===0){this.estado(e);this.ci=(this.ci+1)%64;this.u.jt.value=(this.ci*.618034)%1;this.u.kk.value=.22;this.u.ant.value=this.b.texture}const h=this.n/this.F,y=Math.round(this.i*h);this.tira(this.c,y,Math.round((this.i+1)*h)-y);this.i++;this.o.cM.value=this.novo?1:this.i/this.F;if(this.i>=this.F){this.i=0;const x=this.a;this.a=this.b;this.b=this.c;this.c=x;this.o.cA.value=this.a.texture;this.o.cB.value=this.b.texture;this.o.cM.value=0;this.novo=0}}}
