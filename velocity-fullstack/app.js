const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

/* Audio-reactive sound effects (no external files) */
const Sound=(()=>{
  let ctx=null, enabled=localStorage.getItem("velocity-sound")!=="off";
  const get=()=>{
    if(!enabled)return null;
    if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=new AC()}
    if(ctx.state==="suspended")ctx.resume().catch(()=>{});
    return ctx;
  };
  const tone=(freq,dur=.06,type="sine",vol=.06,delay=0)=>{
    const ac=get();if(!ac)return;
    const osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+delay;
    osc.type=type;osc.frequency.setValueAtTime(freq,t);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(vol,t+.008);
    gain.gain.exponentialRampToValueAtTime(.001,t+dur);
    osc.connect(gain).connect(ac.destination);osc.start(t);osc.stop(t+dur+.02);
  };
  const sweep=(from,to,dur=.3,type="triangle",vol=.07,delay=0)=>{
    const ac=get();if(!ac)return;
    const osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+delay;
    osc.type=type;osc.frequency.setValueAtTime(from,t);
    osc.frequency.exponentialRampToValueAtTime(to,t+dur);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(vol,t+.02);
    gain.gain.exponentialRampToValueAtTime(.001,t+dur);
    osc.connect(gain).connect(ac.destination);osc.start(t);osc.stop(t+dur+.02);
  };
  return {
    get enabled(){return enabled},
    toggle(){enabled=!enabled;localStorage.setItem("velocity-sound",enabled?"on":"off");if(enabled)tone(740,.08,"triangle",.05);return enabled},
    click(){tone(620,.035,"sine",.035)},
    key(correct=true){tone(correct?420+Math.random()*160:180,.035,correct?"triangle":"square",correct?.035:.05)},
    backspace(){tone(260,.05,"sine",.035)},
    start(){sweep(320,780,.35,"triangle",.07);tone(660,.12,"sine",.05,.38);tone(880,.16,"sine",.05,.5)},
    countdown(){tone(540,.09,"sine",.05)},
    finish(){tone(523,.16,"triangle",.07);tone(659,.16,"triangle",.07,.14);tone(784,.16,"triangle",.07,.28);sweep(520,1040,.45,"sine",.06,.44)},
    error(){sweep(220,90,.18,"sawtooth",.045)},
    disconnect(){sweep(360,120,.3,"triangle",.05)}
  };
})();
function syncSoundButton(){const b=$("#soundBtn");if(!b)return;b.style.color=Sound.enabled?"var(--violet)":"var(--muted)";b.style.opacity=Sound.enabled?"1":".55";b.title=Sound.enabled?"Sound on - click to mute":"Sound off - click to enable";b.setAttribute("aria-label",b.title)}
const PASSAGES=[
  "The fastest way to improve is to find a rhythm and trust your fingers. Keep your eyes on the road ahead, stay calm through every turn, and let accuracy lead the way. Small consistent efforts can turn an ordinary practice into a remarkable personal best.",
  "Typing well is less about speed and more about staying relaxed. When your hands know the keys, your mind is free to focus on the words. Breathe, keep a steady pace, and watch your confidence grow with every clean line.",
  "A good racer reads the road before reaching it. Look ahead, anticipate each word, and let your fingers follow without rushing. Smooth control beats frantic motion, and steady practice builds the speed you want.",
  "Every expert was once a beginner who refused to quit. Mistakes are part of the climb, so fix them and keep moving. With patience and focus, your hands will learn the map of the keyboard by heart.",
  "Focus on accuracy first and speed will follow on its own. A calm mind makes fewer errors and saves more time than rushing ever could. Stay light on the keys and let each word flow into the next.",
  "The keyboard becomes a playground when you stop fighting it. Learn the rhythm, trust the pattern, and enjoy the sound of progress. One clean sentence at a time is how champions are made.",
  "Great typing feels like music played with your hands. Each letter lands in time, each word carries the beat forward. Keep your posture easy, your eyes ahead, and your effort consistent.",
  "Speed is earned in quiet moments of practice. Show up, type a little every day, and let the small wins add up. Before long the keys will feel familiar and your thoughts will fly onto the screen."
];
let passageText=PASSAGES[0];
function buildPassageLines(text,maxLen){
  const words=text.split(" "); const lines=[]; let cur="";
  for(let i=0;i<words.length;i++){
    const w=words[i];
    const candidate=cur?cur+" "+w:w;
    if(cur && candidate.length>maxLen){ lines.push(cur+" "); cur=w; }
    else { cur=candidate; }
  }
  if(cur) lines.push(cur);
  return lines;
}
let passageLines=buildPassageLines(passageText, 56);
let lineIndex=0,lineOffset=0;
let lastPassageIndex=-1;
function pickPassage(seed){
  let idx;
  if(Number.isFinite(seed)){
    idx=Math.abs(Math.floor(seed))%PASSAGES.length;
  } else {
    idx=Math.floor(Math.random()*PASSAGES.length);
    if(PASSAGES.length>1 && idx===lastPassageIndex) idx=(idx+1)%PASSAGES.length;
  }
  lastPassageIndex=idx;
  passageText=PASSAGES[idx];
  passageLines=buildPassageLines(passageText, 56);
  lineIndex=0; lineOffset=0;
}
function lineStart(idx){let o=0;for(let i=0;i<idx && i<passageLines.length;i++) o+=passageLines[i].length;return o;}
function currentLine(){return passageLines[lineIndex]||"";}
function syncLineToTyped(){
  let changed=false;
  while(lineIndex < passageLines.length-1 && typed.length >= lineOffset + currentLine().length){ lineIndex++; lineOffset=lineStart(lineIndex); changed=true; }
  while(lineIndex > 0 && typed.length < lineOffset){ lineIndex--; lineOffset=lineStart(lineIndex); changed=true; }
  return changed;
}
function updateProgressLabel(){ const total=passageLines.length; const show=Math.min(lineIndex+1,total); $("#progressLabel").textContent=`Line ${show}/${total}  ·  ${typed.length} / ${passageText.length}`; }
const colors=["#b9f36b","#54d8d0","#ffb36b","#a98cff","#ff7e9d"],names=["You","Roshi","Nova","Pixel","Blitz"];
// Display name is identity for labels/leaderboard only; multiplayer identity stays socket.id (playerId).
const NAME_STORAGE_KEY="velocity.playerName";
function normalizePlayerName(v){return String(v==null?"":v).replace(/\s+/g," ").trim().replace(/[<>]/g,"").slice(0,18)}
function loadPlayerName(){try{return normalizePlayerName(localStorage.getItem(NAME_STORAGE_KEY))}catch(e){return ""}}
function storePlayerName(v){try{localStorage.setItem(NAME_STORAGE_KEY,v)}catch(e){}}
let playerName=loadPlayerName();
let nameEditing=false,nameReturnFocus=null;
function racerName(){return playerName||"Racer"}
function escapeHtml(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}
let mode="solo",difficulty="easy",started=false,finished=false,startAt=0,timerInt=null,botInt=null,typed="",correct=0,roomCode="",roomRole="",socket=null,playerId=null,players=[],host=false,roomRoster=[],raceStartAt=0,serverOffset=0;
let resultSubmitted=false,localFinishSent=false,finalStandings=null;
let roomState="lobby",roomCapacity=5,roomHostId=null,lobbyNotices=[];
const botSpeed={easy:24,medium:39,hard:56};
function toast(m){let t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove("show"),2600)}
function syncIdentity(){const el=$("#displayNameLabel");if(el)el.textContent=racerName();const input=$("#nameInput");if(input)input.value=playerName;}
function refreshNameLabels(){$$("[data-player-name='self']").forEach(el=>el.textContent=racerName())}
function clearNameError(){const err=$("#nameError"),wrap=$("#nameInputWrap");if(err){err.hidden=true;err.textContent=""}if(wrap)wrap.classList.remove("invalid")}
function showNameError(msg){const err=$("#nameError"),wrap=$("#nameInputWrap");if(err){err.textContent=msg;err.hidden=false}if(wrap)wrap.classList.add("invalid");const input=$("#nameInput");if(input)input.focus()}
function openNameGate(edit=false){nameEditing=edit;nameReturnFocus=edit?document.activeElement:null;const t=$("#nameGateTitle"),k=$("#nameGateKicker"),c=$("#nameGateCopy"),b=$("#nameSaveBtn .primary-label"),cancel=$("#nameCancelBtn");if(t)t.textContent=edit?"Change your name":"Enter the grid";if(k)k.textContent=edit?"IDENTITY UPDATE":"IDENTIFICATION";if(c)c.textContent=edit?"Update the name other racers see on the track and leaderboard.":"Pick the name other racers will see on the track and leaderboard.";if(b)b.textContent=edit?"Save new name":"Save name & race";if(cancel)cancel.hidden=!edit;syncIdentity();clearNameError();const gate=$("#nameGate");if(gate){gate.classList.add("show");gate.setAttribute("aria-hidden","false")}document.body.classList.add("name-locked");const input=$("#nameInput");if(input)setTimeout(()=>{input.focus();input.select()},0)}
function closeNameGate(){const gate=$("#nameGate");if(gate){gate.classList.remove("show");gate.setAttribute("aria-hidden","true")}document.body.classList.remove("name-locked");clearNameError();const prev=nameReturnFocus;nameReturnFocus=null;if(prev&&typeof prev.focus==="function")prev.focus()}
function submitPlayerName(e){if(e)e.preventDefault();const input=$("#nameInput");const value=normalizePlayerName(input?input.value:"");if(!value){showNameError("Enter a display name to continue.");return}playerName=value;storePlayerName(value);syncIdentity();refreshNameLabels();const wasEdit=nameEditing;const inRoom=wasEdit&&mode==="friends"&&socket?.connected&&!!roomCode;closeNameGate();toast(!wasEdit?"Welcome, "+value+"!":(inRoom?"Name updated — applies to your next room":"Display name updated"))}

/* Wire the name gate FIRST so identity is always usable, even if later setup throws. */
const nameForm=$("#nameForm");if(nameForm)nameForm.addEventListener("submit",submitPlayerName);
const nameInput=$("#nameInput");if(nameInput)nameInput.addEventListener("input",clearNameError);
const cancelBtn=$("#nameCancelBtn");if(cancelBtn)cancelBtn.onclick=()=>closeNameGate();
const editNameBtn=$("#editNameBtn");if(editNameBtn)editNameBtn.onclick=()=>openNameGate(true);
const gateBackdrop=$("#nameGateBackdrop");if(gateBackdrop)gateBackdrop.onclick=()=>{if(nameEditing)closeNameGate()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nameEditing&&$("#nameGate")?.classList.contains("show"))closeNameGate()});
if(playerName)syncIdentity();else openNameGate(false);
let cdTimers=[];
function showCountdown(n){let o=$("#countdownOverlay"),num=$("#countdownNum");if(!o||!num){toast("Race starts in "+n+"...");return}cdTimers.forEach(clearTimeout);cdTimers=[];o.classList.add("show");const run=(v)=>{num.textContent=v;num.classList.remove("pop");void num.offsetWidth;num.classList.add("pop");Sound.countdown();};run(n);for(let i=1;i<=n;i++){cdTimers.push(setTimeout(()=>{let v=n-i;if(v>0)run(v);else{num.textContent="GO";num.classList.remove("pop");void num.offsetWidth;num.classList.add("pop");Sound.countdown();Sound.start();cdTimers.push(setTimeout(()=>hideCountdown(),520));}},i*1000));}}
function hideCountdown(){let o=$("#countdownOverlay");if(o)o.classList.remove("show");cdTimers.forEach(clearTimeout);cdTimers=[];}
function carSVG(color){return `<svg viewBox="0 0 132 46" aria-hidden="true"><defs><linearGradient id="g${color.replace('#','')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity="0.95"/><stop offset="100%" stop-color="${color}" stop-opacity="0.55"/></linearGradient></defs><ellipse cx="66" cy="40" rx="52" ry="5" fill="#000" opacity=".35"/><path d="M14 30 L22 18 Q32 10 52 9 L82 7 Q98 9 110 20 L124 24 Q130 27 128 34 L122 38 L14 38 Z" fill="url(#g${color.replace('#','')})" stroke="${color}" stroke-opacity=".55" stroke-width="1"/><path d="M40 18 L54 12 L80 11 Q94 13 102 21 L38 21 Z" fill="#0b1a16" stroke="${color}" stroke-opacity=".35" stroke-width=".8"/><path d="M58 12 L56 21 M82 11 L92 21" stroke="${color}" stroke-opacity=".35" stroke-width="1"/><rect x="106" y="25" width="16" height="5" rx="1.5" fill="${color}" opacity=".9"/><path d="M18 31 L10 31" stroke="${color}" stroke-width="2" stroke-linecap="round" opacity=".7"/><circle cx="36" cy="36" r="9" fill="#0a0f12"/><circle cx="36" cy="36" r="6.5" fill="none" stroke="${color}" stroke-opacity=".35" stroke-width="1"/><circle cx="36" cy="36" r="3" fill="#1e2a2a"/><circle cx="102" cy="36" r="9" fill="#0a0f12"/><circle cx="102" cy="36" r="6.5" fill="none" stroke="${color}" stroke-opacity=".35" stroke-width="1"/><circle cx="102" cy="36" r="3" fill="#1e2a2a"/><path d="M54 28 L84 28" stroke="#081210" stroke-width="2" stroke-linecap="round" opacity=".35"/></svg>`}
function renderTrack(count=5){let lane=$("#lanes");lane.innerHTML="";$("#legend").innerHTML="";for(let i=0;i<count;i++){let p=roomRoster[i]||{name:names[i],progress:0};const isYou=(p.id===playerId|| (i===0&&mode==="solo"));const label=escapeHtml(isYou?racerName():(p.name||names[i]));const selfAttr=isYou?' data-player-name="self"':'';let row=document.createElement("div");row.className="car-row"+(isYou?" you":"");row.dataset.id=i;row.innerHTML=`<div class="lane-tag" style="--lane-color:${colors[i]}"><span class="lane-dot"></span><span class="car-name"${selfAttr}>${label}</span>${isYou?'<span class="you-pill">YOU</span>':''}</div><div class="car" id="car${i}" style="left:${Math.max(0,Math.min(1,p.progress||0))*78}%">${carSVG(colors[i])}<div class="car-nameplate"${selfAttr}>${label}</div></div>`;lane.append(row);let li=document.createElement("div");li.className="legend-item"+(isYou?" legend-you":"");li.innerHTML=`<i class="legend-dot" style="background:${colors[i]};box-shadow:0 0 8px ${colors[i]}"></i><span class="legend-name"${selfAttr}>${label}</span>${isYou?'<span class="legend-tag">YOU</span>':''}`;$("#legend").append(li)}}
function setMode(m){mode=m;$$(".mode").forEach(b=>b.classList.toggle("active",b.dataset.mode===m));$("#roomControls").style.opacity=m==="friends"?"1":".42";$("#roomControls").style.pointerEvents=m==="friends"?"auto":"none";if(m==="solo"){const panel=$("#lobbyPanel"); if(panel) panel.hidden=true;}else{syncLobbyPanel()}$("#connectionLabel").textContent=m==="solo"?"Practice mode":socket?.connected?(roomCode?(host?"Room host":"Connected room"):"Server connected"):"Multiplayer - connect to server";const hud=$("#trackHudMode");if(hud)hud.textContent=m==="solo"?"PRACTICE RUN":(roomCode?"ROOM "+roomCode:"MULTIPLAYER");syncStartButton();}
$$(".mode").forEach(b=>b.onclick=()=>setMode(b.dataset.mode));$$(".diff").forEach(b=>b.onclick=()=>{difficulty=b.dataset.diff;$$(".diff").forEach(x=>x.classList.toggle("active",x===b))});
const VELOCITY_CONFIG = window.VELOCITY_CONFIG || {};
const CONFIGURED_API_BASE = typeof VELOCITY_CONFIG.API_BASE === "string" ? VELOCITY_CONFIG.API_BASE.trim().replace(/\/+$/, "") : "";
const IS_LOCAL = location.hostname === "localhost" || location.hostname === "127.0.0.1";
const DEFAULT_API_BASE = IS_LOCAL ? "http://localhost:3000" : "https://jerry-98ch.onrender.com";
const API_BASE = CONFIGURED_API_BASE || DEFAULT_API_BASE;
const SERVER_URL = API_BASE;
if (!CONFIGURED_API_BASE) {
  console.info("Velocity: using default backend URL " + API_BASE + ". Set window.VELOCITY_CONFIG.API_BASE in config.js to override.");
}
function submitRaceResult(playerName,wpm,accuracy,elapsedMs){if(resultSubmitted)return;resultSubmitted=true;fetch(API_BASE+"/api/race-results",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({playerName:String(playerName||"Racer").slice(0,18),wpm:Number(wpm)||0,accuracy:Number(accuracy)||0,raceDurationMs:Number(elapsedMs)||0})}).then(async r=>{let data=null;try{data=await r.json()}catch(e){}if(!r.ok){resultSubmitted=false;toast((data&&data.error)||(r.status===503?"Database not connected (check server/MONGODB_URI)":"Could not save result ("+r.status+")"));return}toast("Result saved to leaderboard");fetchLeaderboard()}).catch((err)=>{resultSubmitted=false;const msg=(err&&err.name==="TypeError")?"Could not reach backend (network/CORS). Check server is running and allows this page origin.":"Could not save result: "+(err&&err.message?err.message:"unknown error");toast(msg);console.error("submitRaceResult failed:",err)})}
function formatRaceTime(ms){if(ms===null||ms===undefined)return "—";let s=Math.max(0,Math.floor((Number(ms)||0)/1000));return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`}
function ordinalLabel(n){let v=Number(n);if(!Number.isFinite(v)||v<1)return "—";let m=v%100;return v+(m>=11&&m<=12||m===13?"th":({1:"st",2:"nd",3:"rd"}[v%10]||"th"))}
function standingsRows(standings){return [...(standings?.results||[]),...(standings?.unfinished||[])]}
function findStandingsPlayer(standings,id){return standingsRows(standings).find(r=>r.id===id)}
function renderResultsTable(rows,currentId){return rows.map(r=>{let p=Number(r.position)||0;let badge=p?`<span class="race-position-badge pos${p}">${ordinalLabel(p)}</span>`:'<span class="race-position-badge pos-none">—</span>';let name=escapeHtml(r.name||"Racer");let self=r.id===currentId?' <span class="race-self-tag">YOU</span>':'';let status=r.finished?`<span class="race-finish-status">${formatRaceTime(r.elapsedMs)}</span>`:'<span class="race-dnf">Racing</span>';return `<div class="race-result-row${r.id===currentId?" is-self":""}"><div class="race-result-main">${badge}<span class="race-result-name">${name}${self}</span></div><div class="race-result-metrics"><span><b>${Number(r.wpm)||0}</b> WPM</span><span><b>${Number(r.accuracy)||0}%</b> ACC</span><span><b>${formatRaceTime(r.elapsedMs)}</b> TIME</span>${status}</div></div>`}).join("")}
function showStandings(standings,ended=false){
  if(!standings)return;
  finalStandings=standings;
  const rows=standingsRows(standings);
  if(!rows.length)return;
  const finished=(standings.results||[]).slice().sort((a,b)=>(a.position||0)-(b.position||0));
  const unfinished=standings.unfinished||[];
  const podium=$("#racePodium"),board=$("#raceStandings"),boardBody=$("#raceStandingsBody"),statusEl=$("#raceStandingsStatus");
  if(podium){
    podium.hidden=false;
    podium.innerHTML=[...finished.slice(0,3)].sort((a,b)=>(b.position||0)-(a.position||0)).map(r=>{
      const place=(r.position||0)===1?"🥇":(r.position||0)===2?"🥈":"🥉";
      return `<div class="podium-slot place-${r.position}"><div class="podium-avatar">${place}</div><div class="podium-name">${escapeHtml(r.name||"Racer")}${r.id===playerId?'<span class="race-self-tag">YOU</span>':''}</div><div class="podium-position">${ordinalLabel(r.position)} PLACE</div><div class="podium-metrics"><span>${Number(r.wpm)||0} WPM</span><span>${Number(r.accuracy)||0}% ACC</span><span>${formatRaceTime(r.elapsedMs)}</span></div><div class="podium-block"><span>${r.position||""}</span></div></div>`;
    }).join("");
  }
  if(board){
    board.hidden=false;
    boardBody.innerHTML=renderResultsTable(finished,playerId)+(unfinished.length?`<div class="race-unfinished-title">Still racing · ${unfinished.length}</div>`+renderResultsTable(unfinished,playerId):"");
    statusEl.textContent=ended?"Final":`${finished.length} finished`;
  }
  $("#resultText").textContent=ended?`Final results for room ${standings.room||roomCode}.`:`Race standings · ${finished.length} finished, ${unfinished.length} still racing.`;
  $("#resultTitle").textContent=ended?"Race results":"Live standings";
  const badge=document.querySelector(".results-badge");
  if(badge&&ended)badge.innerHTML='<span class="results-badge-dot" aria-hidden="true"></span>RACE COMPLETE // FINAL RESULTS';
  const me=findStandingsPlayer(standings,playerId);
  if(me&&me.finished){
    $("#finalWpm").textContent=me.wpm??0;
    $("#finalAccuracy").textContent=(me.accuracy??0)+"%";
    $("#finalTime").textContent=formatRaceTime(me.elapsedMs);
  }
  $("#results").classList.add("show");
  $("#results").scrollIntoView({behavior:"smooth",block:"center"});
}
function formatDate(iso){if(!iso)return "";try{let d=new Date(iso);if(Number.isNaN(d.getTime()))return "";return d.toLocaleString()}catch(e){return ""}}
function fetchLeaderboard(){let statusEl=$("#leaderboardStatus"),bodyEl=$("#leaderboardBody");if(!statusEl||!bodyEl)return;statusEl.classList.add("is-loading");statusEl.textContent="Loading leaderboard...";fetch(API_BASE+"/api/leaderboard?limit=20").then(async r=>{let data=null;try{data=await r.json()}catch(e){}if(!r.ok){statusEl.classList.remove("is-loading");statusEl.textContent=(data&&data.error)||"Could not load leaderboard.";bodyEl.innerHTML="";return}let rows=(data&&data.results)||[];if(!rows.length){statusEl.classList.remove("is-loading");statusEl.textContent="No results yet. Finish a race to appear here.";bodyEl.innerHTML="";return}statusEl.textContent=`Top ${rows.length} results (by WPM)`;bodyEl.innerHTML=rows.map((row,i)=>`<tr><td>${i+1}</td><td>${String(row.playerName||"Racer").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</td><td>${row.wpm??0}</td><td>${row.accuracy??0}%</td><td>${formatRaceTime(row.raceDurationMs)}${row.createdAt?`<div style="font-size:10px;color:#738ba5;margin-top:2px">${formatDate(row.createdAt)}</div>`:""}</td></tr>`).join("")}).catch(()=>{statusEl.classList.remove("is-loading");statusEl.textContent="Could not load leaderboard (server offline?).";bodyEl.innerHTML=""})}
function playerFromRoster(){
  const myId = playerId || socket?.id;
  if(myId){
    const found = roomRoster.find(p=>p.id===myId);
    if(found) return found;
  }
  if(host){
    const meByHost = roomRoster.find(p=>p.host);
    if(meByHost) return meByHost;
  }
  return null;
}
function canStartRace(){
  if(mode!=="friends"||!socket?.connected||!roomCode||!host) return false;
  if(roomState!=="lobby") return false;
  if(roomRoster.length<2) return false;
  return roomRoster.every(p=>!!p.ready);
}
function syncStartButton(){
  const btn=$("#startBtn"); if(!btn) return;
  if(mode==="solo"){ btn.disabled=false; btn.title=""; return; }
  if(!socket?.connected||!roomCode){ btn.disabled=false; btn.title="Create or join a room first"; return; }
  if(!host){ btn.disabled=true; btn.title="Only the host can start the race"; return; }
  if(roomState!=="lobby"){ btn.disabled=true; btn.title="Race already in progress"; return; }
  if(roomRoster.length<2){ btn.disabled=true; btn.title="Need at least 2 racers"; return; }
  const notReady=roomRoster.filter(p=>!p.ready).length;
  btn.disabled=notReady>0;
  btn.title=notReady>0?(notReady+" racer"+(notReady===1?" is":"s are")+" not ready"):"Start the race";
}
function syncLobbyPanel(){
  const panel=$("#lobbyPanel"); if(!panel) return;
  const inRoom = mode==="friends" && !!roomCode;
  panel.hidden = !inRoom;
  if(!inRoom) return;
  const codeEl=$("#lobbyCode"); if(codeEl) codeEl.textContent=roomCode||"-----";
  const countEl=$("#lobbyCount"); if(countEl) countEl.textContent=`${roomRoster.length} / ${roomCapacity} RACERS`;
  const stateEl=$("#lobbyState");
  if(stateEl){
    const labels={lobby:"LOBBY",countdown:"COUNTDOWN",racing:"RACING",finished:"FINISHED"};
    stateEl.textContent=labels[roomState]||String(roomState||"lobby").toUpperCase();
    stateEl.classList.toggle("racing", roomState==="racing"||roomState==="countdown");
  }
  renderLobbyPlayers();
  renderLobbyFeed();
  const me=playerFromRoster();
  const readyBtn=$("#readyBtn");
  if(readyBtn){
    readyBtn.hidden = !me || roomState!=="lobby";
    readyBtn.classList.toggle("is-ready", !!me?.ready);
    readyBtn.textContent = me?.ready ? "Ready ✓" : "Ready up";
    readyBtn.disabled = !me || roomState!=="lobby";
  }
  const summary=$("#lobbyReadySummary");
  const readyCount=roomRoster.filter(p=>p.ready).length;
  if(summary){
    summary.innerHTML=`${readyCount} / ${roomRoster.length} READY<small>${roomState==="lobby"?(host?(canStartRace()?"All set - you can start the race.":"Waiting for racers to ready up."):"Waiting for host to start."):"Race in progress."}</small>`;
  }
  const hint=$("#lobbyHint");
  if(hint){
    if(roomState!=="lobby") hint.textContent = roomState==="countdown"?"Race starting..." : (roomState==="racing"?"Race is live. Good luck!":"Race finished. Host can reset for another round.");
    else if(!host) hint.textContent = me?.ready ? "You're ready. Waiting for the host to start." : "Ready up so the host can start the race.";
    else if(roomRoster.length<2) hint.textContent = "Invite at least one friend. Share the room code.";
    else if(!canStartRace()) hint.textContent = "Everyone must be ready before you can start.";
    else hint.textContent = "All racers ready. Start when you're set.";
  }
  $("#roomNote").textContent = roomCode ? `Room ${roomCode} · ${roomRoster.length}/${roomCapacity} racers` : "Race with up to 5 people. Create or join a room.";
  syncStartButton();
}
function clearLobbyView(){
  const panel=$("#lobbyPanel"); if(panel) panel.hidden=true;
  roomCode=""; roomRole=""; host=false; roomRoster=[]; roomState="lobby"; roomCapacity=5; lobbyNotices=[];
  const feed=$("#lobbyFeed"); if(feed) feed.innerHTML="";
  syncStartButton();
}
function renderLobbyPlayers(){
  const wrap=$("#lobbyPlayers"); if(!wrap) return;
  if(!roomRoster.length){ wrap.innerHTML='<div class="lobby-empty">No racers yet. Share the room code to invite friends.</div>'; return; }
  wrap.innerHTML = roomRoster.map((p,i)=>{
    const isSelf = p.id===playerId;
    const isHost = !!p.host;
    const ready = !!p.ready;
    const color = colors[i % colors.length];
    const initial = escapeHtml((p.name||"R")[0].toUpperCase());
    const name = escapeHtml(p.name||"Racer");
    const status = ready ? "READY TO RACE" : "NOT READY";
    return `<div class="lobby-player ${isSelf?"is-self":""}">
      <div class="lobby-player-main">
        <span class="lobby-player-index">${i+1}</span>
        <span class="lobby-player-avatar" style="background:${color}">${initial}</span>
        <div class="lobby-player-name-wrap">
          <div class="lobby-player-name"><span class="name-text">${name}</span>${isHost?'<span class="host-badge">HOST</span>':''}${isSelf?'<span class="you-badge">YOU</span>':''}</div>
          <div class="lobby-player-sub">${isHost?"Room host":"Racer"} · Slot ${i+1}</div>
        </div>
      </div>
      <span class="ready-pill ${ready?"is-ready":""}"><span class="pill-dot" aria-hidden="true"></span>${status}</span>
    </div>`;
  }).join("");
}
function pushLobbyNotice(message, kind="info"){
  if(!message) return;
  lobbyNotices.unshift({message:String(message), kind, at:Date.now()});
  if(lobbyNotices.length>8) lobbyNotices.length=8;
  renderLobbyFeed();
}
function renderLobbyFeed(){
  const feed=$("#lobbyFeed"); if(!feed) return;
  if(!lobbyNotices.length){ feed.innerHTML='<div class="lobby-feed-empty">Room activity will appear here.</div>'; return; }
  feed.innerHTML = lobbyNotices.map(n=>{
    const t=new Date(n.at||Date.now());
    const hh=String(t.getHours()).padStart(2,'0');
    const mm=String(t.getMinutes()).padStart(2,'0');
    const kind = ['join','leave','host','info'].includes(n.kind)?n.kind:'info';
    return `<div class="lobby-feed-item ${kind}"><span class="feed-time">${hh}:${mm}</span>${escapeHtml(n.message)}</div>`;
  }).join("");
}
async function copyRoomCode(){
  if(!roomCode){ toast("No room code to copy"); return; }
  try{
    await navigator.clipboard.writeText(roomCode);
  }catch(e){
    const ta=document.createElement('textarea'); ta.value=roomCode; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); }catch(err){ toast("Could not copy room code"); ta.remove(); return; } ta.remove();
  }
  const c=$("#copyConfirm"); if(c){ c.hidden=false; clearTimeout(copyRoomCode._t); copyRoomCode._t=setTimeout(()=>{c.hidden=true;}, 1600); }
  toast("Room code copied");
}
function setReadyState(next){
  if(!roomCode){ toast("Create or join a room first"); return; }
  if(!ensureSocket()) return;
  socket.emit("player:ready",{ready:!!next});
}
function resetLocalRaceState(message){
  finished=false;started=false;typed="";correct=0;lineIndex=0;lineOffset=0;localFinishSent=false;finalStandings=null;
  hideCountdown();
  $("#typingInput").value=""; $("#typingInput").disabled=true;
  $("#race").classList.remove("show"); $("#results").classList.remove("show");
  if(message) toast(message);
}
let hasConnectedOnce=false;
function connect(){if(socket)return;socket=io(SERVER_URL,{transports:["websocket","polling"]});
  socket.on("connect",()=>{
    const wasReconnect=hasConnectedOnce; hasConnectedOnce=true; playerId=socket?.id || playerId;
    if(wasReconnect && roomCode){
      clearLobbyView();
      resetLocalRaceState("Disconnected from room. Please rejoin.");
      $("#connectionLabel").textContent="Server connected";
      $("#roomNote").textContent="You were disconnected. Recreate or rejoin the room.";
      syncLobbyPanel();
      return;
    }
    $("#connectionLabel").textContent=roomCode?(host?"Room host":"Connected room"):"Server connected";
    if(mode==="friends") syncLobbyPanel();
  });
  socket.on("server:ready", d=>{ if(d && d.id) playerId = d.id; });
  socket.on("disconnect",()=>{
    Sound.disconnect();
    if(mode==="friends"){
      $("#connectionLabel").textContent="Disconnected - reconnecting...";
      // Don't spam feed on repeated reconnect attempts
      if(!lobbyNotices.some(n=>n.message==="Connection lost. Reconnecting...")) pushLobbyNotice("Connection lost. Reconnecting...","leave");
    }
    syncStartButton();
  });
  socket.on("connect_error",()=>{Sound.error();$("#connectionLabel").textContent="Server unavailable";});
  socket.on("room:created",d=>{
    playerId = d.playerId || socket?.id || playerId;
    roomCode=d.code;
    host = (d.host === true) || (d.playerId && d.playerId === (socket?.id));
    if(!d.playerId && !playerId) host = true; // fallback: creator
    roomRole="host";
    roomState="lobby";
    roomRoster=[];
    lobbyNotices=[];
    $("#roomInput").value=d.code;
    $("#connectionLabel").textContent=`Host · ${d.code}`;
    syncLobbyPanel();
    pushLobbyNotice("Room created. Share the code with friends.","info");
    toast("Room created — share the code");
  });
  socket.on("room:joined",d=>{
    playerId = d.playerId || socket?.id || playerId;
    roomCode=d.code;
    host = false;
    roomRole="guest";
    roomState="lobby";
    roomRoster=[];
    lobbyNotices=[];
    $("#roomInput").value=d.code;
    $("#connectionLabel").textContent=`Joined · ${d.code}`;
    syncLobbyPanel();
    pushLobbyNotice("You joined the room.","join");
    toast("Joined race room");
  });
  socket.on("room:error",d=>toast(d.message||"Room error"));
  socket.on("room:notice",d=>{ if(mode==="friends" && roomCode) pushLobbyNotice(d?.message||"", d?.kind||"info"); });
  socket.on("room:update",d=>{
    if(d?.code) roomCode=d.code;
    if(Number.isFinite(Number(d?.capacity))) roomCapacity = Number(d.capacity);
    roomState = d?.state || roomState || "lobby";
    roomRoster = Array.isArray(d?.players) ? d.players : [];
    const myId = playerId || socket?.id;
    if(myId && d?.hostId){
      host = (d.hostId === myId);
    } else if(myId){
      const meInRoster = roomRoster.find(p=>p.id===myId);
      if(meInRoster && typeof meInRoster.host === 'boolean') host = !!meInRoster.host;
    } else if(d?.hostId && (roomRole === "host" || host === true)){
      // keep created-host until id known
    }
    roomRole = host ? "host" : (roomCode ? "guest" : "");
    $("#connectionLabel").textContent = roomCode ? (host?('Host · '+roomCode):('Joined · '+roomCode)) : (socket?.connected?"Server connected":"Multiplayer - connect to server");
    renderTrack(Math.max(5,roomRoster.length,roomCapacity||5));
    syncLobbyPanel();
  });
  socket.on("race:countdown",d=>{roomState="countdown";const sec=d.seconds||3;showCountdown(sec);toast(`Race starts in ${sec}...`);raceStartAt=Date.now()+sec*1000;syncLobbyPanel();});
  socket.on("race:start",d=>{roomState="racing";hideCountdown();beginRace(true,d.startAt);syncLobbyPanel();});
  socket.on("race:progress",d=>{let idx=roomRoster.findIndex(p=>p.id===d.id);if(idx>=0){roomRoster[idx].progress=d.progress;let car=$("#car"+idx);if(car)car.style.left=(d.progress*78)+"%";}});
  socket.on("race:finish:ack",d=>{if(d?.position)toast(`You finished ${ordinalLabel(d.position)}!`);if(d?.standings)showStandings(d.standings)});
  socket.on("race:finish",d=>{const pos=d?.position?` · ${ordinalLabel(d.position)}`:"";toast(`${d.name} finished${pos} · ${d.wpm} WPM`);if(d?.standings)showStandings(d.standings)});
  socket.on("race:ended",d=>{roomState="finished";showStandings(d,true);syncLobbyPanel();});
  socket.on("race:reset",d=>{roomState="lobby";resetLocalRaceState(d?.reason==="Host left"?"Host left. Waiting for the new host.":(d?.reason==="Not enough racers"?"Not enough racers. Back to lobby.":"Host reset the room"));syncLobbyPanel();});
}
function ensureSocket(){connect();if(!socket.connected){toast("Connecting to backend… try again in a moment");return false}return true}
$("#hostBtn").onclick=()=>{if(mode!=="friends") setMode("friends");connect();setTimeout(()=>{if(socket.connected)socket.emit("room:create",{name:racerName()});else {Sound.error();toast("Backend isn't reachable. Start the Node server first.")}},150)};
$("#joinBtn").onclick=()=>{let code=$("#roomInput").value.trim().toUpperCase();if(!code){toast("Enter a room code");return}if(mode!=="friends") setMode("friends");connect();setTimeout(()=>{if(socket.connected)socket.emit("room:join",{code,name:racerName()});else {Sound.error();toast("Backend isn't reachable. Start the Node server first.")}},150)};
const copyBtn=$("#copyCodeBtn"); if(copyBtn) copyBtn.onclick=copyRoomCode;
const readyBtn=$("#readyBtn"); if(readyBtn) readyBtn.onclick=()=>{const me=playerFromRoster(); setReadyState(!(me&&me.ready));};
function beginRace(fromServer=false,startAtMs){if(started&&!finished)return;Sound.start();hideCountdown();started=true;finished=false;resultSubmitted=false;localFinishSent=false;finalStandings=null;typed="";correct=0;pickPassage(fromServer&&Number.isFinite(startAtMs)?startAtMs:null);startAt=Date.now();$("#typingInput").value="";$("#typingInput").disabled=false;$("#typingInput").focus();$("#results").classList.remove("show");$("#race").classList.add("show");$("#raceTitle").textContent=mode==="solo"?"Solo sprint":`Room ${roomCode} / live race`;const hud=$("#trackHudMode");if(hud)hud.textContent=mode==="solo"?"PRACTICE RUN":("ROOM "+(roomCode||"LIVE"));drawPassage();updateProgressLabel();$("#wpm").textContent="0";$("#accuracy").textContent="100%";$("#timer").textContent="00:00";if(mode==="solo"){roomRoster=names.map((name,i)=>({id:"bot"+i,name,progress:0}));renderTrack(5);startBots()}else{clearInterval(botInt);if(roomRoster.length)renderTrack(Math.max(5,roomRoster.length));}clearInterval(timerInt);timerInt=setInterval(updateTimer,250);$("#race").scrollIntoView({behavior:"smooth",block:"start"});}
$("#startBtn").onclick=()=>{if(mode==="solo"){beginRace();return}if(!socket?.connected){toast("Connect to backend, then create or join a room");connect();return}if(!roomCode){toast("Create or join a room first");return}if(!host){toast("Only the room host can start the race");return}if(roomState!=="lobby"){toast("Race is already in progress");return}if(roomRoster.length<2){toast("Invite at least one friend before starting");return}const notReady=roomRoster.filter(p=>!p.ready).length;if(notReady>0){toast(notReady+" racer"+(notReady===1?" is":"s are")+" not ready yet");return}socket.emit("race:start",{difficulty});};
$("#againBtn").onclick=()=>{finished=false;$("#results").classList.remove("show");if(mode==="solo")beginRace();else if(host)socket.emit("race:reset");else toast("Ask the host to start another round")};
$("#resetBtn").onclick=()=>{if(mode==="friends"){if(host)socket.emit("race:reset");else toast("Only host can reset this room");return}clearInterval(botInt);clearInterval(timerInt);started=false;finished=false;hideCountdown();$("#race").classList.remove("show");beginRace()};
function drawPassage(animate=false){const p=$("#passage");if(animate){p.classList.remove("line-swap"); /* reflow */ void p.offsetWidth; p.classList.add("line-swap");}
p.innerHTML="";lineOffset=lineStart(lineIndex);const line=currentLine();[...line].forEach((ch,j)=>{const i=lineOffset+j;const s=document.createElement("span");s.textContent=ch;s.dataset.i=i;p.append(s);});p.scrollTop=0;}
$("#typingInput").addEventListener("input",e=>{if(!started||finished)return;const prevTyped=typed;const lineTyped=e.target.value.slice(0,currentLine().length);typed=typed.slice(0,lineOffset)+lineTyped;
  // allow backspace to previous line when current line is empty
  if(lineTyped.length===0 && lineIndex>0 && (e.inputType==="deleteContentBackward"||e.inputType==="deleteContentForward"||e.inputType==="deleteByCut") && typed.length===lineOffset){lineIndex--;lineOffset=lineStart(lineIndex);drawPassage(true);$("#typingInput").value=typed.slice(lineOffset,lineOffset+currentLine().length);correct=[...typed].filter((c,i)=>c===passageText[i]).length;paint();let prog=correct/passageText.length,wpm=Math.round(correct/5/Math.max((Date.now()-startAt)/60000,.01)),acc=typed.length?Math.round(correct/typed.length*100):100;updateProgressLabel();$("#wpm").textContent=wpm;$("#accuracy").textContent=acc+"%";let myIndex=mode==="solo"?0:roomRoster.findIndex(p=>p.id===playerId);let car=$("#car"+Math.max(0,myIndex));if(car)car.style.left=(prog*78)+"%";if(mode==="friends"&&socket?.connected)socket.emit("race:progress",{progress:prog,wpm,accuracy:acc,typedLength:typed.length});return;}
  correct=[...typed].filter((c,i)=>c===passageText[i]).length;if(typed.length>prevTyped.length)Sound.key(typed[typed.length-1]===passageText[typed.length-1]);else if(typed.length<prevTyped.length)Sound.backspace();const moved=syncLineToTyped();if(moved){drawPassage(true);$("#typingInput").value=typed.slice(lineOffset,lineOffset+currentLine().length);}else if(e.target.value!==lineTyped){$("#typingInput").value=lineTyped;}paint();let prog=correct/passageText.length,wpm=Math.round(correct/5/Math.max((Date.now()-startAt)/60000,.01)),acc=typed.length?Math.round(correct/typed.length*100):100;updateProgressLabel();$("#wpm").textContent=wpm;$("#accuracy").textContent=acc+"%";let myIndex=mode==="solo"?0:roomRoster.findIndex(p=>p.id===playerId);let car=$("#car"+Math.max(0,myIndex));if(car)car.style.left=(prog*78)+"%";if(mode==="friends"&&socket?.connected)socket.emit("race:progress",{progress:prog,wpm,accuracy:acc,typedLength:typed.length});if(typed.length>=passageText.length)finishRace()});
function paint(){const spans=$("#passage").children;for(let j=0;j<spans.length;j++){const i=lineOffset+j;spans[j].className=i<typed.length?(typed[i]===passageText[i]?"correct":"wrong"):"";if(i===typed.length)spans[j].classList.add("current")}const cur=$("#passage .current");if(cur){const box=$("#passage");const boxRect=box.getBoundingClientRect();const curRect=cur.getBoundingClientRect();const pad=12;if(curRect.top<boxRect.top+pad){box.scrollTo({top:box.scrollTop+(curRect.top-boxRect.top)-pad,behavior:"smooth"});}else if(curRect.bottom>boxRect.bottom-pad){box.scrollTo({top:box.scrollTop+(curRect.bottom-boxRect.bottom)+pad,behavior:"smooth"});}}}
function updateTimer(){if(!started||finished)return;let s=Math.floor((Date.now()-startAt)/1000);$("#timer").textContent=`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`}
function startBots(){clearInterval(botInt);let p=[0,0,0,0,0];for(let i=1;i<5;i++){let c=$("#car"+i);if(c)c.style.left="0%"}botInt=setInterval(()=>{if(!started||finished)return;for(let i=1;i<5;i++){let wpm=botSpeed[difficulty]*(.82+Math.random()*.36);p[i]+=(wpm*5/60000*400)/passageText.length;p[i]=Math.min(.995,p[i]);let c=$("#car"+i);if(c)c.style.left=(p[i]*78)+"%"}if(p.slice(1).some(x=>x>=.995))clearInterval(botInt)},400)}
function finishRace(){if(finished||localFinishSent)return;if(mode==="friends"&&!started)return;Sound.finish();finished=true;started=false;localFinishSent=true;clearInterval(timerInt);clearInterval(botInt);let elapsedMs=Math.max(1,Date.now()-startAt),secs=Math.max(1,elapsedMs/1000),wpm=Math.round(correct/5/(secs/60)),acc=typed.length?Math.round(correct/typed.length*100):100;$("#typingInput").disabled=true;let isMultiplayer=mode==="friends"&&socket?.connected;if(isMultiplayer){$("#racePodium").hidden=true;$("#raceStandings").hidden=true;$("#resultTitle").textContent="Finish submitted!";$("#resultText").textContent=`You crossed the line, ${racerName()}. Waiting for the rest of the room.`;$("#finalWpm").textContent=wpm;$("#finalAccuracy").textContent=acc+"%";$("#finalTime").textContent=formatRaceTime(elapsedMs);socket.emit("race:finish",{wpm,accuracy:acc,elapsedMs});}else{$("#resultTitle").textContent="Finish line crossed!";const badge=document.querySelector(".results-badge");if(badge)badge.innerHTML='<span class="results-badge-dot" aria-hidden="true"></span>RACE COMPLETE // '+wpm+' WPM';$("#resultText").textContent=`Nice run, ${racerName()}. Every race makes your muscle memory a little sharper.`;$("#finalWpm").textContent=wpm;$("#finalAccuracy").textContent=acc+"%";$("#finalTime").textContent=$("#timer").textContent;}submitRaceResult(racerName(),wpm,acc,elapsedMs);if(!isMultiplayer){$("#results").classList.add("show");$("#results").scrollIntoView({behavior:"smooth",block:"center"})}}
$("#typingInput").disabled=true;renderTrack(5);setMode("solo");
syncSoundButton();
$("#soundBtn").onclick=()=>{const on=Sound.toggle();syncSoundButton();toast(on?"Sound effects enabled":"Sound effects muted")};
$$(".mode,.diff,.secondary,.primary,.text-btn,.icon-btn:not(#soundBtn),.ready-btn").forEach(b=>b.addEventListener("click",()=>Sound.click()));
syncStartButton();
let lbBtn=$("#refreshLeaderboardBtn");if(lbBtn)lbBtn.onclick=fetchLeaderboard;fetchLeaderboard();
