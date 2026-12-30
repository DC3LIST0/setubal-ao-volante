// Luz volumetrica verdadeira: percorre o raio de cada pixel e pergunta ao mapa de sombras se ha sol em cada ponto.
// De noite soma o halo dos candeeiros e o feixe dos farois. Metade da resolucao; o Look mistura no fim.
import {THREE,U} from './materials.js'
import {Pass} from 'postprocessing'
const F=(n)=>`precision highp float;precision highp sampler2DShadow;varying vec2 vUv;uniform sampler2D tD,uNoise;uniform mat4 uIP;uniform vec3 uCam,uSunDir,uSunCol;uniform vec4 uFogM;uniform float uTime,uNight,uMax,uK,uFr;uniform sampler2DShadow s0,s1${n>2?',s2':''};uniform mat4 uSM[${n}];uniform vec4 uLamp[20];uniform vec3 uLampC[20];uniform vec4 uHP[6];uniform vec3 uHD[6];
float sol(vec3 p){vec3 q;${[0,1,2].slice(0,n).map(i=>`q=(uSM[${i}]*vec4(p,1.)).xyz;if(q.x>.01&&q.x<.99&&q.y>.01&&q.y<.99&&q.z<1.)return texture(s${i},vec3(q.xy,q.z-.0006));`).join('')}return 1.;}
void main(){float d=texture2D(tD,vUv).r;vec4 h=uIP*vec4(vUv*2.-1.,min(d,.99999)*2.-1.,1.);vec3 r=h.xyz/h.w;float L=length(r);r/=L;float M=min(L,uMax);
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+uFr*5.588,vec2(.06711056,.00583715))));float c=dot(r,uSunDir);float g=.70;float ph=(1.-g*g)/pow(max(1.+g*g-2.*g*c,.001),1.5)*.30+.10;
 vec3 o=vec3(0.);float a=0.,t0=0.;vec3 f=vec3(0.);
 if(uK>.001){for(int i=0;i<N;i++){float u=(float(i)+j)/float(N);float t=M*u*sqrt(u);float dt=t-t0;t0=t;vec3 p=uCam+r*t;float hh=max(p.y-uCam.y+6.,0.);float n=texture2D(uNoise,p.xz*.011+vec2(uTime*.011,uTime*.004)).r;float de=exp(-hh*.045)*(.45+1.1*n);a+=sol(p)*de*dt*exp(-t*.0045);}o+=uSunCol*a*ph*uK;}
 if(uNight>.05){for(int i=0;i<12;i++){vec4 l=uLamp[i];if(l.w<=0.)continue;vec3 q=uCam-l.xyz;float b=dot(r,q),cc=dot(q,q);if(cc>9000.)continue;float s=1./sqrt(max(cc-b*b,.05));float e=s*(atan((L+b)*s)-atan(b*s));float y=uCam.y+r.y*clamp(-b,0.,L)-l.y;e*=mix(.30,1.,smoothstep(.6,-1.2,y));f+=uLampC[i]*e*l.w*.00042*smoothstep(9000.,3000.,cc);}o+=f*uNight*(1.+uFogM.x*160.);
  for(int k=0;k<4;k++){vec4 l=uHP[k];if(l.w<=0.)continue;float e=0.;float m=min(L,34.);for(int i=0;i<8;i++){float t=m*(float(i)+j)/8.;vec3 p=uCam+r*t-l.xyz;float q=dot(p,p);float cn=dot(p,normalize(uHD[k]))/sqrt(q+.01);e+=smoothstep(.86,.985,cn)/(6.+q*.5);}o+=vec3(1.,.94,.82)*e*m/8.*l.w*.00055*(1.+uFogM.x*220.);}}
 gl_FragColor=vec4(min(o,vec3(6.)),1.);}`
export class Volumetrica extends Pass{
  constructor(cam,csm,q){super('Volumetrica');this.cam0=cam;this.csm=csm;this.needsDepthTexture=true;this.needsSwap=false;this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false});this.fr=0;const n=csm.lights.length
    this.u={tD:{value:null},uIP:{value:new THREE.Matrix4},uCam:{value:new THREE.Vector3},uMax:{value:q.smax*.95},uK:{value:0},uFr:{value:0},uSM:{value:csm.lights.map(()=>new THREE.Matrix4)},s0:{value:null},s1:{value:null},s2:{value:null}};for(const k of['uNoise','uSunDir','uSunCol','uFogM','uTime','uNight','uLamp','uLampC','uHP','uHD'])this.u[k]=U[k]
    this.fullscreenMaterial=new THREE.ShaderMaterial({uniforms:this.u,defines:{N:q.vol||18},depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:F(n)})}
  setDepthTexture(t){this.u.tD.value=t}
  setSize(w,h){this.rt.setSize(Math.max(2,Math.round(w/2)),Math.max(2,Math.round(h/2)))}
  render(R){const L=this.csm.lights;if(L.some(l=>!l.shadow.map||!l.shadow.map.depthTexture))return;const c=this.cam0;const v=c.matrixWorldInverse.clone();v.setPosition(0,0,0);this.u.uIP.value.copy(c.projectionMatrix).multiply(v).invert();this.u.uCam.value.setFromMatrixPosition(c.matrixWorld);this.u.uFr.value=0;L.forEach((l,i)=>{this.u['s'+i].value=l.shadow.map.depthTexture;this.u.uSM.value[i].copy(l.shadow.matrix)});R.setRenderTarget(this.rt);R.render(this.scene,this.camera)}
}
