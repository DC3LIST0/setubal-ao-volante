// frases faladas pela voz portuguesa do aparelho de cada jogador (nao ha vozes gravadas no jogo)
const T={bus_prox:'Próxima paragem.',bus_portas:'Atenção ao fecho das portas.',
 ferry_1:'Senhores passageiros, bem-vindos a bordo. Vamos atravessar o estuário do Sado, com destino a Tróia. Estejam atentos à água. Com sorte, vemos golfinhos.',ferry_golf:'Olhem ali! Golfinhos!',
 taxi_1:'Ora boa tarde! Vamos a isso.',taxi_2:'Ponha o cinto, que é um instante.',
 gps_esq100:'Daqui a cem metros, vire à esquerda.',gps_dir100:'Daqui a cem metros, vire à direita.',gps_esq:'Vire à esquerda.',gps_dir:'Vire à direita.',gps_chegou:'Chegou ao seu destino.',gps_volta:'Faça inversão de marcha assim que possível.',gps_frente:'Siga em frente.',gps_novo:'A calcular um novo percurso.',
 radio_1:'Rádio Sado. A guitarra portuguesa, sempre consigo.',radio_2:'Onda do Cais. Música calma, para conduzir devagar.',radio_3:'Serra F M. A subir para a Arrábida.',radio_4:'Rua Viva. O ritmo da cidade.'}
const P={susto:['Ai!','Cuidado!','Então? Vê lá por onde andas!','Olha a estrada!','Eh pá!'],ola:['Olá!','Boa tarde!','Então, tudo bem?','Viva!'],obrigado_f:['Obrigada!','Muito obrigada, boa tarde!','Impecável, obrigada!'],obrigado_m:['Obrigado!','Muito obrigado, boa tarde!','Impecável, obrigado!']}
const S=globalThis.speechSynthesis
let voz=null;const escolhe=()=>{const L=(S?.getVoices()||[]).filter(v=>/^pt[-_]PT/i.test(v.lang));voz=L.find(v=>/joana|catarina|raquel|fernanda|duarte|natural|enhanced|premium/i.test(v.name))||L[0]||null}
if(S){escolhe();S.addEventListener?.('voiceschanged',escolhe)}
export const texto=n=>T[n]
export const deLinha=o=>{const r=String(o.r);return `Linha ${/^\d{4}$/.test(r)?r.slice(0,2)+' '+r.slice(2):r}. Destino: ${String(o.t).replace('(',', ').replace(')','')}.`}
export const dePeao=n=>{const L=P[n]||P[n.replace(/_[fm]$/,'')];return L&&L[Math.floor(Math.random()*L.length)]}
export const ocupada=()=>!!S&&(S.speaking||S.pending)
export const cala=()=>S?.cancel()
// so fala se houver voz de Portugal: uma voz de outra lingua a ler portugues e pior do que o silencio
export function fala(t,{vol=1,tom=1,rit=1,fim}={}){let f=0;const ac=()=>{if(!f){f=1;clearTimeout(tm);fim&&fim()}};let tm=0;if(!S||!t||vol<.03||(voz||escolhe(),!voz)){setTimeout(ac,0);return false}
  const u=new SpeechSynthesisUtterance(t);u.voice=voz;u.lang='pt-PT';u.volume=Math.min(1,vol);u.pitch=tom;u.rate=rit;u.onend=u.onerror=ac;tm=setTimeout(ac,3500+t.length*110);S.speak(u);return true}
