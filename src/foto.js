// Fotografia aerea real (Direcao-Geral do Territorio, 2025, CC BY): mosaico que acompanha o jogador, 8x8 blocos de 256 m a 50 cm por pixel.
// Longe do jogador usa-se a imagem geral da cidade (2,8 m por pixel).
import {THREE,tex} from './materials.js'
import {url} from './url.js'
import lista from './fotos.json'
const N=8,T=256
export const F={tFt:{value:null},tFg:{value:null},tFc:{value:null},uFo:{value:1}}
export const GLSL=`uniform sampler2D tFt,tFg;uniform highp sampler2D tFc;uniform float uFo;
  vec3 foto(vec2 w,float b){vec3 g=texture2D(tFg,vec2((w.x+3584.)/11520.,1.-(w.y+3840.)/5888.),b).rgb;vec3 f=texture2D(tFt,w/2048.,b).rgb;vec2 t=floor(w/256.);vec4 s=texelFetch(tFc,ivec2(mod(t,8.)),0);return mix(g,f,(s.x==t.x&&s.y==t.y)?s.z:0.);}`
export class Fotos{
  constructor(R,q){this.R=R;this.px=q.tex<=512?256:512;const L=this.px*N;const t=this.t=new THREE.DataTexture(new Uint8Array(L*L*4),L,L,THREE.RGBAFormat,THREE.UnsignedByteType);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=q.tex<=512?2:8;t.flipY=false;t.needsUpdate=true;R.initTexture(t)
    this.e=new Float32Array(N*N*4).fill(-9999);const c=this.c=new THREE.DataTexture(this.e,N,N,THREE.RGBAFormat,THREE.FloatType);c.minFilter=c.magFilter=THREE.NearestFilter;c.needsUpdate=true
    F.tFt.value=t;F.tFc.value=c;F.tFg.value=tex(url('data/aereo.webp'),true,false);this.ok=new Map;this.fila=[];this.b=0;this.pr=[]}
  update(px,pz,dt){const tx=Math.floor(px/T),tz=Math.floor(pz/T);
    if(this.lx!==tx||this.lz!==tz){this.lx=tx;this.lz=tz;const l=[];for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const x=tx+i,z=tz+j,k=x+'_'+z;if(!lista[k])continue;const s=((z%N+N)%N)*N+(x%N+N)%N;if(this.ok.get(s)===k)continue;l.push([Math.hypot((x+.5)*T-px,(z+.5)*T-pz),k,x,z,s])}l.sort((a,b)=>a[0]-b[0]);this.fila=l}
    while(this.b<4&&this.fila.length){const[,k,x,z,s]=this.fila.shift();this.b++;this.ok.set(s,k);fetch(`foto/${k}.webp?v=${lista[k]}`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap(b,{colorSpaceConversion:'none',resizeWidth:this.px,resizeHeight:this.px})).then(m=>this.pr.push([m,k,x,z,s])).catch(()=>{if(this.ok.get(s)===k)this.ok.delete(s)}).finally(()=>this.b--)}
    const p=this.pr.shift();if(p){const[m,k,x,z,s]=p;if(this.ok.get(s)===k){const o=new THREE.Texture(m);o.colorSpace=THREE.SRGBColorSpace;o.flipY=false;o.generateMipmaps=false;o.needsUpdate=true;this.R.copyTextureToTexture(o,this.t,null,new THREE.Vector2((s%N)*this.px,Math.floor(s/N)*this.px));o.dispose();this.e.set([x,z,0,0],s*4);this.c.needsUpdate=true}m.close&&m.close()}
    let v=0;for(let i=2;i<this.e.length;i+=4)if(this.e[i]>=0&&this.e[i]<1){this.e[i]=Math.min(1,this.e[i]+dt*1.6);v=1}if(v)this.c.needsUpdate=true}
}
