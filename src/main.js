import {Game} from './core.js'
import './modos.js'
import {UI} from './ui.js'
import {Som} from './som.js'
const K='setubal-ao-volante';let save={};try{save=JSON.parse(localStorage.getItem(K))||{}}catch{}
if(new URLSearchParams(location.search).get('q'))save.q=new URLSearchParams(location.search).get('q')
save.dia??=60;save.pers??=8;save.col??=0xb3201c;save.vk??='compacto'
const persist=()=>{try{localStorage.setItem(K,JSON.stringify(save))}catch{}}
window.erros=[];addEventListener('error',e=>window.erros.push(e.message));addEventListener('unhandledrejection',e=>window.erros.push(String(e.reason&&e.reason.stack||e.reason)))
const ce=console.error;console.error=(...a)=>{window.erros.push(a.map(String).join(' ').slice(0,500));ce(...a)}
const ui=new UI(save,persist),g=new Game(ui,save);ui.g=g;g.au=new Som(save);window.g=g;ui.loading()
const wake=()=>g.au.start();addEventListener('pointerdown',wake);addEventListener('keydown',wake)
try{await g.load(p=>ui.pr(p));if(save.dens){g.tr.dens=g.tr.pdens=save.dens}g.capa()}catch(e){console.error(e);document.querySelector('#carga p').textContent=ui.t('Não foi possível abrir o jogo neste navegador. Experimenta uma versão recente do Chrome, Edge, Safari ou Firefox.','The game could not start in this browser. Try a recent version of Chrome, Edge, Safari or Firefox.')}
// fotografia: mostra-a sempre; o botao de guardar so aparece onde o navegador deixa descarregar
const foto=b=>{const u=URL.createObjectURL(b);let solto=false;try{solto=window.top===window.self}catch{}
  const e=ui.open(`<h2>${ui.t('Fotografia','Photo')}</h2><img class="retrato" src="${u}" alt="${ui.t('Fotografia tirada no jogo','Photo taken in the game')}">${solto?`<a class="bt c" href="${u}" download="setubal-${Date.now()}.png">${ui.t('Guardar imagem','Save image')}</a>`:`<p>${ui.t('Clica na imagem com o botão direito, ou mantém premido no telemóvel, para a guardar.','Right-click the image, or press and hold on a phone, to save it.')}</p>`}`,760,()=>URL.revokeObjectURL(u));return e}
let t=performance.now(),n=0,ac=0,vt=0;window.auto=true
const step=now=>{const dt=Math.min(.1,(now-t)/1000);t=now;ac+=dt;n++;if(ac>1){window.fps=n/ac;n=ac=0}if(g.state==='jogo'&&!g.paused&&!g.jumping&&(vt+=dt)>.5){vt=0;g.visto()}g.frame(dt);if(g.shot){g.shot=0;g.G.R.domElement.toBlob(b=>{foto(b)},'image/png');g.snd('obturador',{v:.7})}};window.step=step
const loop=now=>{requestAnimationFrame(loop);if(window.auto)try{step(now)}catch(e){if(window.erros.length<30)console.error(e.stack||e)}};requestAnimationFrame(loop)
document.addEventListener('visibilitychange',()=>{g.au.hide(document.hidden);if(document.hidden){persist();if(g.state==='jogo'&&!ui.win)ui.pause()}});addEventListener('pagehide',persist);setInterval(persist,20000)
