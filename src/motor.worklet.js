// Motor de combustao sintetizado amostra a amostra: explosoes por cilindro, escape como guia de onda, admissao e ruido mecanico.
class Motor extends AudioWorkletProcessor{
  static get parameterDescriptors(){return[{name:'rpm',defaultValue:0,minValue:0,maxValue:14000,automationRate:'k-rate'},{name:'load',defaultValue:0,minValue:0,maxValue:1,automationRate:'k-rate'},{name:'dentro',defaultValue:0,automationRate:'k-rate'},{name:'corte',defaultValue:0,automationRate:'k-rate'},{name:'forca',defaultValue:0,automationRate:'k-rate'},{name:'aberto',defaultValue:0,automationRate:'k-rate'}]}
  constructor(o){super();const p=o.processorOptions||{};this.vivo=true;this.set(p);this.port.onmessage=e=>{const d=e.data;if(d==='fim')this.vivo=false;else this.set(d)};this.ph=Math.random();this.r=0;this.l=0;this.seed=(Math.random()*1e9)|0||1;this.D1=new Float32Array(4096);this.D2=new Float32Array(4096);this.w=0;this.f=new Float64Array(24);this.amp=new Float32Array(12).fill(1);this.last=new Int32Array(12);this.fo=0;this.fg=0;this.fl=0;this.sk=0;this.s1=this.s2=0;this.tu=0;this.lm=0;this.dv=0;this.dp=0;this.tp=0;this.t1=this.t2=0;this.v1=this.v2=0;this.ab=0;this.dc=0;this.hp=0;this.mz=new Float64Array(8)}
  set(p){this.cil=p.cil||4;this.diesel=p.diesel?1:0;this.el=p.el?1:0;this.moto=p.moto?1:0;this.tb=p.turbo||0;this.sport=p.sport||0;this.red=p.red||6500;const n=this.cil;
    // ordem de explosao em 720 graus, ligeiramente irregular para dar caracter
    this.off=[];if(n===2&&this.moto)this.off=[0,.375];else for(let i=0;i<n;i++)this.off.push((i+(n===4?[0,.012,-.008,.006][i]:n===6?[0,.03,-.02,.035,-.01,.02][i]:0))/n);
    // V8 de cambota cruzada: as duas bancadas chegam ao escape com forcas diferentes, dai o borbulhar
    this.ban=p.irr&&n===8?[1.35,.55,1.35,1.2,.5,1.25,.6,.5]:null;
    const s=sampleRate;this.d1=Math.min(4000,Math.round(s/(p.tubo||(n===1?150:this.diesel?62:n===6?96:84))));this.d2=Math.min(4000,Math.round(s/(p.pan||(this.moto?410:n===6?265:225))));this.res=[[p.f1||(this.diesel?115:this.moto?260:n===6?170:140),1.1],[p.f2||(this.moto?920:n===6?640:470),1.6],[this.moto?2600:1750,1.2]].map(([f,q])=>{const w=2*Math.PI*f/s,al=Math.sin(w)/(2*q),a0=1+al;return[al/a0,-2*Math.cos(w)/a0,(1-al)/a0]});this.z=new Float64Array(6);
    // chapa do downpipe: modos da parede do tubo, so se ouvem com o escape aberto
    const f2=p.f2||(this.moto?920:n===6?640:470);this.ch=[[f2*1.72,5,.85],[f2*2.95,6,.80],[f2*4.6,6,.55],[f2*7.1,5,.30]].map(([f,q,g])=>{const w=2*Math.PI*Math.min(f,9000)/s,al=Math.sin(w)/(2*q),a0=1+al;return[al/a0*g,-2*Math.cos(w)/a0,(1-al)/a0]})}
  rnd(){let x=this.seed;x^=x<<13;x^=x>>>17;x^=x<<5;this.seed=x;return x/2147483648}
  process(_,out,P){const o=out[0][0];if(!this.vivo)return false;const s=sampleRate,N=o.length,R=P.rpm[0],L=P.load[0],ins=P.dentro[0],corte=!!P.corte&&P.corte[0]>.5,FO=P.forca?P.forca[0]:0,AB=(P.aberto?P.aberto[0]:0)*(.30+.70*this.sport);if(this.cor&&!corte){this.rico=this.cil;this.pri=1}this.cor=corte;const n=this.cil;const F=this.f;
    if(this.el){for(let i=0;i<N;i++){this.r+=(R-this.r)*.0006;this.l+=(L-this.l)*.0009;const f=this.r*95+(this.r>.05?40:0);this.ph=(this.ph+f/s)%1;const a=Math.sin(6.2831853*this.ph),b=Math.sin(6.2831853*this.ph*6.02),c=Math.sin(6.2831853*this.ph*12);const g=Math.min(1,this.r*.5);o[i]=(a*.10+b*.11*(.35+this.l)+c*.05*this.l)*g*(.5+.5*this.l)}return true}
    if(R<30&&this.r<40){this.r=0;for(let i=0;i<N;i++)o[i]=0;return true}
    for(let i=0;i<N;i++){this.r+=(R-this.r)*.0011;this.l+=(L-this.l)*.0016;this.mu=(this.mu||0)+((corte?1:0)-(this.mu||0))*(corte?.004:.02);const r=this.r,l=this.l,rel=Math.min(1.1,r/this.red);
      const jit=1+this.rnd()*.004*(1.2-rel);this.ph+=r/120/s*jit;if(this.ph>=1)this.ph-=1;let ex=0,cl=0;
      for(let c=0;c<n;c++){let p=this.ph+this.off[c];p-=Math.floor(p);if(p<.02&&this.last[c]===0){this.last[c]=1;const lev=this.sport*Math.max(0,1-l*5)*Math.min(1,Math.max(0,(rel-.28)*4));this.amp[c]=(1+this.rnd()*(.30-.2*l)*(1.15-rel*.8)+lev*(this.rnd()*.55+(this.rnd()>.72?.9:0)))*(this.ban?this.ban[c]:1);/* launch control: sem ignicao so passa ar; ao voltar, a mistura rica bate mais forte */if(corte){this.amp[c]*=.03;if(Math.abs(this.rnd())>.84)this.fg=Math.max(this.fg,(.8+Math.abs(this.rnd())*1.0)*(.12+.88*this.sport))}else if(this.rico>0){this.rico--;this.amp[c]*=1.5;if(this.pri){this.pri=0;this.fg=Math.max(this.fg,(1.1+Math.abs(this.rnd())*.9)*(.12+.88*this.sport));this.sk+=.75+Math.abs(this.rnd())*.5}}}else if(p>.5)this.last[c]=0;
        const w=(.115+.05*l)*(1-.34*this.ab);if(p<w){const q=p/w;const k=Math.sin(3.14159265*q);ex+=this.amp[c]*k*k*(1-q)*2.1}else if(p<w*2.3){const q=(p-w)/(w*1.3);ex-=this.amp[c]*Math.sin(3.14159265*q)*.34}
        if(this.diesel&&p<.03)cl+=this.amp[c]*(1-p/.03)}
      const nz=this.rnd();const g=.30+.70*l;this.fo+=(FO-this.fo)*.0012;this.ab+=(AB-this.ab)*.0015;const ab=this.ab;let x=ex*g*(1+.35*this.fo)+nz*Math.max(0,ex)*(.05+.07*l+.10*this.fo);
      // mistura por queimar que rebenta dentro do escape: entra no tubo, por isso sai com o timbre do carro
      if(this.fg>.002){const k=Math.min(.85,.10+this.fg*.55);this.fl+=(this.rnd()-this.fl)*k;x+=this.fl*this.fg*2.3+this.fg*this.fg*.40;this.fg*=this.fg>.5?.9930:.9962}
      // escape: duas cavidades com realimentacao
      const w=this.w,a=this.D1[(w-this.d1)&4095],b=this.D2[(w-this.d2)&4095];F[0]+=(a-F[0])*(.32+.30*ab);F[1]+=(b-F[1])*(.45+.2*ab);const y1=x-F[0]*(.52+.12*ab),y2=y1-F[1]*(.40-.22*ab);this.D1[w]=y1;this.D2[w]=y2;this.w=(w+1)&4095;
      let y=y2*.42;const z=this.z,q=this.res;let m=0;const G=this.moto?[1.5,1.25,.55]:this.diesel?[2.0,.8,.25]:[1.7,.95+.25*this.sport,.35];
      for(let k=0;k<3;k++){const[b0,a1,a2]=q[k];const v=y2-a1*z[k*2]-a2*z[k*2+1];y+=b0*(v-z[k*2+1])*G[k]*(k===2?.4+l:1);z[k*2+1]=z[k*2];z[k*2]=v}
      // escape aberto (straight pipe): a onda chega inteira, esmaga-se na boca do tubo e faz cantar a chapa
      if(ab>.004){const d=Math.tanh(y2*3.4+.45)-.422;this.dc+=(d-this.dc)*.05;const h=d-this.dc,M=this.mz;let r2=h*.50;for(let k=0;k<4;k++){const[b0,a1,a2]=this.ch[k];const v=h-a1*M[k*2]-a2*M[k*2+1];r2+=b0*(v-M[k*2+1])*2.3;M[k*2+1]=M[k*2];M[k*2]=v}this.hp+=(y-this.hp)*.030*ab;y=(y-this.hp*ab)*(1-.62*ab)+r2*ab*(1.25+.55*nz*Math.min(1,Math.abs(h)*2))}
      // admissao: rugido que abre com o acelerador
      F[2]+=(nz-F[2])*(.05+.13*rel);F[3]+=(F[2]-F[3])*.02;const adm=(F[2]-F[3])*(.25+Math.max(0,ex))*l*(.4+rel)*.5;
      F[4]+=(nz-F[4])*.35;F[5]+=(F[4]-F[5])*.12;const bat=(F[4]-F[5])*cl*(this.diesel?1.9*(1-.45*rel):0);
      const mec=Math.sin(this.ph*6.2831853*(this.moto?26:18))*.018*rel+(F[4]-F[5])*.05*(.2+rel);
      // pancada grave de cada reacendimento
      if(this.sk!==0||Math.abs(this.s1)>1e-5){const q2=this.sk*.055+1.99908*this.s1-.99916*this.s2;this.sk=0;this.s2=this.s1;this.s1=q2}
      let v=y+adm*(1+ins*.5)+bat+mec;v=Math.tanh(v*(.62+.42*l+.35*this.sport*l+.45*this.fo));
      const cut=.10+.34*l+.42*rel+.42*ab;F[6]+=(v-F[6])*Math.min(.95,cut);F[7]+=(F[6]-F[7])*.0022;let w2=(F[6]-F[7])*(1.15-.72*l+.16*rel)*Math.min(1,r/350)+Math.tanh(this.s1*.55)*.20*(1-.80*ab);
      // turbo: assobio que sobe com a pressao e sopro da valvula ao largar
      if(this.tb){const alvo=l*Math.min(1,rel*1.75);this.tu+=(alvo-this.tu)*(alvo>this.tu?.000045:.00006);this.lm+=(l-this.lm)*.0008;if(this.lm-l>.28&&this.tu>.34&&this.dv<.02){this.dv=this.tu;this.dp=0}
        const T=this.tu,f=2300+5200*T;this.tp=(this.tp+f*(1+nz*.02)/s)%1;let q3=Math.sin(6.2831853*this.tp)*.005*T*T;const a3=.05,c3=2*(1-a3*.5)*Math.cos(6.2831853*f/s);const y3=nz*a3+c3*this.t1-(1-a3)*this.t2;this.t2=this.t1;this.t1=y3;q3+=y3*.10*T*T;
        if(this.dv>.004){this.dp+=1/s;const fd=1500+2700*this.dv,ad=.22,cd=2*(1-ad*.5)*Math.cos(6.2831853*fd/s);const yd=nz*ad+cd*this.v1-(1-ad)*this.v2;this.v2=this.v1;this.v1=yd;q3+=yd*this.dv*(.62+.38*Math.sin(this.dp*6.2831853*(34-40*this.dp)))*.17;this.dv*=.99978}
        w2+=q3*this.tb*(1-.35*ins)}
      o[i]=w2*(1-.72*this.mu*ab*(1-Math.min(1,this.fg*2.5)))}
    return true}
}
registerProcessor('motor',Motor)
// Rolamento, derrapagem e vento: tudo continuo, sem laços audiveis
class Rolar extends AudioWorkletProcessor{
  static get parameterDescriptors(){return['v','skid','asp','solto','molhado','dentro','corrente','queima','peso'].map(name=>({name,defaultValue:name==='peso'?1:0,automationRate:'k-rate'}))}
  constructor(){super();this.f=new Float64Array(40);this.s=912367;this.t=0;this.k=0;this.c=0;this.vivo=true;
    // quatro pneus, cada um com o seu canto: fase, frequencia, deriva, aspereza, volume e filtro de ruido afinado
    this.P=[[1,.80,0],[1.093,.20,0],[.842,.72,1],[.917,.28,1]].map(([r,e,tr])=>({r,L:Math.sqrt(e),R:Math.sqrt(1-e),tr,ph:Math.random(),f:900,ft:900,d:0,j:0,e:0,a:0,at:0,m:1,mt:1,mo:Math.random(),b1:0,b2:0,h1:0,h2:0,c1:0,c2:0}));this.S=0;this.on=0;this.nk=0;this.g=0;this.gt=0;this.port.onmessage=()=>this.vivo=false}
  rnd(){let x=this.s;x^=x<<13;x^=x>>>17;x^=x<<5;this.s=x;return x/2147483648}
  process(_,out,P){if(!this.vivo)return false;const A=out[0][0],B=out[0][1]||A,N=A.length,sr=sampleRate;const p=k=>P[k][0];const v=p('v'),sk=p('skid'),as=p('asp'),so=p('solto'),mo=p('molhado'),de=p('dentro'),co=p('corrente'),qm=p('queima'),pe=P.peso?P.peso[0]:1;const F=this.f;const vn=Math.min(1,v/45);
    for(let i=0;i<N;i++){const n=this.rnd(),m=this.rnd();F[30]+=(v-F[30])*.0006;F[31]+=(sk-F[31])*(sk>F[31]?.0040:.00055);const V=Math.min(1,F[30]/45),S=F[31];
      // rumor do pneu no asfalto
      F[0]+=(n-F[0])*(.02+.05*V);F[1]+=(F[0]-F[1])*.004;F[2]+=(n-F[2])*.22;F[3]+=(F[2]-F[3])*.09;let x=(F[0]-F[1])*V*(1.25-.55*V)+(F[2]-F[3])*V*V*.10;
      // calcada e empedrado: pancadas ao ritmo das pedras
      if(as>.01){this.t+=F[30]/.115/sr;if(this.t>=1){this.t-=1;this.k=(.6+Math.abs(m)*.9)*as*Math.min(1,F[30]/5)}this.k*=.9966;F[4]+=(m*this.k-F[4])*.075;F[5]+=(F[4]-F[5])*.008;x+=(F[4]-F[5])*2.6}
      // terra, relva, areia
      if(so>.01){F[6]+=(m-F[6])*.30;F[7]+=(F[6]-F[7])*.06;const g=Math.abs(n)>.985?2.4:.55;x+=(F[6]-F[7])*so*g*Math.min(1,F[30]/9)*.42}
      if(mo>.01){F[8]+=(n-F[8])*.62;F[9]+=(F[8]-F[9])*.28;x+=(F[8]-F[9])*mo*Math.min(1,V*2)*.34}
      // guincho: a borracha agarra e larga centenas de vezes por segundo. Cada pneu canta na sua nota, falha, salta de modo e raspa
      F[32]+=(qm-F[32])*.0012;const Q=F[32];let q=0,qL=0,qR=0;if(S>.012){
        if((this.nk++&15)===0){const dt=16/sr,V1=Math.min(1,F[30]/38),PS=this.P;if(S>this.S+.004)this.on=Math.min(1,this.on+(S-this.S)*2.2);this.S+=(S-this.S)*.06;this.on*=.985;F[33]=(F[33]+(11+7*Q+this.rnd()*3)*dt)%1;const hop=1-Q*(.62-.62*Math.pow(.5+.5*Math.sin(6.2831853*F[33]),.6));F[36]=hop;
          const base=(1010-300*S+170*V1+230*this.on-(330-190*Q)*Q)*(pe||1)*(so>.3?.45:1);
          for(let k=0;k<4;k++){const t=PS[k];t.d+=(this.rnd()*.10-t.d)*.010;t.j+=(this.rnd()*.055-t.j)*.16;t.e+=(this.rnd()*6-t.e)*.012;t.mo-=dt;if(t.mo<0){t.mo=.12+Math.abs(this.rnd())*1.1;const z=this.rnd();t.mt=z>.62?1.19:z<-.72?.80:1+z*.05}t.m+=(t.mt-t.m)*.10;
            t.f=Math.max(120,base*t.r*t.m*(1+t.d*.55+t.j*(.35+.5*Q)));const lim=t.tr?.26:.10,g0=Math.max(0,Math.min(1,(S-lim)/(.72-lim)));t.at=Math.pow(g0,.8)*Math.max(.10,Math.min(1.15,.62+t.e*.55))*hop*(1+t.j*9);const w=6.2831853*t.f/sr,a=.0105+.012*Q+.004*(1-S);t.c1=2*(1-a*.5)*Math.cos(w);t.c2=1-a;t.w=a}}
        const n2=this.rnd();for(let k=0;k<4;k++){const t=this.P[k];t.a+=(t.at-t.a)*.012;if(t.a<.003)continue;t.ph+=t.f/sr;if(t.ph>=1)t.ph-=1;const h=6.2831853*t.ph,B=1.0+.9*S;const nb=(k&1?n2:m)*t.w+t.c1*t.b1-t.c2*t.b2;t.b2=t.b1;t.b1=nb;
          // tom com harmonicos + sopro afinado na mesma nota: e a mistura dos dois que soa a borracha
          const y=(Math.sin(h+B*Math.sin(h))*(.42+.09*n)+nb*2.1)*t.a;qL+=y*t.L;qR+=y*t.R}
        // tira o zumbido grave e o excesso de brilho
        F[20]+=(qL-F[20])*.045;F[21]+=(qR-F[21])*.045;F[22]+=(qL-F[20]-F[22])*.50;F[23]+=(qR-F[21]-F[23])*.50;const G=S*(1-.94*so)*(1-.70*mo)*.55;qL=Math.tanh(F[22]*1.3)*G;qR=Math.tanh(F[23]*1.3)*G;
        // raspar da borracha no alcatrao, aos graos
        if(this.nk%24===0)this.gt=Math.pow(Math.abs(this.rnd()),1.6)*1.7+.28;this.g+=(this.gt-this.g)*.02;F[24]+=(n2-F[24])*(.16+.10*V);F[25]+=(F[24]-F[25])*.035;F[26]+=(n-F[26])*.20;F[27]+=(F[26]-F[27])*.035;const sc=S*S*(.17+.22*V)*this.g*(1+.9*so+.5*mo);qL+=(F[24]-F[25])*sc;qR+=(F[26]-F[27])*sc}else{this.S=S;this.on=0}
      // roda a patinar: ronco grave rasgado que salta com a roda
      if(Q>.01){F[34]+=(n-F[34])*(.09+.07*Q);F[35]+=(F[34]-F[35])*.012;F[37]+=(m-F[37])*.30;F[38]+=(F[37]-F[38])*.10;const hp=F[36]||1;const b=((F[34]-F[35])*1.05*(.35+.65*hp)+(F[37]-F[38])*.42*this.g*hp)*Q*(1-.45*mo)*.72;qL+=b;qR+=b*.92+(F[37]-F[38])*Q*.05}
      // roda livre da bicicleta
      if(co>.01){this.c+=F[30]*15/2/sr;if(this.c>=1){this.c-=1;F[10]=1}F[10]*=.985;q+=Math.sin(i*.9+F[10]*3)*F[10]*co*.11}
      // vento
      F[12]+=(m-F[12])*(.010+.022*V);F[13]+=(F[12]-F[13])*.006;F[14]+=(n-F[14])*.00012;F[17]+=((F[12]-F[13])-F[17])*.05;const ve=V*V*(de?.55:1),vt=F[17]*ve*(.30+F[14]*5);
      const l=de?.55:1,l2=de?.7:1;A[i]=(x*l+(q+qL)*l2+vt)*.62;F[16]+=(n-F[16])*(.010+.022*V);F[18]+=((F[16]-F[13]*.5)-F[18])*.05;B[i]=(x*l+(q+qR)*l2+F[18]*ve*.30)*.62}
    return true}
}
registerProcessor('rolar',Rolar)
// Sirene de tres toques: tinoni (dois tons), uivo e curta. Onda de corneta: serra sem serrilhado, tubo e saturacao
class Sirene extends AudioWorkletProcessor{
  static get parameterDescriptors(){return['liga','tom','dentro'].map(name=>({name,defaultValue:0,automationRate:'k-rate'}))}
  constructor(){super();this.t=0;this.p=0;this.f=600;this.g=0;this.z=new Float64Array(12)}
  process(_,out,P){const o=out[0][0],s=sampleRate,on=P.liga[0]>.5?1:0,k=Math.round(P.tom[0]),de=P.dentro[0];if(!on&&this.g<.0005){this.t=0;o.fill(0);return true}
    if(this.k!==k){this.k=k;this.t=0}const z=this.z;const R=[[980,.16,1.0],[1720,.13,.75],[2900,.16,.42]].map(([f,a,g])=>[2*(1-a*.5)*Math.cos(6.2831853*f/s),1-a,a*g]);
    for(let i=0;i<o.length;i++){this.t+=1/s;const t=this.t;let f;if(k===0)f=t%1.16<.58?592:444;else if(k===1){const q=t%4.6;f=q<1.7?620+830*(1-Math.exp(-q*2.1)):620+806*Math.exp(-(q-1.7)*1.05)}else{const q=(t*3.3)%1;f=q<.42?640+820*Math.sin(q/.42*1.5708):640+820*Math.pow(1-(q-.42)/.58,1.5)}
      this.f+=(f-this.f)*(k===0?.0045:.02);this.g+=(on-this.g)*.002;const d=this.f/s;this.p+=d;if(this.p>=1)this.p-=1;const p=this.p;let y=2*p-1;if(p<d){const a=p/d;y-=a+a-a*a-1}else if(p>1-d){const a=(p-1)/d;y-=a*a+a+a+1}
      let w=0;for(let j=0;j<3;j++){const r=R[j],v=y*r[2]+r[0]*z[j*2]-r[1]*z[j*2+1];z[j*2+1]=z[j*2];z[j*2]=v;w+=v}w=Math.tanh(w*1.6+y*.22);z[6]+=(w-z[6])*(.55-.42*de);z[7]+=(z[6]-z[7])*.05;o[i]=(z[6]-z[7])*this.g*.8}
    return true}
}
registerProcessor('sirene',Sirene)
