// URL do backend. Em produção, troque pelo link do seu servidor (ex.: https://minha-ia.onrender.com)
const API_URL='http://localhost:3000';
const chatHistory=[]; // { role: 'user' | 'model', text } , zerado pelo /clear
const $=s=>document.querySelector(s),feed=$('#feed'),inp=$('#in'),menu=$('#menu');
const CMDS=[['/connect','[app]','Conectar app ou dispositivo'],['/home','[dispositivo]','Casa inteligente e Alexa'],['/bank','[status/transfer]','Autenticação biométrica + QR'],['/ui','[zoom 80-150 | dark | light]','Zoom e tema'],['/region','+55','Formato brasileiro'],['/net','[global/local]','Alcance da rede'],['/token','[limpar]','Senha do app (salva só neste aparelho)'],['/clear','','Limpar conversa']];
const st={region:'BR (+55)',net:'global',apps:{}};
function add(cls,txt){const d=document.createElement('div');d.className=cls;d.textContent=txt||'';feed.appendChild(d);feed.scrollTop=feed.scrollHeight;return d}
function addHTML(h){const d=document.createElement('div');d.className='card';d.innerHTML=h;feed.appendChild(d);feed.scrollTop=feed.scrollHeight;return d}
function stream(txt){const d=add('msg ai');const w=txt.split(' ');let i=0;const t=setInterval(()=>{d.textContent+=(i?' ':'')+w[i++];feed.scrollTop=feed.scrollHeight;if(i>=w.length)clearInterval(t)},45)}
function boot(){chatHistory.length=0;feed.innerHTML='';add('status','[SYSTEM READY // AWAITING OWNER PERMISSIONS]');stream('Olá! Quais apps você quer autorizar primeiro? Use /connect whatsapp, /connect calendario, /home luzes ou digite / para ver todos os comandos.')}
function toggles(title,items,key){const c=addHTML('<h4>'+title+'</h4>'+items.map((n,i)=>'<div class="row"><span>'+n+'</span><label class="sw"><input type="checkbox" data-k="'+key+'" data-n="'+n+'"><span></span></label></div>').join(''));c.querySelectorAll('input').forEach(x=>x.onchange=()=>{st.apps[x.dataset.n]=x.checked;stream(x.checked?x.dataset.n+' autorizado nesta demonstração.':x.dataset.n+' desligado.')})}
function handle(raw){const [c,...a]=raw.trim().split(/\s+/),arg=a.join(' ');
 switch(c){
 case '/connect':toggles('Permissões · '+(arg||'apps'),arg?[arg]:['WhatsApp','E-mail','Calendário','Notas','Contatos'],'c');break;
 case '/home':toggles('Casa inteligente'+(arg?' · '+arg:''),arg?[arg]:['Luzes da sala','Fechadura','Alexa · mídia','Ar-condicionado'],'h');break;
 case '/bank':bank();break;
 case '/token':if(arg==='limpar'){setTok(null);stream('Senha apagada deste aparelho.')}else askToken().then(v=>v&&stream('Senha salva neste aparelho.'));break;
 case '/clear':chatHistory.length=0;boot();break;
 case '/ui':{const n=parseInt(arg);if(arg==='dark'||arg==='light'){document.documentElement.dataset.theme=arg;stream('Tema '+arg+' aplicado.')}else if(n>=80&&n<=150){$('#app').style.setProperty('--z',n/100);stream('Zoom em '+n+'%.')}else stream('Use /ui zoom 80 a 150, /ui dark ou /ui light.');break}
 case '/region':st.region='BR (+55)';stream('Formato brasileiro ativo: (11) 91234-5678 · R$ 1.234,56.');break;
 case '/net':st.net=arg==='local'?'local':'global';$('#mode').textContent='Omni · '+st.region+' · '+st.net;stream('Modo de rede: '+st.net+'.');break;
 default:stream('Comando desconhecido. Digite / para ver a lista.')}}
function bank(){const m=$('#modal'),b=$('#mbox');m.classList.add('on');let f=false,q=false;
 const grid=Array.from({length:196},()=>'<i class="'+(Math.random()>.5?'':'w')+'"></i>').join('');
 b.innerHTML='<h4 style="margin:0">Verificação do titular</h4><p class="step">Transferências estão bloqueadas. Confirme as duas etapas.</p><div class="step">1 · Biometria (toque)</div><div class="fp" id="fp">☝</div><div class="step">2 · QR Code (toque para simular leitura)</div><div class="qr" id="qr">'+grid+'</div><button class="pbtn" id="go" disabled>Desbloquear</button> <button class="pbtn" id="x" style="background:var(--bd)">Cancelar</button>';
 const chk=()=>$('#go').disabled=!(f&&q);
 $('#fp').onclick=()=>{f=true;$('#fp').classList.add('ok');chk()};$('#qr').onclick=()=>{q=true;$('#qr').style.outline='3px solid var(--acc)';chk()};
 $('#x').onclick=()=>m.classList.remove('on');
 $('#go').onclick=()=>{b.innerHTML='<h4 style="margin:0">Transferência (simulada)</h4><p class="step">Nenhum banco real está conectado. Isto é só a interface.</p><input class="t" placeholder="Chave Pix ou conta"><input class="t" inputmode="decimal" placeholder="Valor em R$"><button class="pbtn" id="ok">Confirmar</button> <button class="pbtn" id="x2" style="background:var(--bd)">Fechar</button>';$('#x2').onclick=()=>m.classList.remove('on');$('#ok').onclick=()=>{m.classList.remove('on');stream('Simulação concluída. Em produção, isso exigiria autorização da API do banco.')}}}
function send(){const v=inp.value.trim();if(!v)return;inp.value='';inp.style.height='';menu.style.display='none';add('msg me',v);
 if(v[0]==='/')handle(v);else ask(v)}
inp.addEventListener('input',()=>{inp.style.height='auto';inp.style.height=inp.scrollHeight+'px';const v=inp.value;
 if(v[0]==='/'&&!v.includes(' ')){const r=CMDS.filter(c=>c[0].startsWith(v));menu.innerHTML=r.map(c=>'<button data-c="'+c[0]+'"><b>'+c[0]+'</b><small>'+c[2]+'</small></button>').join('');menu.style.display=r.length?'block':'none';menu.querySelectorAll('button').forEach(b=>b.onclick=()=>{inp.value=b.dataset.c+' ';inp.focus();menu.style.display='none'})}else menu.style.display='none'});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});
$('#send').onclick=send;$('#theme').onclick=()=>{const d=document.documentElement;d.dataset.theme=(d.dataset.theme||'dark')==='dark'?'light':'dark'};
$('#mic').onclick=()=>stream('A entrada de voz será ativada com o backend.');
boot();

const getTok=()=>{try{return localStorage.getItem('appToken')}catch(e){return null}};
const setTok=v=>{try{v?localStorage.setItem('appToken',v):localStorage.removeItem('appToken')}catch(e){}};
function askToken(){return new Promise(res=>{const m=$('#modal'),b=$('#mbox');m.classList.add('on');
 b.innerHTML='<h4 style="margin:0">Senha do app</h4><p class="step">Digite a senha (APP_ACCESS_TOKEN). Ela fica salva só neste aparelho.</p><input class="t" id="tk" type="password" autocomplete="off" placeholder="Senha"><button class="pbtn" id="tko">Salvar</button> <button class="pbtn" id="tkx" style="background:var(--bd)">Cancelar</button>';
 $('#tko').onclick=()=>{const v=$('#tk').value.trim();if(!v)return;setTok(v);m.classList.remove('on');res(v)};
 $('#tkx').onclick=()=>{m.classList.remove('on');res(null)}})}
// efeito de digitação: revela o texto recebido aos poucos
function typer(d){let buf='',n=0,done=false;const t=setInterval(()=>{if(n<buf.length){n+=Math.max(2,Math.ceil((buf.length-n)/25));d.textContent=buf.slice(0,n);feed.scrollTop=feed.scrollHeight}else if(done)clearInterval(t)},30);return{push:s=>{buf+=s},end:()=>{done=true}}}
async function ask(text){
 let token=getTok();if(!token){token=await askToken();if(!token){stream('Sem a senha não consigo falar com o servidor. Use /token para informar.');return}}
 const d=add('msg ai');d.textContent='…';
 try{
  const r=await fetch(API_URL+'/chat',{method:'POST',headers:{'Content-Type':'application/json','x-app-token':token},body:JSON.stringify({message:text,history:chatHistory.slice(-12)})});
  if(!r.ok){const raw=await r.text();let m=raw;try{m=JSON.parse(raw).error}catch(e){}
   if(r.status===401){setTok(null);m='Senha incorreta. Use /token para informar de novo.'}
   d.textContent=m||('Erro '+r.status+' no servidor.');return}
  const rd=r.body.getReader(),dec=new TextDecoder(),ty=typer(d);let full='';d.textContent='';
  for(;;){const{done,value}=await rd.read();if(done)break;const s=dec.decode(value,{stream:true});full+=s;ty.push(s)}
  ty.end();
  if(full)chatHistory.push({role:'user',text},{role:'model',text:full});
 }catch(e){d.textContent='Não consegui falar com o servidor. Confira se o backend está rodando em '+API_URL+'.'}}

// PWA: service worker + botão "Instalar app"
let ev=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('#install').style.display='block'});
$('#install').onclick=async()=>{if(!ev)return;ev.prompt();await ev.userChoice;ev=null;$('#install').style.display='none'};
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

// Anexo: envia PDF/TXT/MD para o backend guardar na biblioteca
$('#att').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 let token=getTok();if(!token){token=await askToken();if(!token)return}
 const d=add('msg ai');d.textContent='Enviando e lendo "'+f.name+'"… livros grandes podem levar alguns minutos.';
 try{
  const fd=new FormData();fd.append('file',f);
  const r=await fetch(API_URL+'/upload',{method:'POST',headers:{'x-app-token':token},body:fd});
  let j={};try{j=await r.json()}catch(_){}
  if(r.status===401)setTok(null);
  d.textContent=r.ok?'Pronto! "'+j.source+'" foi guardado em '+j.chunks+' partes. Pode perguntar sobre ele.':(j.error||'Erro '+r.status+' ao enviar o arquivo.');
 }catch(err){d.textContent='Não consegui enviar. Confira se o backend está rodando em '+API_URL+'.'}};
