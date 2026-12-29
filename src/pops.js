// Rateres de escape: decide QUANDO ha gasolina a arder no escape e escreve a partitura do episodio.
// Cada estouro sai do banco snd/rateres.bin (feito em tools/rateres.py): m migalha, p estouro, g estrondo.
// Os estouros caem sempre no instante em que um cilindro abre o escape, por isso soam colados ao motor e abrandam com ele.
const R=Math.random,cl=(x,a,b)=>x<a?a:x>b?b:x,pk=a=>a[Math.floor(R()*a.length)],ex=m=>-Math.log(1-R()*.999)*m,ga=()=>Math.sqrt(-2*Math.log(1-R()*.999))*Math.cos(6.2831853*R()),lg=(m,s)=>m*Math.exp(ga()*s)
// b banco, f afinacao, d densidade, l cadencia, v forca
const CAR={seco:{b:'seco',f:1,d:1,l:1,v:1},agudo:{b:'agudo',f:1,d:1.25,l:.82,v:.9},grosso:{b:'grosso',f:1,d:.7,l:1.35,v:1.1},gti:{b:'seco',f:.84,d:.7,l:1.1,v:.88,dsg:.72},normal:{b:'seco',f:.92,d:.6,l:1.1,v:.6}}
const mig=(o,t,v)=>o.push([t,'m',lg(v,.55)])
// chuva de estalidos que vai rareando
const chuva=(o,t,n,tau,v)=>{for(let i=0;i<n;i++)mig(o,t+ex(tau),v)}
const EP={
  crepitar(c){const o=[];chuva(o,.07,(9+R()*9)*c.d,.26,.17);for(let i=0;i<1+R()*3*c.d;i++)o.push([.09+ex(.22),'p',lg(.33,.4)]);return o},
  gargarejo(c){const o=[];let t=.09;const n=6+R()*7;for(let i=0;i<n;i++){if(R()<.68)o.push([t,'p',lg(.17,.45)*(1-i/n*.5)]);if(R()<.35)mig(o,t+R()*.03,.09);t+=(.042+R()*.03)*c.l*(1+i*.05)}return o},
  rajada(c){const o=[];let t=.06+R()*.05;const n=4+R()*4*c.d;for(let i=0;i<n;i++){o.push([t,i===0||R()<.12?'g':'p',lg(.52,.28)*(1-i/n*.45)]);t+=(.026+R()*.022)*c.l*(1+i*.10)}chuva(o,t,4*c.d,.16,.13);return o},
  papapa(c){const o=[];let t=.07+R()*.05;const n=2+Math.floor(R()*3);for(let i=0;i<n;i++){o.push([t,R()<.45?'g':'p',lg(.66,.25)*(1-i*.12)]);if(R()<.6)chuva(o,t+.02,1+R()*2,.05,.12);t+=(.10+R()*.13)*c.l}return o},
  estrondo(c){const o=[[.06+R()*.08,'g',lg(.95,.12)]];chuva(o,o[0][0]+.05,3+R()*5*c.d,.24,.13);if(R()<.35)o.push([o[0][0]+.16+R()*.2,'p',lg(.36,.3)]);return o},
  perdidos(){const o=[];let t=.12+R()*.2;for(let i=0;i<1+R()*3;i++){o.push([t,R()<.5?'p':'m',lg(.24,.4)]);t+=.12+ex(.2)}return o},
  passagem(){return[[.008,'p',lg(.46,.22)]]},
  passagemgorda(c){const o=[[.008,'g',lg(.50,.2)]];chuva(o,.03,2*c.d,.04,.12);return o},
  passagemrasgada(c){const o=[];for(let i=0;i<3+R()*2;i++)o.push([.006+i*.021*c.l,'p',lg(.34,.25)*(1-i*.14)]);return o},
  reducao(c){const o=[[.03+R()*.03,'p',lg(.34,.3)]];chuva(o,.05,3*c.d,.09,.12);return o},
  reducaodupla(c){return[[.03,'p',lg(.36,.25)],[.03+(.07+R()*.05)*c.l,'p',lg(.26,.3)]]}}
const FAIXA={alta:['rajada','papapa','estrondo','crepitar','crepitar'],media:['gargarejo','crepitar','perdidos','papapa'],baixa:['gargarejo','perdidos'],sobe:['passagem','passagemgorda','passagemrasgada'],desce:['reducao','reducaodupla']}
const PR={alta:.62,media:.34,baixa:.10}
export class Pops{
  constructor(nome,cil=6){this.c=CAR[nome]||CAR.normal;this.cil=cil;this.calor=0;this.pico=0;this.desde=9;this.rec=[];this.pend=0;this.hist=[]}
  // evita os dois ultimos episodios, para nunca parecer gravado
  escolhe(f){const L=FAIXA[f].filter(s=>!this.rec.includes(s));const s=pk(L.length?L:FAIXA[f]);this.rec.unshift(s);this.rec.length=Math.min(this.rec.length,FAIXA[f].length>2?2:1);return s}
  // encosta cada estouro a abertura de escape mais proxima, com o motor a perder rotacao
  grelha(ev,rpm){const T0=120/Math.max(900,rpm)/this.cil;return ev.map(([t,k,v])=>{const T=T0*(1+t*.35);return[Math.max(.002,Math.round(t/T)*T+(R()-.5)*.0012),k,v]}).sort((a,b)=>a[0]-b[0])}
  // devolve null, 'cala' (voltou a acelerar) ou a lista [atraso, tamanho, forca, afinacao]
  update(dt,o){const rel=cl(o.rpm/o.red,0,1.1),l=o.load;this.desde+=dt;this.pend-=dt
    this.calor=cl(this.calor+(l>.7?dt*(.20+.55*rel*rel):-dt*.16),0,1);this.pico=l>.8?1:Math.max(0,this.pico-dt*2.6)
    if(l>.45&&this.pend>0&&!o.shift){this.pend=0;return'cala'}
    let f=null,p=0;const desc=cl((this.desde-1.2)/3.5,.04,1)
    if(o.gs>0){if(rel>.72&&l>.05||this.pico>.6&&rel>.66){f='sobe';p=(this.c.dsg||.24)*cl((this.calor-(this.c.dsg?.08:.3))*2,0,1)*cl(this.desde/(this.c.dsg?.7:1.4),0,1)}}
    else if(o.gs<0&&l<.3){if(rel>.50){f='desce';p=.20*cl(this.calor*1.6,0,1)*cl(this.desde/1.8,.05,1)}}
    else if(!o.shift&&this.lp>=.35&&l<.35&&this.pico>.35){f=rel>.74?'alta':rel>.50?'media':rel>.32?'baixa':null;p=(PR[f]||0)*cl((this.calor-.2)*2.4,0,1)*desc}
    if(!o.shift)this.lp=l
    if(!f||R()>=p)return null
    const s=this.escolhe(f),q=this.c.v*(.62+.30*rel+.16*cl(o.v/55,0,1)),k=this.c.f*(.90+.16*rel)
    const ev=this.grelha(EP[s](this.c),o.rpm).map(e=>[e[0],e[1],Math.min(1.15,e[2]*q),k*(.93+R()*.14)]);this.desde=0;this.calor*=f==='sobe'||f==='desce'?.92:.6;this.pend=ev[ev.length-1][0]+.1;this.nome=s;this.hist.push(s);if(this.hist.length>40)this.hist.shift();return ev}
}
