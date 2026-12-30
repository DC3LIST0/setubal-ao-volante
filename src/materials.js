import * as THREE from 'three'
import {F as FT,GLSL as FG} from './foto.js'
import {CSM} from 'three/examples/jsm/csm/CSM.js'
// ---- uniformes partilhados por toda a cidade
export const U={uTime:{value:0},uWet:{value:0},uRain:{value:0},uNight:{value:0},uWind:{value:new THREE.Vector2(.6,.3)},uSunDir:{value:new THREE.Vector3(.4,.7,.3)},uSunCol:{value:new THREE.Color(1,.95,.85)},uFogH:{value:.012},uNoise:{value:null},uFogM:{value:new THREE.Vector4(0,0,.12,0)}}
U.uFogN=U.uNoise;U.uFogT=U.uTime
const C=THREE.ShaderChunk
// sombras suaves com penumbra de contacto: nitidas junto ao objeto, largas quando quem tapa o sol esta longe
{const k=C.shadowmap_pars_fragment,a=k.indexOf('// Hardware PCF with LinearFilter'),b=k.indexOf('* 0.2;',a);if(a<0||b<0)console.warn('sombras: filtro original mudou');else C.shadowmap_pars_fragment=k.slice(0,a)+`vec2 tx=shadowRadius/shadowMapSize;float phi=interleavedGradientNoise(gl_FragCoord.xy)*PI2;float z0=shadowCoord.z,lg=0.;
  for(int i=0;i<3;i++){vec2 q=shadowCoord.xy+vogelDiskSample(i,3,phi)*tx*3.2;lg+=(1.-texture(shadowMap,vec3(q,z0-.0016)))*.45+(1.-texture(shadowMap,vec3(q,z0-.0060)))*.55;}
  float rd=mix(1.,5.6,lg/3.);shadow=0.;for(int i=0;i<9;i++)shadow+=texture(shadowMap,vec3(shadowCoord.xy+vogelDiskSample(i,9,phi)*tx*rd,z0-.000035*(rd-1.)));shadow/=9.;`+k.slice(b+6)}
// nevoeiro volumetrico em altura com dispersao do sol
C.fog_pars_vertex=`#ifdef USE_FOG\n varying float vFogDepth;varying vec3 vFogW;\n#endif`
C.fog_vertex=`#ifdef USE_FOG\n vFogDepth=-mvPosition.z;vFogW=cameraPosition+transpose(mat3(viewMatrix))*mvPosition.xyz;\n#endif`
C.fog_pars_fragment=`#ifdef USE_FOG
 uniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogW;
 #ifdef FOG_EXP2
 uniform float fogDensity;
 #else
 uniform float fogNear;uniform float fogFar;
 #endif
 #ifdef VOLFOG
 uniform vec3 uSunDir;uniform vec3 uSunCol;uniform float uFogH;uniform vec4 uLamp[20];uniform vec3 uLampC[20];uniform sampler2D uLM;uniform vec4 uLMo;uniform vec4 uHP[6];uniform vec3 uHD[6];uniform float uNight;uniform vec4 uFogM;uniform sampler2D uFogN;uniform float uFogT;uniform vec4 uBz;
 // bancos de neblina: densidade junto ao chao, integrada ao longo do raio e rasgada por ruido em movimento
 float nebl(vec3 o,vec3 d,float ds){float k=uFogM.z,b=d.y*k,e=exp(-max(o.y,0.)*k);float ex=clamp(-b*ds,-40.,8.);float in1=abs(b)>1e-4?e*(1.-exp(ex))/b:e*ds;
  float s1=min(ds*.35,60.),s2=min(ds*.75,260.);vec2 w=vec2(uFogT*.9,uFogT*.35);float n=texture2D(uFogN,(o.xz+d.xz*s1+w)*.0062).r*.6+texture2D(uFogN,(o.xz+d.xz*s2+w*1.7)*.0021).g*.6;
  return max(in1,0.)*uFogM.x*mix(1.,smoothstep(.22,.92,n)*1.9,uFogM.y);}
 #endif
#endif`
C.fog_fragment=`#ifdef USE_FOG
 #ifdef VOLFOG
 {vec3 rd=vFogW-cameraPosition;float ds=length(rd);rd/=max(ds,.001);
 float a=uFogH*exp(-max(cameraPosition.y,0.)*.022);float b=rd.y*.022;float hf=abs(b)>1e-5?a*(1.-exp(-ds*b))/b:a*ds;
 float mi=uFogM.x>1e-5?nebl(cameraPosition,rd,ds):0.;float ff=1.-exp(-(fogDensity*ds+hf*.05+mi));float sc=max(dot(rd,uSunDir),0.);
 vec3 fc=fogColor*(1.+.10*uFogM.w)+uSunCol*(pow(sc,4.)*.075+pow(sc,24.)*.20)*(1.+uFogM.w*.6);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,clamp(ff,0.,1.));}
 #else
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth));
 #endif
#endif`
export const NL=20,NH=6
U.uLamp={value:Array.from({length:NL},()=>new THREE.Vector4(0,-999,0,0))};U.uHP={value:Array.from({length:NH},()=>new THREE.Vector4(0,-999,0,0))};U.uHD={value:Array.from({length:NH},()=>new THREE.Vector3(0,0,1))}
U.uBz={value:new THREE.Vector4(0,-999,0,0)};U.uLampC={value:Array.from({length:NL},()=>new THREE.Vector3(1,.66,.34))};U.uLM={value:null};U.uLMo={value:new THREE.Vector4(0,0,1,0)}
const LAMPS=`
#if defined(VOLFOG) && defined(STANDARD)
 {vec3 Nw=inverseTransformDirection(normal,viewMatrix);vec3 Vw=normalize(cameraPosition-vFogW);float rg=max(material.roughness,.09);float ex=2./(rg*rg*rg*rg)+1.;vec3 dc=material.diffuseColor;
 if(uNight>.02){for(int i=0;i<${NL};i++){vec4 l=uLamp[i];if(l.w<=0.)continue;vec3 d=l.xyz-vFogW;float q=dot(d,d);if(q>1300.)continue;float r=sqrt(q);d/=r;float at=l.w*uNight/(4.+q)*smoothstep(1300.,500.,q)*smoothstep(-.15,.35,d.y);float nl=max(dot(Nw,d),0.);vec3 lc=uLampC[i];vec3 h=normalize(d+Vw);reflectedLight.directDiffuse+=dc*lc*at*nl;reflectedLight.directSpecular+=lc*at*nl*min(ex,900.)*.012*pow(max(dot(Nw,h),0.),min(ex,900.));}}
 if(uNight>.02&&uLMo.w!=0.){vec2 u=(vFogW.xz-uLMo.xy)/uLMo.z;float m=max(abs(u.x),abs(u.y));if(m<.5){vec4 k=texture2D(uLM,u+.5);float s=k.r+k.g+k.b;if(s>1e-4){float hb=k.a/s+uLMo.w-vFogW.y;reflectedLight.directDiffuse+=dc*k.rgb*uNight*(max(Nw.y,0.)*.86+.14+.16*(1.-abs(Nw.y)))*smoothstep(.0,.30,hb)*smoothstep(.5,.42,m);}}}
 for(int i=0;i<${NH};i++){vec4 l=uHP[i];if(l.w<=0.)continue;vec3 d=l.xyz-vFogW;float q=dot(d,d);if(q>12000.)continue;float hl=length(uHD[i]);vec3 D=uHD[i]/hl;float r=sqrt(q);d/=r;float fz=dot(-d,D);if(fz<.30)continue;float alto=step(1.5,hl);vec3 sd=normalize(vec3(D.z,0.,-D.x));float az=dot(-d,sd)/fz,el=(-d.y-D.y)/fz;
  float ct=smoothstep(.085+.03*alto,.050,el-.022*smoothstep(-.02,-.14,az))+alto*exp(-az*az*30.-el*el*60.)*.8;float bs=exp(-az*az*2.6)*exp(-el*el*9.)*.46;float ho=exp(-az*az*24.)*exp(-pow(el-.040,2.)*330.)*(1.5+1.3*alto);float at=l.w*(ct*(bs+ho)+.012)/(11.+q*(.26-.12*alto))*smoothstep(12000.,4000.,q);float nl=max(dot(Nw,d),0.)*.8+.035;vec3 lc=vec3(.98,.97,.94);vec3 h=normalize(d+Vw);reflectedLight.directDiffuse+=dc*lc*at*nl;reflectedLight.directSpecular+=lc*at*nl*min(ex,900.)*.008*pow(max(dot(Nw,h),0.),min(ex,900.));}
 if(uBz.w>0.){vec3 d=uBz.xyz-vFogW;float q=dot(d,d);if(q<2500.){float r=sqrt(q);d/=r;float at=uBz.w/(5.+q*.55)*smoothstep(2500.,400.,q);float nl=max(dot(Nw,d),0.)*.85+.06;vec3 lc=vec3(.05,.20,1.);vec3 h=normalize(d+Vw);reflectedLight.directDiffuse+=(dc*.9+.03)*lc*at*nl;reflectedLight.directSpecular+=lc*at*nl*min(ex,900.)*.010*pow(max(dot(Nw,h),0.),min(ex,900.));}}
 }
#endif
`
C.lights_fragment_end+=LAMPS
let csm=null,keyN=0;export const setCSM=c=>{csm=c}
export const allMats=[]
export function fin(mat,hook,key){mat.defines=mat.defines||{};mat.defines.VOLFOG=1;if(csm)csm.setupMaterial(mat);const c=csm?mat.onBeforeCompile:null
  mat.onBeforeCompile=(s,r)=>{if(c)c(s,r);for(const k of['uSunDir','uSunCol','uFogH','uTime','uWet','uRain','uNight','uWind','uNoise','uLamp','uLampC','uLM','uLMo','uHP','uHD','uBz','uFogM','uFogN','uFogT'])s.uniforms[k]=U[k];hook&&hook(s)}
  const id=key||'m'+(keyN++);mat.customProgramCacheKey=()=>id;allMats.push(mat);return mat}
const loader=new THREE.TextureLoader()
export let ANISO=16
export function tex(n,srgb,rep=true){const t=loader.load(n.includes('/')?n:'tex/'+n);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;return t}
const img=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error('Falhou '+u));i.src=u})
export async function texArray(names,size,srgb){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(size*size*4*names.length);const ims=await Promise.all(names.map(n=>img('tex/'+n)));ims.forEach((im,i)=>{x.drawImage(im,0,0,size,size);d.set(x.getImageData(0,0,size,size).data,i*size*size*4)})
  const t=new THREE.DataArrayTexture(d,size,size,names.length);t.format=THREE.RGBAFormat;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=ANISO;t.needsUpdate=true;return t}
const L=['betao','seco','relva','mato','areia','asfalto','paralelo','calcada','terra','brita','calcada2']
// camada -> [indice textura, escala m, tint]
const LT=[[0,3.2,'1.,.98,.94'],[1,4,'1.,1.,1.'],[2,3.4,'1.,1.,1.'],[3,4.2,'1.,1.,1.'],[4,4,'1.,1.,1.'],[5,4.4,'1.,1.,1.'],[6,2.2,'1.,1.,1.'],[7,2.6,'1.,1.,1.'],[8,3.5,'1.,1.,1.'],[2,3,'.86,1.12,.8'],[0,5,'.42,.62,.60'],[0,6,'.35,1.05,1.25'],[9,2.6,'.95,.9,.84'],[5,4,'1.7,.62,.45'],[5,4.6,'1.12,1.1,1.08'],[0,6,'.2,.36,.4'],[0,5,'.8,.76,.68'],[0,4.5,'.86,.82,.76']]
export async function groundMaterial(q,refl){const [a,n]=await Promise.all([texArray(L.map(x=>x+'.webp'),q,true),texArray(L.map(x=>x+'_n.webp'),q,false)])
  const m=new THREE.MeshStandardMaterial({roughness:1,metalness:0});m.normalMap=U.uNoise.value // ativa tangentes simples
  m.normalMap=null
  return fin(m,s=>{s.uniforms.tA={value:a};s.uniforms.tN={value:n};Object.assign(s.uniforms,FT);s.uniforms.tR=refl.tex;s.uniforms.uRP=refl.on;s.uniforms.uRM=refl.mat;s.uniforms.uRY=refl.y
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aE;flat varying float vE;varying vec3 vW;varying vec3 vNW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vE=aE;vW=(modelMatrix*vec4(transformed,1.)).xyz;vNW=normal;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      precision highp sampler2DArray;uniform sampler2DArray tA,tN;uniform sampler2D tR;uniform mat4 uRM;uniform float uRP,uRY;uniform sampler2D uNoise;uniform float uWet,uRain,uTime;flat varying float vE;varying vec3 vW;varying vec3 vNW;float gR;vec3 gN;float gP;
      ${FG}
      const vec2 FP[18]=vec2[18](vec2(.82,.80),vec2(.96,.80),vec2(.80,.72),vec2(.92,.72),vec2(.80,.95),vec2(.42,.42),vec2(.45,.55),vec2(.42,.80),vec2(.95,.85),vec2(.75,.72),vec2(.92,.80),vec2(0.,1.),vec2(.72,.62),vec2(.15,.8),vec2(.50,.50),vec2(0.,1.),vec2(.85,.8),vec2(0.,1.));
      const vec3 TT[18]=vec3[18](${LT.map(l=>'vec3('+l[2]+')').join(',')});const vec2 TI[18]=vec2[18](${LT.map(l=>`vec2(${l[0].toFixed(1)},${l[1].toFixed(1)})`).join(',')});
      void smp(vec2 uv,float l,out vec3 c,out vec3 n){vec4 k=texture(tA,vec3(uv,l));c=k.rgb;n=texture(tN,vec3(uv,l)).rgb;}`)
    .replace('#include <map_fragment>',`
      int id=int(vE+.5);vec2 ti=TI[id];vec2 wp=id==17?vec2(vW.x+vW.z,vW.y):vW.xz;vec2 uv=wp/ti.y;vec3 c1,n1,c2,n2;float lay=ti.x;
      vec4 no=texture2D(uNoise,wp*.0041),nf=texture2D(uNoise,wp*.037);
      float cen=length(vW.xz-vec2(150.,60.));bool cpv=id==0&&cen<1100.;if(cpv){lay=7.;uv=wp/2.6;}if(id==7&&no.g>.665)lay=10.;
      smp(uv,lay,c1,n1);float mixk=smoothstep(.42,.58,no.r);
      if(id==5||id==1||id==2||id==3||id==4||id==0||id==14||id==8){smp(uv.yx*.73+.37,lay,c2,n2);c1=mix(c1,c2,mixk);n1=mix(n1,n2.yxz,mixk);}
      vec3 cc=c1*TT[id];if(cpv||id==7)cc*=vec3(.90,.87,.82);cc*=.78+.46*no.b;cc*=.88+.24*nf.r;
      float dcam=length(vW-cameraPosition),near=1.-smoothstep(7.,30.,dcam);
      {float lu=dot(c1,vec3(.33)),md=dot(textureLod(tA,vec3(uv,lay),6.).rgb,vec3(.33));float rel=clamp((lu-md)/(md+.02),-1.,1.);cc*=1.+rel*.30;/* cavidades mais fundas, topo do grao mais claro */
       if(near>.01){vec3 dt=texture(tA,vec3(uv*5.3+.21,lay)).rgb;cc*=mix(1.,clamp(dot(dt,vec3(.33))/(md+.02),.55,1.5),.42*near);vec2 dn=texture(tN,vec3(uv*5.3+.21,lay)).xy*2.-1.;n1.xy=clamp(n1.xy+dn*.20*near,0.,1.);}}
      if(id==5||id==14){float oil=smoothstep(.62,.8,nf.g*no.r*1.7);cc*=1.-.28*oil;float pt=smoothstep(.565,.575,texture2D(uNoise,floor(wp/vec2(3.7,2.9))*.137).r);cc*=1.-.13*pt;
        // fendas, remendos de alcatrao e desgaste
        vec2 wq=wp+(vec2(nf.g,nf.b)-.5)*5.;float cr=abs(texture2D(uNoise,wq*.021).g-.5),cr2=abs(texture2D(uNoise,wq*.052+.3).r-.5);float cm=smoothstep(.46,.62,no.g);float fz=fwidth(wp.x)+fwidth(wp.y);float cw=.0035+fz*.0022,fk=1.-smoothstep(.06,.30,fz);
        float ck=max(1.-smoothstep(cw*.4,cw,cr),(1.-smoothstep(cw*.4,cw*1.2,cr2))*.8)*cm*fk;cc*=1.-.52*ck;n1.xy=mix(n1.xy,vec2(.5),-.5*ck);
        float tr=abs(texture2D(uNoise,wp*.0062+.61).r-.5);float tl=(1.-smoothstep(.0042,.0062+fz*.001,tr))*smoothstep(.50,.60,nf.b*.4+no.r*.6);cc=mix(cc,vec3(.022,.022,.024),tl*.78);n1.z=mix(n1.z,.34,tl);
        cc*=mix(1.,1.14,smoothstep(.55,.80,texture2D(uNoise,wp*.0115+.2).g));}
      if(id==9){float st=step(.5,fract(vW.x*.1));cc*=.92+.14*st;}
      if(id==1)cc=mix(cc,cc*vec3(.72,.95,.6),smoothstep(.45,.7,no.g));
      if(id==0)cc=mix(cc,cc*vec3(.93,.95,.82),smoothstep(.5,.75,nf.b));
      if(id==11){float g=max(step(.965,fract(vW.x*2.)),step(.965,fract(vW.z*2.)));cc=mix(vec3(.12,.52,.66),vec3(.5,.75,.8),g*.4);float w=uTime*.7;vec2 q=vW.xz*1.4;float ca=0.;for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.7+w),cos(q.x*1.5-w*1.1))*.6;ca+=.12/abs(sin(q.x+w)+cos(q.y));}cc+=vec3(.5,.7,.7)*min(ca*.22,.6);}
      // cor verdadeira de cada sitio: fotografia aerea por baixo do grao da textura
      {vec2 fp=FP[id];if(fp.x>0.&&uFo>0.){bool duro=id==5||id==6||id==7||id==14||id==13;vec3 ph=foto(vW.xz,duro?1.:0.)*fp.y;ph/=1.+1.25*max(0.,dot(ph,vec3(.3,.5,.2))-.13);if(!duro){float cr=1.-.7*smoothstep(60.,220.,length(vW-cameraPosition));vec3 pl=ph;pl.b=min(pl.b,(pl.r+pl.g)*.44);pl.r=min(pl.r,pl.g*1.38);pl.g=min(pl.g,pl.r*1.22);ph=mix(ph,pl,cr);}float md=dot(textureLod(tA,vec3(uv,lay),7.).rgb,vec3(.33))+.01;float lg=smoothstep(45.,190.,dcam);float dl=clamp(dot(c1,vec3(.33))/md,.35,1.9);dl=mix(dl,1.,lg);vec3 b=ph*mix(dl*(.86+.28*nf.r),1.,lg);float w=mix(fp.x,max(fp.x,duro?.62:.94),lg);if(!duro){float vd=clamp((ph.g-ph.r)*7.,0.,1.);b*=mix(vec3(1.),vec3(.94,1.06,.82),vd*(1.-lg));}cc=mix(cc,b,w*uFo);}}
      // taludes a pique: muro de betao com cofragem, juntas e escorridos
      float mur=0.;{float ny=normalize(vNW).y;if(id!=17&&id!=16&&id!=11&&id!=15&&id!=4){bool ver=id==1||id==2||id==3||id==0||id==9;ny+=(texture2D(uNoise,vW.xz*.021).g-.5)*.10+(texture2D(uNoise,vW.xz*.11).r-.5)*.07;if(ver){float ro=smoothstep(.80,.64,ny);if(ro>.002){vec2 rw=vec2(vW.x+vW.z,vW.y*1.6);vec3 rk=mix(vec3(.30,.235,.165),vec3(.40,.36,.29),texture2D(uNoise,rw*.05).g)*(.62+.72*texture2D(uNoise,rw*.27).r);cc=mix(cc,rk,ro*(.55+.45*smoothstep(.35,.62,no.r)));n1.z=mix(n1.z,.9,ro);}}else mur=smoothstep(.90,.80,ny);}
       if(mur>.002){vec3 aw=abs(normalize(cross(dFdx(vW),dFdy(vW))));vec2 w=vec2(aw.x>aw.z?vW.z:vW.x,vW.y*1.25);vec4 g1=texture2D(uNoise,w*vec2(.045,.06)),g2=texture2D(uNoise,w*vec2(.31,.33)),g3=texture2D(uNoise,vec2(w.x*.23,w.y*.018+.3));vec3 b=vec3(.42,.41,.385)*(.80+.30*g1.r+.18*(g2.g-.5));b*=1.-.30*smoothstep(.52,.74,g3.r);vec2 j=abs(fract(w/vec2(2.4,1.2))-.5);vec2 fw=fwidth(w)/vec2(2.4,1.2);float ju=max(smoothstep(.5-.008-fw.x,.5-.002,j.x),smoothstep(.5-.014-fw.y,.5-.004,j.y));b*=1.-.38*ju/(1.+18.*max(fw.x,fw.y));cc=mix(cc,b,mur);n1=mix(n1,vec3(.5+(g2.r-.5)*.25,.5+(g2.b-.5)*.25,.82),mur);}}
      gR=n1.z;gN=vec3(n1.xy*2.-1.,1.);if(id==11||id==15){gR=.05;gN=vec3(0,0,1);}
      // agua da chuva: escurece, alisa e faz pocas
      float por=(id==7)?.55:(id==5||id==14||id==6)?1.:.75;float pd=smoothstep(.50,.66,no.g*.55+nf.b*.5)*(id==5||id==14||id==0||id==6?1.:.25);gP=uWet*pd;
      cc*=1.-.46*uWet*por;gR=mix(gR,gR*.42,uWet*.85);gR=mix(gR,.04,gP);gN.xy*=1.-.9*gP;
      if(uRain>.01&&gP>.05){vec2 g=vW.xz*2.6;vec2 ip=floor(g);vec2 rd=fract(sin(vec2(dot(ip,vec2(127.1,311.7)),dot(ip,vec2(269.5,183.3))))*43758.5);vec2 fp=fract(g)-.5-(rd-.5)*.5;float r=length(fp),t=fract(uTime*1.1+rd.x);float w=sin((r-t*.55)*42.)*exp(-abs(r-t*.55)*18.)*(1.-t);gN.xy+=normalize(fp+1e-4)*w*uRain*gP*1.4;}
      diffuseColor.rgb*=cc;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gR,.03,1.);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n{float ru=smoothstep(.36,.70,gR);material.specularF90=mix(1.,.10,ru);material.specularColor*=1.-.55*ru;material.specularColorBlended*=1.-.55*ru;}')
    .replace('#include <normal_fragment_maps>',`{vec3 N=normalize(vNW);vec3 T,B;if(id==17){N=normalize(cross(dFdx(vW),dFdy(vW)));T=normalize(vec3(-N.z,0.,N.x));B=vec3(0,1,0);}else{T=normalize(vec3(1.,0.,0.)-N*N.x);B=normalize(cross(N,T))*-1.;}
      float fd=1.-smoothstep(30.,140.,vFogDepth);vec3 w=normalize(T*gN.x*1.7*fd-B*gN.y*1.7*fd+N);normal=normalize((viewMatrix*vec4(w,0.)).xyz);}`)
    .replace('#include <opaque_fragment>',`if(uRP>.5&&uWet>.02){vec3 V=normalize(cameraPosition-vW);vec3 Nw=inverseTransformDirection(normal,viewMatrix);float fr=.03+.97*pow(1.-max(dot(V,Nw),0.),5.);float w=smoothstep(.45,.05,abs(vW.y-uRY))*uWet*(gP*.9+.16*(1.-gR));vec4 q=uRM*vec4(vW,1.);vec2 u=q.xy/q.w+gN.xy*.05;float bl=(1.-gP)*.012;vec3 r=vec3(0.);for(int i=0;i<4;i++)r+=min(texture2D(tR,clamp(u+vec2(float(i%2)-.5,float(i)-1.5)*bl,.002,.998)).rgb,vec3(6.));outgoingLight=mix(outgoingLight,r*.25,clamp(fr*2.2*w,0.,.9));}
      if(id==4&&vW.y<.5){vec2 q=vW.xz*1.1;float w=uTime*.8,ca=0.;for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.7+w),cos(q.x*1.5-w*1.1))*.6;ca+=.12/abs(sin(q.x+w)+cos(q.y));}outgoingLight*=mix(1.,.55,smoothstep(.35,.0,vW.y));outgoingLight+=outgoingLight*min(ca*.4,1.6)*smoothstep(.05,-.15,vW.y);}
      #include <opaque_fragment>`)
  },'ground')}
export function paintMaterial(){const m=new THREE.MeshStandardMaterial({color:0xe9e7e0,roughness:.62,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,transparent:true,depthWrite:false})
  return fin(m,s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D uNoise;uniform float uWet;').replace('#include <map_fragment>','{float a=texture2D(uNoise,vW.xz*.31).r*.6+texture2D(uNoise,vW.xz*1.7).g*.4;diffuseColor.a=smoothstep(.27,.47,a)*.92;diffuseColor.rgb*=.86+.2*a;diffuseColor.rgb*=1.-.25*uWet;}').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.62,.2,uWet);')},'paint')}
export function facadeMaterial(){const m=new THREE.MeshStandardMaterial({roughness:.9});const pl=tex('reboco.webp',true),pn=tex('reboco_n.webp'),az=tex('azulejo.webp',true)
  return fin(m,s=>{Object.assign(s.uniforms,{tP:{value:pl},tPN:{value:pn},tAz:{value:az}})
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aU;attribute vec4 aA,aB,aC,aD;varying vec2 vU;flat varying vec4 vA,vB,vC,vD;varying vec3 vW;flat varying vec3 vN2;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vU=aU;vA=aA;vB=aB;vC=aC;vD=aD;vN2=normal;vW=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec2 vU;flat varying vec4 vA,vB,vC,vD;varying vec3 vW;flat varying vec3 vN2;uniform sampler2D tP,tPN,tAz,uNoise;uniform float uWet;
      float gR,gM;vec3 gN,gE;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      bool bit(float lo,float hi,float j){float v=j<16.?lo:hi;float k=j<16.?j:j-16.;return mod(floor(v/exp2(k)),2.)>.5;}
      float bx(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return max(d.x,d.y);}
      // revestimentos: pastilha, tijolo a vista e placas de pedra. k = 1 ao perto, 0 quando o desenho ja nao se distingue
      vec3 past(vec2 p,vec3 c,float s,float k){vec2 i=floor(p/s),f=abs(fract(p/s)-.5);float h=hs(i*.137+3.),j=smoothstep(.42,.47,max(f.x,f.y));return mix(c,c*(.74+.46*h)*mix(vec3(1.),vec3(1.06,1.,.90),fract(h*9.)),k)*(1.-.34*j*k);}
      vec3 tijo(vec2 p,vec3 c,float k){float r=floor(p.y/.075);vec2 q=vec2(p.x/.235+mod(r,2.)*.5,p.y/.075);vec2 i=floor(q),f=abs(fract(q)-.5);float h=hs(i*.173+7.),j=max(smoothstep(.465,.485,f.x),smoothstep(.38,.44,f.y));return mix(mix(c*.94,c*(.70+.50*h),k),vec3(.62,.58,.52),j*k*.75);}
      vec3 placa(vec2 p,vec3 c,vec2 s,float k,out float jn){vec2 i=floor(p/s),f=abs(fract(p/s)-.5)*s;float h=hs(i*.193+5.);jn=max(smoothstep(s.x*.5-.012,s.x*.5-.004,f.x),smoothstep(s.y*.5-.012,s.y*.5-.004,f.y))*k;return c*(.90+.18*h)*(1.-.5*jn);}`)
    .replace('#include <map_fragment>',`
      gM=0.;gE=vec3(0.);float st=mod(vB.x,8.),azk=floor(vB.x/8.+.001),sd=vB.y;float L=vA.x,nb=vA.y,fh=vA.z,lv=max(vA.w,1.);vec2 p=vU;vec2 fwv=fwidth(p);float fw=max(fwv.x,fwv.y);float y00=vA.w>.5?.35:0.;
      vec2 wuv=vec2(p.x+sd*37.,p.y);vec3 pt=texture2D(tP,wuv*.23).rgb;vec3 pn=texture2D(tPN,wuv*.23).rgb;vec3 wall=vD.rgb;wall*=mix(vec3(1.),pt*1.22,.62);gN=vec3(pn.xy*2.-1.,1.);gN.xy*=.95;gR=.88;{float rl=dot(pt,vec3(.33));wall*=.90+.20*smoothstep(.45,.95,rl);}
      vec4 nz=texture2D(uNoise,vec2(p.x*.11+sd*7.,p.y*.012+sd*3.)),nq=texture2D(uNoise,wuv*.06);
      float strk=smoothstep(.52,.8,nz.r)*smoothstep(vC.y*.15,vC.y,p.y);wall*=1.-.30*strk;wall*=1.-.26*smoothstep(1.9,-.3,p.y)*(.35+nq.g);
      // manchas, reboco remendado e fendas finas; sombra debaixo do beirado
      {float ma=smoothstep(.56,.74,texture2D(uNoise,wuv*.021+sd).r);wall=mix(wall,wall*vec3(.86,.83,.77),ma*.75);float rem=smoothstep(.70,.715,texture2D(uNoise,wuv*.033+sd*2.).g);wall=mix(wall,mix(wall,vec3(.63,.61,.57),.45),rem*step(sd,.55));
       vec2 cq=wuv+(nq.gb-.5)*1.6;float cr=abs(texture2D(uNoise,cq*.045+sd).b-.5);float fz2=1.-smoothstep(.01,.06,fw);wall*=1.-.42*(1.-smoothstep(.001,.0045,cr))*fz2*smoothstep(.5,.62,nq.r);
       wall*=1.-.34*smoothstep(1.1,.0,vC.y-p.y)*step(p.y,vC.y+.05);wall*=1.-.30*smoothstep(.55,.0,p.y);}
      if(azk>.5&&p.y>.75){float k=azk-1.;vec2 o=vec2(mod(k,2.),1.-floor(k/2.))*.5;vec2 q=p*vec2(1.78);vec2 dxq=dFdx(q)*.5,dyq=dFdy(q)*.5;vec3 a=textureGrad(tAz,o+fract(q)*.5,dxq,dyq).rgb;wall=a*(.86+.2*nq.r);gR=.2;gN=vec3(0,0,1);vec2 tq=abs(fract(q*4.)-.5);float gr=smoothstep(.5,.46,max(tq.x,tq.y));gR=mix(.8,.2,gr);}
      // cada predio tem o seu acabamento: v1 desenho, v2 segunda cor, v3 res-do-chao
      float v1=hs(vec2(sd*31.7+1.,sd*9.1+3.)),v2=hs(vec2(sd*57.+7.,sd*21.+5.)),v3=hs(vec2(sd*13.1+2.,sd*47.+9.));
      if(azk<.5&&st<2.5&&p.y>0.){float lp=1.-smoothstep(.012,.05,fw),lt=1.-smoothstep(.02,.075,fw),jn=0.;vec3 suj=wall/max(vD.rgb,vec3(.05));
        vec3 c2=v2<.18?vec3(.56,.27,.19):v2<.34?vec3(.74,.55,.32):v2<.50?vec3(.46,.49,.49):v2<.66?vec3(.88,.87,.83):v2<.77?vec3(.40,.31,.25):v2<.88?vec3(.50,.55,.48):vec3(.55,.60,.64);float bw=(L-.5)/max(nb,1.),cx=(p.x-.25)/bw,j=floor(cx),dx=abs(fract(cx)-.5)*bw,yy=mod(p.y-y00+.5,fh)-.5;bool cega=nb<.5,cima=p.y<vC.y-.35;float te=(1.-smoothstep(-fw,fw,p.y-(vC.y-.4)));
        if(st>.5&&st<1.5){float m=floor(v1*8.);
          if(m<.5){float e=min(p.x,L-p.x);wall=mix(wall,c2*suj,step(e,.75));}
          else if(m<1.5){wall=past(p,vD.rgb,.055,lp)*mix(vec3(1.),suj,.75);gR=.42;}
          else if(m<2.5){if(!cega&&dx<.98&&yy<1.0&&p.y>fh)wall=c2*suj;}
          else if(m<3.5){if(!cega&&yy<.95&&p.y>fh*.9){wall=(v2<.34?tijo(p,vec3(.60,.30,.20),lt):c2)*suj;}}
          else if(m<4.5){bool t=cega||dx>.98;if(t)wall=tijo(p,v3<.5?vec3(.62,.31,.21):vec3(.70,.50,.33),lt)*mix(vec3(1.),suj,.8);}
          else if(m<5.5){if(cega?abs(p.x-L*.5)<L*.17:mod(j+floor(v3*3.),3.)<.5)wall=c2*suj;}
          else if(m<6.5){wall=placa(p,vD.rgb,vec2(1.2,.6),lt,jn)*mix(vec3(1.),suj,.6);gR=.55;gN.xy*=.3;}
          else{wall=past(p,mix(vD.rgb,c2,.55),.11,1.-smoothstep(.02,.09,fw))*mix(vec3(1.),suj,.7);gR=.38;if(!cega&&dx<.98)wall=vD.rgb*suj;}
          // res-do-chao forrado a pedra ou pastilha escura
          if(p.y<y00+fh-.12&&v3<.62){vec3 pc=v3<.2?vec3(.72,.67,.58):v3<.36?vec3(.40,.37,.35):v3<.5?vec3(.60,.50,.42):vec3(.50,.53,.52);wall=(v3<.36?placa(p,pc,vec2(.9,.45),lt,jn):past(p,pc,.075,lp))*(.72+.36*nq.r);gR=.45;gN.xy*=.4;}
          // pingos por baixo dos peitoris e das lajes
          wall*=1.-.20*smoothstep(.5,.85,texture2D(uNoise,vec2(p.x*.55+sd,p.y*.02)).g)*smoothstep(.95,.1,abs(yy-.5));
        }else if(st<.5){
          if(v1<.30&&lv>1.5){float yb=abs(mod(p.y-y00+fh*.5,fh)-fh*.5);wall=mix(wall,vec3(.80,.77,.71)*suj,step(yb,.09)*step(fh*.6,p.y));}
          if(v1>.22&&v1<.60){float e=min(p.x,L-p.x);float qn=mod(floor(p.y/.32),2.)*.14+.26;wall=mix(wall,placa(vec2(e,p.y),vec3(.80,.77,.70),vec2(9.,.32),lt,jn)*(.8+.3*nq.b),step(e,qn)*step(3.,L));}
          if(v1>.60&&v1<.78&&p.y<y00+fh)wall=mix(wall,c2*suj,.85);
          if(v1>.86)wall=mix(wall,wall*vec3(.72,.70,.66),smoothstep(.42,.62,texture2D(uNoise,wuv*.05+sd*5.).r)); // por pintar ha muitos anos
        }else{
          if(v1<.24&&p.y<1.15)wall=placa(p+vec2(floor(p.y/.28)*.37,0.),vec3(.66,.58,.47),vec2(.62,.28),lt,jn)*(.7+.45*nq.r);
          else if(v1<.40&&lv>1.5&&p.y>y00+fh)wall=c2*suj;
          else if(v1<.52){float e=min(p.x,L-p.x);wall=mix(wall,c2*suj,step(e,.30));}
          else if(v1<.62&&(cega||mod(j,2.)<.5))wall=tijo(p,vec3(.62,.34,.23),lt)*suj;
        }
        gN.xy*=1.-.5*jn;}
      if(st>2.5&&st<3.5){float rb=sin(p.x*6.2832/.28);gN=vec3(cos(p.x*6.2832/.28)*.55*(1.-smoothstep(.04,.14,fw)),0,1);wall=vD.rgb*(.86+.08*rb*(1.-smoothstep(.04,.14,fw)))*(1.-.25*strk);gR=.45;gM=.35;if(p.y<1.1){wall=vec3(.60,.59,.56)*pt*1.2;gR=.9;gM=0.;gN=vec3(0,0,1);}}
      vec3 stone=vec3(.80,.77,.71)*(.82+.3*nq.b);
      float so=(st<2.5||(st>5.5&&st<6.5)||(st>3.5&&st<4.5))?.62+floor(sd*3.)*.12:0.;
      if(st>.5&&st<1.5&&azk<.5&&hs(vec2(sd*13.1+2.,sd*47.+9.))<.62)so=0.;if(p.y<so&&st!=3.){vec3 sb=sd<.35?stone:sd<.55?vec3(.30,.42,.60):sd<.7?vec3(.78,.62,.30):sd<.85?wall*.62:vec3(.52,.51,.49);wall=sb*(.8+.3*nq.r);gR=.82;}
      if(p.y<0.)wall=stone*.72*(.8+.4*nq.r);
      vec3 col=wall;float fl=floor((p.y-y00)/fh);
      if(st<6.5&&nb>.5&&p.y>vC.x+.2&&p.y>y00-.36&&fl<lv&&p.y<vC.y){
        fl=max(fl,0.);float bw=(L-.5)/nb;float cx=(p.x-.25)/bw;float j=floor(cx);
        if(j>=0.&&j<nb){vec2 q=vec2((cx-j-.5)*bw,p.y-y00-fl*fh);float h1=hs(vec2(j+sd*91.,fl+sd*37.)),h2=hs(vec2(j*3.+sd*17.,fl*5.+sd*53.)),h3=hs(vec2(j+sd*13.+9.,fl*7.+sd*71.));
          float hw=.5,a=.92,b=2.42;float kd=0.;// 0 janela 1 porta madeira 2 garagem 3 porta vidro 4 portao
          if(st<.5){hw=.48;b=2.5;}else if(st<1.5){hw=.82;a=.95;b=2.28;}else if(st<2.5){hw=.62;a=.95;b=2.2;}else if(st<3.5){hw=bw*.40;a=fh-2.1;b=fh-.9;}else if(st<4.5){hw=bw*.40;a=.9;b=2.55;}else if(st<5.5){hw=.33;a=1.25;b=1.85;}else{hw=.42;a=min(3.,fh*.35);b=min(fh-1.6,a+3.);}
          bool ba=fl>.5&&bit(vB.z,vC.z,j);if(ba){a=.03;b=st<.5?2.45:2.2;hw=st<.5?.5:.95;}
          if(fl<.5&&abs(j-vB.w)<.5){a=-.35;kd=1.;b=2.25;hw=.52;if(st>.5&&st<1.5){kd=3.;hw=.95;b=2.4;}if(st>2.5&&st<3.5){kd=4.;hw=2.1;b=4.1;}if(st>3.5&&st<4.5){kd=3.;hw=1.1;b=2.6;}if(st>5.5){hw=.95;b=3.3;}}
          else if(fl<.5&&vD.w>.5&&st<1.5&&fract(sd*7.3)>.42){kd=5.;a=.32;b=min(2.55,fh-.55);hw=bw*.5-.13;}
          else if(fl<.5&&vD.w>.5&&(st<2.5)&&h1<.30&&bw>2.1){kd=2.;a=-.35;b=2.2;hw=1.2;}
          else if(st>4.5&&st<5.5&&h1<.6)hw=0.;
          hw=min(hw,bw*.5-.10);b=min(b,fh-.22);if(st<.5&&fl>.5&&fh<2.8)b=min(b,fh-.3);
          if(hw>.05&&b>a+.2){vec2 ce=vec2(0.,(a+b)*.5),hz=vec2(hw,(b-a)*.5);float d=bx(q,ce,hz);
            bool arch=st>5.5&&st<6.5;if(arch&&q.y>b-hw)d=max(d,length(vec2(q.x,q.y-(b-hw)))-hw);
            float aa=max(fw*.75,.002);float sur=(st<.5||st>3.5)&&st<4.5||st>5.5?.13:(st>1.5&&st<2.5&&sd<.4?.09:0.);
            if(sur>0.){float r=1.-smoothstep(sur-aa,sur+aa,d);col=mix(col,stone,r);if(d>0.&&d<sur){gR=.7;gN.xy=mix(gN.xy,vec2(0.),.6);}float eg=smoothstep(sur+.05,sur,d)*step(sur,d);col*=1.-.35*eg*step(q.y,ce.y+hz.y+.02);}
            if(kd<.5&&a>.1){float sl=bx(q,vec2(0.,a-.045),vec2(hw+.09,.05));float r=1.-smoothstep(-aa,aa,sl);col=mix(col,stone*1.05,r);float sh=bx(q,vec2(0.,a-.18),vec2(hw+.05,.1));col*=1.-.22*(1.-smoothstep(-.06,.06,sh))*(1.-r);}
            float ins=1.-smoothstep(-aa,aa,d);
            if(ins>0.){vec3 T=normalize(vec3(vN2.z,0.,-vN2.x));vec3 V=normalize(cameraPosition-vW);vec3 vt=vec3(dot(V,T),V.y,max(dot(V,vN2),.08));float dep=kd>.5?.13:.17;dep*=1.-smoothstep(.05,.2,fw);
              vec2 q1=q-vt.xy/vt.z*dep;vec3 w;float wr=.5;vec3 wn=vec3(0,0,1);vec3 we=vec3(0.);float wm=0.;
              if(abs(q1.x)>hw||q1.y>b||q1.y<a){bool sx=abs(q1.x)>hw&&(abs(q1.x)-hw)/max(abs(vt.x),.001)>=max(q1.y-b,a-q1.y)/max(abs(vt.y),.001);w=(sur>0.?stone:wall)*(sx?.72:(q1.y>b?.45:.95));wn=sx?vec3(-sign(q1.x)*1.6,0,.4):vec3(0,q1.y>b?-1.6:1.6,.4);wr=.85;}
              else{vec3 fc=st<.5?(sd<.3?vec3(.10,.24,.17):sd<.5?vec3(.36,.12,.10):vec3(.86,.85,.82)):(sd<.72?vec3(.84,.84,.82):sd<.88?vec3(.32,.24,.18):vec3(.14,.14,.15));
                float e=min(hw-abs(q1.x),min(b-q1.y,q1.y-a));float lod=1.-smoothstep(.02,.09,fw);
                if(kd>.5&&kd<1.5){vec3 wd=sd<.25?vec3(.30,.17,.10):sd<.45?vec3(.12,.26,.18):sd<.65?vec3(.46,.12,.10):sd<.82?vec3(.16,.25,.42):vec3(.62,.60,.56);vec2 pq=vec2(abs(q1.x)-hw*.5,mod(q1.y+.35,.85)-.42);float pa=bx(pq,vec2(0.),vec2(hw*.5-.1,.31));w=wd*(.8+.3*nq.r);w*=1.-.4*(1.-smoothstep(0.,.02,abs(pa)))*lod;w*=1.-.6*(1.-smoothstep(0.,.012,abs(q1.x)))*lod;wr=.45;if(length(q1-vec2(.07,1.02))<.035){w=vec3(.75,.6,.3);wm=1.;wr=.25;}if(q1.y>b-.35&&st<2.5&&e>.05){w=vec3(.04,.05,.06);wr=.08;we=vec3(1.,.72,.38)*uNight*step(.5,h2)*.7;}}
                else if(kd>1.5&&kd<2.5||kd>3.5&&kd<4.5){vec3 g=sd<.4?vec3(.78,.78,.76):sd<.6?vec3(.40,.25,.17):sd<.8?vec3(.30,.36,.32):vec3(.55,.56,.58);float sl=fract(q1.y*(kd>3.5?6.:9.));w=g*(.86+.12*nq.r);w*=1.-.35*smoothstep(.16,.0,sl)*lod;wn=vec3(0,(sl-.5)*.5*lod,1);wr=.5;wm=.15;}
                else{ // vidro, caixilho, cortina, estore
                  float fr=.055;float mu=hw>.42?smoothstep(.034,.026,abs(q1.x))*lod:0.;if(st>3.5&&st<4.5)mu=max(mu,smoothstep(.03,.02,abs(abs(q1.x)-hw*.5))*lod);if(st<.5)mu=max(mu,smoothstep(.028,.02,abs(q1.y-(b-.52)))*lod);if(st<.5&&!ba)mu=max(mu,smoothstep(.018,.012,abs(q1.y-(a+(b-.52-a)*.5)))*lod);
                  float ff=max(mu,1.-smoothstep(fr-.006,fr+.006,e));
                  vec2 q2=q1-vt.xy/vt.z*.28*lod;vec3 rm=vec3(.045,.043,.04)*(1.+q2.y*.3);float cu=step(hw*(.25+.6*h2),abs(q2.x))*step(.25,h1);float fold=.75+.25*sin(q2.x*46.+h1*9.);vec3 cc=vec3(.60,.57,.51)*fold*.55;if(h1>.75){cc=vec3(.66,.65,.62)*fold*.5;cu=1.;}rm=mix(rm,cc,cu);
                  w=rm;wr=.05;wm=0.;float lit=step(1.-.50,h3)*uNight;vec3 lc=mix(vec3(1.,.66,.32),vec3(.85,.9,1.),step(.86,h2));we=lc*lit*(.35+.65*cu)*(1.1-.5*length(q2-vec2(0.,b-.4))/2.)*1.15;
                  float dr=(st>.5&&st<2.5)?(h2<.42?0.:h2<.82?(h2-.42)*1.6:1.)*(b-a):0.;if(q1.y>b-dr){float sl=fract(q1.y*21.);w=(sd<.8?vec3(.80,.79,.75):vec3(.42,.36,.30))*(.92+.1*nq.g);w*=1.-.28*smoothstep(.22,.0,sl)*lod;wn=vec3(0,(sl-.5)*.6*lod,1);wr=.6;we=vec3(0.);ff=0.;}
                  if(kd>4.5){vec2 q3=q1-vt.xy/vt.z*.9*lod;float sh=step(.72,fract(q3.y*2.1+.2))*step(q3.y,1.9);float it=step(.35,hs(vec2(floor(q3.x*5.)+sd*19.,floor(q3.y*2.1+.2)+h1*31.)));float hp=hs(vec2(floor(q3.x*5.),h2*17.));vec3 ic=mix(vec3(.6,.55,.48),.5+.5*cos(vec3(0.,.9,1.9)+hp*6.28),.42)*(.55+.6*fract(hp*17.));w=mix(vec3(.13,.115,.10),ic*.42,sh*it*.75)*(.6+.5*smoothstep(0.,2.4,q3.y));w=mix(w,vec3(.55,.52,.46),step(.78,h1)*.6);we=w*uNight*1.6+vec3(1.,.8,.55)*uNight*.10*step(.2,h3);ff=max(ff,smoothstep(.03,.02,abs(q1.x-hw*(h2-.5)))*lod*step(.4,h3));fc=sd<.5?vec3(.10,.10,.11):vec3(.62,.62,.61);}else if(kd>2.5){ff=max(ff,smoothstep(.03,.02,abs(abs(q1.x)-hw*.55))*lod);fc=vec3(.20,.20,.21);we=vec3(1.,.8,.55)*uNight*.5;}
                  w=mix(w,fc,ff);wr=mix(wr,.42,ff);we*=1.-ff;if(ff>.5)wn=vec3(0,0,1);
                }
                w*=.62+.38*smoothstep(0.,.10+dep,min(b-q1.y,hw-abs(q1.x)));}
              col=mix(col,w,ins);gR=mix(gR,wr,ins);gM=mix(gM,wm,ins);gN=mix(gN,wn,ins);gE=we*ins;}
            // grades nas janelas do res-do-chao
          }}
        // tabuleta corrida por cima das montras
        if(fl<.5&&vD.w>.5&&st<1.5&&fract(sd*7.3)>.42){float y0=min(2.55,fh-.55)+.07,yy=p.y-y00;float bn=smoothstep(0.,.02,yy-y0)*smoothstep(0.,.02,y0+.42-yy);float g=hs(vec2(floor(p.x/6.5),sd*41.));vec3 tc=g<.25?vec3(.10,.13,.17):g<.45?vec3(.42,.07,.07):g<.6?vec3(.08,.24,.14):g<.75?vec3(.72,.68,.58):g<.88?vec3(.09,.20,.38):vec3(.60,.34,.07);col=mix(col,tc*(.85+.2*nq.g),bn);gR=mix(gR,.45,bn);col*=1.-.45*smoothstep(.14,0.,y0-yy)*step(yy,y0)*step(gR,.7);}
        // linha de laje e juntas
        if(st>.5&&st<1.5&&lv>3.5){float yy=p.y-y00-fl*fh;float bnd=smoothstep(.17,.15,abs(yy-.02));if(sd>.5)col=mix(col,col*vec3(.86,.84,.8),bnd*step(gR,1.)*step(.7,gR));}
      }
      if(st>6.5){ // loja grande: paineis lisos, faixa da marca e montra corrida
        bool mall=vC.z>.5;float bc=vB.z;vec3 br=vec3(floor(bc/1024.),mod(floor(bc/32.),32.),mod(bc,32.))/31.;br*=br;vec2 pz=mall?vec2(3.2,1.35):vec2(1.2,3.);vec2 o=vec2(mall?mod(floor(p.y/pz.y),2.)*.5:0.,0.);vec2 pj=abs(fract(p/pz+o)-.5);float jn=max(smoothstep(.5-.012/pz.x-fwv.x/pz.x,.5,pj.x),smoothstep(.5-.012/pz.y-fwv.y/pz.y,.5,pj.y))/(1.+22.*fw);float pi=hs(floor(p/pz+o)+sd*7.);col=vD.rgb*(.90+.12*pi+.05*nq.r)*(1.-.45*jn)*(1.-.18*strk);gR=mall?.34:.5;gM=mall?.35:.1;gN=vec3((pi-.5)*(mall?.10:.03),(fract(pi*7.)-.5)*(mall?.08:.02),1.);
        if(p.y<vC.x+.45){col=vec3(.33,.33,.33)*pt;gR=.85;gM=0.;}
        float ht=min(3.4,(vC.y-vC.x)*.55);bool gl=vD.w>.5&&nb>2.;p.y-=vC.x;
        if(gl&&!mall){float hv=vC.y-vC.x,y1=hv-min(1.5,hv*.24);if(p.y>y1&&p.y<hv-.12){col=br*(.95+.08*nq.r);gR=.4;gM=0.;gE=br*uNight*.35;}}
        if(gl&&p.y>.12&&p.y<ht&&abs(p.x-L*.5)<L*.5-.8){float u=p.x/1.55,cu=floor(u);vec2 q=vec2((fract(u)-.5)*1.55,p.y);vec3 T=normalize(vec3(vN2.z,0.,-vN2.x));vec3 V=normalize(cameraPosition-vW);vec3 vt=vec3(dot(V,T),V.y,max(dot(V,vN2),.1));float lod=1.-smoothstep(.03,.12,fw);vec2 q3=vec2(p.x,p.y)-vt.xy/vt.z*2.4*lod;float r0=smoothstep(ht+.2,0.,q3.y);
          float pr=step(q3.y,1.75)*step(.18,fract(q3.y/.44));float hp=hs(vec2(floor(q3.x*3.4),floor(q3.y/.44)));vec3 ic=mix(vec3(.62,.58,.52),.5+.5*cos(vec3(0.,.9,1.9)+hp*6.28),.42)*(.55+.6*fract(hp*17.));float co=step(.32,fract(q3.x/3.7+sd));vec3 w=mix(vec3(.34,.33,.31),ic*.5+.08,pr*co);float lz=smoothstep(.12,.05,abs(q3.y-ht*.93))*step(.3,fract(q3.x/2.2));w=w*(.35+.3*r0)+lz*.9;
          float fr=max(smoothstep(.035,.025,.775-abs(q.x)),max(smoothstep(.05,.04,ht-p.y),max(smoothstep(.05,.04,p.y-.12),smoothstep(.03,.02,abs(p.y-2.35)))));fr*=lod;col=mix(w,vec3(.12,.12,.13),fr);gR=mix(.06,.45,fr);gM=0.;gN=vec3(0,0,1);gE=w*(1.-fr)*(uNight*1.5+.22);}}
      if(p.y>vC.y-.02&&st<2.5)col*=.97;
      if(uWet>.01){float k=(1.-smoothstep(0.,2.5,p.y))*.35+.10;col*=1.-k*uWet;}
      diffuseColor.rgb*=col;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gR,.04,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
    .replace('#include <normal_fragment_maps>','{vec3 T=normalize(vec3(vN2.z,0.,-vN2.x));float fd=1.-smoothstep(40.,160.,vFogDepth);vec3 w=normalize(T*gN.x*fd+vec3(0,1,0)*gN.y*fd+vN2*max(gN.z,.2));normal=normalize((viewMatrix*vec4(w,0.)).xyz);}')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;')
  },'facade')}
export function roofMaterial(){const m=new THREE.MeshStandardMaterial({roughness:.9});const a=tex('telha.webp',true),n=tex('telha_n.webp')
  return fin(m,s=>{Object.assign(s.uniforms,{tT:{value:a},tTN:{value:n}},FT);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aR;varying vec4 vR;varying vec3 vN2;varying vec3 vW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvR=aR;vN2=normal;vW=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vR;varying vec3 vN2;varying vec3 vW;uniform sampler2D tT,tTN,uNoise;uniform float uWet;float gR;vec3 gN;'+FG)
    .replace('#include <map_fragment>',`vec3 c;gN=vec3(0,0,1);vec4 no=texture2D(uNoise,vW.xz*.03),nl=texture2D(uNoise,vW.xz*.005);
      if(vR.z<.5){vec2 uv=vR.xy/2.9;c=texture2D(tT,uv).rgb*vR.w;vec3 g=vec3(dot(c,vec3(.33)));c=mix(c,vec3(.56,.40,.31)*(.6+g*1.4),smoothstep(.4,.75,nl.r)*.55);c=mix(c,vec3(.34,.33,.25),smoothstep(.58,.8,no.g)*.5);vec3 t=texture2D(tTN,uv).rgb;gN=vec3((t.xy*2.-1.)*1.2,1.);gR=t.z;}
      else if(vR.z<1.5){float f=vR.x*6.2832/.33;float l=1.-smoothstep(.05,.2,fwidth(vR.x));c=vec3(.66,.67,.67)*(.88+.1*sin(f)*l)*vR.w;c=mix(c,vec3(.46,.30,.22),smoothstep(.62,.85,no.r)*.5);gN=vec3(cos(f)*.6*l,0,1);gR=.5;}
      else{c=mix(vec3(.60,.57,.53),vec3(.48,.36,.30),step(.75,fract(vR.w*17.)))*vR.w*(.75+.45*no.r);gR=.95;}
      {vec3 ph=foto(vW.xz,vR.z<.5?2.:0.);float lg=smoothstep(60.,220.,length(vW-cameraPosition));
       if(vR.z<.5){vec3 pt=mix(ph,vec3(.36,.155,.08),clamp(1.-(ph.r/max(ph.b,.01)-1.2)*1.1,0.,1.)*.85);pt*=min(1.,.24/max(dot(pt,vec3(.33)),.01));float l=dot(c,vec3(.33));c=mix(c,pt*clamp(l/.19,.4,1.8)*.86,mix(.40,.62,lg));}else c=mix(c,ph*.86*mix(.86+.28*no.r,1.,lg),vR.z<1.5?.72:.9);}
      c*=1.-.3*uWet;gR=mix(gR,gR*.5,uWet);diffuseColor.rgb*=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n{float ru=smoothstep(.36,.70,gR);material.specularF90=mix(1.,.10,ru);material.specularColor*=1.-.55*ru;material.specularColorBlended*=1.-.55*ru;}')
    .replace('#include <normal_fragment_maps>','{vec3 N=normalize(vN2);vec3 T=normalize(vec3(-N.z,0.,N.x)+vec3(1e-4,0,0));vec3 B=normalize(cross(T,N));if(B.y<0.)B=-B;float fd=1.-smoothstep(40.,200.,vFogDepth);vec3 w=normalize(T*gN.x*fd+B*gN.y*fd+N);if(dot(N,normalize(cameraPosition-vW))<0.)w=-w;normal=normalize((viewMatrix*vec4(w,0.)).xyz);}')},'roof')}
export function detailMaterial(){const m=new THREE.MeshStandardMaterial({roughness:.85});return fin(m,s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aR;varying vec4 vR;varying vec3 vW;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvR=aR;vW=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vR;varying vec3 vW;uniform sampler2D uNoise;uniform float uWet;').replace('#include <map_fragment>','{float n=texture2D(uNoise,vW.xz*.21+vW.y*.17).r;diffuseColor.rgb*=vR.rgb*(.82+.3*n)*(1.-.28*uWet);}').replace('#include <roughnessmap_fragment>','float roughnessFactor=vR.a*(1.-.4*uWet);')},'detail')}
export function railMaterial(){const m=new THREE.MeshStandardMaterial({roughness:.4,side:THREE.DoubleSide,transparent:true});return fin(m,s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aQ;varying vec3 vQ;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvQ=aQ;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <map_fragment>',`float mR=.4;if(vQ.x<1.5){diffuseColor=vec4(.10,.13,.15,.62);mR=.05;}else{float f=fwidth(vQ.y);float b=abs(fract(vQ.y/.11)-.5)*.11;float a=1.-smoothstep(.009-f*.5,.009+f,b);a=mix(a,.17,smoothstep(.04,.12,f));a=max(a,step(.955,vQ.z));a=max(a,smoothstep(.015,.01,abs(vQ.z-.09)));if(a<.02)discard;diffuseColor=vec4(.055,.06,.065,a);}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mR;')},'rail')}
export function pbrVertexMaterial(phys,inst){ // cor+rugosidade+metal+mascara por vertice; instanceColor so pinta a mascara
  const m=phys?new THREE.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.06}):new THREE.MeshStandardMaterial({});m.envMapIntensity=1.15
  return fin(m,s=>{s.uniforms.uLights=m.userData.uLights||(m.userData.uLights={value:new THREE.Vector4(0,0,0,0)});s.uniforms.uSpin=m.userData.uSpin||(m.userData.uSpin={value:0})
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aCol;attribute vec4 aP;varying vec3 vCol;varying vec4 vP;varying vec3 vPaint;varying vec3 vL;').replace('#include <color_vertex>','vPaint=vec3(1.);\n#ifdef USE_INSTANCING_COLOR\n vPaint=instanceColor.rgb;\n#endif\n').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvCol=aCol;vP=aP;vL=position;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCol;varying vec4 vP;varying vec3 vPaint;varying vec3 vL;uniform vec4 uLights;uniform float uWet;').replace('#include <color_fragment>','diffuseColor.rgb*=mix(vCol,vCol*vPaint,vP.z);').replace('#include <roughnessmap_fragment>','float roughnessFactor=vP.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vP.y;')
      .replace('#include <emissivemap_fragment>',`{float e=vP.w;if(e>7.5)totalEmissiveRadiance+=vec3(1.,.88,.70)*uNight*(.10+.13*smoothstep(-.2,.9,sin(vL.x*2.3+vL.z*3.1)*.5+.5));else if(e>.5&&e<1.5)totalEmissiveRadiance+=vec3(1.,.93,.78)*(uLights.x*5.+.12);else if(e>1.5&&e<2.5)totalEmissiveRadiance+=vec3(1.,.004,.002)*(uLights.x*.55+mod(uLights.y,10.)*1.05+.05);else if(e>2.5&&e<3.5)totalEmissiveRadiance+=vec3(1.,.42,.02)*uLights.z*4.;else if(e>3.5&&e<4.5)totalEmissiveRadiance+=vec3(1.,.42,.02)*uLights.w*4.;else if(e>4.5&&e<5.5)totalEmissiveRadiance+=vec3(1.,.9,.7)*uNight*2.2;else if(e>5.5){float f=fract(uFogT*1.45+(e>6.5?.5:0.));float k=step(9.5,uLights.y)*(step(f,.08)+step(.13,f)*step(f,.21)+step(.26,f)*step(f,.36));totalEmissiveRadiance+=vec3(.03,.17,1.)*(k*16.+.04);}}`)
    if(inst){s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aLi;varying vec4 vLi;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLi=aLi;');s.fragmentShader=s.fragmentShader.replace('uniform vec4 uLights;','varying vec4 vLi;').replace(/uLights/g,'vLi')}
    if(phys)s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=vP.z;')},(phys?'cpaint':'cvert')+(inst?'i':''))}
// folhagem: vento, mapa normal, oclusao da copa, luz que atravessa a folha (subsurface) e recorte que nao some ao longe
export function leafMaterial(nome){const t=tex(nome+'.webp',true,false),nm=tex(nome+'_n.webp',false,false);const m=new THREE.MeshStandardMaterial({map:t,alphaTest:.42,side:THREE.DoubleSide,roughness:.62,envMapIntensity:.8});const wind=`{float ph=dot(vec3(instanceMatrix[3][0],0.,instanceMatrix[3][2]),vec3(.31,0.,.17));float w=aW;transformed.x+=sin(uTime*1.3+ph+position.y*.5)*w*.09*uWind.x*2.+sin(uTime*4.1+position.x*3.+ph)*w*.016;transformed.z+=cos(uTime*1.1+ph+position.y*.4)*w*.07*uWind.x*2.+sin(uTime*3.7+position.z*3.)*w*.015;}`
  const mip=`#include <map_fragment>\n{vec2 a=dFdx(vMapUv)*1024.,b=dFdy(vMapUv)*1024.;float ld=.5*log2(max(max(dot(a,a),dot(b,b)),1e-6));diffuseColor.a*=1.+max(ld,0.)*.15;}`
  fin(m,s=>{s.uniforms.uNm={value:nm};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aW,aO;varying float vO;uniform float uTime;uniform vec2 uWind;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=aO;\n'+wind)
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vO;uniform sampler2D uNm;float gEsp;').replace('#include <map_fragment>',mip)
     .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n normal*=faceDirection;\n#endif
      {vec3 k=texture2D(uNm,vMapUv).xyz;gEsp=k.z;vec2 n2=k.xy*2.-1.;vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv);vec3 Tn=q0*s1.y-q1*s0.y,Bn=q1*s0.x-q0*s1.x;float im=inversesqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-12));normal=normalize(normal+(Tn*n2.x+Bn*n2.y)*im*.75);}`)
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      {vec3 Vw=normalize(vFogW-cameraPosition);vec3 Ls=normalize((viewMatrix*vec4(uSunDir,0.)).xyz);float tras=pow(max(dot(Vw,uSunDir),0.),3.);float fina=mix(.35,1.,gEsp);float atr=max(dot(-normal,Ls),0.)*.20+tras*.46+.05;
       reflectedLight.directDiffuse*=mix(.30,1.,vO);reflectedLight.indirectDiffuse*=mix(.25,1.05,vO)*mix(.72,1.,gEsp);
       reflectedLight.directDiffuse+=pow(diffuseColor.rgb,vec3(.86))*vec3(.92,1.08,.36)*uSunCol*atr*fina*vO*.55;reflectedLight.directSpecular*=.40*vO;}`)},'folhas3')
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.42,side:THREE.DoubleSide});d.onBeforeCompile=s=>{s.uniforms.uTime=U.uTime;s.uniforms.uWind=U.uWind;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aW;uniform float uTime;uniform vec2 uWind;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+wind);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',mip)};d.customProgramCacheKey=()=>'folhasd3';m.userData.depth=d;return m}
export {THREE,CSM}
