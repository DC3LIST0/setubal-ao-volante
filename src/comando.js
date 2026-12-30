// Comando de consola: conduzir, andar nos menus e no mapa, vibracao e nomes dos botoes de cada marca
const S=d=>`<svg class="bot" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
const N={xbox:{a:'A',b:'B',x:'X',y:'Y',lb:'LB',rb:'RB',lt:'LT',rt:'RT',vw:['Vista','View'],mn:'Menu'},ps:{a:S('M6 6l12 12M18 6L6 18'),b:S('M12 4.5a7.5 7.5 0 100 15 7.5 7.5 0 000-15z'),x:S('M5.5 5.5h13v13h-13z'),y:S('M12 4.5L20 18.5H4z'),lb:'L1',rb:'R1',lt:'L2',rt:'R2',vw:['Criar','Create'],mn:'Options'},nin:{a:'B',b:'A',x:'Y',y:'X',lb:'L',rb:'R',lt:'ZL',rt:'ZR',vw:'−',mn:'+'}}
const G={ls:['Analógico esq.','Left stick'],rs:['Analógico dir.','Right stick'],r3:['Carregar no analógico dir.','Press right stick'],cima:['Cruz ↑','D-pad ↑'],baixo:['Cruz ↓','D-pad ↓'],esq:['Cruz ←','D-pad ←'],dir:['Cruz →','D-pad →'],cruz:['Cruz','D-pad']}
// tecla do teclado -> botao do comando
const T={W:'rt',S:'lt','A D':'ls','W A S D':'ls','Espaço':'a',Space:'a','Espaço + W':'a+rt','Space + W':'a+rt',Shift:'b',F:'y',C:'x',B:'lb',H:'rb',K:'r3',L:'cima',R:'baixo',T:'esq',G:'dir',M:'vw',Esc:'mn',Rato:'rs'}
const M={3:'KeyF',2:'KeyC',5:'KeyH',12:'KeyL',11:'KeyK',8:'KeyM',9:'Escape',13:'KeyR',14:'KeyT',15:'KeyG',0:'Space'}
const FOC='button:not([disabled]),input,select,a[href]'
const chave=e=>e&&e.dataset?e.tagName+(e.className.includes('x')&&e.classList.contains('x')?'.x':'')+JSON.stringify(e.dataset)+(e.id||''):''
export class Comando{
  constructor(inp,g){this.inp=inp;this.g=g;this.on=false;this.o=[];this.lock=new Set;this.rep=0;this.vt=0;this.marca='xbox'
    const sai=e=>{if(!this.on)return;if(e.type==='pointermove'){this.mm=(this.mm||0)+Math.abs(e.movementX)+Math.abs(e.movementY);if(this.mm<25)return}this.usa(false)};for(const t of['pointerdown','pointermove','keydown'])addEventListener(t,sai,{passive:true})
    // Escape fecha a janela aberta (o M tambem fecha o mapa); o ciclo do jogo nao le teclas enquanto esta em pausa
    addEventListener('keydown',e=>{const r=e.code==='Escape'||e.code==='KeyM'?this.raiz():null;if(!r||e.repeat||e.code==='KeyM'&&(r.id!=='mapa'||e.target.matches?.('input')))return;const x=r.id==='garagem'?r.querySelector('[data-a=volta]'):r.querySelector('.x')||r.querySelector('[data-a=cont]');if(!x)return;e.preventDefault();e.stopImmediatePropagation();x.click()},{capture:true})
    addEventListener('gamepadconnected',e=>{this.tipo(e.gamepad);this.g.ui.toast(e.gamepad.mapping==='standard'?['Comando ligado','Controller connected']:['O navegador não reconhece bem este comando. Experimenta no Chrome ou no Edge.','This browser does not fully recognise the controller. Try Chrome or Edge.'])})
    addEventListener('gamepaddisconnected',()=>{const g=this.g,era=this.on;this.usa(false);if(g.state==='carregar')return;if(era&&g.state==='jogo'&&!g.ui.win&&!g.jumping)g.ui.pause();g.ui.toast(['Comando desligado','Controller disconnected'])})}
  tipo(p){const i=(p.id||'').toLowerCase();this.marca=/054c|dualsense|dualshock|playstation|ps[345]/.test(i)||/^wireless controller/.test(i)?'ps':/057e|nintendo|joy-con|switch/.test(i)?'nin':'xbox'}
  nome(k){const u=this.g.ui;return k.split('+').map(q=>u.L(N[this.marca][q]||G[q]||q)).join(' + ')}
  tecla(k){return T[k]?this.nome(T[k]):null}
  usa(v){if(this.on===v)return;this.on=v;this.mm=0;if(!v&&this.fo){this.fo.classList.remove('foco');this.fo=null;this.ant=null}document.body.classList.toggle('cmd',v);this.leg&&(this.leg.hidden=true);this.legk='';this.g.ui.cmdMudou()}
  // vibracao: forte e fraca de 0 a 1
  treme(a,b,ms,pri=1){const p=this.p,t=performance.now();if(!this.on||!p||this.g.save.vibra===false||(!pri&&t<this.vt))return;this.vt=t+ms*(pri?1:.7);const c=v=>Math.max(0,Math.min(1,v));try{const q=p.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:c(a),weakMagnitude:c(b)});q?.catch?.(()=>{})}catch{}}
  ler(dt){const I=this.inp;let p=null;try{const L=[...(navigator.getGamepads?.()||[])].filter(q=>q&&q.connected&&q.buttons.length>5);p=L.find(q=>q.index===this.idx&&q.mapping==='standard')||L.find(q=>q.mapping==='standard')||L[0];for(const q of L)if(q!==p&&q.mapping==='standard'&&q.buttons.some(b=>b.value>.5)){p=q;break}}catch{}
    this.p=p;if(!p){I.gp=null;return}if(p.index!==this.idx){this.idx=p.index;this.tipo(p);this.o=p.buttons.map(b=>b.value)}
    const v=i=>p.buttons[i]?p.buttons[i].value:0,o=this.o,novo=i=>v(i)>.5&&!(o[i]>.5)
    const an=(x,y,z=.14)=>{x=x||0;y=y||0;const l=Math.hypot(x,y);if(l<z)return[0,0];const k=Math.min(1,(l-z)/(.96-z))/l;return[x*k,y*k]}
    const[lx,ly]=an(p.axes[0],p.axes[1]),[rx,ry]=an(p.axes[2],p.axes[3]);if(!this.on&&(p.buttons.some(b=>b.value>.5)||Math.hypot(lx,ly)>.5||Math.hypot(rx,ry)>.5))this.usa(true)
    const g=this.g,raiz=this.raiz(),menu=!!raiz;const c=v=>Math.sign(v)*Math.abs(v)**1.5
    if(menu){for(let i=0;i<p.buttons.length;i++)v(i)>.3?this.lock.add(i):this.lock.delete(i);I.gp={x:0,y:0,sx:0,cx:c(rx),cy:0,t:0,b:0,h:0,n:0,back:0};if(this.on)this.menu(raiz,dt,novo,v,lx,ly,ry)}
    else{for(const i of[...this.lock])if(v(i)<.2)this.lock.delete(i);const b=i=>this.lock.has(i)?0:v(i);const dz=x=>x<.06?0:Math.min(1,(x-.06)/.9);I.gp={x:lx,y:ly,sx:Math.sign(lx)*Math.abs(lx)**1.35,cx:c(rx),cy:c(ry),t:dz(b(7)),b:dz(b(6)),h:b(0),n:b(1),back:b(4)>.5};if(this.on&&g.state==='jogo')for(const i in M)if(novo(+i)&&!this.lock.has(+i))I.hit.add(M[i]);this.ant=null;if(this.leg&&!this.leg.hidden)this.leg.hidden=true;if(this.mira&&!this.mira.isConnected)this.mira=null}
    this.o=p.buttons.map(b=>b.value)}
  raiz(){const u=this.g.ui;if(u.win)return u.win;if(this.g.state==='jogo'||this.g.state==='carregar')return null;return document.getElementById('garagem')||document.getElementById('capa')}
  itens(r){return[...r.querySelectorAll(FOC)].filter(e=>e.getClientRects().length&&!e.hidden)}
  foca(e){if(!e)return;this.fo&&this.fo.classList.remove('foco');this.fo=e;e.classList.add('foco');e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',inline:'nearest'});this.k=chave(e)}
  inicio(r){const L=this.itens(r);return r.querySelector('[autofocus]')||r.querySelector('.sel')||L.find(e=>e.classList.contains('prim')||e.classList.contains('c'))||L.find(e=>!e.classList.contains('x'))||L[0]}
  move(r,dx,dy){const a=document.activeElement;if(!r.contains(a))return this.foca(this.inicio(r));if(a.type==='range'&&dx){for(let i=0;i<5;i++)dx>0?a.stepUp():a.stepDown();a.dispatchEvent(new Event('input',{bubbles:true}));a.dispatchEvent(new Event('change',{bubbles:true}));return}
    const A=a.getBoundingClientRect();let m=1e9,q=null;for(const e of this.itens(r)){if(e===a)continue;const B=e.getBoundingClientRect(),cx=(B.left+B.right-A.left-A.right)/2,cy=(B.top+B.bottom-A.top-A.bottom)/2;const ao=dx?cx*dx:cy*dy;if(ao<4)continue;const f=Math.max(0,dx>0?B.left-A.right:dx<0?A.left-B.right:dy>0?B.top-A.bottom:A.top-B.bottom);const l=dx?Math.max(0,B.top-A.bottom,A.top-B.bottom):Math.max(0,B.left-A.right,A.left-B.right);if(dx&&l>0&&l>f)continue;const s=f+l*2.6+Math.abs(dx?cy:cx)*.12+(dx?0:ao*.02);if(s<m){m=s;q=e}}
    if(q){this.foca(q);this.g.snd&&this.g.au&&this.g.snd('clique',{v:.22})}}
  menu(r,dt,novo,v,lx,ly,ry){const u=this.g.ui,mp=u.mp&&r.id==='mapa'?u.mp:null
    if(r!==this.ant){this.ant=r;this.mapa=!!mp;this.foca(this.inicio(r));this.rep=.3}
    else if(!r.contains(document.activeElement)){const L=this.itens(r);this.foca(L.find(e=>chave(e)===this.k)||this.inicio(r))}
    const D=[v(14)>.5?-1:v(15)>.5?1:0,v(12)>.5?-1:v(13)>.5?1:0];if(D[0]||D[1])this.mapa=false;else if(!mp&&Math.hypot(lx,ly)>.55)Math.abs(lx)>Math.abs(ly)?D[0]=Math.sign(lx):D[1]=Math.sign(ly)
    const dk=D.join();if(dk!=='0,0'){if(dk!==this.dk){this.move(r,D[0],D[0]?0:D[1]);this.rep=.38}else if((this.rep-=dt)<=0){this.move(r,D[0],D[0]?0:D[1]);this.rep=.11}}this.dk=dk
    if(mp){if(lx||ly){this.mapa=true;const k=520/mp.s*dt*(1+Math.hypot(lx,ly));mp.x+=lx*k;mp.z+=ly*k;const w=mp.w(mp.cv.clientWidth/2,mp.cv.clientHeight/2);mp.o.hover&&mp.o.hover(w);mp.draw()}const z=v(7)-v(6);if(Math.abs(z)>.08){this.mapa=true;mp.zoomAt(mp.cv.clientWidth/2,mp.cv.clientHeight/2,Math.exp(z*dt*2.2));mp.draw()}
      if(!this.mira||!this.mira.isConnected){this.mira=document.createElement('i');this.mira.className='mira';mp.cv.parentElement.append(this.mira)}this.mira.classList.toggle('on',this.mapa)}
    if(Math.abs(ry)>.12&&!(mp&&this.mapa)){let e=document.activeElement;while(e&&e!==r.parentElement&&!(e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY)))e=e.parentElement;if(!e||!r.contains(e))e=[...r.querySelectorAll('*')].find(q=>q.scrollHeight>q.clientHeight+4&&/auto|scroll/.test(getComputedStyle(q).overflowY));if(e)e.scrollTop+=ry*900*dt}
    const ab=[...r.querySelectorAll(r.id==='garagem'?'[data-aba]':r.id==='mapa'?'[data-t]':'[data-sep]')];const s=novo(5)?1:novo(4)?-1:0;if(s&&ab.length){const i=ab.findIndex(e=>e.getAttribute('aria-pressed')==='true');ab[(i+s+ab.length)%ab.length].click();const q=[...r.querySelectorAll(FOC)].find(e=>e.getAttribute('aria-pressed')==='true');q&&this.foca(q)}
    this.legenda(r,mp,ab.length)
    if(novo(0)){this.g.au&&this.g.au.start();if(mp&&this.mapa){const antes=r.querySelector('[data-b=ja]');mp.o.tap&&mp.o.tap(mp.w(mp.cv.clientWidth/2,mp.cv.clientHeight/2));mp.draw();const ja=r.isConnected&&r.querySelector('[data-b=ja]:not([hidden])');if(ja&&!antes){this.mapa=false;this.foca(ja)}}else{const a=document.activeElement;if(r.contains(a)&&a.type!=='range'){this.k=chave(a);a.click()}}this.som();return}
    if(novo(1)){const x=r.id==='garagem'?r.querySelector('[data-a=volta]'):r.querySelector('.x');if(x)x.click();return}
    if((novo(9)||novo(8)&&mp)&&u.win&&this.g.state==='jogo')u.shut()}
  // alguns navegadores so deixam tocar som depois de um toque no ecra ou numa tecla
  som(){if(this.avisou)return;this.avisou=1;setTimeout(()=>{const c=this.g.au&&(this.g.au.c||this.g.au.ctx);if(c&&c.state==='suspended')this.g.ui.toast(['Clica uma vez no ecrã ou numa tecla para ligar o som.','Click the screen or press a key once to turn the sound on.'])},900)}
  legenda(r,mp,ab){const u=this.g.ui,k=r.id+this.mapa+ab+this.marca+u.save.en+!!(r.querySelector('.x')||r.id==='garagem');if(k===this.legk&&this.leg?.isConnected&&!this.leg.hidden)return;this.legk=k;if(!this.leg){this.leg=document.createElement('div');this.leg.id='legenda'}if(!this.leg.isConnected)document.body.append(this.leg);const t=(a,b)=>u.t(a,b),L=[];if(mp){L.push(['ls',t('mover o mapa','move the map')],['lt',t('afastar','zoom out')],['rt',t('aproximar','zoom in')],['a',this.mapa?t('escolher este sítio','pick this spot'):t('escolher','select')],['cruz',t('botões','buttons')])}else L.push(['a',t('escolher','select')]);if(r.id==='garagem')L.push(['rs',t('rodar','rotate')]);if(ab)L.push(['lb',''],['rb',t('separador','tab')]);if(r.id!=='capa')L.push(['b',t('voltar','back')]);this.leg.className=mp?'e':'';this.leg.innerHTML=L.map(([a,b])=>`<kbd>${this.nome(a)}</kbd>${b?`<span>${b}</span>`:''}`).join('');this.leg.hidden=false}
}
