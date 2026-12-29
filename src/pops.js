// Rateres de escape: decide QUANDO ha gasolina a arder no escape e escreve a partitura do episodio.
// Cada estouro sai do banco snd/rateres.bin (feito em tools/rateres.py): m estalo, p estouro, g tiro, x explosao.
// Cada estouro e uma explosao ao ar livre, com espacos irregulares entre elas.
const R=Math.random,cl=(x,a,b)=>x<a?a:x>b?b:x,pk=a=>a[Math.floor(R()*a.length)],ex=m=>-Math.log(1-R()*.999)*m,ga=()=>Math.sqrt(-2*Math.log(1-R()*.999))*Math.cos(6.2831853*R()),lg=(m,s)=>m*Math.exp(ga()*s)
// b banco, f afinacao, d densidade, l cadencia, v forca
const CAR={seco:{b:'seco',f:1,d:1,l:1,v:1},agudo:{b:'agudo',f:1,d:1.25,l:.82,v:.9},grosso:{b:'grosso',f:1,d:.7,l:1.35,v:1.1},gti:{b:'turbo',f:1,d:.7,l:1.1,v:.88,dsg:.72},normal:{b:'seco',f:.92,d:.6,l:1.1,v:.6}}
const mig=(o,t,v)=>o.push([t,'m',lg(v,.55)])
// chuva de estalidos que vai rareando
const chuva=(o,t,n,tau,v)=>{for(let i=0;i<n;i++)mig(o,t+ex(tau),v)}
// um episodio e uma lista [instante, tamanho, forca]: m estalo, p estouro, g tiro, x explosao grande. Nunca a compasso certo
const EP={
  crepitar(c){const o=[];chuva(o,.07,(8+R()*8)*c.d,.28,.24);for(let i=0;i<1+R()*3*c.d;i++)o.push([.10+ex(.24),'p',lg(.40,.4)]);return o},
  gargarejo(c){const o=[];let t=.09;const n=4+R()*5;for(let i=0;i<n;i++){o.push([t,R()<.6?'p':'m',lg(.26,.45)*(1-i/n*.5)]);t+=(.05+ex(.045))*c.l}return o},
  metralha(c){const o=[];let t=.06+R()*.05;const n=4+R()*4*c.d;for(let i=0;i<n;i++){o.push([t,i===0||R()<.22?'g':'p',lg(.60,.30)*(1-i/n*.4)]);t+=(.040+ex(.032))*c.l*(1+i*.09)}chuva(o,t,4*c.d,.18,.18);return o},
  papapa(c){const o=[];let t=.07+R()*.05;const n=2+Math.floor(R()*3);for(let i=0;i<n;i++){o.push([t,R()<.6?'g':'p',lg(.78,.22)*(1-i*.10)]);if(R()<.6)chuva(o,t+.03,1+R()*2,.05,.16);t+=(.09+ex(.075))*c.l}return o},
  salva(c){const o=[];let t=.06+R()*.06;for(let i=0;i<3+R()*2;i++){o.push([t,'g',lg(.74,.25)]);t+=(.07+ex(.10))*c.l}if(R()<.5)o.push([t+.05,'x',lg(.85,.1)]);return o},
  explosao(c){const o=[[.07+R()*.09,'x',lg(1.0,.08)]];chuva(o,o[0][0]+.08,3+R()*6*c.d,.28,.18);if(R()<.45)o.push([o[0][0]+.20+R()*.25,'g',lg(.48,.3)]);return o},
  trovoada(c){const o=[];chuva(o,.06,(5+R()*5)*c.d,.10,.20);const t=.24+R()*.12;o.push([t,'x',lg(.95,.1)]);for(let i=0;i<1+R()*2;i++)o.push([t+.10+ex(.14),'p',lg(.38,.3)]);return o},
  perdidos(){const o=[];let t=.12+R()*.2;for(let i=0;i<1+R()*3;i++){o.push([t,R()<.6?'p':'m',lg(.30,.4)]);t+=.12+ex(.22)}return o},
  passagem(){return[[.008,'p',lg(.52,.22)]]},
  passagemgorda(c){const o=[[.008,'g',lg(.60,.2)]];chuva(o,.04,2*c.d,.05,.16);return o},
  passagemrasgada(c){const o=[];let t=.006;for(let i=0;i<2+R()*2;i++){o.push([t,'p',lg(.44,.25)*(1-i*.16)]);t+=(.034+R()*.03)*c.l}return o},
  reducao(c){const o=[[.03+R()*.03,'p',lg(.40,.3)]];chuva(o,.06,3*c.d,.09,.16);return o},
  reducaodupla(c){return[[.03,'p',lg(.44,.25)],[.03+(.08+R()*.07)*c.l,'p',lg(.32,.3)]]},
  reducaotiro(){return[[.03+R()*.03,'g',lg(.46,.2)]]}}
const FAIXA={alta:['metralha','papapa','salva','explosao','trovoada','crepitar'],media:['gargarejo','crepitar','perdidos','papapa','metralha'],baixa:['gargarejo','perdidos','crepitar'],sobe:['passagem','passagemgorda','passagemrasgada'],desce:['reducao','reducaodupla','reducaotiro']}
const PR={alta:.62,media:.34,baixa:.10}
export class Pops{
  constructor(nome,cil=6){this.c=CAR[nome]||CAR.normal;this.cil=cil;this.calor=0;this.pico=0;this.desde=9;this.rec=[];this.pend=0;this.hist=[]}
  // evita os dois ultimos episodios, para nunca parecer gravado
  escolhe(f){const L=FAIXA[f].filter(s=>!this.rec.includes(s));const s=pk(L.length?L:FAIXA[f]);this.rec.unshift(s);this.rec.length=Math.min(this.rec.length,FAIXA[f].length>3?3:1);return s}
  // puxa cada estouro de leve para a abertura de escape mais proxima; os fortes nunca se colam, senao zumbem em vez de rebentar
  grelha(ev,rpm){const T0=120/Math.max(900,rpm)/this.cil;let u=-1;return ev.map(([t,k,v])=>{const T=T0*(1+t*.35);return[Math.max(.002,t+(Math.round(t/T)*T-t)*.4),k,v]}).sort((a,b)=>a[0]-b[0]).map(e=>{if(e[1]!=='m'){if(e[0]<u)e[0]=u+R()*.012;u=e[0]+(e[1]==='p'?.030:.052)}return e})}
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
    const s=this.escolhe(f),q=this.c.v*(.62+.30*rel+.16*cl(o.v/55,0,1)),k=this.c.f*(.93+.10*rel)
    const ev=this.grelha(EP[s](this.c),o.rpm).map(e=>[e[0],e[1],Math.min(1.15,e[2]*q),k*(.90+R()*.20)]);this.desde=0;this.calor*=f==='sobe'||f==='desce'?.92:.6;this.pend=ev[ev.length-1][0]+.1;this.nome=s;this.hist.push(s);if(this.hist.length>40)this.hist.shift();return ev}
}
