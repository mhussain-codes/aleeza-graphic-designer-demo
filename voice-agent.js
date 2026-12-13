// Aleeza AI v14 mode separation: Chat silent text only, Voice voice only.
// Aleeza Voice Agent v11 clean UX + Bolna-level prosody — browser demo, no API key in frontend.
// v10: best-voice ranking per language/gender, clause chunking, breathing
// pauses, pitch/rate micro-variation, emphasis, caption sync, latency filler.
// Principles (ChatGPT Voice / ElevenLabs / Vapi / Retell / Hume research):
// low latency feel, clear turn-taking, barge-in, visible states, captions,
// conversation memory, graceful error recovery, confirm before action.
(function(){
"use strict";
const $=id=>document.getElementById(id);
const style=document.createElement("style");
style.textContent=`
.orbWrap{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 14px 4px}
.orb{width:74px;height:74px;border-radius:50%;border:3px solid var(--ink,#191410);background:radial-gradient(circle at 35% 30%,#eaffb0,#c8f169 55%,#8fd14f);transition:transform .25s,box-shadow .25s;cursor:pointer}
.orb.listening{animation:orbPulse 1.1s ease-in-out infinite;box-shadow:0 0 0 10px rgba(200,241,105,.35)}
.orb.thinking{background:radial-gradient(circle at 35% 30%,#ffe9b0,#ffb03a 60%,#ff5c39)}
.orb.speaking{animation:orbTalk .45s ease-in-out infinite alternate;box-shadow:0 0 0 12px rgba(255,92,57,.28)}
@keyframes orbPulse{50%{transform:scale(1.12)}}
@keyframes orbTalk{from{transform:scale(1)}to{transform:scale(1.09)}}
@media (prefers-reduced-motion:reduce){.orb{animation:none!important}}
.stateLbl{font-weight:800;font-size:.92rem}
.caption{min-height:1.4em;text-align:center;font-size:.95rem;opacity:.85;padding:0 16px}
.speedRow{display:flex;gap:8px;align-items:center;padding:0 14px 8px;font-size:.9rem}
.speedRow select{padding:6px;border-radius:10px}
/* v13 clean AI: kam cheezain, saaf panel */
.speedRow{display:none!important}
.voiceRow{padding-top:8px!important}
.chatLog{gap:8px!important}
.msg{box-shadow:none!important}
.caption:empty{display:none}
#chatChips .chip{padding:7px 11px;font-size:13px}
/* v12 side AI button, no center pill, no spinning */
#aiFab{position:fixed;right:16px;bottom:86px;z-index:70;width:58px;height:58px;border-radius:50%;
 display:grid;place-items:center;background:var(--violet,#7c5cff);color:#fff;border:2px solid var(--line,#191410);
 box-shadow:4px 4px 0 var(--ink,#191410);font-size:24px;cursor:pointer;padding:0}
#aiFab .talkPillText,#aiFab .waveRibbons,#aiFab .pillX{display:none!important}
.micOrb{display:grid;place-items:center}
.orb::before{content:none!important}
@media(max-width:700px){#aiFab{right:12px;bottom:82px}}
/* v11: close hamesha nazar aaye, panel screen se bahar na jaye, mobile saaf */
.sideTools{z-index:76!important;pointer-events:none}.sideTools>*{pointer-events:auto}
.pop{position:fixed!important;right:16px;bottom:92px;z-index:75;width:min(390px,calc(100vw - 24px));
 max-height:calc(100dvh - 112px);overflow:hidden}
.pop.open{display:flex!important;flex-direction:column}
.popHead{position:sticky;top:0;z-index:3;flex:0 0 auto;gap:8px;padding:10px 12px 10px 18px}
.popHead>span{margin-right:auto}
.popBtn{min-width:48px;min-height:48px;border:2px solid rgba(255,255,255,.85)!important;border-radius:14px;
 background:rgba(255,255,255,.16)!important;color:#fff;font:inherit;font-weight:900;cursor:pointer;padding:0 12px}
.popBtn.closeBtn{background:#fff!important;color:#171310!important;white-space:nowrap;font-size:14px}
.popBtn:active{transform:scale(.96)}
.chatLog{flex:1 1 auto;min-height:70px;max-height:none!important;overscroll-behavior:contain}
.talkWrap,.voiceRow,.speedRow,.chatRow,.chips{flex:0 0 auto}
#popBackdrop{position:fixed;inset:0;background:rgba(23,19,16,.38);z-index:74;display:none}
#popBackdrop.open{display:block}
#stickyOrder{position:fixed;left:16px;bottom:18px;z-index:69;border:2px solid var(--line,#191410);
 background:var(--lime,#c8f169);color:var(--ink,#191410);border-radius:999px;padding:14px 18px;
 font:inherit;font-weight:900;cursor:pointer;box-shadow:4px 4px 0 var(--ink,#191410)}
#waFab{position:fixed;right:16px;bottom:18px;z-index:69}
#aiFab .pillX{margin-left:2px;width:34px;height:34px;flex:0 0 34px;border-radius:50%;display:grid;place-items:center;
 background:#efe4d2;font-weight:900;font-size:17px}
#aiFab.pillHidden{display:none!important}
.paySteps{margin-top:14px;border:2px dashed #c9b995;border-radius:14px;padding:12px 14px;background:#fff}
.paySteps ol{margin:8px 0 0;padding-left:20px;line-height:1.65;color:var(--mut,#6d6154);font-weight:650}
.guideGlow{outline:4px solid var(--coral,#ff5c39)!important;outline-offset:6px;border-radius:24px;
 transition:outline-color .3s}
body{padding-bottom:86px}
@media(max-width:700px){
 .pop{left:10px;right:10px;bottom:82px;width:auto;max-height:calc(100dvh - 96px);border-radius:22px}
 .orbWrap{padding:8px 12px 0}.orb{width:54px;height:54px}.talkWrap{padding:8px 12px 2px}
 .talkBtn{padding:12px}.chatLog{padding:10px}.voiceRow,.speedRow{padding-left:12px;padding-right:12px}
 #stickyOrder{left:10px;bottom:12px;padding:13px 14px;font-size:14px}
 
 #aiFab .talkPillText small{display:none}#aiFab .micOrb{width:40px;height:40px;flex-basis:40px}
 #waFab{right:12px;bottom:14px;width:58px;height:58px;padding:0;border-radius:50%;display:grid;place-items:center}#waFab span{display:none}
 .hero{padding-top:38px}.stats{display:none}.scrubRow{margin-top:18px}
 footer{padding-bottom:96px}
}
@media(max-width:430px){#stickyOrder{font-size:13px;padding:12px 11px}
 }
/* v15: panel height fix — 2-3 messages ke baad aadha na ho, input pinned */
#aiPop{height:min(640px,calc(100dvh - 112px))!important;max-height:calc(100dvh - 112px)!important}
#aiPop .aiTabs{flex:0 0 auto}
#chatPane{display:flex;flex-direction:column;flex:1 1 auto;min-height:0}
#chatPane[hidden]{display:none!important}
#chatLog{flex:1 1 auto;min-height:0!important;overflow-y:auto;scrollbar-gutter:stable}
#chatChips{flex:0 0 auto}
#chatPane .chatRow{flex:0 0 auto;background:var(--card,#fffdf7);position:relative;z-index:2}
#voicePane{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;overflow-y:auto}
#voicePane[hidden]{display:none!important}
@media(max-width:700px){#aiPop{height:min(620px,calc(100dvh - 96px))!important;max-height:calc(100dvh - 96px)!important}}
/* Mic level meter: 1-2-3-full bars */
.micMeter{display:flex;align-items:flex-end;justify-content:center;gap:5px;height:34px;margin:6px auto 2px}
.micMeter .bar{width:5px;flex:none;border-radius:4px;background:#ddd3bd;border:1.5px solid var(--line,#191410);transition:background .08s,height .08s}
.micMeter .bar:nth-child(1){height:9px}.micMeter .bar:nth-child(2){height:16px}
.micMeter .bar:nth-child(3){height:23px}.micMeter .bar:nth-child(4){height:30px}
.micMeter .bar.on{background:var(--lime,#c8f169)}
.micMeter .bar.on.hot{background:#ff5c39}
#voiceState{display:none!important}
.micLbl{text-align:center;font-size:12px;font-weight:800;color:var(--mut,#6d6154);min-height:1.2em}
`;
document.head.append(style);

// --- UI injection ---
const talkWrap=document.querySelector(".talkWrap");
const orbWrap=document.createElement("div");orbWrap.className="orbWrap";
orbWrap.innerHTML='<button class="orb" id="orb" type="button" aria-label="Voice agent"></button>'+
 '<div class="stateLbl" id="stateLbl" role="status">Baat karne ke liye dabao</div>'+
  '<div class="micMeter" id="micMeter" aria-hidden="true">'+'<span class="bar"></span>'.repeat(24)+'</div>'+
 '<div class="micLbl" id="micLbl">Mic band hai</div>'+
 '<div class="caption" id="caption" aria-live="polite"></div>';
talkWrap.prepend(orbWrap);
const speedRow=document.createElement("div");speedRow.className="speedRow";
speedRow.innerHTML='<label for="speedSel" style="margin:0">Speed</label>'+
 '<select id="speedSel"><option value="0.88">Aahista</option><option value="0.97" selected>Natural</option><option value="1.08">Tez</option></select>'+
 '<span class="hint">Bolte hue beech mein bol sakte ho, main ruk jaungi</span>';
document.querySelector(".voiceRow").after(speedRow);
$("speedSel").value=localStorage.getItem("aleeza_speed")||"0.97";
$("speedSel").onchange=e=>localStorage.setItem("aleeza_speed",e.target.value);
// Bolna-level floating talk pill: one tap = open + talk, any language.
const aiFab=$("aiFab");
aiFab.innerHTML='<span class="micOrb" aria-hidden="true">✦</span>';

aiFab.setAttribute("aria-label","AI assistant kholo, chat ya voice");aiFab.title="AI Assistant";
// v11 obvious close/minimize, backdrop, sticky order, pill dismiss
const backdrop=document.createElement("div");backdrop.id="popBackdrop";backdrop.setAttribute("aria-hidden","true");
document.body.append(backdrop);
const stickyOrder=document.createElement("button");stickyOrder.id="stickyOrder";stickyOrder.type="button";
stickyOrder.textContent="Order karo →";stickyOrder.setAttribute("aria-label","Booking par jao");
document.body.append(stickyOrder);
stickyOrder.onclick=()=>{closePops();document.getElementById("book").scrollIntoView({behavior:"smooth"});
 setTimeout(()=>document.getElementById("fService").focus({preventScroll:true}),650)};
document.querySelectorAll(".pop").forEach(pop=>{
 const head=pop.querySelector(".popHead");if(!head)return;
 const old=head.querySelector("[data-close]");if(old)old.remove();
 const min=document.createElement("button");min.type="button";min.className="popBtn";min.textContent="−";
 min.setAttribute("aria-label","Chhota karo");min.title="Chhota karo";
 const close=document.createElement("button");close.type="button";close.className="popBtn closeBtn";
 close.textContent="Band karo ×";close.setAttribute("aria-label","Band karo");
 min.onclick=()=>minimizePop(pop.id);close.onclick=()=>closePops();
 head.append(min,close);
 pop.setAttribute("aria-modal","false");
});
const pillX=document.createElement("span");pillX.className="pillX";pillX.textContent="×";
pillX.setAttribute("aria-hidden","true");pillX.title="Pill chhupao";aiFab.append(pillX);
let popHistory=false,popClosing=false;
function openPop(id){
 document.querySelectorAll(".pop").forEach(p=>p.classList.toggle("open",p.id===id));
 backdrop.classList.add("open");aiFab.classList.remove("pillHidden");
 if(!popHistory){try{history.pushState({aleezaPop:id},"",location.href);popHistory=true}catch(e){}}
 const c=document.querySelector("#"+id+" .closeBtn");if(c)c.focus({preventScroll:true});
}
function closePops(fromBack){
 const wasOpen=!!document.querySelector(".pop.open");
 document.querySelectorAll(".pop").forEach(p=>p.classList.remove("open"));
 backdrop.classList.remove("open");
 if(typeof stopAgent==="function")stopAgent();
 if(wasOpen&&popHistory&&!fromBack&&!popClosing){popClosing=true;history.back();
  setTimeout(()=>{popClosing=false},350)}
 if(fromBack)popHistory=false;
}
function minimizePop(id){
 document.getElementById(id)?.classList.remove("open");backdrop.classList.remove("open");
 if(popHistory){popClosing=true;history.back();setTimeout(()=>{popClosing=false},350)}
 const title=document.getElementById("talkPillTitle");
 if(title&&id==="aiPop")title.textContent="Baat jaari rakho";
 aiFab.focus({preventScroll:true});
}
backdrop.onclick=()=>closePops();
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&document.querySelector(".pop.open")){e.preventDefault();closePops()}
});
addEventListener("popstate",()=>{if(document.querySelector(".pop.open"))closePops(true);popHistory=false});
window.__closePops=closePops;window.__openPop=openPop;window.__minimizePop=minimizePop;


// --- State machine ---
let state="idle"; // idle | listening | thinking | speaking
let active=false, rec=null, retries=0, speakToken=0, mode="chat"; // chat | voice, dono alag
const memory={name:"",service:null,phone:"",req:"",step:null,turns:[],lang:localStorage.getItem("aleeza_lang")||"roman"};
function setState(s,label){
  state=s;const orb=$("orb");orb.className="orb"+(s==="idle"?"":" "+s);
  $("stateLbl").textContent=label||({idle:"Baat karne ke liye dabao",listening:"Sun rahi hoon… bolo",
    thinking:"Soch rahi hoon…",speaking:"Bol rahi hoon… beech mein bol sakte ho"})[s];
  document.body.classList.toggle("voice-live",s!=="idle");
  $("aiFab").classList.toggle("live",s!=="idle");
  if(typeof voiceState==="function")voiceState(s==="idle"?"":$("stateLbl").textContent);
}
function caption(t){$("caption").textContent=t||""}

// --- v10 prosody engine: Bolna demo jaisi natural delivery, browser max ---
// Research: Bolna natural is latency + turn-taking + short turns + fillers,
// asal timbre server neural TTS ka hai. Browser mein best voice chunna,
// clause chunks, saans walay pauses aur halki pitch harkat sab se zyada
// farq dalti hai. SSML browser nahi samajhta, punctuation hi prosody hai.
const FEMALE_NAMES=/swara|neerja|aria|jenny|samantha|zira|priya|veena|heera|ananya|kavya|google.*(hindi|हिन्दी|urdu|اردو|us english|uk english.*female)|microsoft.*(swara|neerja|aria|jenny)/i;
const MALE_NAMES=/prabhat|madhur|hemant|ravi|guy|christopher|david|daniel|arjun|google.*(uk english male)|microsoft.*(prabhat|guy|christopher)/i;
function rankVoice(v){
  const want=$("voiceSel").value, lang=memory.lang||"roman";
  const name=v.name||"", vl=(v.lang||"").toLowerCase();let n=0;
  // Language match: urdu script ko ur, roman ko hi/ur (Roman Urdu ki awaz
  // Hindi neural par sab se natural), english ko en.
  if(lang==="ur"){if(vl.startsWith("ur"))n+=70;else if(vl.startsWith("hi"))n+=45;else if(vl.startsWith("en"))n+=10}
  else if(lang==="en"){if(vl==="en-us")n+=60;else if(vl.startsWith("en-gb"))n+=50;else if(vl.startsWith("en"))n+=40}
  else{if(vl.startsWith("ur"))n+=65;else if(vl.startsWith("hi"))n+=60;else if(vl==="en-in")n+=35;else if(vl.startsWith("en"))n+=15}
  // Neural/natural engines robotic local voices se bohat behtar.
  if(/natural|neural/i.test(name))n+=35;
  if(/google/i.test(name))n+=22;
  if(/microsoft/i.test(name))n+=18;
  if(/siri|premium|enhanced/i.test(name))n+=25;
  if(!v.localService)n+=8; // network neural aksar behtar
  if(/espeak|compact|eloquence|novelty|whisper|zarvox|trinoids|bad news|good news|bells|boing|bubbles|cellos|organ|superstar/i.test(name))n-=80;
  if(want==="female"){if(FEMALE_NAMES.test(name))n+=40;if(MALE_NAMES.test(name))n-=40}
  if(want==="male"){if(MALE_NAMES.test(name))n+=40;if(FEMALE_NAMES.test(name))n-=40}
  if(v.default)n+=3;
  return n;
}
function bestVoice(){
  if(!("speechSynthesis" in window))return null;
  const vs=speechSynthesis.getVoices();if(!vs.length)return null;
  return [...vs].sort((a,b)=>rankVoice(b)-rankVoice(a))[0];
}
// Clause chunking: jumla -> clause, har chunk ke baad natural pause (ms).
function prosodyChunks(text){
  const clean=spokenText(text).replace(/\s+/g," ").trim();
  const sentences=clean.split(/(?<=[.!?؟…])\s+/).filter(Boolean);
  const chunks=[];
  for(const s of sentences){
    const isQ=/[?؟]$/.test(s);
    // Commas/semicolons/dashes aur conjunctions par clause todo,
    // lekin bohat chhota tukra aglay se jor do (robotic na lage).
    let clauses=s.split(/(?<=[,;:—–])\s+|\s+(?=(?:lekin|magar|aur phir|phir|but|and then|so)\b)/i).filter(Boolean);
    const merged=[];for(const c of clauses){
      if(merged.length&&merged[merged.length-1].replace(/[,;:—–]$/,"").split(/\s+/).length<3)
        merged[merged.length-1]+=" "+c;else merged.push(c)}
    clauses=merged;
    clauses.forEach((c,ci)=>{
      // Lamba clause lafzon par todo taake Chrome 15s cutoff na mare.
      const words=c.split(/\s+/);let buf=[];
      const flush=last=>{if(!buf.length)return;
        chunks.push({text:buf.join(" "),
          pause:last?(isQ?320:240):(/[,;:]$/.test(buf[buf.length-1])?170:150),
          question:isQ&&last,emphasis:/\d|rupay|transaction|price|delivery/i.test(buf.join(" "))});
        buf=[]};
      for(const w of words){buf.push(w);if(buf.join(" ").length>85)flush(false)}
      flush(ci===clauses.length-1);
    });
  }
  // Har 2 chunks ke baad saans wala pause.
  chunks.forEach((c,i)=>{if(i>0&&i%2===0)c.pause+=90});
  return chunks;
}
// Deterministic halki harkat: har chunk pitch/rate thora badle, jumlay ke
// akhir mein pitch halka neeche (declination), sawal par upar.
function prosodyFor(chunk,i,total){
  const baseRate=parseFloat($("speedSel").value)||0.97;
  const male=$("voiceSel").value==="male";
  const wobble=((i*37)%5-2)/2; // -1..1 deterministic
  let rate=baseRate+wobble*0.018;
  let pitch=(male?0.94:1.02)+wobble*0.014-(total>1?(i/(total-1))*0.03:0);
  if(chunk.emphasis){rate-=0.05;pitch+=0.015} // number/price aahista, saaf
  if(chunk.question)pitch+=0.075; // sawal ki awaz wazeh upar uthe
  if(i===0)pitch+=0.02; // garam shuruaat
  return{rate:Math.min(1.15,Math.max(0.8,rate)),pitch:Math.min(1.2,Math.max(0.8,pitch))};
}
let keepAlive=null;
function speak(text,onDone){
  if(mode!=="voice"){if(onDone)onDone();return} // Chat mein awaz kabhi nahi
  const token=++speakToken;
  if(!("speechSynthesis" in window)||!speakOn){caption(text);setState("idle");if(onDone)onDone();return}
  speechSynthesis.cancel();
  const chunks=prosodyChunks(text);
  const v=bestVoice()||pickVoice();setState("speaking");
  let i=0;
  clearInterval(keepAlive);
  keepAlive=setInterval(()=>{ // Chrome long-utterance cutoff workaround
    if(token!==speakToken){clearInterval(keepAlive);return}
    if(speechSynthesis.speaking&&!speechSynthesis.paused){speechSynthesis.pause();speechSynthesis.resume()}
  },9000);
  const next=()=>{
    if(token!==speakToken){clearInterval(keepAlive);return}
    if(i>=chunks.length){clearInterval(keepAlive);
      caption(text);if(active)listen();else setState("idle");if(onDone)onDone();return}
    const chunk=chunks[i];const p=prosodyFor(chunk,i,chunks.length);i++;
    // Caption sync: jo chunk bol raha hai wahi highlight, baqi halka.
    const cap=$("caption");cap.textContent="";
    chunks.forEach((c,ci)=>{const sp=document.createElement("span");
      sp.textContent=c.text+" ";sp.style.opacity=ci===i-1?"1":"0.45";
      if(ci===i-1)sp.style.fontWeight="800";cap.append(sp)});
    const u=new SpeechSynthesisUtterance(chunk.text);
    try{if(v){u.voice=v;u.lang=v.lang}else u.lang=memory.lang==="en"?"en-US":"ur-PK"}catch(_){u.lang=memory.lang==="en"?"en-US":"ur-PK"}
    u.rate=p.rate;u.pitch=p.pitch;u.volume=1;
    let advanced=false;
    const adv=()=>{if(advanced)return;advanced=true;
      setTimeout(next,chunk.pause)}; // breathing pause
    u.onend=adv;u.onerror=adv;
    speechSynthesis.speak(u);
  };
  next();
}
// --- Mic level meter (getUserMedia analyser, fallback interim pulse) ---
let micStream=null,micCtx=null,micRAF=0,micLevel=0,bargeFrames=0;
function paintMeter(level){
  micLevel=level;
  const bars=document.querySelectorAll("#micMeter .bar");
  const lit=Math.round(Math.min(1,level)*bars.length);
  bars.forEach((b,i)=>{b.classList.toggle("on",i<lit);b.classList.toggle("hot",level>0.75&&i<lit)});
  const lbl=$("micLbl");if(lbl)lbl.textContent=!active?"Mic band hai":
    level<0.02?"Mic on hai, bolo… awaz nahi aa rahi":level<0.12?"Awaz aa rahi hai, thodi si":level<0.35?"Awaz saaf aa rahi hai":"Awaz full aa rahi hai, samajh aa raha hai";
}
async function startMeter(){
  paintMeter(0);
  if(micStream||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return;
  try{
    micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
    micCtx=new (window.AudioContext||window.webkitAudioContext)();
    const src=micCtx.createMediaStreamSource(micStream);
    const an=micCtx.createAnalyser();an.fftSize=512;src.connect(an);
    const data=new Uint8Array(an.frequencyBinCount);
    const tick=()=>{if(!micStream)return;
      an.getByteTimeDomainData(data);
      let sum=0;for(const v of data){const d=(v-128)/128;sum+=d*d}
      const lvl=Math.min(1,Math.sqrt(sum/data.length)*3.2);paintMeter(lvl);
      if(state==="speaking"&&lvl>0.32){if(++bargeFrames>=4){bargeFrames=0;speakToken++;speechSynthesis.cancel();caption("Theek hai, sun rahi hoon…");listen()}}else bargeFrames=0;
      micRAF=requestAnimationFrame(tick)};
    tick();
  }catch(_){/* meter fallback: interim results par pulse hoga */}
}
function stopMeter(){
  cancelAnimationFrame(micRAF);
  if(micStream){micStream.getTracks().forEach(t=>t.stop());micStream=null}
  if(micCtx){micCtx.close().catch(()=>{});micCtx=null}
  paintMeter(0);
}
function meterPulse(){ // analyser na ho to interim lafz par bars jagao
  if(micStream)return;paintMeter(0.22);setTimeout(()=>{if(active&&!micStream)paintMeter(0.05)},350);
}

// --- Speech in ---
let recGen=0,silencePrompts=0;
function stopRec(){recGen++;if(rec){try{rec.onresult=rec.onerror=rec.onend=null;rec.stop()}catch(_){}rec=null}}
function listen(){
  if(!active||mode!=="voice")return;
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){setState("idle");caption("Is browser mein voice nahi hai. Chat tab use karo.");return}
  stopRec();const gen=++recGen;
  setState("listening");
  rec=new SR();
  rec.lang=memory.lang==="en"?"en-US":"ur-PK";
  rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;
  let final="",handled=false;
  rec.onresult=e=>{
    if(gen!==recGen||!active)return;
    meterPulse();
    const t=[...e.results].map(x=>x[0].transcript).join("").trim();
    if(t)caption("\u201c"+t+"\u201d");
    if(e.results[e.results.length-1].isFinal&&t)final=t;
  };
  rec.onerror=e=>{
    if(gen!==recGen||!active||handled)return;
    if(e.error==="not-allowed"||e.error==="service-not-allowed"){
      handled=true;active=false;stopMeter();setTalkUI2();setState("idle");
      caption("Mic ki ijazat nahi mili. Browser settings se mic allow karo, ya Chat tab mein likh do.");return;
    }
    if(e.error==="aborted")return; // apni stopRec ki wajah se, onend sambhalega
    // no-speech / network / audio-capture: khamoshi se dobara suno
  };
  rec.onend=()=>{
    if(gen!==recGen||!active||handled)return;
    if(final){handled=true;retries=0;silencePrompts=0;handleUtterance(final);return}
    if(state!=="listening")return;
    if(++retries<=4){setTimeout(()=>{if(active&&gen===recGen)listen()},350)}
    else{retries=0;
      if(silencePrompts<1){silencePrompts++;
        speak(memory.lang==="en"?"I am here, just say something. For example, how are you, or what is the price?"
          :"Main yahin hoon, bas kuch bolo. Maslan, kaisa ho, ya price kya hai?");}
      else setTimeout(()=>{if(active)listen()},600);
    }
  };
  try{rec.start()}catch(_){setTimeout(()=>{if(active&&gen===recGen)listen()},600)}
}


// --- Bolna principles: matrix-language detection, same-language reply ---
// Urdu script => ur, Roman Urdu function words => roman, else English.
// Borrowed words / numbers / greetings alone never switch (Bolna rules 3a,6).
const ROMAN_WORDS="mera meri mujhe mujhi karna karni karwana karwani chahiye batao bata dein hai hain nahi kab kaise kaisay kitne kitna wala wali chahte dil theek acha haan ji bolo suno naam number video edit design price delivery order booking shukriya assalamualaikum salam".split(" ");
function detectLang(raw){
  const t=(raw||"").trim(); if(!t) return memory.lang||"roman";
  if(/[\u0600-\u06FF]/.test(t)) return "ur";
  const words=t.toLowerCase().replace(/[^a-z\s]/g," ").split(/\s+/).filter(Boolean);
  if(!words.length) return memory.lang||"roman";
  if(/^(hello|hi|hey)$/.test(words[0])) return "en";
  if(/^(salam|assalamualaikum|assalamu)$/.test(words[0])) return "roman";
  const strongRoman="mera meri mujhe mujhi karna karni karwana karwani chahiye batao bata dein hai hain nahi kab kaise kaisay kitne kitna kitni wala wali chahte theek acha haan bolo suno naam shukriya kya mein se ko ka ki ke aur bhi ho hoga milega chahiye".split(" ");
  const strongEn="the a an i you what how much many is are want need please can could my me for to and hello hi thanks thank your this that with from will would do does".split(" ");
  const r=words.filter(w=>strongRoman.includes(w)).length;
  const e=words.filter(w=>strongEn.includes(w)).length;
  if(r>e) return "roman";
  if(e>r) return "en";
  if(words.length<=2) return memory.lang||"roman";
  return memory.lang||"roman";
}
const L={
 roman:{greet:n=>n?`Assalamualaikum, ${n}. Dobara khush aamdeed. Batao, aaj kya karwana hai?`:"Assalamualaikum, khush aamdeed. Main Aleeza ki assistant hoon. Batao, video edit karwani hai, ya design?",
  filler:["Acha, aik second.","Hmm, theek hai.","Ji, samajh gayi."],back:"Hmm, sun rahi hoon…",
  svcAsk:"Kaun si service chahiye? TikTok editing, Reels, poster, logo, ya social pack?",
  nameAsk:s=>`Bohat khoob, ${s.name} select kar li. Price ${money(s.price)} ${s.unit}, delivery ${s.delivery}. Ab apna naam batao.`,
  phoneAsk:n=>`Khush aamdeed, ${n}. Ab apna WhatsApp number bolo, aahista aahista.`,
  reqAsk:"Number mil gaya. Ab batao, video ya design mein kya chahiye?",
  confirm:(s,n,ph)=>`Sab tayyar hai. ${s.name}, naam ${n}, number ${ph}. Form bhar diya hai. Drive link, transaction ID aur screenshot lagana hai. Booking khol doon? Haan ya nahi bolo.`,
  opened:"Booking khul gayi hai. Drive link aur payment details lagao, phir order bhejo.",
  kept:"Theek hai, form bhara hua mehfooz hai. Jab dil chahay mukammal kar lena.",
  thanks:n=>"Bohat shukriya"+(n?", "+n:"")+". Kuch aur chahiye to bas bolo.",
  stop:"Theek hai, baat band karti hoon. Jab chahiye ho, dobara dabana.",
  price:()=>"Bilkul. "+D.services.map(s=>s.name+" "+money(s.price)+" "+s.unit+", delivery "+s.delivery).join(". ")+". Kaun si chahiye?",unknown:"Ye baat main Aleeza se confirm karke bata sakti hoon. Price, delivery ya booking poochh lo, ya WhatsApp par baat kar lo."},
 en:{greet:n=>n?`Hello, ${n}. Welcome back. What would you like today?`:"Hello, welcome. I am Aleeza's assistant. Would you like a video edit, or a design?",
  filler:["Got it, one moment.","Hmm, okay.","Sure, let me check."],back:"Mm-hm, I'm listening…",
  svcAsk:"Which service would you like? TikTok editing, Reels, a poster, a logo, or the social pack?",
  nameAsk:s=>`Great, ${s.name} it is. Price ${money(s.price)} ${s.unit}, delivery ${s.delivery}. May I have your name?`,
  phoneAsk:n=>`Welcome, ${n}. Now please say your WhatsApp number, slowly.`,
  reqAsk:"Got the number. Now tell me, what should the video or design include?",
  confirm:(s,n,ph)=>`All set. ${s.name}, name ${n}, number ${ph}. The form is filled. You just add the Drive link, transaction ID and screenshot. Shall I open the booking? Say yes or no.`,
  opened:"Booking is open. Add the Drive link and payment details, then send the order.",
  kept:"No problem, your filled form is saved. Finish it whenever you like.",
  thanks:n=>"Thank you so much"+(n?", "+n:"")+". Anything else, just say it.",
  stop:"Okay, I'll stop here. Tap again whenever you need me.",
  price:()=>"Sure. "+D.services.map(s=>s.name+" "+money(s.price)+" "+s.unit+", delivery "+s.delivery).join(". ")+". Which one would you like?",
  unknown:"I can confirm that with Aleeza. Ask me about price, delivery or booking, or chat on WhatsApp."},
 ur:{greet:n=>n?`السلام علیکم، ${n}۔ دوبارہ خوش آمدید۔ بتائیے، آج کیا کروانا ہے؟`:"السلام علیکم، خوش آمدید۔ میں علیزہ کی اسسٹنٹ ہوں۔ بتائیے، ویڈیو ایڈٹ کروانی ہے یا ڈیزائن؟",
  filler:["اچھا، ایک سیکنڈ۔","ہمم، ٹھیک ہے۔","جی، سمجھ گئی۔"],back:"ہمم، سن رہی ہوں…",
  svcAsk:"کون سی سروس چاہیے؟ ٹک ٹاک ایڈیٹنگ، ریلز، پوسٹر، لوگو، یا سوشل پیک؟",
  nameAsk:s=>`بہت خوب، ${s.name} منتخب کر لی۔ قیمت ${money(s.price)}، ڈیلیوری ${s.delivery}۔ اب اپنا نام بتائیے۔`,
  phoneAsk:n=>`خوش آمدید، ${n}۔ اب اپنا واٹس ایپ نمبر بتائیے، آہستہ آہستہ۔`,
  reqAsk:"نمبر مل گیا۔ اب بتائیے، ویڈیو یا ڈیزائن میں کیا چاہیے؟",
  confirm:(s,n,ph)=>`سب تیار ہے۔ ${s.name}، نام ${n}، نمبر ${ph}۔ فارم بھر دیا ہے۔ ڈرائیو لنک، ٹرانزیکشن آئی ڈی اور اسکرین شاٹ لگانا ہے۔ بکنگ کھول دوں؟ ہاں یا نہیں کہیے۔`,
  opened:"بکنگ کھل گئی ہے۔ ڈرائیو لنک اور ادائیگی کی تفصیل لگا کر آرڈر بھیج دیں۔",
  kept:"ٹھیک ہے، بھرا ہوا فارم محفوظ ہے۔ جب چاہیں مکمل کر لیجیے۔",
  thanks:n=>"بہت شکریہ"+(n?"، "+n:"")+"۔ کچھ اور چاہیے تو بس کہیے۔",
  stop:"ٹھیک ہے، بات بند کرتی ہوں۔ جب چاہیے ہو، دوبارہ دبائیے۔",
  price:()=>"جی ضرور۔ "+D.services.map(s=>s.name+" "+money(s.price)+"، ڈیلیوری "+s.delivery).join("۔ ")+"۔ کون سی چاہیے؟",
  unknown:"یہ بات میں علیزہ سے تصدیق کر کے بتا سکتی ہوں۔ قیمت، ڈیلیوری یا بکنگ پوچھ لیجیے، یا واٹس ایپ پر بات کر لیجیے۔"}
};
const T=()=>L[memory.lang||"roman"];
let fillerIdx=0;


function guideTo(id,label){
 minimizePop("aiPop");
 const target=document.getElementById(id);if(!target)return label;
 setTimeout(()=>{target.scrollIntoView({behavior:"smooth",block:"start"});
  target.classList.add("guideGlow");setTimeout(()=>target.classList.remove("guideGlow"),2600);
  if(typeof toast==="function")toast(label)},80);
 return label;
}

// --- Friendly gapshap: dost jaisi baat, service par zabardasti nahi ---
let gossipIdx=0;
const pick2=a=>a[gossipIdx++%a.length];
function gossipReply(q){
  const lang=memory.lang;
  const pick=a=>a[gossipIdx++%a.length];
  if(/kaisa ho|kaisi ho|kisa ho|kisi ho|kese ho|kya haal|haal kaisa|how are you|kaise ho|کیسے ہو|کیا حال/.test(q))
    return lang==="en"?pick(["I am great, thank you for asking. How are you doing today?","All good here. Tell me, how is your day going?"])
      :lang==="ur"?"میں بالکل ٹھیک ہوں، پوچھنے کا شکریہ۔ آپ سنائیے، آپ کا دن کیسا جا رہا ہے؟"
      :pick(["Main bilkul theek hoon, poochhne ka shukriya. Tum sunao, tumhara din kaisa ja raha hai?",
             "Main mazay mein hoon. Tum batao, aaj kal kya chal raha hai?"]);
  if(/^(theek|acha|bohat acha|mazay|fit|fine|good|great|alhamdulillah|الحمد)/.test(q))
    return lang==="en"?"Lovely to hear that. So, what shall we do today, a video edit or a design?"
      :lang==="ur"?"یہ سن کر خوشی ہوئی۔ تو بتائیے، آج ویڈیو ایڈٹ ہو یا ڈیزائن؟"
      :"Ye sun kar khushi hui. To batao, aaj video edit ho ya design?";
  if(/bore|boring|akela|udaas|sad|thak gaya|thaki/.test(q))
    return lang==="en"?"Oh no, let us fix that. Tell me what happened, or shall I share a quick TikTok tip to cheer you up?"
      :"Arre, ye to theek karna parega. Batao kya hua, ya main aik mazay ki TikTok tip dun?";
  if(/joke|latifa|hansa|funny/.test(q))
    return lang==="en"?"Why did the editor break up with the timeline? Too many cuts. Okay, my jokes need editing too. What else?"
      :"Editor ne timeline se rishta kyun toda? Bohat zyada cuts thay. Haan, mere jokes ko bhi editing chahiye. Aur batao?";
  if(/chai|coffee|khana|bhook/.test(q))
    return lang==="en"?"Chai sounds perfect. I will keep you company while you sip. What are we making today?"
      :"Chai ka to jawab nahi. Tum chai piyo, main saath gap lagati hoon. Aaj kya banwana hai?";
  if(/tumhara naam|your name|naam kya|تمہارا نام/.test(q))
    return lang==="en"?"I am Aleeza's assistant. I help with prices, booking and a little friendly chat too. What is your name?"
      :lang==="ur"?"میں علیزہ کی اسسٹنٹ ہوں۔ قیمت، بکنگ اور تھوڑی گپ شپ، سب میں مدد کرتی ہوں۔ آپ کا نام کیا ہے؟"
      :"Main Aleeza ki assistant hoon. Price, booking aur thodi gapshap, sab mein madad karti hoon. Tumhara naam kya hai?";
  if(/dost|friend|gap|baat karo|baat karte/.test(q))
    return lang==="en"?"Of course, I am right here. Tell me something about your day."
      :"Bilkul, main yahin hoon dost ki tarah. Apne din ki koi baat sunao.";
  if(/mausam|weather|garmi|sardi|barish/.test(q))
    return lang==="en"?"I cannot feel the weather, but I hope it is kind where you are. Is it hot or pleasant today?"
      :"Mausam main mehsoos to nahi kar sakti, lekin umeed hai tumhari taraf acha hoga. Garmi hai ya suhana hai?";
  if(/tiktok.*(grow|viral|views|followers)|viral kaise|views kaise/.test(q))
    return lang==="en"?"First two seconds decide everything. Start with the result, add captions, and keep cuts tight. Aleeza edits exactly like that."
      :"Pehle do second sab kuch hain. Nateeja pehle dikhao, captions lagao, cuts tez rakho. Aleeza bilkul aisi hi edit karti hai.";
  if(/seekhna|seekho|learn edit|editing seekh/.test(q))
    return lang==="en"?"Start with CapCut, practice hooks and captions daily. And if you want it done for you, Aleeza is here."
      :"CapCut se shuru karo, roz hook aur captions ki practice karo. Aur karwana ho to Aleeza hazir hai.";
  if(/pasand|love you|pyari|achi ho|cute/.test(q))
    return lang==="en"?"That is sweet, thank you. You made my day. Now, what can I do for you?"
      :"Bohat pyari baat ki, shukriya. Din ban gaya. Ab batao, tumhare liye kya karun?";
  if(/bye|allah hafiz|khuda hafiz|ja raha|ja rahi|goodbye|اللہ حافظ/.test(q))
    return lang==="en"?"Goodbye, take care. Come back whenever you need an edit or a design."
      :lang==="ur"?"اللہ حافظ، اپنا خیال رکھیے گا۔ جب ایڈٹ یا ڈیزائن چاہیے ہو، آ جائیے گا۔"
      :"Allah hafiz, apna khayal rakhna. Jab edit ya design chahiye ho, aa jana.";
  if(/samajh nahi|dobara bolo|repeat|phir se/.test(q))
    return lang==="en"?"No problem. I can tell prices, explain booking, or just chat. What would you like?"
      :"Koi baat nahi. Main price bata sakti hoon, booking samjha sakti hoon, ya gap laga sakti hoon. Kya dil hai?";
  if(/^(haan|han|ji|ok|okay|acha|theek hai|hmm|yes|جی|ہاں)[.!]?$/.test(q))
    return lang==="en"?"Perfect. What next, price, booking, or just a chat?"
      :lang==="ur"?"بہت خوب۔ آگے کیا ہو، قیمت، بکنگ، یا بس گپ شپ؟"
      :"Bohat khoob. Aagay kya ho, price, booking, ya bas gapshap?";
  return null;
}

// --- Brain: memory + booking flow + FAQ ---
function findService(q){
  const map=[["tiktok","tiktok-edit"],["tik tok","tiktok-edit"],["reel","reels-edit"],["short","reels-edit"],
    ["poster","poster"],["thumbnail","poster"],["logo","logo"],["social","social-pack"],["pack","social-pack"],["custom","custom"]];
  for(const [k,id] of map)if(q.includes(k))return D.services.find(s=>s.id===id);
  return D.services.find(s=>s.name.toLowerCase().split(" ").some(w=>w.length>3&&q.includes(w)));
}
function fillForm(){
  if(memory.service)$("fService").value=memory.service.id;
  if(memory.name)$("fName").value=memory.name;
  if(memory.phone)$("fPhone").value=memory.phone;
  if(memory.req)$("fReq").value=memory.req;
  if(typeof summary==="function")summary();
}
function faqReply(q){
  const lang=memory.lang;
  const svc=D.services.map(s=>s.name+" "+money(s.price)+" "+s.unit+", delivery "+s.delivery).join(lang==="ur"?"۔ ":". ");
  if(/deliver|kitne din|time|kab mile|delivery time|ڈیلیوری/.test(q))
    return lang==="en"?"TikTok and Reels take 1 to 2 days. A poster takes 1 day, a logo 2 to 3 days, and the social pack 3 to 4 days."
      :lang==="ur"?"ٹک ٹاک اور ریلز عام طور پر 1 سے 2 دن میں تیار ہو جاتی ہیں۔ پوسٹر 1 دن، لوگو 2 سے 3 دن، اور سوشل پیک 3 سے 4 دن لگتا ہے۔"
      :"TikTok aur Reels aam tor par 1 se 2 din mein tayyar ho jati hain. Poster 1 din, logo 2 se 3 din, aur social pack 3 se 4 din lagta hai.";
  if(/trx|payment|pay|jazzcash|easypaisa|bank|ادائیگی/.test(q))
    return lang==="en"?"After payment, add the transaction ID and the original screenshot in the booking form. Aleeza will verify it. The same screenshot cannot be used again."
      :lang==="ur"?"ادائیگی کے بعد بکنگ فارم میں ٹرانزیکشن آئی ڈی اور اصل اسکرین شاٹ لگائیے۔ علیزہ تصدیق کرے گی۔ وہی اسکرین شاٹ دوبارہ استعمال نہیں ہو سکتا۔"
      :"Payment ke baad booking form mein transaction ID aur asal screenshot lagana hai. Phir Aleeza payment verify karegi. Wahi screenshot dobara use nahi ho sakta.";
  if(/drive|raw|upload|link|ویڈیو بھیج/.test(q))
    return lang==="en"?"Put the raw video on Google Drive, set sharing to anyone with the link, then paste the Drive link in the booking form. You can also add a reference video link."
      :lang==="ur"?"خام ویڈیو گوگل ڈرائیو پر رکھیں، شیئرنگ لنک والے ہر شخص کے لیے کھولیں، پھر بکنگ فارم میں ڈرائیو لنک لگا دیں۔ حوالہ ویڈیو کا لنک بھی دے سکتے ہیں۔"
      :"Raw video Google Drive par rakho, sharing anyone with the link karo, phir booking form mein Drive link dal do. Reference video ka link bhi de sakte ho.";
  if(/software|capcut|premiere|photoshop|illustrator/.test(q))
    return lang==="en"?"Aleeza works in CapCut, Photoshop, Illustrator and Premiere Pro."
      :lang==="ur"?"علیزہ کیپ کٹ، فوٹوشاپ، السٹریٹر اور پریمیئر پرو میں کام کرتی ہے۔"
      :"Aleeza CapCut, Photoshop, Illustrator aur Premiere Pro mein kaam karti hai.";
  if(/custom|کسٹم/.test(q))
    return lang==="en"?"Custom editing or design is available. Choose the custom service and write everything in the requirements. Aleeza will confirm first."
      :lang==="ur"?"کسٹم ایڈیٹنگ یا ڈیزائن ہو سکتا ہے۔ کسٹم سروس منتخب کر کے ضروریات میں سب لکھ دیں، علیزہ پہلے تصدیق کرے گی۔"
      :"Custom editing ya design ho sakta hai. Custom service chuno aur requirements mein sab likh do, Aleeza pehle confirm karegi.";
  if(/whatsapp|number|contact|رابطہ/.test(q)&&!/mera|my/.test(q))
    return lang==="en"?"Tap the WhatsApp button on the side and a ready message will open."
      :lang==="ur"?"سائیڈ پر واٹس ایپ بٹن دبائیے، تیار پیغام کھل جائے گا۔"
      :"Side par WhatsApp wala button hai, aik tap mein message tayyar mil jayega.";
  return null;
}
function guideText(id){
  const lang=memory.lang;
  const G={
   services:{roman:"Ye rahi services. Jo pasand aaye, us par tap karo, booking mein wohi select ho jayegi.",en:"Here are the services. Tap the one you like and it will be selected in booking.",ur:"یہ رہی سروسز۔ جو پسند آئے اس پر ٹیپ کریں، بکنگ میں وہی منتخب ہو جائے گی۔"},
   work:{roman:"Ye raha work wala hissa. Har category ka sample yahan hai.",en:"Here is the work section. Samples for every category are here.",ur:"یہ رہا کام والا حصہ۔ ہر قسم کا نمونہ یہاں ہے۔"},
   book:{roman:"Payment yahan clear hoga. Pehle method chuno, phir transaction ID aur asal screenshot lagao, phir order bhejo.",en:"Payment is completed here. Choose a method, add the transaction ID and original screenshot, then send the order.",ur:"ادائیگی یہاں مکمل ہوگی۔ پہلے طریقہ منتخب کریں، پھر ٹرانزیکشن آئی ڈی اور اصل اسکرین شاٹ لگائیں، پھر آرڈر بھیجیں۔"},
   how:{roman:"Ye raha poora process, chaar asaan step mein.",en:"Here is the full process in four easy steps.",ur:"یہ رہا پورا عمل، چار آسان مرحلوں میں۔"},
   faq:{roman:"Ye rahe aksar sawal, jawab saath likhay hain.",en:"Here are the common questions with answers.",ur:"یہ رہے عام سوالات، جواب ساتھ لکھے ہیں۔"},
   contact:{roman:"Contact yahan hai. WhatsApp, TikTok ya booking, jo asaan lage chuno.",en:"Contact options are here. Choose WhatsApp, TikTok or booking.",ur:"رابطہ یہاں ہے۔ واٹس ایپ، ٹک ٹاک یا بکنگ منتخب کریں۔"},
   about:{roman:"Ye Aleeza ka taaruf hai, software aur kaam ka tareeqa yahan hai.",en:"This is Aleeza's introduction, with her software and way of working.",ur:"یہ علیزہ کا تعارف ہے، سافٹ ویئر اور کام کا طریقہ یہاں ہے۔"},
   lab:{roman:"Hook Lab yahan hai. Niche chuno aur hook try karo.",en:"Hook Lab is here. Choose a niche and try a hook.",ur:"ہک لیب یہاں ہے۔ شعبہ منتخب کریں اور ہک آزمائیں۔"}
  };
  return (G[id]||G.services)[lang]||(G[id]||G.services).roman;
}
function brain(raw,forMode){ const inVoice=forMode==="voice";
  const q=raw.toLowerCase().trim();
  memory.lang=detectLang(raw);localStorage.setItem("aleeza_lang",memory.lang);
  memory.turns.push(raw);
  const gap=gossipReply(q);
  if(gap){if(memory.step!=="confirm")memory.step=null;return gap}
  if(/(order|booking).*(kaise|kaisay|how)|kaise.*(order|book)/.test(q)){
    memory.step=null;
    return memory.lang==="en"?"Ordering is easy. Choose a service, add your Drive link and requirements, then add the transaction ID and screenshot. You get an order number to track it. Shall we start?"
      :memory.lang==="ur"?"آرڈر آسان ہے۔ سروس منتخب کریں، ڈرائیو لنک اور ضروریات لکھیں، پھر ٹرانزیکشن آئی ڈی اور اسکرین شاٹ لگائیں۔ آرڈر نمبر مل جائے گا۔ شروع کریں؟"
      :"Order asaan hai. Service chuno, Drive link aur requirements likho, phir transaction ID aur screenshot lagao. Order number mil jayega, usi se track hoga. Shuru karein?";
  }
  // Booking flow steps
  if(memory.step==="service"){
    const s=findService(q);
    if(s){memory.service=s;memory.step="name";fillForm();
      return T().nameAsk(s)}
    return T().svcAsk;
  }
  if(memory.step==="name"){
    memory.name=raw.replace(/mera naam|my name is|main|\bhai\b/gi,"").trim().slice(0,60);
    memory.step="phone";fillForm();
    return T().phoneAsk(memory.name);
  }
  if(memory.step==="phone"){
    const digits=raw.replace(/[^\d]/g,"").replace(/^92/,"0");
    if(/^03\d{9}$/.test(digits)){memory.phone=digits;memory.step="req";fillForm();
      return T().reqAsk}
    return memory.lang==="en"?"That number does not look right. Please say an 11 digit number starting with 03.":memory.lang==="ur"?"نمبر ٹھیک نہیں لگا۔ 03 سے شروع ہونے والا 11 ہندسوں کا نمبر دوبارہ بتائیے۔":"Number theek nahi laga. 03 se shuru hone wala 11 digit ka number dobara bolo.";
  }
  if(memory.step==="req"){
    memory.req=raw.slice(0,2000);memory.step="confirm";fillForm();
    return T().confirm(memory.service,memory.name,memory.phone);
  }
  if(memory.step==="confirm"){
    memory.step=null;
    if(/haan|han|yes|ok|theek|khol|ہاں|جی/.test(q)){
      closePops();location.hash="book";toast("Form tayyar hai, Drive link aur payment lagao");
      return T().opened;
    }
    return T().kept;
  }
  if(/order|book|booking|karwana|karwani|chahiye/.test(q)&&!/price|kitne/.test(q)){
    const s=findService(q);
    if(s){memory.service=s;memory.step="name";fillForm();
      return T().nameAsk(s)}
    memory.step="service";
    return T().svcAsk;
  }
  if(/mera naam|my name/.test(q)){
    memory.name=raw.replace(/mera naam|my name is|hai/gi,"").trim().slice(0,60);
    return memory.lang==="en"?"Got it, "+memory.name+". What would you like?":memory.lang==="ur"?"یاد کر لیا، "+memory.name+"۔ بتائیے، کیا کروانا ہے؟":"Yaad kar liya, "+memory.name+". Batao, kya karwana hai?";
  }
  if(/^(hello|hi|hey|salam|assalamualaikum|السلام)/.test(q))
    return memory.lang==="en"?"Hello! Video edit or design, what would you like? I can also tell you the price."
      :memory.lang==="ur"?"وعلیکم السلام! ویڈیو ایڈٹ یا ڈیزائن، کیا کروانا ہے؟"
      :"Walaikum assalam! Video edit ya design, kya karwana hai? Price bhi bata deti hoon.";
  if(/shukriya|thanks|thank|شکریہ/.test(q))return T().thanks(memory.name);
  if(/band|ruk|stop|bas karo|بند/.test(q)){setTimeout(stopAgent,800);return T().stop}
  if(/services?|service dikhao|kya kya|options/.test(q)&&!/price|kitne/.test(q))
    return inVoice?guideTo("services",guideText("services")):guideText("services");
  if(/work|sample|portfolio|kaam dikhao/.test(q))
    return inVoice?guideTo("work",guideText("work")):guideText("work");
  if(/payment|pay|trx|jazzcash|easypaisa|bank|paisa/.test(q)&&memory.step!=="confirm")
    return inVoice?guideTo("book",guideText("book")):guideText("book");
  if(/track|status|order kahan/.test(q))
    return inVoice?guideTo("book",guideText("book")):guideText("book");
  if(/process|kaise chalta|steps|tareeqa/.test(q))
    return inVoice?guideTo("how",guideText("how")):guideText("how");
  if(/faq|sawal|question/.test(q))
    return inVoice?guideTo("faq",guideText("faq")):guideText("faq");
  if(/contact|whatsapp|baat karni/.test(q))
    return inVoice?guideTo("contact",guideText("contact")):guideText("contact");
  if(/about|aleeza kon|tum kon/.test(q))
    return inVoice?guideTo("about",guideText("about")):guideText("about");
  if(/hook lab|hook try/.test(q))
    return inVoice?guideTo("lab",guideText("lab")):guideText("lab");
  if(/price|charge|rate|kitne|cost|قیمت|کتنے/.test(q)){if(inVoice){guideTo("services",guideText("services"));
      return memory.lang==="en"?"Prices start from PKR 800. TikTok editing is PKR 1,500 per video. All prices are shown in services."
        :memory.lang==="ur"?"قیمتیں 800 روپے سے شروع ہیں۔ ٹک ٹاک ایڈیٹنگ 1500 روپے فی ویڈیو ہے۔ تمام قیمتیں سروسز میں لکھی ہیں۔"
        :"Prices 800 rupay se shuru hain. TikTok editing 1500 rupay per video hai. Saari prices services mein likhi hain."}
    return T().price()}
  const faq=faqReply(q); if(faq)return faq;
  const trained=answer(raw);
  if(!/confirm karke bata sakti/.test(trained))return trained;
  return memory.lang==="en"?pick2(["Interesting. Tell me a little more, I am listening. And if it is about a video or design, I can help right away.",
      "Hmm, that one Aleeza can confirm better. Meanwhile, shall we talk price, booking, or just chat?"])
    :memory.lang==="ur"?"دلچسپ بات ہے، تھوڑا اور بتائیے، میں سن رہی ہوں۔ ویڈیو یا ڈیزائن کی بات ہو تو ابھی مدد کر سکتی ہوں۔"
    :pick2(["Dilchasp baat hai, thoda aur batao, main sun rahi hoon. Video ya design ki baat ho to abhi madad kar sakti hoon.",
      "Hmm, ye Aleeza behtar confirm karegi. Tab tak batao, price ki baat ho, booking ki, ya bas gapshap?"]);
}
function handleUtterance(text){
  if(!text||mode!=="voice")return;
  caption("“"+text+"”");setState("thinking");
  const reply=brain(text,"voice");
  const short=reply.split(/(?<=[.!?؟])\s+/).slice(0,2).join(" ");
  speak(short); // Voice sirf voice: chat log mein kuch nahi
}
function botSaySilent(text){const log=$("chatLog");log.append(el("div","msg bot",text));while(log.children.length>24)log.firstChild.remove();log.scrollTop=log.scrollHeight}

// --- Start / stop ---
function setTalkUI2(){
  const b=$("talkBtn");b.classList.toggle("live",active);
  b.textContent=active?"■ Baat band karo":"🎙 Baat karo";
  $("talkHint").textContent=active?"Main sun rahi hoon. Beech mein bol sakte ho, main ruk jaungi.":
    "Aik tap karo, bolo, jawab suno.";
}
function stopAgent(){
  active=false;speakToken++;stopRec();stopMeter();
  if("speechSynthesis" in window)speechSynthesis.cancel();
  setState("idle");caption("");setTalkUI2();
}
function startAgent(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){caption("Is browser mein voice nahi hai. Chat tab mein likh kar poochho.");return}
  active=true;setSound(true);setTalkUI2();startMeter();
  if(window.__aleezaGreeted){listen();return}
  window.__aleezaGreeted=true;
  const greet=memory.lang==="en"?"Hello, how are you? Video edit or design, what shall we make today?":"Assalamualaikum, kaisa ho? Video edit ya design, aaj kya banwayein?";
  caption(greet);speak(greet);
}
$("talkBtn").onclick=()=>active?stopAgent():startAgent();
$("orb").onclick=()=>active?stopAgent():startAgent();
// One tap talk: pill khulay aur foran baat shuru, dobara tap band.
$("aiFab").onclick=e=>{
  if(e.target.closest(".pillX")){e.stopPropagation();closePops();aiFab.classList.add("pillHidden");
    if(typeof toast==="function")toast("Voice pill chhupa diya. AI se poochho button se wapis khulega");return}
  if($("aiPop").classList.contains("open")){closePops();return}
  openPop("aiPop");setMode("chat");
};
$("waFab").onclick=()=>{if($("waPop").classList.contains("open"))closePops();else openPop("waPop")};
const heroChatBtn=$("heroChat");if(heroChatBtn)heroChatBtn.onclick=()=>{
 aiFab.classList.remove("pillHidden");openPop("aiPop");setMode("chat")};
document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>{
  if(b.dataset.close==="aiPop")stopAgent();
}));
// Typed chat also uses memory brain
window.sendChat=function(onDone){
  const inp=$("chatIn"),v=inp.value.trim();if(!v){if(onDone)onDone();return}inp.value="";meSay(v);
  // Chat sirf chat: no speak, no caption, no voice state. Jawab usi language mein.
  setTimeout(()=>{botSaySilent(brain(v,"chat"));if(onDone)onDone()},280);
};
function setMode(m){
  mode=m==="voice"?"voice":"chat";
  $("tabChat").classList.toggle("on",mode==="chat");
  $("tabVoice").classList.toggle("on",mode==="voice");
  $("chatPane").hidden=mode!=="chat";
  $("voicePane").hidden=mode!=="voice";
  if(mode==="chat"){stopAgent();caption("");setTimeout(()=>$("chatIn").focus(),50)}
  else{caption("");setState("idle")}
}
$("tabChat").onclick=()=>setMode("chat");
$("tabVoice").onclick=()=>setMode("voice");
setMode("chat");
window.__voiceAgent={brain,memory,detectLang,setState,stopAgent,startAgent,setMode,guideTo,closePops,openPop,minimizePop,
  prosodyChunks,prosodyFor,rankVoice,bestVoice,speak,get state(){return state},get mode(){return mode},get micLevel(){return micLevel},gossipReply,paintMeter};
})();
