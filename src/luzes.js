// Mapa de luz da noite: desenha, visto de cima, o clarao de todos os candeeiros, montras, farois e farolins
// a volta da camara. As superficies leem-no com uma unica consulta, por isso pode haver centenas de luzes.
import {THREE,U} from './materials.js'
const MX=900
// luz dos candeeiros: LED branco nas avenidas, quente nas ruas; muda um pouco de bairro para bairro
const FR=[.90,.95,1.0],NE=[1,.84,.62],QU=[1,.64,.32],AM=[1,.55,.20]
export const corLamp=e=>{if(e.cl)return e.cl;const h=Math.abs(Math.sin(Math.floor(e[0]/170)*12.9+Math.floor(e[1]/170)*78.2)*43758.5)%1;return e.cl=e[3]?(h<.42?FR:h<.85?NE:AM):(h<.18?NE:h<.86?QU:AM)}
export class Luzes{
  constructor(R,q){this.R=R;const n=this.n=q.vol?1024:512;this.D=q.vol?360:260;this.rt=new THREE.WebGLRenderTarget(n,n,{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter})
    const g=this.g=new THREE.InstancedBufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const A=k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(MX*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a};this.a=A('iA');this.b=A('iB');this.c=A('iC')
    this.m=new THREE.ShaderMaterial({uniforms:{o:{value:new THREE.Vector3}},depthTest:false,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneFactor,
      vertexShader:`attribute vec4 iA,iB,iC;uniform vec3 o;varying vec2 p;varying vec4 c;varying vec3 k;void main(){p=position.xy*iB.xy;c=iC;k=vec3(iA.w,iA.y,length(iB.zw));vec2 d=iB.zw/k.z;vec2 w=vec2(p.x*d.y+p.y*d.x,-p.x*d.x+p.y*d.y);gl_Position=vec4((iA.xz+w-o.xy)/o.z*2.,0.,1.);}`,
      fragmentShader:`precision highp float;varying vec2 p;varying vec4 c;varying vec3 k;void main(){float I=0.,t=k.x;
if(t<.5){float h=c.w,q=dot(p,p)+h*h;I=h/(sqrt(q)*(4.+q))*smoothstep(1300.,500.,q);}
else if(t<1.5){float v=p.y+c.w;I=smoothstep(.0,3.5,v)*exp(-v*.062)*exp(-p.x*p.x/pow(1.1+.20*max(v,0.),2.))*smoothstep(2.*c.w,1.5*c.w,v);}
else if(t<2.5){I=exp(-(p.x*p.x*.55+p.y*p.y*.42))*smoothstep(4.,3.,max(abs(p.x),abs(p.y)));}
else if(t<3.5){vec2 h=vec2(fract(c.w)*10.,floor(c.w)*.1);vec2 d=abs(p)-h;float s=length(max(d,0.))+min(max(d.x,d.y),0.);I=s<0.?.9:.9*exp(-s*2.5);I*=smoothstep(2.4,1.4,s);}
else{float v=p.y;float w=c.w;I=step(0.,v)*exp(-v*.42)*(smoothstep(w+v*.7+.6,w-.4,abs(p.x)))*smoothstep(7.,4.,v);}
vec3 l=c.rgb*I;gl_FragColor=vec4(l,(l.r+l.g+l.b)*k.y);}`})
    const e=new THREE.Mesh(g,this.m);e.frustumCulled=false;this.s=new THREE.Scene;this.s.add(e);this.k=new THREE.Camera;U.uLM.value=this.rt.texture;this.i=0}
  // tipo 0 candeeiro (w = altura), 1 farois (w = meio comprimento), 2 farolins, 3 por baixo do carro, 4 montra (w = meia largura)
  put(x,y,z,t,hx,hz,s,c,col,k,w=0){if(this.i>=MX)return;const i=this.i++;this.a.setXYZW(i,x,y-this.y0,z,t);this.b.setXYZW(i,hx,hz,s,c);this.c.setXYZW(i,col[0]*k,col[1]*k,col[2]*k,w)}
  frame(g){const n=U.uNight.value,O=U.uLMo.value;if(n<.02){O.w=0;return}const c=g.cam.position,D=this.D,px=D/this.n;const f=this.f=g.cam.getWorldDirection(this.f||new THREE.Vector3);const fl=Math.hypot(f.x,f.z)||1;const x=Math.round((c.x+f.x/fl*D*.30)/px)*px,z=Math.round((c.z+f.z/fl*D*.30)/px)*px;this.y0=c.y;this.i=0;const R=D/2+30
    const d=(X,Z,r=R)=>Math.abs(X-x)<r&&Math.abs(Z-z)<r
    for(const e of (g.W.luzL||[]).concat(g.W.luzX||[])){if(!d(e[0],e[1]))continue;const k=1-(e.pk||0);if(k<=.01)continue;const a=e[2]*Math.PI/180,b=e[3];this.put(e[0]+(b?Math.sin(a)*1.95:0),e[4]+(b?8.4:4.75),e[1]+(b?Math.cos(a)*1.95:0),0,34,34,0,1,corLamp(e),(b?175:62)*k,b?8.4:4.75)}
    for(const e of g.W.montras||[])if(d(e[0],e[1])){const a=e[2]*Math.PI/180;this.put(e[0],e[6]+2.4,e[1],4,Math.min(e[3]/200,3)+5,7,Math.sin(a),Math.cos(a),[1,.80,.52],.75,Math.min(e[3]/200,3))}
    const car=(v,L,lit,br,bi)=>{if(!d(v.x,v.z))return;const s=Math.sin(v.a),k=Math.cos(v.a),y=(v.y||0)+.75;if(lit&&!bi)this.put(v.x+s*(L/2+17),y,v.z+k*(L/2+17),1,9,17,s,k,[1,.95,.86],.55,17);const r=(lit?.30:0)+(br?.9:0);if(r)this.put(v.x-s*(L/2+.7),y,v.z-k*(L/2+.7),2,4,4,s,k,[1,.05,.02],r)}
    for(const v of g.tr.list)car(v,v.L||4.3,1,v.brk);const me=g.mode==='veh'||g.state==='garagem'?(g.state==='garagem'?g.gv:g.veh):null;for(const v of g.owned.concat(g.others)){car(v,v.L,v.lights,v.brk,v===me);const m=v.mods?.neon;if(m!=null&&!v.bike){const q=v.nc||(v.nc=new THREE.Color(m)),hx=Math.min(.099,v.W2*.086),hz=Math.round(v.L*.44*10);this.put(v.x,v.y+.42,v.z,3,v.W2+2.4,v.L/2+2.4,Math.sin(v.a),Math.cos(v.a),[q.r,q.g,q.b],2.1*(.88+.12*Math.sin(U.uTime.value*2.2)),hz+hx)}}
    this.g.instanceCount=this.i;for(const a of[this.a,this.b,this.c]){a.clearUpdateRanges();a.addUpdateRange(0,this.i*4);a.needsUpdate=true}
    this.m.uniforms.o.value.set(x,z,D);O.set(x,z,D,this.y0+1e-3);const R0=this.R,t=R0.getRenderTarget(),ac=R0.autoClear,cc=R0.getClearColor(new THREE.Color),ca=R0.getClearAlpha();R0.setRenderTarget(this.rt);R0.setClearColor(0,0);R0.autoClear=true;R0.clear();R0.render(this.s,this.k);R0.setRenderTarget(t);R0.autoClear=ac;R0.setClearColor(cc,ca)}}
