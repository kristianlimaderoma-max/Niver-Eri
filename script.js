/* =========================================================
   ✏️  EDITE SÓ AQUI
   ========================================================= */
const CONFIG = {
  // Data e hora em que o enigma aparece (ano, mês, dia, hora, minuto) — horário do computador dele
  quando: new Date(2026, 11, 1, 12, 0, 0),   // ← mês começa em 0: 0=jan ... 11=dez

  tituloEspera: "Olá Morceguinho",
  subEspera: "Você já foi um Einherjar nos salões de Odin. Mas esse ano quero te levar a um lugar que você conhece mais do que bem.",

  tituloEnigma: "Capítulo novo",
  dica: "A escuridão traz verdades que a luz escolhe esconder.",   // aparece na tela estourada e some quando o enigma surge
  brilhoInicial: 95,   // 0 a 100: onde o slider começa (alto = tela estourada, enigma escondido)
  // Enigma provisório — troque quando decidir o definitivo
  enigma: "Ratos correm onde os pés não querem pisar. Um fio fino tenta manter o equilíbrio acima da lama, mas o chão sempre chama de volta. Quando a sujeira cobre tudo e a luz se recusa a ficar, o que desperta nas sombras para caçar no escuro sem precisar de teia?",

  // Respostas aceitas (maiúsculas, acentos, espaços e pontuação não importam)
  respostas: ["morcegos", "morcego", "donnie darcie", "spider bat"],

  tituloPremio: "Feliz aniversário!",
  mensagem:     "Espero que tenha dado muito bom no seu TCC para que você possa aproveitar meu presente.",
  chave:        "6HD2I-C0ZMR-A6K0N",           // ← coloque a chave da Steam aqui
  comoResgatar: "Na Steam: Jogos → Ativar um produto na Steam → cole a chave."
};
/* ========================================================= */

const $ = id => document.getElementById(id);
const normaliza = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const aceitas = CONFIG.respostas.map(normaliza);
/* MODOS DE TESTE (coloque no fim do endereço e aperte F5):
     #teste  → pula a contagem e vai direto para o enigma
     #em10   → a contagem dura só 10 segundos (troque o 10 por outro número)
   Nos dois modos a página ignora o "já resolvido" guardado, então dá para repetir quantas vezes quiser. */
const marcaTempo = (location.search + location.hash).match(/em(\d+)/);
if (marcaTempo) CONFIG.quando = new Date(Date.now() + Number(marcaTempo[1]) * 1000);
const pulaEspera = /teste/.test(location.search + location.hash);
const modoTeste = pulaEspera || !!marcaTempo;
const CHAVE_STORAGE = "presente-resolvido";

$("titulo-espera").textContent = CONFIG.tituloEspera;
$("sub-espera").textContent = CONFIG.subEspera;
$("titulo-enigma").textContent = CONFIG.tituloEnigma;
$("texto-enigma").textContent = CONFIG.enigma;
$("dica").textContent = CONFIG.dica;
$("titulo-premio").textContent = CONFIG.tituloPremio;
$("msg-premio").textContent = CONFIG.mensagem;
$("chave").textContent = CONFIG.chave;
$("como").textContent = CONFIG.comoResgatar;

function aplicaBrilho(){
  const v = Number($("claridade").value);
  // acima de ~70 a tela fica toda estourada; abaixo de ~28 o enigma está totalmente legível
  const o = Math.min(1, Math.max(0, (v - 28) / 42));
  $("ofuscar").style.opacity = o;
  $("dica").style.opacity = Math.max(0, (o - 0.5) * 2);   // a dica some antes do enigma aparecer
}
function mostra(id){
  document.querySelectorAll(".fase").forEach(f => f.classList.toggle("ativa", f.id === id));
  const noEnigma = id === "enigma";
  $("ofuscar").hidden = !noEnigma;
  $("brilho").hidden = !noEnigma;
  $("dica").hidden = !noEnigma;
  document.body.classList.toggle("com-brilho", noEnigma);
  if (noEnigma){ $("claridade").value = CONFIG.brilhoInicial; aplicaBrilho(); }
}
function jaResolvido(){ try{ return localStorage.getItem(CHAVE_STORAGE) === "1"; }catch(e){ return false; } }
function marcaResolvido(){ try{ localStorage.setItem(CHAVE_STORAGE,"1"); }catch(e){} }

let timer = null;
function tick(){
  if (jaResolvido() && !modoTeste){ clearInterval(timer); return mostra("premio"); }
  const falta = CONFIG.quando.getTime() - Date.now();
  if (falta <= 0 || pulaEspera){
    clearInterval(timer);
    if (!$("premio").classList.contains("ativa")) { mostra("enigma"); $("claridade").focus(); }
    return;
  }
  const seg = Math.floor(falta/1000);
  $("d").textContent = Math.floor(seg/86400);
  $("h").textContent = String(Math.floor(seg%86400/3600)).padStart(2,"0");
  $("m").textContent = String(Math.floor(seg%3600/60)).padStart(2,"0");
  $("s").textContent = String(seg%60).padStart(2,"0");
}

function responder(){
  const v = normaliza($("resposta").value);
  if (!v) return;
  if (aceitas.includes(v)){
    marcaResolvido();
    mostra("premio");
  } else {
    $("erro").textContent = "Não foi isso. Pense mais um pouco.";
    const c = $("resposta"); c.classList.remove("tremer"); void c.offsetWidth; c.classList.add("tremer");
  }
}
$("enviar").addEventListener("click", responder);
$("resposta").addEventListener("keydown", e => { if (e.key === "Enter") responder(); });
$("copiar").addEventListener("click", async () => {
  try{ await navigator.clipboard.writeText(CONFIG.chave); $("copiar").textContent = "Copiada!"; }
  catch(e){ const r=document.createRange(); r.selectNodeContents($("chave")); const s=getSelection(); s.removeAllRanges(); s.addRange(r); $("copiar").textContent="Selecionada — use Ctrl+C"; }
});

$("claridade").addEventListener("input", aplicaBrilho);
tick(); timer = setInterval(tick, 1000);
