// Motor de combustao sintetizado amostra a amostra: explosoes por cilindro, escape como guia de onda, admissao e ruido mecanico.
class Motor extends AudioWorkletProcessor{
  static get parameterDescriptors(){return[{name:'rpm',defaultValue:0,minValue:0,maxValue:14000,automationRate:'k-rate'},{name:'load',defaultValue:0,minValue:0,maxValue:1,automationRate:'k-rate'},{name:'dentro',defaultValue:0,automationRate:'k-rate'},{name:'corte',defaultValue:0,automationRate:'k-rate'}]}
  constructor(o){super();const p=o.processorOptions||{};this.vivo=true;this.set(p);this.port.onmessage=e=>{const d=e.data;if(d==='fim')this.vivo=false;else this.set(d)};this.ph=Math.random();this.r=0;this.l=0;this.seed=(Math.random()*1e9)|0||1;this.D1=new Float32Array(4096);this.D2=new Float32Array(4096);this.w=0;this.f=new Float64Array(24);this.amp=new Float32Array(12).fill(1);this.last=new Int32Array(12)}
  set(p){this.cil=p.cil||4;this.diesel=p.diesel?1:0;this.el=p.el?1:0;this.moto=p.moto?1:0;this.sport=p.sport||0;this.red=p.red||6500;const n=this.cil;
    // ordem de explosao em 720 graus, ligeiramente irregular para dar caracter
    this.off=[];if(n===2&&this.moto)this.off=[0,.375];else for(let i=0;i<n;i++)this.off.push((i+(n===4?[0,.012,-.008,.006][i]:n===6?[0,.03,-.02,.035,-.01,.02][i]:0))/n);
    // V8 de cambota cruzada: as duas bancadas chegam ao escape com forcas diferentes, dai o borbulhar
    this.ban=p.irr&&n===8?[1.35,.55,1.35,1.2,.5,1.25,.6,.5]:null;
    const s=sampleRate;this.d1=Math.min(4000,Math.round(s/(p.tubo||(n===1?150:this.diesel?62:n===6?96:84))));this.d2=Math.min(4000,Math.round(s/(p.pan||(this.moto?410:n===6?265:225))));this.res=[[p.f1||(this.diesel?115:this.moto?260:n===6?170:140),1.1],[p.f2||(this.moto?920:n===6?640:470),1.6],[this.moto?2600:1750,1.2]].map(([f,q])=>{const w=2*Math.PI*f/s,al=Math.sin(w)/(2*q),a0=1+al;return[al/a0,-2*Math.cos(w)/a0,(1-al)/a0]});this.z=new Float64Array(6)}
  rnd(){let x=this.seed;x^=x<<13;x^=x>>>17;x^=x<<5;this.seed=x;return x/2147483648}
  process(_,out,P){const o=out[0][0];if(!this.vivo)return false;const s=sampleRate,N=o.length,R=P.rpm[0],L=P.load[0],ins=P.dentro[0],corte=P.corte[0]>.5;if(this.cor&&!corte)this.rico=this.cil;this.cor=corte;const n=this.cil;const F=this.f;
    if(this.el){for(let i=0;i<N;i++){this.r+=(R-this.r)*.0006;this.l+=(L-this.l)*.0009;const f=this.r*95+(this.r>.05?40:0);this.ph=(this.ph+f/s)%1;const a=Math.sin(6.2831853*this.ph),b=Math.sin(6.2831853*this.ph*6.02),c=Math.sin(6.2831853*this.ph*12);const g=Math.min(1,this.r*.5);o[i]=(a*.10+b*.11*(.35+this.l)+c*.05*this.l)*g*(.5+.5*this.l)}return true}
    if(R<30&&this.r<40){this.r=0;for(let i=0;i<N;i++)o[i]=0;return true}
    for(let i=0;i<N;i++){this.r+=(R-this.r)*.0011;this.l+=(L-this.l)*.0016;const r=this.r,l=this.l,rel=Math.min(1.1,r/this.red);
      const jit=1+this.rnd()*.004*(1.2-rel);this.ph+=r/120/s*jit;if(this.ph>=1)this.ph-=1;let ex=0,cl=0;
      for(let c=0;c<n;c++){let p=this.ph+this.off[c];p-=Math.floor(p);if(p<.02&&this.last[c]===0){this.last[c]=1;const lev=this.sport*Math.max(0,1-l*5)*Math.min(1,Math.max(0,(rel-.28)*4));this.amp[c]=(1+this.rnd()*(.30-.2*l)*(1.15-rel*.8)+lev*(this.rnd()*.55+(this.rnd()>.72?.9:0)))*(this.ban?this.ban[c]:1);/* launch control: sem ignicao so passa ar; ao voltar, a mistura rica bate mais forte */if(corte)this.amp[c]*=this.rnd()>.7?.38:.05;else if(this.rico>0){this.rico--;this.amp[c]*=1.45}}else if(p>.5)this.last[c]=0;
        const w=.115+.05*l;if(p<w){const q=p/w;const k=Math.sin(3.14159265*q);ex+=this.amp[c]*k*k*(1-q)*2.1}else if(p<w*2.3){const q=(p-w)/(w*1.3);ex-=this.amp[c]*Math.sin(3.14159265*q)*.34}
        if(this.diesel&&p<.03)cl+=this.amp[c]*(1-p/.03)}
      const nz=this.rnd();const g=.30+.70*l;let x=ex*g+nz*Math.max(0,ex)*(.05+.07*l);
      // escape: duas cavidades com realimentacao
      const w=this.w,a=this.D1[(w-this.d1)&4095],b=this.D2[(w-this.d2)&4095];F[0]+=(a-F[0])*.32;F[1]+=(b-F[1])*.45;const y1=x-F[0]*.52,y2=y1+F[1]*-.40;this.D1[w]=y1;this.D2[w]=y2;this.w=(w+1)&4095;
      let y=y2*.42;const z=this.z,q=this.res;let m=0;const G=this.moto?[1.5,1.25,.55]:this.diesel?[2.0,.8,.25]:[1.7,.95+.25*this.sport,.35];
      for(let k=0;k<3;k++){const[b0,a1,a2]=q[k];const v=y2-a1*z[k*2]-a2*z[k*2+1];y+=b0*(v-z[k*2+1])*G[k]*(k===2?.4+l:1);z[k*2+1]=z[k*2];z[k*2]=v}
      // admissao: rugido que abre com o acelerador
      F[2]+=(nz-F[2])*(.05+.13*rel);F[3]+=(F[2]-F[3])*.02;const adm=(F[2]-F[3])*(.25+Math.max(0,ex))*l*(.4+rel)*.5;
      F[4]+=(nz-F[4])*.35;F[5]+=(F[4]-F[5])*.12;const bat=(F[4]-F[5])*cl*(this.diesel?1.9*(1-.45*rel):0);
      const mec=Math.sin(this.ph*6.2831853*(this.moto?26:18))*.018*rel+(F[4]-F[5])*.05*(.2+rel);
      let v=y+adm*(1+ins*.5)+bat+mec;v=Math.tanh(v*(.62+.42*l+.35*this.sport*l));
      const cut=.10+.34*l+.42*rel;F[6]+=(v-F[6])*Math.min(.95,cut);F[7]+=(F[6]-F[7])*.0022;let w2=(F[6]-F[7])*(1.15-.72*l+.16*rel)*Math.min(1,r/350);o[i]=w2}
    return true}
}
registerProcessor('motor',Motor)
// Rolamento, derrapagem e vento: tudo continuo, sem laços audiveis
class Rolar extends AudioWorkletProcessor{
  static get parameterDescriptors(){return['v','skid','asp','solto','molhado','dentro','corrente','queima'].map(name=>({name,defaultValue:0,automationRate:'k-rate'}))}
  constructor(){super();this.f=new Float64Array(40);this.s=912367;this.t=0;this.k=0;this.c=0;this.vivo=true;this.port.onmessage=()=>this.vivo=false}
  rnd(){let x=this.s;x^=x<<13;x^=x>>>17;x^=x<<5;this.s=x;return x/2147483648}
  process(_,out,P){if(!this.vivo)return false;const A=out[0][0],B=out[0][1]||A,N=A.length,sr=sampleRate;const p=k=>P[k][0];const v=p('v'),sk=p('skid'),as=p('asp'),so=p('solto'),mo=p('molhado'),de=p('dentro'),co=p('corrente'),qm=p('queima');const F=this.f;const vn=Math.min(1,v/45);
    for(let i=0;i<N;i++){const n=this.rnd(),m=this.rnd();F[30]+=(v-F[30])*.0006;F[31]+=(sk-F[31])*.0025;const V=Math.min(1,F[30]/45),S=F[31];
      // rumor do pneu no asfalto
      F[0]+=(n-F[0])*(.02+.05*V);F[1]+=(F[0]-F[1])*.004;F[2]+=(n-F[2])*.22;F[3]+=(F[2]-F[3])*.09;let x=(F[0]-F[1])*V*(1.25-.55*V)+(F[2]-F[3])*V*V*.10;
      // calcada e empedrado: pancadas ao ritmo das pedras
      if(as>.01){this.t+=F[30]/.115/sr;if(this.t>=1){this.t-=1;this.k=(.6+Math.abs(m)*.9)*as*Math.min(1,F[30]/5)}this.k*=.9966;F[4]+=(m*this.k-F[4])*.075;F[5]+=(F[4]-F[5])*.008;x+=(F[4]-F[5])*2.6}
      // terra, relva, areia
      if(so>.01){F[6]+=(m-F[6])*.30;F[7]+=(F[6]-F[7])*.06;const g=Math.abs(n)>.985?2.4:.55;x+=(F[6]-F[7])*so*g*Math.min(1,F[30]/9)*.42}
      if(mo>.01){F[8]+=(n-F[8])*.62;F[9]+=(F[8]-F[9])*.28;x+=(F[8]-F[9])*mo*Math.min(1,V*2)*.34}
      // guincho: serra instavel filtrada por duas ressonancias
      let q=0;if(S>.03){F[20]+=(m-F[20])*.0009;const f=(560+260*V+F[20]*5200+300*F[32])*(so>.3?.4:1);F[21]=(F[21]+f/sr)%1;F[22]=(F[22]+f*1.013/sr)%1;const e=(F[21]*2-1)*.5+(F[22]*2-1)*.5+n*.55;for(let k=0;k<2;k++){const fr=k?1720:1010;const w=6.2831853*fr/sr;const a=.028;const y=e*a+2*(1-a*.5)*Math.cos(w)*F[24+k*2]-(1-a)*F[25+k*2];F[25+k*2]=F[24+k*2];F[24+k*2]=y;q+=y*(k?.45:.8)}q*=S*(1-.75*so)*(1-.6*mo)*.42;F[28]+=(n-F[28])*.4;q+=(F[28])*S*.10}
      // borracha a queimar: rasgado grave que salta com a roda
      F[32]+=(qm-F[32])*.0012;const Q=F[32];if(Q>.01){F[33]=(F[33]+(15+9*Q+n*2)/sr)%1;const h=.5+.5*Math.sin(6.2831853*F[33]);q*=1+Q*(h*.9-.35);F[34]+=(n-F[34])*.20;F[35]+=(F[34]-F[35])*.030;q+=(F[34]-F[35])*Q*(.35+.65*h)*.55*(1-.5*mo)}
      // roda livre da bicicleta
      if(co>.01){this.c+=F[30]*15/2/sr;if(this.c>=1){this.c-=1;F[10]=1}F[10]*=.985;q+=Math.sin(i*.9+F[10]*3)*F[10]*co*.11}
      // vento
      F[12]+=(m-F[12])*(.010+.022*V);F[13]+=(F[12]-F[13])*.006;F[14]+=(n-F[14])*.00012;F[17]+=((F[12]-F[13])-F[17])*.05;const ve=V*V*(de?.55:1),vt=F[17]*ve*(.30+F[14]*5);
      const l=de?.55:1;A[i]=(x*l+q+vt)*.62;F[16]+=(n-F[16])*(.010+.022*V);F[18]+=((F[16]-F[13]*.5)-F[18])*.05;B[i]=(x*l+q+F[18]*ve*.30)*.62}
    return true}
}
registerProcessor('rolar',Rolar)
