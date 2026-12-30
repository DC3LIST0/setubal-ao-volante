import {url} from './url.js'
import {THREE,U,fin,tex} from './materials.js'
import {Nuvens,OCT} from './nuvens.js'
const V3=THREE.Vector3,Col=THREE.Color
// ---------- ceu, sol e hora do dia
const SKYF=`uniform vec3 uSunDir,uSunCol,zen,mid,hor,gl,an;uniform float uTime,cov,uNight,flash,neb,oc,uE;uniform sampler2D uNoise,cA,cB;uniform float cM;varying vec3 vD;
${OCT}
float n2(vec2 p){return texture2D(uNoise,p).r;}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 estrelas(vec3 d){vec3 c=vec3(0.);for(int k=0;k<2;k++){float e=k==0?95.:190.;vec3 q=d*e,i=floor(q);float r=h3(i+float(k)*37.);if(r>(k==0?.972:.955)){vec3 o=vec3(h3(i+7.),h3(i+13.),h3(i+29.))*.6+.2;float m=length(q-i-o);float b=pow(fract(r*913.),k==0?3.:5.)*(k==0?2.2:1.1)+.12;b*=.75+.25*sin(uTime*(2.+3.*o.x)+r*900.);c+=smoothstep(k==0?.20:.26,0.,m)*b*mix(vec3(.72,.84,1.),vec3(1.,.84,.66),fract(r*377.));}}
 vec3 np=normalize(vec3(.48,.55,-.68));float b=dot(d,np);vec2 g=vec2(dot(d,vec3(.52,-.80,-.28))*.62+dot(d,vec3(-.70,-.22,-.68))*.35,b*.9);float v=exp(-b*b*17.)*(.35+.9*n2(g*1.3)*n2(g*3.1+.4)*2.);v*=1.-.75*smoothstep(.5,.66,n2(g*vec2(1.7,2.6)+.7))*exp(-b*b*90.);return c+v*vec3(.055,.062,.090);}
void main(){vec3 d=normalize(vD);float h=max(d.y,0.),s=max(dot(d,uSunDir),0.);
 float az=dot(normalize(d.xz+1e-5),normalize(uSunDir.xz+1e-5))*.5+.5;
 // tres faixas de cor; ao nascer e ao por do sol o lado oposto fica rosado e frio
 vec3 ho=mix(hor,mix(hor*vec3(.62,.70,.95),an,.55),oc*(1.-smoothstep(.15,.9,az))*smoothstep(.0,.06,h)*.9),me=mix(mid,mix(mid*vec3(.70,.80,1.08),an,.35),oc*(1.-smoothstep(.1,.85,az)));
 float a1=1.-exp(-h*11.),a2=1.-exp(-h*h*7.-h*1.1);vec3 c=mix(mix(ho,me,a1),zen,a2);
 c=mix(c,an*.42+zen*.55,oc*(1.-smoothstep(.0,.5,az))*exp(-h*h*420.)*smoothstep(.0,.02,h)*.55);
 c+=gl*(pow(s,5.)*.17+pow(s,32.)*.32+oc*exp(-h*7.)*pow(az,5.)*.20)*(1.-cov*.85);
 vec4 A=texture2D(cA,octa(d)),B=texture2D(cB,octa(d)),N=mix(A,B,cM);float hz=smoothstep(.0,.055,d.y);float tr=mix(1.,N.a,hz);
 if(uNight>.05&&d.y>0.){float vis=smoothstep(.02,.28,d.y)*uNight*uNight;c+=estrelas(d)*vis*(1.-cov*.9)*step(uE,.5);
   vec3 md=normalize(vec3(-.42,.52,-.58));float m=dot(d,md);vec3 u=normalize(cross(md,vec3(0,1,0))),w=cross(u,md);vec2 q=vec2(dot(d,u),dot(d,w))/.0285;float l=length(q);if(m>0.){float dk=smoothstep(1.,.955,l);float z=sqrt(max(1.-l*l,0.));float lz=smoothstep(-.12,.35,dot(vec3(q,z),normalize(vec3(.62,.22,.75))));float cr=.70+.55*(n2(q*.16+.3)-.5)*1.8+.25*(n2(q*.52+.1)-.5);c=mix(c,vec3(1.,.96,.87)*1.5*cr*lz+c*.4,dk*uNight);c+=(pow(max(m,0.),900.)*.22+pow(max(m,0.),70.)*.05)*uNight*vec3(.62,.72,1.);}}
 float disc=smoothstep(.99965,.99985,s)*step(uNight,.6);c+=disc*uSunCol*14.*(1.-cov);
 c=c*tr+N.rgb*hz;
 c+=flash*vec3(.10,.12,.16);
 c=mix(c,(hor*.95)*(1.+.25*pow(s,6.))+uSunCol*pow(s,24.)*.25*neb,neb*exp(-h*mix(9.,2.2,neb)));
 gl_FragColor=vec4(max(c,0.),1.);}`
// paleta por altura do sol (graus): zenite, horizonte, brilho, sol, intensidade, ambiente
// a ultima coluna e a faixa do meio do ceu
const K=[[-14,[.004,.009,.024],[.018,.026,.045],[.02,.03,.06],[.30,.40,.62],.16,.42,[.010,.018,.040]],
 [-8,[.013,.034,.105],[.10,.115,.19],[.16,.10,.13],[.42,.42,.58],.18,.46,[.040,.070,.185]],
 [-4,[.034,.066,.185],[.44,.23,.19],[.62,.25,.13],[.70,.40,.40],.30,.54,[.19,.135,.275]],
 [0,[.070,.145,.33],[.88,.40,.19],[1.2,.48,.16],[1,.42,.16],1.3,.7,[.47,.27,.34]],
 [5,[.095,.225,.49],[.96,.60,.33],[1.25,.66,.26],[1,.58,.26],3.6,.80,[.56,.45,.44]],
 [11,[.090,.24,.56],[.84,.66,.50],[1.05,.66,.32],[1,.72,.42],5.0,.90,[.40,.48,.60]],
 [18,[.070,.225,.60],[.50,.62,.74],[.7,.55,.34],[1,.84,.62],5.2,1,[.25,.44,.72]],
 [60,[.040,.170,.55],[.42,.59,.79],[.42,.42,.36],[1,.945,.85],5.6,1,[.17,.39,.74]]]
// luz que chega as nuvens (estao mais altas, por isso ainda apanham sol depois de ele se por): altura, cor
const KN=[[-9,[.030,.040,.070]],[-5,[.17,.065,.085]],[-2.5,[.80,.25,.20]],[0,[1.25,.50,.27]],[5,[1.35,.80,.48]],[12,[1.30,1.00,.74]],[25,[1.24,1.14,1.00]],[60,[1.22,1.18,1.10]]]
const mixA=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export class Env{constructor(R,scene,csm,q){this.R=R;this.nv=new Nuvens(R,q);this.scene=scene;this.csm=csm;this.hour=16.5;this.weather='sol';this.cov=0;this.rain=0;this.wet=0;this.neb=0;this.flash=0;this.lastEnv=-9;this.sun=new V3
  this.u={...this.nv.o,uE:{value:0},mid:{value:new V3},an:{value:new V3},oc:{value:0},uSunDir:U.uSunDir,uSunCol:U.uSunCol,uTime:U.uTime,uNoise:U.uNoise,uNight:U.uNight,zen:{value:new V3},hor:{value:new V3},gl:{value:new V3},cov:{value:0},flash:{value:0},neb:{value:0}}
  this.mat=new THREE.ShaderMaterial({uniforms:this.u,side:THREE.BackSide,depthWrite:false,depthTest:true,fog:false,vertexShader:'varying vec3 vD;void main(){vD=(modelMatrix*vec4(position,0.)).xyz;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:SKYF})
  this.dome=new THREE.Mesh(new THREE.SphereGeometry(900,48,32),this.mat);this.dome.frustumCulled=false;this.dome.renderOrder=-10;scene.add(this.dome)
  this.es=new THREE.Scene;this.ed=new THREE.Mesh(this.dome.geometry,this.mat);this.ed.frustumCulled=false;this.es.add(this.ed);this.eg=new THREE.Mesh(new THREE.CircleGeometry(400,32).rotateX(-Math.PI/2).translate(0,-14,0),new THREE.MeshBasicMaterial({color:0x666055}));this.es.add(this.eg);this.pm=new THREE.PMREMGenerator(R);
  this.hemi=new THREE.HemisphereLight(0xffffff,0x8a7a60,.4);scene.add(this.hemi);scene.fog=new THREE.FogExp2(0xffffff,.00012)}
  set(h,w){if(h!=null)this.hour=(h+24)%24;if(w)this.weather=w}
  update(dt,cam,force){const tc=this.weather==='chuva'?1:this.weather==='nuvens'?.72:this.weather==='neblina'?.45:.16,tr=this.weather==='chuva'?1:0;const k=force?1:1-Math.exp(-dt*.5);this.cov+=(tc-this.cov)*k;this.rain+=(tr-this.rain)*k;const tn=this.weather==='neblina'?1:0;this.neb+=(tn-this.neb)*k;const tw=tr?1:0;this.wet+=(tw-this.wet)*(force?1:1-Math.exp(-dt*(tw>this.wet?.25:.03)))
    const a=(this.hour-13.3)/24*2*Math.PI,lat=38.52*Math.PI/180,dec=.16;const sh=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(a);const e=Math.cos(dec)*Math.sin(a),n=Math.sin(dec)*Math.cos(lat)-Math.cos(dec)*Math.sin(lat)*Math.cos(a);this.sun.set(-e,sh,-n).normalize();const el=Math.asin(sh)*180/Math.PI;this.el=el
    let i=0;while(i<K.length-2&&el>K[i+1][0])i++;const t=Math.min(1,Math.max(0,(el-K[i][0])/(K[i+1][0]-K[i][0])));const q=[1,2,3,4].map(j=>mixA(K[i][j],K[i+1][j],t));let it=K[i][5]+(K[i+1][5]-K[i][5])*t;const amb=K[i][6]+(K[i+1][6]-K[i][6])*t;const night=1-Math.min(1,Math.max(0,(el+5)/9));const c=this.cov
    const grey=(q[1][0]+q[1][1]+q[1][2])/3;const am=this.hour<12?1:0,ba=Math.max(0,1-Math.abs(el-2)/9);if(am&&ba){const k=ba*.8;q[1]=q[1].map((v,i)=>v*(1+k*[-.06,.06,.42][i]));q[3]=q[3].map((v,i)=>v*(1+k*[-.02,.10,.30][i]))}
    const mdl=mixA(K[i][7],K[i+1][7],t).map((v,j)=>v*(1+(am?ba:0)*[.06,.04,.12][j]));const mc=mixA(mdl,[grey*.62,grey*.66,grey*.72],c*.9);const zc=mixA(q[0],[grey*.52,grey*.56,grey*.62],c*.9),hc=mixA(q[1],[grey*.74,grey*.78,grey*.82],c*.9)
    this.u.zen.value.set(...zc);this.u.hor.value.set(...hc);this.u.mid.value.set(...mc);this.u.oc.value=Math.max(0,1-Math.abs(el-.5)/(el>.5?9:8))*(1-c*.8);const lu=.30+.70*Math.min(1,Math.max(0,(el+7)/10));this.u.an.value.set((am?.60:.66)*lu,(am?.40:.36)*lu,(am?.52:.50)*lu);this.u.gl.value.set(...q[2]);this.u.cov.value=c;U.uNight.value=Math.max(night,this.rain>.5&&el<8?.6:0);U.uSunCol.value.setRGB(...q[3]).multiplyScalar(Math.min(1,.25+it/4.5)*(1-c*.86));U.uWet.value=this.wet;U.uRain.value=this.rain;this.night=night
    const ld=el>-3?this.sun:new V3(-.42,.52,-.58).normalize();U.uSunDir.value.copy(el>-7?this.sun:new V3(0,-1,0));const L=ld.clone();if(L.y<.09){L.y=.09;L.normalize()}
    if(this.csm){this.csm.lightDirection.copy(L).negate();const I=it*(1-c*.88);for(const l of this.csm.lights){l.color.setRGB(...q[3]);l.intensity=I}}
    {let j=0;while(j<KN.length-2&&el>KN[j+1][0])j++;const k=Math.min(1,Math.max(0,(el-KN[j][0])/(KN[j+1][0]-KN[j][0])));let sc=mixA(KN[j][1],KN[j+1][1],k);const lua=el<-6.5;const L=(lua?new V3(-.42,.52,-.58):this.sun.clone()).normalize();sc=mixA(sc,sc.map(()=>(sc[0]+sc[1]+sc[2])/3*.72),c*.8);const az=mixA(zc,mc,.35).map((v,i)=>v*(1.05+.35*c)+(night>.6?[.004,.005,.008][i]:0)),ah=mixA(mc,hc,.5).map(v=>v*(.62-.16*c));this.nv.update({sd:L,sc,az,ah,cov:c,cir:(1-c)*.55*(this.weather==='nuvens'?.6:1),t:this.nt=(this.nt||900)+dt},force||(this.lh!==undefined&&Math.abs(this.lh-this.hour)>.25));this.lh=this.hour;this.nv.u.flash.value=0}
    this.flash*=Math.exp(-dt*7);this.u.flash.value=this.flash
    this.hemi.color.setRGB(...mixA(mixA(zc,hc,.75),[.62*hc[1],.60*hc[1],.56*hc[1]],.45));this.hemi.groundColor.setRGB(.30*hc[0],.26*hc[1],.21*hc[2]);this.hemi.intensity=.80*amb+this.flash*3
    const f=this.scene.fog;f.color.setRGB(hc[0]*.93,hc[1]*.95,hc[2]);const N=this.neb,manha=Math.max(0,1-Math.abs(this.hour-7.4)/2),tarde=Math.max(0,1-Math.abs(this.hour-19.6)/2);f.density=.00020+.00018*c+.0012*this.rain+.0016*N;U.uFogH.value=.011+.012*this.rain+.012*manha+.010*N;
    // x densidade junto ao chao, y quanto o ruido a rasga, z altura da camada, w brilho
    U.uFogM.value.set(.00035+.0018*manha+.0012*tarde+.0016*this.rain+.0105*N,.85-.25*N,.085-.050*N,N);this.u.neb.value=Math.min(1,.14+.14*manha+.12*tarde+.5*this.rain+.95*N)
    this.scene.environmentIntensity=.62*(1+night*1.55)
    if(force||Math.abs(el-this.lastEnv)>1.2||Math.abs(c-(this.lc||0))>.08){this.lastEnv=el;this.lc=c;this.eg.material.color.setRGB(hc[0]*.42+.02,hc[1]*.40+.02,hc[2]*.36+.02);const o=this.rt;const zl=zc[0]*.25+zc[1]*.6+zc[2]*.15;this.u.zen.value.set(...mixA(zc,[zl*1.05,zl*1.08,zl*1.18],.62));this.u.uE.value=1;this.rt=this.pm.fromScene(this.es,.01,1,1500);this.u.uE.value=0;this.u.zen.value.set(...zc);this.scene.environment=this.rt.texture;if(o)o.dispose()}
    this.dome.position.copy(cam.position)}}
// ---------- agua com ondas, Fresnel, reflexo planar, espuma, causticas
export function makeWater(dem,W,H,X0,Z0,refl){const d=new Float32Array(W*H);for(let i=0;i<d.length;i++)d[i]=dem[i]*.02;const t=new THREE.DataTexture(d,W,H,THREE.RedFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true
  const nm=tex('agua.png');const g=new THREE.PlaneGeometry(60000,60000,1,1).rotateX(-Math.PI/2);const m=new THREE.MeshStandardMaterial({color:0x000000,roughness:.06,metalness:0,transparent:true});m.envMapIntensity=1
  fin(m,s=>{Object.assign(s.uniforms,{tN:{value:nm},tD:{value:t},tR:refl.tex,uRP:refl.on,uRM:refl.mat});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec4 vRP;uniform mat4 uRM;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vRP=uRM*vec4(vW,1.);')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vW;varying vec4 vRP;uniform sampler2D tN,tR,uNoise;uniform highp sampler2D tD;uniform float uTime,uRP,uRain;uniform vec2 uWind;vec3 wN;float foam;float dep;
      float dh(ivec2 i){return texelFetch(tD,clamp(i,ivec2(0),ivec2(${W-1},${H-1})),0).r;}
      float dt(vec2 p){vec2 g=(p-vec2(${X0.toFixed(1)},${Z0.toFixed(1)}))/8.;if(g.x<0.||g.y<0.||g.x>${(W-1).toFixed(1)}||g.y>${(H-1).toFixed(1)})return -6.;ivec2 i=ivec2(floor(g));vec2 f=fract(g);float a=dh(i),b=dh(i+ivec2(1,0)),c=dh(i+ivec2(0,1)),e=dh(i+ivec2(1,1));if(max(max(a,b),max(c,e))-min(min(a,b),min(c,e))>1.3)return -3.;return mix(mix(a,b,f.x),mix(c,e,f.x),f.y);}`)
    .replace('#include <map_fragment>',`{vec2 p=vW.xz;float t=uTime;float dist=length(vW-cameraPosition);float lod=1./(1.+dist*.0035);
      vec3 a=texture2D(tN,p*.012+vec2(t*.008,t*.003)).rgb,b=texture2D(tN,p*.031+vec2(-t*.011,t*.013)).rgb,c=texture2D(tN,p*.13+vec2(t*.03,-t*.021)).rgb,e=texture2D(tN,p*.0031+vec2(t*.002)).rgb;
      vec2 n=(a.xy-.5)*.55+(b.xy-.5)*.7*lod+(c.xy-.5)*.75*lod*lod+(e.xy-.5)*.3;n*=.42+.4*uRain;wN=normalize(vec3(n.x,1.,-n.y));
      float g=dt(p);dep=max(.0,.15-g);dep=mix(dep,7.,max(smoothstep(-.80,-.97,g),smoothstep(.7,1.2,g)));float sh=smoothstep(2.2,.0,dep);float w=texture2D(uNoise,p*.05+t*.01).r;float sw=sin(g*7.+t*.9+w*6.)*.5+.5;foam=0.;if(g>-.96){foam=smoothstep(.72,1.,sw*sh+w*.35)*sh;foam=max(foam,smoothstep(.55,.9,w+smoothstep(-.35,.1,g)*.5)*smoothstep(-.6,.05,g));foam*=1.-smoothstep(.35,.8,g);}
      vec3 deep=vec3(.012,.045,.058),shal=vec3(.10,.24,.22);vec3 cw=mix(shal,deep,1.-exp(-dep*.9));cw=mix(cw,vec3(.75,.8,.8),foam*.85);diffuseColor.rgb=cw;diffuseColor.a=clamp(.35+dep*.75+foam,0.,1.);if(g>=.9)diffuseColor.a=1.;}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.07+.10*clamp(length(vW-cameraPosition)*.0012,0.,1.),.8,foam);').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(wN,0.)).xyz);')
    .replace('#include <opaque_fragment>',`#include <opaque_fragment>
      {vec3 V=normalize(cameraPosition-vW);float fr=.02+.98*pow(1.-max(dot(V,wN),0.),5.);if(uRP>.5){vec2 q=vRP.xy/vRP.w;q+=wN.xz*vec2(.05,.09);vec4 r=texture2D(tR,clamp(q,.002,.998));gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*.45+r.rgb*fr*.8+reflectedLight.directSpecular,.85*(1.-foam));}
       gl_FragColor.a=max(diffuseColor.a,fr);}`)},'agua')
  const me=new THREE.Mesh(g,m);me.renderOrder=2;me.frustumCulled=false;me.userData.noRefl=true;return me}
// ---------- terreno distante (Arrabida, Troia, Palmela) e base da cidade
export function makeFar(far,dem,W,H,X0,Z0){const G=new THREE.Group;const nx=257,nz=211;const p=[],id=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const h=far[j*nx+i];p.push(-25600+i*200,h<=.4?-8:h,-20000+j*200)}for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;if(p[a*3+1]<0&&p[(a+1)*3+1]<0&&p[(a+nx)*3+1]<0&&p[(a+nx+1)*3+1]<0)continue;id.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();const at=tex(url('data/aereo.webp'),true,false),al=tex(url('data/longe.webp'),true,false);
  const mk=(city)=>fin(new THREE.MeshStandardMaterial({roughness:1}),s=>{s.uniforms.tA={value:city?at:al};s.uniforms.uHole=mk.hole;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vNN;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vNN=normal;')
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vNN;uniform sampler2D tA,uNoise;uniform vec3 uHole;').replace('#include <map_fragment>',city?`if(max(abs(vW.x-uHole.x),abs(vW.z-uHole.y))<uHole.z)discard;diffuseColor.rgb=texture2D(tA,vec2((vW.x-(${X0}.))/${(W-1)*8}.,1.-(vW.z-(${Z0}.))/${(H-1)*8}.)).rgb;`
      :`if(vW.x>${X0+4}.&&vW.x<${X0+(W-1)*8-4}.&&vW.z>${Z0+4}.&&vW.z<${Z0+(H-1)*8-4}.)discard;{float n=texture2D(uNoise,vW.xz*.0006).r,m=texture2D(uNoise,vW.xz*.004).g,k=texture2D(uNoise,vW.xz*.02).b;float sl=1.-normalize(vNN).y;vec3 wd=mix(vec3(.10,.135,.062),vec3(.15,.17,.085),k);vec3 fi=mix(vec3(.34,.29,.17),vec3(.22,.25,.12),m);vec3 c=mix(fi,wd,smoothstep(.38,.55,n+vW.y*.0025+sl*1.4));c=mix(c,vec3(.52,.49,.43),smoothstep(.12,.3,sl)*smoothstep(.5,.7,m+sl));float sand=smoothstep(7.,2.,vW.y)*step(vW.z,60000.)*smoothstep(1500.,2200.,vW.z)*smoothstep(4000.,500.,abs(vW.x+500.));c=mix(c,vec3(.72,.65,.50),sand*.8);vec3 ph=texture2D(tA,vec2((vW.x+25600.)/51200.,1.-(vW.z+20000.)/42000.)).rgb*.82;diffuseColor.rgb=ph*(.72+.56*k);}`)},city?'mid':'far');mk.hole={value:new V3(0,0,0)}
  const F=new THREE.Mesh(g,mk(false));F.frustumCulled=false;F.receiveShadow=false;G.add(F)
  const s=4,w2=(W-1)/s,h2=(H-1)/s,P=[],I=[];for(let j=0;j<=h2;j++)for(let i=0;i<=w2;i++){const h=dem[j*s*W+i*s]*.02;P.push(X0+i*s*8,h-.7,Z0+j*s*8)}for(let j=0;j<h2;j++)for(let i=0;i<w2;i++){const a=j*(w2+1)+i;I.push(a,a+w2+1,a+1,a+1,a+w2+1,a+w2+2)}
  const c=new THREE.BufferGeometry;c.setAttribute('position',new THREE.Float32BufferAttribute(P,3));c.setIndex(I);c.computeVertexNormals();const M=new THREE.Mesh(c,mk(true));M.frustumCulled=false;G.add(M);G.hole=mk.hole.value;return G}
// ---------- reflexo planar partilhado (rio e poças)
export class Planar{constructor(R,scene){this.R=R;this.scene=scene;this.rt=new THREE.WebGLRenderTarget(960,540,{type:THREE.HalfFloatType,samples:0});this.cam=new THREE.PerspectiveCamera;this.tex={value:this.rt.texture};this.on={value:0};this.mat={value:new THREE.Matrix4};this.y={value:0};this.hide=[];this.plane=new THREE.Plane}
  render(cam,y,csm){this.y.value=y;const c=this.cam;c.fov=cam.fov;c.aspect=cam.aspect;c.near=.3;c.far=cam.far;const p=new V3().setFromMatrixPosition(cam.matrixWorld);if(p.y<y+.05){this.on.value=0;return}
    const f=new V3(0,0,-1).transformDirection(cam.matrixWorld),u=new V3(0,1,0).transformDirection(cam.matrixWorld);c.position.set(p.x,2*y-p.y,p.z);c.up.set(u.x,-u.y,u.z);c.lookAt(c.position.x+f.x,c.position.y-f.y,c.position.z+f.z);c.updateProjectionMatrix();c.updateMatrixWorld()
    const P=c.projectionMatrix;const pl=this.plane.setFromNormalAndCoplanarPoint(new V3(0,1,0),new V3(0,y+.02,0)).applyMatrix4(c.matrixWorldInverse);const C=new THREE.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),q=new THREE.Vector4((Math.sign(C.x)+P.elements[8])/P.elements[0],(Math.sign(C.y)+P.elements[9])/P.elements[5],-1,(1+P.elements[10])/P.elements[14]);this.mat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(P).multiply(c.matrixWorldInverse)
    C.multiplyScalar(2/C.dot(q));P.elements[2]=C.x;P.elements[6]=C.y;P.elements[10]=C.z+1;P.elements[14]=C.w;c.projectionMatrixInverse.copy(P).invert()
    this.on.value=0;const vis=this.hide.map(o=>[o,o.visible]);for(const o of this.hide)o.visible=false;const sh=this.R.shadowMap.autoUpdate;this.R.shadowMap.autoUpdate=false;const t=this.R.getRenderTarget();this.R.setRenderTarget(this.rt);this.R.clear();this.R.render(this.scene,c);this.R.setRenderTarget(t);this.R.shadowMap.autoUpdate=sh;for(const [o,v] of vis)o.visible=v;this.on.value=1}}
// ---------- chuva
export class Rain{constructor(scene){const n=5000,p=new Float32Array(n*6),a=new Float32Array(n*2);for(let i=0;i<n;i++){const x=Math.random()*40-20,y=Math.random()*18,z=Math.random()*40-20;for(let k=0;k<2;k++){p.set([x,y,z],i*6+k*3);a[i*2+k]=k}}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(a,1))
  this.u={t:U.uTime,r:U.uRain,c:{value:new V3},v:{value:new V3}};this.m=new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,vertexShader:`attribute float e;uniform float t;uniform vec3 c,v;varying float a;void main(){vec3 p=position;vec3 w=vec3(1.2,-13.,.6);p+=w*t;p=mod(p-c+20.,vec3(40.,18.,40.))-vec3(20.,6.,20.)+c-0.*c;p+=(w-v*.8)*.034*e;a=(1.-e)*.5+.12;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`uniform float r;varying float a;void main(){gl_FragColor=vec4(vec3(.75,.8,.86),a*r*.42);}`}));this.m.frustumCulled=false;this.m.renderOrder=5;scene.add(this.m)}
  update(cam,vel){this.m.visible=U.uRain.value>.03;this.u.c.value.copy(cam.position);this.u.v.value.copy(vel)}}
