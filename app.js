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
"Morning light spreads across the harbor while fishing boats drift slowly toward the open water. Gulls circle above the wooden piers, calling to one another in sharp, restless voices. A cyclist rolls past the market, weaving around crates of apples and fresh bread. By the time the clock strikes seven, the whole town has begun to move with a quiet, steady purpose.",
"Good habits rarely arrive with a dramatic announcement. They grow from small decisions repeated on ordinary days, like sharpening a pencil before class or clearing your desk before sleep. Each choice is almost too tiny to notice, yet over months the accumulated effect becomes impossible to ignore. Consistency turns modest effort into a skill that feels effortless.",
"A well-built map does more than show roads and rivers. It hints at where travelers might pause, which valleys shelter villages, and how weather shapes the routes people choose. Cartographers spend hours balancing detail against clarity, knowing that too many symbols can hide the story. The best maps invite curiosity while still pointing reliably toward a destination.",
"When the orchestra tuned its instruments, the hall filled with a restless shimmer of sound. Violins rose first, followed by the warm brass and the soft pulse of the drums. The conductor lifted a baton, and every musician leaned forward at once. In that brief silence before the first note, the entire room seemed to breathe together in anticipation.",
"Gardeners know that patience is a practical tool, not a virtue recited in books. Seeds need darkness, steady moisture, and time before any green shoot appears above the soil. Even then, weeds compete for light and unexpected frost can undo a week of care. Tending a garden teaches humility, because growth follows its own schedule rather than ours.",
"The old library kept its safest treasures in a room behind the main shelves. Visitors discovered it by following a narrow staircase past biographies and atlases, until the air grew cool and faintly scented with cedar. There, librarians preserved letters, maps, and notebooks that recorded how ordinary people lived a century ago. History felt closer when held carefully in both hands.",
"Traffic slowed to a crawl as rain began to tap against the windshield. Streetlights reflected in long orange ribbons across the wet pavement, and pedestrians hurried beneath awnings with umbrellas tilted into the wind. Somewhere ahead a bus braked, its warning lights flashing twice. The delay was irritating, yet the city looked oddly luminous through the gray afternoon.",
"Learning a new language changes the way a person notices the world. Words for weather, food, and family carry rhythms that no literal translation can fully capture. A phrase learned in a busy kitchen becomes attached to the smell of soup and the sound of laughter. Slowly, unfamiliar grammar stops feeling like a puzzle and starts feeling like a second home.",
"The workshop smelled of sawdust, machine oil, and hot coffee from a dented pot. Shelves held chisels, clamps, and jars of screws sorted by size, each labeled in careful handwriting. Apprentices learned to measure twice and cut once, watching the master craftsperson guide each blade with calm precision. By evening, a rough plank had become a chair worth keeping.",
"Every long journey includes a moment when the route stops feeling exciting. The road stretches straight ahead, the radio plays songs you have heard before, and the passenger seat grows stiff. That is usually when travelers discover small details they missed at the start: a roadside flower, a hand-painted sign, or the changing color of the hills.",
"Scientists often spend more time checking an idea than celebrating it. A single unexpected measurement can send a team back to the beginning, revising assumptions and rebuilding equipment from scratch. Careful records matter because memory is unreliable, especially when results are surprising. Progress in a laboratory is less like a sprint and more like patient detective work.",
"On Saturday mornings the square filled with stalls selling everything from honey to handwritten postcards. Neighbors greeted one another over baskets of vegetables, while a street musician played a bright melody near the fountain. Children raced between the stalls with paper bags rustling in their hands. By noon, the cobblestones were scattered with leaves and the last loaves were gone.",
"A quiet room can feel surprisingly loud when you finally sit down to think. The ticking clock, the hum of a refrigerator, and footsteps in the hallway all step forward once louder distractions fade. Instead of fighting the silence, some people use it to sort through decisions that seemed tangled all week. Clarity often arrives when nothing else demands attention.",
"The lighthouse stood on a narrow headland where waves broke white against the rocks. Keepers checked the lamp each dusk, polishing glass and trimming the wick before fog rolled in from the sea. Ships far beyond the harbor relied on that steady beam to steer clear of the shoals. Through long nights of wind and spray, the light never missed its turn.",
"Cooking for friends is a generous kind of arithmetic. One extra onion, a pinch more salt, and a few minutes of simmering can turn simple ingredients into a meal people remember. The cook rarely sits still, moving between stove and table while conversation rises behind them. What matters most is not the recipe's elegance but the welcome served alongside it.",
"City buses follow the same streets every day, yet each ride carries a different cast of passengers. A nurse leaves shift work with tired eyes, a student rehearses a speech under their breath, and an elderly man counts the stops to the park. For a few minutes their separate routes overlap inside one rattling vehicle before the doors open and they scatter again.",
"Music practice is full of small interruptions that build character. A missed note, a stiff wrist, or a measure that refuses to sound smooth can occupy an entire afternoon. Musicians learn to slow down rather than push harder, isolating the difficult passage until it becomes familiar. Eventually the trouble spot disappears, and the whole piece feels lighter in the hands.",
"Winter arrived early that year, dusting the rooftops before the last leaves had fallen. Shopkeepers dragged wooden boards across their windows, and the bakery sold twice as many warm rolls as usual. At the edge of town, children tested the thin ice on a drainage ditch and hurried home when it cracked. Evening came quickly, blue and sharp, with smoke rising straight into the still air.",
"A good question is often more useful than a quick answer. It opens a path toward details that a confident reply would have overlooked, inviting someone to explain what they actually saw or assumed. In meetings, classrooms, and workshops, curious questions slow the conversation just enough for better ideas to surface. Listening well begins with the courage to ask.",
"Trains leave their stations on a strict timetable, but the people waiting on the platform live by softer clocks. Some arrive an hour early with a book, while others sprint through the gates as the whistle sounds. Beyond the glass, fields and towns slide past in uneven fragments. For a short while, every passenger shares the same forward motion without sharing the same destination.",
"Bees move through a meadow with purposeful restlessness, visiting one bright blossom after another. Gardeners who plant a variety of flowers understand that a single crop cannot feed a colony for the whole season. Where wild corners and herbs are allowed to grow, the hum of insects becomes a reliable sign of a healthy yard. Small patches of neglect can nurture surprising life.",
"The museum gallery was arranged to tell a story without a single wall of text. Early tools led to woven cloth, then to ceramics, and finally to intricate machines powered by water and steam. Visitors moved slowly from case to case, pointing out familiar shapes in unfamiliar objects. Seeing everyday things from another century made invention feel less distant than expected.",
"Rainwater collected in the barrels beside the cabin, ready for the vegetable beds during dry weeks. Inside, a kettle sang on the stove while a notebook lay open beside a half-finished letter. Outside, the path to the woods was muddy but passable, lined with ferns that closed around the boots of anyone walking there. Simple routines made the remote house feel secure.",
"Public speaking rarely comes naturally, even to people who seem effortless on stage. The pulse quickens, the throat tightens, and a rehearsed opening can vanish in a single heartbeat. Experienced speakers prepare by practicing aloud, pacing deliberately, and focusing on one friendly face at a time. Nerves never disappear completely, but they can be turned into useful energy.",
"The bridge spanned a narrow gorge where the river ran fast and cold. Iron ribs arched overhead, carrying foot traffic above the roar of white water below. People crossed for different reasons: to reach the market, to visit family, or simply to stand at the middle and watch the current twist around the stones. It connected two hillsides as naturally as a handshake.",
"An afternoon storm changed the color of the lake in minutes. Calm blue water turned slate gray, then nearly black as wind drove ripples toward the shore. Sailors hauled their boats high onto the gravel and tied every line twice. When the clouds finally broke, the air smelled washed clean, and a pale streak of sunlight touched the far bank.",
"Bookshops survive by knowing their neighbors. The owner who remembers a customer's favorite mystery novel can recommend something better than any algorithm, adding a story about why it worked. Shelves lean slightly under the weight of well-loved volumes, and handwritten notes peek from between pages. Even an unplanned visit can send someone home with an unexpected new companion.",
"Repairing an old object asks for a different kind of attention than buying a new one. A cracked handle, a loose hinge, or a frayed cord each has a history that tells you how the thing was used. The fix may take an hour and leave a visible seam, yet the object returns to service with a stronger bond to its owner. Care leaves its own quiet mark.",
"At the edge of the desert, the sky seemed larger than anywhere else. Mesas rose in flat, rust-colored layers, and the few roads were straight enough to see their distant vanishing point. Midday heat pressed down until dusk finally loosened its grip. Then the ground cooled quickly, stars appeared in sharp clusters, and the silence felt wide enough to hold every thought.",
"Teams work best when they make it safe to admit what they do not know. A mistaken assumption raised early costs minutes, while the same mistake discovered late can cost weeks. Clear notes, shared calendars, and short check-ins give everyone a chance to adjust before small problems grow. Trust is built through ordinary honesty rather than dramatic gestures.",
"The harbor market opened before sunrise with lamps strung above the stalls. Fishermen unloaded crates while buyers checked the catch with practiced eyes, asking about the tide and the weather. By midmorning the crowd had grown loud and cheerful, weaving between baskets of herbs and stacked nets. A cup of hot tea tasted better there than in any quiet cafe.",
"Every craft has a moment when the basic motions finally stop requiring constant thought. The potter's hands center the clay without measuring, the painter mixes a shade by instinct, and the typist finds a steady rhythm across the keys. That freedom is earned through repetition, not talent alone. Once the mechanics become automatic, attention is free for finer choices."
];
let passageText=PASSAGES[0],lastPassageIndex=-1,currentPassageIndex=0;
const recentPassages=[];
function pickPassageIndex(){
  if(PASSAGES.length<=1) return 0;
  const avoid=new Set(recentPassages);
  avoid.add(lastPassageIndex);
  let pool=[];
  for(let i=0;i<PASSAGES.length;i++) if(!avoid.has(i)) pool.push(i);
  if(!pool.length) for(let i=0;i<PASSAGES.length;i++) if(i!==lastPassageIndex) pool.push(i);
  const idx=pool[Math.floor(Math.random()*pool.length)];
  recentPassages.push(idx);
  while(recentPassages.length>Math.min(10,PASSAGES.length-1)) recentPassages.shift();
  return idx;
}
function selectNewPassage(index){
  currentPassageIndex=(typeof index==='number'&&index>=0&&index<PASSAGES.length)?index:pickPassageIndex();
  lastPassageIndex=currentPassageIndex;
  passageText=PASSAGES[currentPassageIndex];
  return currentPassageIndex;
}
function setPassageFromHost(text,index){
  if(typeof text==='string'&&text.length){
    passageText=text;
    currentPassageIndex=(typeof index==='number'&&index>=0&&index<PASSAGES.length)?index:-1;
    if(currentPassageIndex>=0) lastPassageIndex=currentPassageIndex;
    return true;
  }
  return false;
}
const colors=["#b9f36b","#54d8d0","#ffb36b","#a98cff","#ff7e9d"];
const NAME_KEY="velocity-player-name";
function getPlayerName(){const inp=$("#playerNameInput");const v=((inp&&inp.value)||localStorage.getItem(NAME_KEY)||"").trim().replace(/\s+/g," ").slice(0,18);if(v){try{localStorage.setItem(NAME_KEY,v)}catch(e){}}return v||"Racer";}
function syncPlayerNameInput(){const inp=$("#playerNameInput");if(!inp)return;let saved="";try{saved=(localStorage.getItem(NAME_KEY)||"").trim()}catch(e){}if(saved&&!inp.value)inp.value=saved;}
const names=["You","Roshi","Nova","Pixel","Blitz"];
let mode="solo",difficulty="easy",started=false,running=false,finished=false,startAt=0,timerInt=null,botInt=null,typed="",correct=0,roomRole="",peer=null,connections=[],roomCode="",players={},raceId=0,hostStarted=false;
let resultSubmitted=false;
let roomJoinable=false,hostReconnectTimer=null,hostReconnectTries=0,hostReconnecting=false,joinRetryTimer=null,joinRetryCount=0,joinCancelled=false,activeJoinConn=null;
const HOST_RECONNECT_MAX=5,JOIN_RETRY_MAX=5;
let mySlot=0; // host=0, guest assigned by host
let myReady=false, hostOffline=false, guestOfflineTimer=null, guestReconnectTimer=null, closingRoom=false, startSent=false, guestConnectFn=null;
const HOST_OFFLINE_GRACE_MS=45000;
let raceStandings=null, localFinishSent=false, raceStartWall=0;
let raceTransitionTimer=null;
const botspeed={easy:27,medium:43,hard:61};
function toast(m){let t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
const API_BASE=(location.hostname==="localhost"||location.hostname==="127.0.0.1")?"http://localhost:3000":"https://YOUR-RENDER-SERVICE.onrender.com";
function submitRaceResult(playerName,wpm,accuracy,elapsedMs){if(resultSubmitted)return;resultSubmitted=true;const name=String(playerName||getPlayerName()||"Racer").slice(0,18);fetch(API_BASE+"/api/race-results",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({playerName:name,wpm:Number(wpm)||0,accuracy:Number(accuracy)||0,raceDurationMs:Number(elapsedMs)||0})}).then(async r=>{let data=null;try{data=await r.json()}catch(e){}if(!r.ok){toast((data&&data.error)||"Could not save result");return}toast("Result saved to leaderboard");if(typeof fetchLeaderboard==="function")fetchLeaderboard()}).catch(()=>{toast("Could not save result (server offline?)")})}
function formatRaceTime(ms){let s=Math.max(0,Math.floor((Number(ms)||0)/1000));return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`}
function formatDate(iso){if(!iso)return "";try{let d=new Date(iso);if(Number.isNaN(d.getTime()))return "";return d.toLocaleString()}catch(e){return ""}}
function fetchLeaderboard(){let statusEl=$("#leaderboardStatus"),bodyEl=$("#leaderboardBody");if(!statusEl||!bodyEl)return;statusEl.textContent="Loading leaderboard…";fetch(API_BASE+"/api/leaderboard?limit=20").then(async r=>{let data=null;try{data=await r.json()}catch(e){}if(!r.ok){statusEl.textContent=(data&&data.error)||"Could not load leaderboard.";bodyEl.innerHTML="";return}let rows=(data&&data.results)||[];if(!rows.length){statusEl.textContent="No results yet. Finish a race to appear here.";bodyEl.innerHTML="";return}statusEl.textContent=`Top ${rows.length} results (by WPM)`;bodyEl.innerHTML=rows.map((row,i)=>`<tr><td>${i+1}</td><td>${String(row.playerName||"Racer").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}</td><td>${row.wpm??0}</td><td>${row.accuracy??0}%</td><td>${formatRaceTime(row.raceDurationMs)}${row.createdAt?`<div style="font-size:10px;color:#738ba5;margin-top:2px">${formatDate(row.createdAt)}</div>`:""}</td></tr>`).join("")}).catch(()=>{statusEl.textContent="Could not load leaderboard (server offline?).";bodyEl.innerHTML=""})}
function carSVG(color){return `<svg viewBox="0 0 120 42" aria-hidden="true"><ellipse cx="60" cy="35" rx="48" ry="4" fill="#09121b55"/><path d="M12 26 L18 17 Q25 11 42 10 L70 8 Q83 10 94 20 L108 23 Q113 25 112 31 L108 34 L10 34Z" fill="${color}"/><path d="M32 17 L45 12 L68 11 Q79 12 87 21 L31 21Z" fill="#183345"/><path d="M49 12 L48 21 M70 11 L78 21" stroke="#a6d8e1" stroke-width="1.4"/><circle cx="31" cy="33" r="8" fill="#101b27"/><circle cx="31" cy="33" r="4" fill="#9aa9b5"/><circle cx="91" cy="33" r="8" fill="#101b27"/><circle cx="91" cy="33" r="4" fill="#9aa9b5"/><path d="M106 25h5v5h-5" fill="#ffe8a4"/></svg>`}
function escapeHtml(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function renderTrack(count=5){
  let lane=$("#lanes"); if(!lane) return;
  lane.innerHTML=""; const leg=$("#legend"); if(leg) leg.innerHTML="";
  const activeIds=(mode==='friends'&&roomRole)?Object.keys(players).map(Number).filter(n=>!Number.isNaN(n)).sort((a,b)=>a-b):[0,1,2,3,4];
  const maxId=activeIds.length?Math.max(...activeIds)+1:count;
  const n=Math.max(count, maxId);
  for(let i=0;i<n;i++){
    if(mode==='friends'&&roomRole && !players[i]) continue;
    const p=players[i]||{};
    const isYou=(mode==='solo'&&i===0) || (mode==='friends'&&roomRole && i===mySlot);
    const label=escapeHtml(p.name || names[i] || ('Racer '+(i+1)));
    let row=document.createElement("div");
    const color=colors[i%colors.length];
    row.className="car-row"+(isYou?" you":"");
    row.dataset.id=i;
    row.innerHTML='<div class="car-name" title="'+label+'" style="border-left:3px solid '+color+'">'+label+(isYou?' <span class="you-tag">YOU</span>':'')+'</div><div class="car" id="car'+i+'" style="left:'+(Math.max(0,Math.min(1,p.progress||0))*78)+'%">'+carSVG(color)+'</div>';
    lane.append(row);
    if(leg){let li=document.createElement("div");li.className="legend-item"+(isYou?" you":"");li.innerHTML='<i class="legend-dot" style="background:'+colors[i%colors.length]+'"></i><span>'+label+'</span>'+(isYou?'<span class="legend-you">YOU</span>':'');leg.append(li)}
  }
}
function connectedSlots(){return Object.keys(players).map(Number).filter(s=>players[s]&&!players[s].disconnected).sort((a,b)=>a-b)}
function allGuestsReady(){const guests=connectedSlots().filter(s=>s!==0);return guests.length?guests.every(s=>!!players[s].ready):true}
function lobbyVisible(){return mode==="friends"&&!!roomRole&&mySlot>=0&&!started&&!finished}
function renderLobby(){
  const lobby=$("#lobby"); if(!lobby) return;
  const startBtn=$("#startBtn"); if(startBtn) startBtn.disabled=lobbyVisible();
  if(!lobbyVisible()){
    if(!lobby.classList.contains("screen-out")) lobby.classList.remove("show");
    const codeEl=$("#lobbyRoomCode"); if(codeEl) codeEl.textContent="-----";
    const countEl=$("#lobbyCount"); if(countEl) countEl.textContent="0";
    const countLabel=$("#lobbyCountLabel"); if(countLabel) countLabel.textContent="PLAYER CONNECTED";
    const listEl=$("#lobbyPlayers"); if(listEl) listEl.innerHTML="";
    const readyBtn=$("#readyBtn"); if(readyBtn){readyBtn.classList.remove("is-ready");readyBtn.textContent="Not ready"}
    const startLobbyBtn=$("#lobbyStartBtn"); if(startLobbyBtn) startLobbyBtn.disabled=true;
    return;
  }
  lobby.classList.add("show");
  const slots=connectedSlots();
  const codeEl=$("#lobbyRoomCode"); if(codeEl) codeEl.textContent=roomCode||"-----";
  const countEl=$("#lobbyCount"); if(countEl) countEl.textContent=slots.length;
  const countLabel=$("#lobbyCountLabel"); if(countLabel) countLabel.textContent=slots.length===1?"PLAYER CONNECTED":"PLAYERS CONNECTED";
  const listEl=$("#lobbyPlayers");
  if(listEl){
    listEl.innerHTML=slots.map(slot=>{
      const p=players[slot]||{};
      const isHost=slot===0, isYou=slot===mySlot;
      const ready=isHost?true:!!p.ready;
      const label=escapeHtml(p.name||names[slot]||('Racer '+(slot+1)));
      const color=colors[slot%colors.length];
      return '<div class="lobby-player'+(isYou?' you':'')+(ready?' is-ready':'')+'" data-slot="'+slot+'">'+
        '<span class="lobby-dot" style="background:'+color+';color:'+color+'"></span>'+
        '<div class="lobby-player-info"><strong title="'+label+'">'+label+'</strong>'+(isHost?'<span class="host-tag">HOST</span>':'')+(isYou?' <span class="you-tag">YOU</span>':'')+'</div>'+
        '<div class="lobby-player-status"><span class="lobby-conn"><i></i>CONNECTED</span>'+
        '<span class="lobby-ready '+(ready?'ready':'not-ready')+'">'+(ready?'READY':'NOT READY')+'</span></div></div>';
    }).join("");
  }
  const readyBtn=$("#readyBtn"), startLobbyBtn=$("#lobbyStartBtn"), leaveBtn=$("#leaveRoomBtn");
  const isHost=roomRole==="host";
  if(readyBtn){readyBtn.style.display=isHost?"none":"";readyBtn.textContent=myReady?"READY ✓":"Not ready";readyBtn.classList.toggle("is-ready",!!myReady);readyBtn.disabled=hostOffline||mySlot<0}
  if(startLobbyBtn){startLobbyBtn.style.display=isHost?"":"none";startLobbyBtn.disabled=!(isHost&&roomJoinable&&!hostOffline&&!startSent&&allGuestsReady())}
  if(leaveBtn) leaveBtn.textContent=isHost?"Close room":"Leave room";
  const statusEl=$("#lobbyStatus");
  if(statusEl){
    if(hostOffline) statusEl.textContent="Host disconnected. Returning to lobby...";
    else if(isHost) statusEl.textContent=allGuestsReady()?"Everyone is ready — start the race!":"Waiting for all players to get ready";
    else if(myReady) statusEl.textContent="You're ready! Waiting for the host to start the race.";
    else statusEl.textContent="Tap Ready to tell the host you're in.";
  }
}
function setMode(m){mode=m;$$(".mode").forEach(b=>b.classList.toggle("active",b.dataset.mode===m));$("#roomControls").style.opacity=m==="friends"?"1":".42";$("#roomControls").style.pointerEvents=m==="friends"?"auto":"none";$("#connectionLabel").textContent=m==="solo"?"Practice mode":roomRole?`${roomRole} · ${roomCode}`:"Friend room";renderLobby();}
$$(".mode").forEach(b=>b.onclick=()=>setMode(b.dataset.mode));$$(".diff").forEach(b=>b.onclick=()=>{difficulty=b.dataset.diff;$$(".diff").forEach(x=>x.classList.toggle("active",x===b))});
$("#hostBtn").onclick=hostRoom;$("#joinBtn").onclick=joinRoom;
function makeRoomCode(){const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";let out="";for(let i=0;i<5;i++) out+=chars[Math.floor(Math.random()*chars.length)];return out;}
function scheduleHostReconnect(code){
  if(hostReconnectTimer||hostReconnecting||roomRole!=="host"||!peer||peer.destroyed)return;
  if(hostReconnectTries>=HOST_RECONNECT_MAX){Sound.error();closeRoomFromHost("offline","Host connection lost. Please create a new room.");return;}
  hostReconnecting=true;hostReconnectTries++;
  const delay=Math.min(1000*Math.pow(2,hostReconnectTries-1),8000);
  roomJoinable=false;
  setRoomNote("Connection lost. Reconnecting... room code not joinable yet.");
  setConnLabel("Reconnecting...");
  hostReconnectTimer=setTimeout(()=>{
    hostReconnectTimer=null;
    if(roomRole!=="host"||!peer||peer.destroyed){hostReconnecting=false;return;}
    try{
      if(peer.disconnected) peer.reconnect();
    }catch(_){hostReconnecting=false;scheduleHostReconnect(code);return;}
    setTimeout(()=>{
      if(roomRole!=="host"||!peer||peer.destroyed){hostReconnecting=false;return;}
      if(peer.disconnected){hostReconnecting=false;scheduleHostReconnect(code);return;}
      hostReconnecting=false;hostReconnectTries=0;roomJoinable=true;roomCode=code;
      const inp=$("#roomInput");if(inp)inp.value=code;
      setRoomNote("Room reconnected. Share code "+code+" (up to 5 racers).");
      setConnLabel("host · "+code);
      toast("Room reconnected. Share code: "+code);
    },1500);
  },delay);
}
function hostRoom(){if(!window.Peer){Sound.error();toast("Peer connection library unavailable. Check internet.");return}cleanupPeer();roomRole="host";mySlot=0;const myName=getPlayerName();const code=makeRoomCode();const hostPeerId="velocity-"+code;peer=new Peer(hostPeerId,{debug:0});
  peer.on("open",()=>{
    if(roomRole!=="host"||!peer||peer.id!==hostPeerId) return;
    const wasReconnecting=hostReconnecting||hostReconnectTries>0;
    clearHostReconnect();
    const hadPlayers=!!players[0];
    roomCode=code;roomJoinable=true;mySlot=0;
    const inp=$("#roomInput");if(inp)inp.value=code;
    if(!players[0]){players={0:{name:myName,progress:0,wpm:0,acc:100,done:false,ready:true}};renderTrack(2);} else {players[0].name=myName;players[0].ready=true;}
    setRoomNote((wasReconnecting?"Room reconnected.":"Room created.")+" Share code "+code+" (up to 5 racers).");
    setConnLabel("host · "+code);
    setMode("friends");
    renderLobby();
    if(!hadPlayers) toast("Room ready — share code: "+code);
    else if(wasReconnecting){ toast("Room reconnected. Share code: "+code); broadcastState(); }
  });
  peer.on("connection",conn=>{conn.on("open",()=>{
    if(roomRole!=="host"||closingRoom){try{conn.close()}catch(_){}return;}
    if(connections.length>=4){try{conn.send({type:"full"});}catch(_){}try{conn.close()}catch(_){}return}
    connections=connections.filter(c=>c&&c!==conn&&c.open);
    conn._slot=null;conn._closedHandled=false;
    connections.push(conn);
    conn.on("data",d=>hostMessage(conn,d));
    conn.on("close",()=>{
      if(roomRole!=="host"||conn._closedHandled) return;
      conn._closedHandled=true;
      connections=connections.filter(c=>c!==conn);
      const slot=conn._slot;
      if(slot!=null && players[slot]){
        if(!started){
          delete players[slot]; // remove from waiting lobby, no stale entries
        }else{
          players[slot].disconnected=true;
          players[slot].progress=players[slot].progress||0;
        }
      }
      Sound.disconnect();toast("A racer disconnected");
      broadcastState();renderLobby();
      if(roomRole==='host'&&started&&!finished){ const standings=buildStandings(); const allDone=standings.filter(r=>!r.done && !r.disconnected).length===0; broadcast({type:'results',standings,final:allDone}); showResults(standings,allDone); }
    });
    conn.on("error",()=>{});
    try{conn.send({type:"welcome",room:roomCode, state:roomState()});}catch(_){}
  });});
  peer.on("disconnected",()=>{
    if(roomRole!=="host"||!peer||peer.destroyed) return;
    roomJoinable=false;
    setRoomNote("Connection lost. Reconnecting... room code not joinable yet.");
    setConnLabel("Reconnecting...");
    scheduleHostReconnect(code);
  });
  peer.on("close",()=>{
    if(roomRole!=="host") return;
    clearHostReconnect();
    closeRoomFromHost("offline","Room closed. Please create a new room.");
  });
  peer.on("error",e=>{
    const type=(e&&e.type)||"unknown";
    if(type==="unavailable-id"){broadcast({type:'room-closed',reason:'offline'});cleanupPeer();hostRoom();return;}
    if(roomRole!=="host") return;
    if(type==="network"||type==="server-error"||type==="socket-error"||type==="socket-closed"||type==="disconnected"){
      roomJoinable=false;
      setRoomNote("Connection issue. Reconnecting... room code not joinable yet.");
      setConnLabel("Reconnecting...");
      scheduleHostReconnect(code);
      return;
    }
    Sound.error();toast("Connection issue: "+type);
  });
}
function joinRoom(){const codeRaw=($("#roomInput")?.value||"").trim().toUpperCase().replace(/^VELOCITY-/,"");if(!codeRaw){toast("Enter a room code first");return}if(!window.Peer){Sound.error();toast("Peer connection library unavailable.");return}cleanupPeer();joinCancelled=false;joinRetryCount=0;roomRole="guest";mySlot=-1;myReady=false;roomCode=codeRaw;const inp=$("#roomInput");if(inp)inp.value=codeRaw;const myName=getPlayerName();setMode("friends");
  const connectToHost=()=>{
    if(joinCancelled||roomRole!=="guest"||!peer||peer.destroyed) return;
    if(peer.disconnected){try{peer.reconnect()}catch(_){} }
    const connTarget="velocity-"+codeRaw;
    let settled=false;
    const conn=peer.connect(connTarget,{reliable:true});
    activeJoinConn=conn;connections=[conn];
    const retryOrFail=(reason)=>{
      if(settled||joinCancelled||roomRole!=="guest"||!peer||peer.destroyed) return;
      settled=true;
      try{conn.close()}catch(_){}
      if(joinRetryCount < JOIN_RETRY_MAX){
        joinRetryCount++;
        const delay=Math.min(1000*Math.pow(2,joinRetryCount-1),8000);
        setRoomNote(reason==="offline"?"Host is offline or room code is unavailable. Retrying ("+joinRetryCount+"/"+JOIN_RETRY_MAX+")...":"Host not available yet. Retrying ("+joinRetryCount+"/"+JOIN_RETRY_MAX+")...");
        joinRetryTimer=setTimeout(()=>{joinRetryTimer=null; if(!joinCancelled&&roomRole==="guest"&&peer&&!peer.destroyed) connectToHost();},delay);
      } else {
        Sound.error();
        returnGuestToHome("Host is offline or room code is unavailable.");
      }
    };
    conn.on("open",()=>{
      if(joinCancelled||roomRole!=="guest"){try{conn.close()}catch(_){}return;}
      settled=true;clearJoinRetry();joinCancelled=false;clearGuestOfflineTimers();hostOffline=false;activeJoinConn=conn;connections=[conn];
      try{conn.send({type:"hello",name:myName,ready:myReady});}catch(_){}
      setRoomNote("Connected! Waiting for host to start.");
      setConnLabel("Connected room");
      toast("Connected to race room");
      renderLobby();
    });
    conn.on("data",d=>guestMessage(d));
    conn.on("close",()=>{
      if(joinCancelled||roomRole!=="guest") return;
      if(!settled){retryOrFail("closed");return;}
      handleGuestHostOffline();
    });
    conn.on("error",()=>{ if(!settled) retryOrFail("conn-error"); });
  };

  const retryUnavailable=()=>{
    if(joinCancelled||roomRole!=="guest"||!peer||peer.destroyed||hostOffline) return;
    if(activeJoinConn){try{activeJoinConn.close()}catch(_){} activeJoinConn=null;}
    if(joinRetryCount < JOIN_RETRY_MAX){
      joinRetryCount++;
      const delay=Math.min(1000*Math.pow(2,joinRetryCount-1),8000);
      setRoomNote("Host is offline or room code is unavailable. Retrying ("+joinRetryCount+"/"+JOIN_RETRY_MAX+")...");
      if(joinRetryTimer) clearTimeout(joinRetryTimer);
      joinRetryTimer=setTimeout(()=>{joinRetryTimer=null; if(!joinCancelled&&roomRole==="guest"&&peer&&!peer.destroyed) connectToHost();},delay);
    } else {
      Sound.error();
      returnGuestToHome("Host is offline or room code is unavailable.");
    }
  };

  guestConnectFn=connectToHost;
  peer=new Peer();
  peer.on("open",()=>{ if(joinCancelled||roomRole!=="guest") return; setRoomNote("Connecting to room "+codeRaw+"..."); connectToHost(); });
  peer.on("disconnected",()=>{
    if(joinCancelled||roomRole!=="guest"||!peer||peer.destroyed) return;
    try{peer.reconnect()}catch(_){}
  });
  peer.on("close",()=>{
    if(joinCancelled||roomRole!=="guest") return;
    if(hostOffline||connections.some(c=>c&&c.open)){handleGuestHostOffline();return}
    Sound.error();returnGuestToHome("Connection closed. Please try joining again.");
  });
  peer.on("error",e=>{
    const type=(e&&e.type)||"unknown";
    if(joinCancelled||roomRole!=="guest") return;
    if(type==="peer-unavailable"){
      retryUnavailable();
      return;
    }
    if(type==="network"||type==="server-error"||type==="socket-error"||type==="socket-closed"){
      setRoomNote("Connection issue. Retrying...");
      return;
    }
    if(type==="unavailable-id"){ // rare for guest random id; retry by recreating peer
      try{peer&&peer.destroy()}catch(_){}peer=null;
      clearJoinRetry();joinCancelled=false;joinRetryCount=0;roomRole="guest";roomCode=codeRaw;
      setRoomNote("Connection issue. Retrying...");
      // simple recreate
      peer=new Peer();
      peer.on("open",()=>{ if(joinCancelled||roomRole!=="guest") return; connectToHost(); });
      peer.on("disconnected",()=>{ if(joinCancelled||roomRole!=="guest"||!peer||peer.destroyed) return; try{peer.reconnect()}catch(_){} });
      peer.on("close",()=>{ if(joinCancelled||roomRole!=="guest") return; clearJoinRetry();Sound.error();toast("Connection closed. Please try joining again.");setConnLabel("Friend room"); });
      peer.on("error",e2=>{ const t2=(e2&&e2.type)||"unknown"; if(joinCancelled||roomRole!=="guest") return; if(t2==="peer-unavailable"){retryUnavailable();return;} if(t2==="network"||t2==="server-error"||t2==="socket-error"||t2==="socket-closed"){setRoomNote("Connection issue. Retrying...");return;} Sound.error();toast("Peer error: "+t2); });
      return;
    }
    Sound.error();toast("Peer error: "+type);
  });
}
function clearHostReconnect(){hostReconnecting=false;hostReconnectTries=0;if(hostReconnectTimer){clearTimeout(hostReconnectTimer);hostReconnectTimer=null;}}
function clearJoinRetry(){joinCancelled=true;if(joinRetryTimer){clearTimeout(joinRetryTimer);joinRetryTimer=null;}joinRetryCount=0;activeJoinConn=null;}
function setRoomNote(msg){const note=$("#roomNote");if(note)note.textContent=msg;}
function setConnLabel(msg){const cl=$("#connectionLabel");if(cl)cl.textContent=msg;}
function markRoomUnavailable(msg){roomJoinable=false;roomCode="";const inp=$("#roomInput");if(inp)inp.value="";setConnLabel("Friend room");setRoomNote(msg||"Room unavailable. Create a new room.");}
function clearGuestOfflineTimers(){if(guestOfflineTimer){clearTimeout(guestOfflineTimer);guestOfflineTimer=null}if(guestReconnectTimer){clearInterval(guestReconnectTimer);guestReconnectTimer=null}}
function handleGuestHostOffline(){
  if(roomRole!=="guest"||joinCancelled||hostOffline) return;
  hostOffline=true;
  if(joinRetryTimer){clearTimeout(joinRetryTimer);joinRetryTimer=null}
  activeJoinConn=null;connections=[];
  setConnLabel("Friend room");
  setRoomNote("Host disconnected. Returning to lobby...");
  Sound.disconnect();toast("Host disconnected. Returning to lobby...");
  renderLobby();
  guestReconnectTimer=setInterval(()=>{
    if(roomRole!=="guest"||joinCancelled||!hostOffline){clearGuestOfflineTimers();return}
    if(peer&&!peer.destroyed&&guestConnectFn) guestConnectFn();
  },3000);
  guestOfflineTimer=setTimeout(()=>{returnGuestToHome("Host disconnected. Returning to lobby...")},HOST_OFFLINE_GRACE_MS);
}
function resetToHome(){
  clearInterval(botInt);botInt=null;
  clearInterval(timerInt);timerInt=null;
  exitRaceScreen();
  started=false;running=false;finished=false;localFinishSent=false;raceStandings=null;
  const race=$("#race"),setup=$("#setup"),lobby=$("#lobby"),results=$("#results");
  if(race)race.classList.remove("show");
  if(results)results.classList.remove("show");
  if(setup)setup.classList.remove("hide-screen");
  if(lobby)lobby.classList.remove("show");
  const pod=$("#podium");if(pod)pod.innerHTML="";
  const input=$("#typingInput");if(input){input.value="";input.disabled=false}
  setMode("solo");renderLobby();
}
function returnGuestToHome(message){
  if(roomRole!=="guest") return;
  const msg=message||"Returned to lobby.";
  cleanupPeer();
  const inp=$("#roomInput");if(inp)inp.value="";
  setRoomNote(msg);setConnLabel("Friend room");toast(msg);
  resetToHome();
}
function leaveRoomAsGuest(){
  if(roomRole!=="guest") return;
  if(connections[0]&&connections[0].open){try{connections[0].send({type:"leave",slot:mySlot})}catch(_){}}
  returnGuestToHome("You left the room.");
}
function closeRoomFromHost(reason,hostMsg){
  if(roomRole!=="host"||closingRoom) return;
  closingRoom=true;roomJoinable=false;renderLobby();
  const guestMsg=reason==="offline"?"Host disconnected. Returning to lobby...":"Host has closed the room.";
  const note=hostMsg||(reason==="offline"?"Room closed. Please create a new room.":"Host has closed the room.");
  broadcast({type:"room-closed",reason:reason||"host",message:guestMsg});
  setTimeout(()=>{
    closingRoom=false;
    if(roomRole!=="host") return;
    cleanupPeer();
    const inp=$("#roomInput");if(inp)inp.value="";
    setConnLabel("Friend room");setRoomNote(note);toast(note);
    resetToHome();
  },150);
}
function cleanupPeer(){
  clearHostReconnect();clearJoinRetry();clearGuestOfflineTimers();
  roomRole="";joinCancelled=true;closingRoom=false;
  try{connections.forEach(c=>{try{c.close()}catch(_){}})}catch(_){}
  if(peer){try{peer.destroy()}catch(_){}peer=null}
  connections=[];roomCode="";roomJoinable=false;activeJoinConn=null;mySlot=0;myReady=false;hostOffline=false;startSent=false;guestConnectFn=null;raceStandings=null;localFinishSent=false;players={};
}
function roomState(){
  const list=Object.keys(players).map(Number).sort((a,b)=>a-b).map(i=>({slot:i,name:players[i].name||('Racer '+(i+1)),progress:+(players[i].progress||0),wpm:+(players[i].wpm||0),acc:+(players[i].acc||100),done:!!players[i].done,finishedAt:players[i].finishedAt||null,elapsedMs:players[i].elapsedMs||null,disconnected:!!players[i].disconnected,ready:i===0?true:!!players[i].ready}));
  return {room:roomCode,players:list,hostSlot:0,started:!!started,finished:!!finished,passage:passageText};
}
function applyRoomState(state){
  if(!state||!Array.isArray(state.players)) return;
  if(!started&&typeof state.passage==='string'&&state.passage) setPassageFromHost(state.passage,state.passageIndex);
  const next={};
  state.players.forEach(p=>{ if(p&&typeof p.slot==='number') next[p.slot]={name:p.name||('Racer '+(p.slot+1)),progress:+(p.progress||0),wpm:+(p.wpm||0),acc:+(p.acc||100),done:!!p.done,finishedAt:p.finishedAt||null,elapsedMs:p.elapsedMs||null,disconnected:!!p.disconnected,ready:p.slot===0?true:!!p.ready}; });
  players=next;
  if(mySlot>=0&&players[mySlot]) myReady=!!players[mySlot].ready;
  renderTrack(Math.max(2,Object.keys(players).length));
  renderLobby();
}
function setCarProgress(slot,progress){
  const car=$("#car"+slot); if(car) car.style.left=(Math.max(0,Math.min(1,+progress||0))*78)+"%";
}
function broadcastState(){ broadcast({type:'state', state:roomState()}); }
function buildStandings(){
  const ids=Object.keys(players).map(Number).sort((a,b)=>a-b);
  const rows=ids.map(id=>{ const p=players[id]||{}; return {slot:id,name:p.name||('Racer '+(id+1)),wpm:+(p.wpm||0),acc:+(p.acc||100),done:!!p.done,finishedAt:p.finishedAt||null,elapsedMs:p.elapsedMs||null,disconnected:!!p.disconnected,progress:+(p.progress||0)}; });
  const doneRows=rows.filter(r=>r.done && r.finishedAt!=null).sort((a,b)=>a.finishedAt-b.finishedAt || b.wpm-a.wpm || b.acc-a.acc || a.slot-b.slot);
  const dnfRows=rows.filter(r=>!(r.done && r.finishedAt!=null)).sort((a,b)=>b.progress-a.progress || b.wpm-a.wpm || a.slot-b.slot);
  return doneRows.concat(dnfRows).map((r,i)=>Object.assign({},r,{place:i+1}));
}
function renderPodium(standings, final){
  const rows=(Array.isArray(standings)?standings:[]).map(r=>Object.assign({},r,{isYou:r.slot===mySlot}));
  const podium=$("#podium"); if(podium){ podium.innerHTML = rows.map(r=>{
    const medal=r.place===1?'🥇':r.place===2?'🥈':r.place===3?'🥉':('#'+r.place);
    const status=r.done?'<span class="podium-time">FINISHED</span>':(r.disconnected?'<span class="podium-dnf">DISCONNECTED</span>':'<span class="podium-dnf">DNF</span>');
    return '<div class="podium-row '+(r.isYou?'you ':'')+'place-'+r.place+'"><div class="podium-place">'+medal+'</div><div class="podium-name">'+escapeHtml(r.name)+(r.isYou?' <span class="you-tag">YOU</span>':'')+'</div><div class="podium-stats"><span>'+r.wpm+' WPM</span><span>'+r.acc+'%</span>'+status+'</div></div>';
  }).join(''); }
  const title=$("#resultTitle"); if(title) title.textContent = final? ((rows.find(r=>r.isYou&&r.place===1))?'You won! 🏆':'Race results') : 'Race standings';
  const text=$("#resultText"); if(text) text.textContent = final? 'Final standings for this race.' : 'Live standings — waiting for other racers to finish...';
}
function exitRaceScreen(){
  if(raceTransitionTimer){clearTimeout(raceTransitionTimer);raceTransitionTimer=null}
  document.body.classList.remove("in-race");
  [$("#setup"),$("#lobby")].forEach(el=>el&&el.classList.remove("screen-out"));
}
function showResults(standings, final){
  raceStandings=standings;
  if(final) exitRaceScreen();
  renderPodium(standings, !!final);
  const me=(Array.isArray(standings)?standings:[]).find(r=>r.slot===mySlot);
  if(me){ $("#finalWpm").textContent=me.wpm||0; $("#finalAccuracy").textContent=(me.acc||0)+"%"; if(me.done){ const ms=me.elapsedMs!=null?+me.elapsedMs:(me.finishedAt!=null&&raceStartWall?me.finishedAt-raceStartWall:null); if(ms!=null) $("#finalTime").textContent=formatRaceTime(Math.max(0,ms)); } }
  $("#results").classList.add("show");
}
function handleFinishReport(slot, payload){
  if(!players[slot]) players[slot]={name:'Racer '+(slot+1),progress:0};
  const standingsNow=buildStandings();
  if(players[slot].done){
    const conn=connections.find(c=>c&&c._slot===slot);
    if(conn&&conn.open){ try{conn.send({type:'results', standings:standingsNow, final:standingsNow.filter(r=>!r.done && !r.disconnected).length===0});}catch(_){} }
    return;
  }
  const now=Date.now();
  const elapsed=(payload && typeof payload.elapsedMs==='number')?Math.max(0,payload.elapsedMs):Math.max(0,now-(raceStartWall||now));
  players[slot].done=true;
  players[slot].elapsedMs=elapsed;
  // Host timeline is authoritative; durations avoid wall-clock skew between machines.
  players[slot].finishedAt=raceStartWall?(raceStartWall+elapsed):now;
  players[slot].wpm=+(payload&&payload.wpm)||players[slot].wpm||0;
  players[slot].acc=+(payload&&payload.acc)||players[slot].acc||100;
  players[slot].progress=1;
  players[slot].name=((payload&&payload.name)||players[slot].name||('Racer '+(slot+1))).toString().slice(0,18);
  setCarProgress(slot,1);
  const standings=buildStandings();
  const allDone = standings.filter(r=>!r.done && !r.disconnected).length===0;
  broadcast({type:'results', standings, final:allDone});
  showResults(standings, allDone);
}
function hostMessage(conn,d){
  if(roomRole!=="host"||closingRoom||!d||!d.type) return;
  if(d.type==="hello"){
    let slot=conn._slot;
    if(slot==null){
      slot=null;
      for(let i=1;i<=4;i++){
        if(!connections.some(c=>c&&c!==conn&&c._slot===i&&c.open)){slot=i;break;}
      }
      if(slot==null){ try{conn.send({type:'full'});}catch(_){} try{conn.close()}catch(_){} return; }
      conn._slot=slot;
    }
    players[slot]={name:(d.name||('Racer '+(slot+1))).toString().slice(0,18),progress:0,wpm:0,acc:100,done:false,finishedAt:null,elapsedMs:null,disconnected:false,ready:!!d.ready};
    try{conn.send({type:'welcome', room:roomCode, you:slot, state:roomState()});}catch(_){}
    broadcastState();
    renderTrack(Math.max(2,Object.keys(players).length));
    renderLobby();
    return;
  }
  const slot=conn._slot;
  if(slot==null) return;
  if(d.type==="ready"){
    if(!players[slot]) return;
    players[slot].ready=!!d.ready;
    broadcastState();
    renderLobby();
    return;
  }
  if(d.type==="leave"){
    delete players[slot];
    connections=connections.filter(c=>c!==conn);
    try{conn.close()}catch(_){}
    broadcastState();renderLobby();
    Sound.disconnect();toast("A racer left the room");
    return;
  }
  if(d.type==="progress"){
    if(!players[slot]) players[slot]={name:'Racer '+(slot+1),progress:0,wpm:0,acc:100,done:false};
    if(players[slot].done) return;
    players[slot].progress=Math.max(0,Math.min(1,+d.progress||0));
    if(typeof d.wpm==='number') players[slot].wpm=d.wpm;
    if(typeof d.acc==='number') players[slot].acc=d.acc;
    // relay to other guests and update host's own car row
    connections.forEach(c=>{ if(c&&c.open&&c!==conn){ try{c.send({type:'progress',slot,progress:players[slot].progress,wpm:players[slot].wpm,acc:players[slot].acc});}catch(_){}} });
    setCarProgress(slot,players[slot].progress);
    return;
  }
  if(d.type==="finish"){
    handleFinishReport(slot, d);
    return;
  }
}
function guestMessage(d){
  if(roomRole!=="guest"||!d||!d.type) return;
  if(d.type==="full"){Sound.error();toast("Room is full (5 racers max)"); returnGuestToHome("Room is full (5 racers max)"); return}
  if(d.type==="room-closed"){
    returnGuestToHome(d.message||(d.reason==="offline"?"Host disconnected. Returning to lobby...":"Host has closed the room."));
    return;
  }
  if(d.type==="welcome"){
    roomCode=d.room||roomCode;
    if(typeof d.you==='number') mySlot=d.you;
    clearGuestOfflineTimers();hostOffline=false;
    if(d.state) applyRoomState(d.state);
    setRoomNote("Joined room "+roomCode+" — host controls the start.");
    toast("Joined race room");
    renderLobby();
    return;
  }
  if(d.type==="state"){
    if(typeof d.you==='number') mySlot=d.you;
    if(d.state) applyRoomState(d.state);
    else if(Array.isArray(d.players)) applyRoomState({players:d.players,room:d.room});
    renderLobby();
    return;
  }
  if(d.type==="start"){ if(typeof d.you==='number') mySlot=d.you; beginRace(true,d); return; }
  if(d.type==="progress"){
    const slot=d.slot;
    if(typeof slot!=='number') return;
    if(!players[slot]) players[slot]={name:'Racer '+(slot+1),progress:0,wpm:0,acc:100,done:false};
    if(players[slot].done) return;
    players[slot].progress=Math.max(0,Math.min(1,+d.progress||0));
    if(typeof d.wpm==='number') players[slot].wpm=d.wpm;
    if(typeof d.acc==='number') players[slot].acc=d.acc;
    setCarProgress(slot,players[slot].progress);
    return;
  }
  if(d.type==="results"){
    raceStandings=d.standings||d.results||[];
    showResults(raceStandings, !!d.final);
    return;
  }
}
function broadcast(d){connections.forEach(c=>{if(c&&c.open){try{c.send(d)}catch(_){}}})}
function raceTransition(){
  const race=$("#race"),setup=$("#setup"),lobby=$("#lobby");
  if(!race) return;
  clearTimeout(raceTransitionTimer);
  const alreadyInRace=document.body.classList.contains("in-race");
  if(!alreadyInRace){
    document.body.classList.remove("in-race");
    const prev=(lobby&&lobby.classList.contains("show"))?lobby:setup;
    if(prev){prev.classList.remove("screen-out");void prev.offsetWidth;prev.classList.add("screen-out");}
    if(prev===lobby&&lobby) lobby.classList.add("show");
  }
  race.classList.remove("show");
  race.scrollIntoView({behavior:"auto",block:"start"});
  void race.offsetWidth;
  race.classList.add("show");
  const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  raceTransitionTimer=setTimeout(()=>{
    document.body.classList.add("in-race");
    [setup,lobby].forEach(el=>el&&el.classList.remove("screen-out","show","hide-screen"));
    raceTransitionTimer=null;
  },(alreadyInRace||reduced)?0:300);
}
function beginRace(fromHost=false,seedOrPayload){
  if(started&&!finished)return;
  if(mode==="friends"&&roomRole!=="host"&&!fromHost){toast("Ask the host to start the race");return}
  const payload=(seedOrPayload && typeof seedOrPayload==='object')?seedOrPayload:{seed:seedOrPayload};
  // Only solo and the multiplayer host choose passages; guests always use the host's exact text.
  if(mode==="solo"||roomRole==="host") selectNewPassage();
  else if(fromHost) setPassageFromHost(payload.passage,payload.passageIndex);
  Sound.start();raceId++;started=true;running=false;finished=false;resultSubmitted=false;localFinishSent=false;raceStandings=null;typed="";correct=0;hostStarted=true;startAt=0;raceStartWall=Date.now();
  const inp=$("#typingInput");if(inp){inp.value="";inp.disabled=false;}
  $("#results").classList.remove("show");const pod=$("#podium");if(pod)pod.innerHTML="";
  $("#raceTitle").textContent=mode==="solo"?"Solo sprint":"Friends · live race";
  drawPassage();
  $("#progressLabel").textContent=`Line 1 / ${lines.length}  ·  0 / ${passageText.length}`;
  $("#wpm").textContent="0";$("#accuracy").textContent="100%";$("#timer").textContent="00:00";
  if(mode==="solo"){
    mySlot=0;
    players={0:{name:getPlayerName(),progress:0,wpm:0,acc:100,done:false,finishedAt:null,elapsedMs:null},1:{name:"Roshi",progress:0,wpm:0,acc:100,done:false,finishedAt:null,elapsedMs:null},2:{name:"Nova",progress:0,wpm:0,acc:100,done:false,finishedAt:null,elapsedMs:null},3:{name:"Pixel",progress:0,wpm:0,acc:100,done:false,finishedAt:null,elapsedMs:null},4:{name:"Blitz",progress:0,wpm:0,acc:100,done:false,finishedAt:null,elapsedMs:null}};
    renderTrack(5);startBots();
  }else{
    if(roomRole==="host"){
      mySlot=0;
      if(!players[0]) players[0]={name:getPlayerName(),progress:0,wpm:0,acc:100,done:false};
      players[0].name=getPlayerName(); players[0].progress=0; players[0].wpm=0; players[0].acc=100; players[0].done=false; players[0].finishedAt=null; players[0].elapsedMs=null; players[0].disconnected=false;
      Object.keys(players).forEach(k=>{ const n=Number(k); if(n!==0){ players[n].progress=0; players[n].wpm=0; players[n].acc=100; players[n].done=false; players[n].finishedAt=null; players[n].elapsedMs=null; players[n].disconnected=false; }});
      renderTrack(Math.max(2,Object.keys(players).length));
      startSent=true;
      connections.forEach(c=>{ if(c&&c.open&&c._slot!=null){ try{c.send({type:'start', seed:Math.random(), you:c._slot, passage:passageText, passageIndex:currentPassageIndex, state:roomState()});}catch(_){}} });
    }else if(!fromHost){
      toast("Ask the host to start the race");return;
    } else {
      if(typeof payload.you==='number') mySlot=payload.you;
      if(payload.state) applyRoomState(payload.state);
      Object.keys(players).forEach(k=>{ const n=Number(k); players[n].progress=0; players[n].wpm=0; players[n].acc=100; players[n].done=false; players[n].finishedAt=null; players[n].elapsedMs=null; players[n].disconnected=false; });
      renderTrack(Math.max(2,Object.keys(players).length));
    }
  }
  clearInterval(timerInt);timerInt=null;renderLobby();raceTransition();focusTyping();
}
$("#startBtn").onclick=()=>{if(mode==="friends"){if(roomRole!=="host"){toast("Create a room or join a host room first");return}if(lobbyVisible()){toast("Use the lobby Start race button");return}}beginRace();};
$("#lobbyStartBtn").onclick=()=>{
  if(roomRole!=="host"||mode!=="friends"){toast("Only the host can start the race");return}
  if(started||finished||startSent){toast("Race already started");return}
  if(!allGuestsReady()){toast("Waiting for all players to get ready");return}
  beginRace();
};
$("#readyBtn").onclick=()=>{
  if(roomRole!=="guest"||mySlot<0||hostOffline) return;
  myReady=!myReady;
  if(players[mySlot]) players[mySlot].ready=myReady;
  renderLobby();
  if(connections[0]&&connections[0].open){try{connections[0].send({type:"ready",ready:myReady})}catch(_){}}
};
$("#leaveRoomBtn").onclick=()=>{if(roomRole==="host")closeRoomFromHost("host","Host has closed the room.");else if(roomRole==="guest")leaveRoomAsGuest()};
$("#copyRoomBtn").onclick=()=>{
  if(!roomCode) return;
  const done=()=>toast("Room code copied: "+roomCode);
  const fallback=()=>{
    try{const ta=document.createElement("textarea");ta.value=roomCode;ta.style.position="fixed";ta.style.opacity="0";document.body.append(ta);ta.select();document.execCommand("copy");ta.remove();done()}catch(_){toast("Room code: "+roomCode)}
  };
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(roomCode).then(done).catch(fallback);
  else fallback();
};
$("#againBtn").onclick=()=>{if(mode==="friends"&&roomRole!=="host"){toast("Ask the host to start the next race");return}finished=false;startSent=false;localFinishSent=false;$("#results").classList.remove("show");beginRace()};
$("#resetBtn").onclick=()=>{if(mode==="friends"&&roomRole!=="host"){toast("Only the host can reset the race");return}clearInterval(botInt);clearInterval(timerInt);started=false;finished=false;startSent=false;localFinishSent=false;$("#race").classList.remove("show");beginRace()};
let lines=[];
function buildLines(){
  lines=[];const max=52;let i=0;
  while(i<passageText.length){
    let end=Math.min(i+max,passageText.length);
    if(end<passageText.length){let sp=passageText.lastIndexOf(" ",end);if(sp>i)end=sp+1;}
    lines.push({start:i,end:end}); i=end;
  }
}
function currentLineIndex(){
  const pos=Math.min(typed.length,Math.max(0,passageText.length-1));
  for(let i=0;i<lines.length;i++){ if(pos>=lines[i].start && pos<lines[i].end) return i; }
  return Math.max(0,lines.length-1);
}
function renderLine(li){
  const p=$("#passage"); p.innerHTML="";
  if(!lines[li]) return;
  const {start,end}=lines[li];
  for(let i=start;i<end;i++){ const sp=document.createElement("span"); sp.textContent=passageText[i]; sp.dataset.i=i; p.append(sp); }
  paintLine();
}
function drawPassage(){ buildLines(); renderLine(0); }
function paintLine(){
  const p=$("#passage"); const spans=p.children;
  if(!spans.length){ renderLine(currentLineIndex()); return; }
  const first=Number(spans[0].dataset.i);
  const li=currentLineIndex();
  const line=lines[li];
  if(!line || first!==line.start){ renderLine(li); return; }
  for(let i=0;i<spans.length;i++){
    const idx=Number(spans[i].dataset.i);
    spans[i].className=idx<typed.length?(typed[idx]===passageText[idx]?"correct":"wrong"):"";
    if(idx===typed.length) spans[i].classList.add("current");
  }
}
function paint(){ paintLine(); }
function focusTyping(){
  const inp=$("#typingInput");
  if(inp&&!inp.disabled){try{inp.focus({preventScroll:true})}catch(_){try{inp.focus()}catch(__){}}}
}
function handleTypingChange(next){
  if(!started||finished)return;
  const prev=typed;
  typed=String(next==null?typed:next).slice(0,passageText.length);
  const inp=$("#typingInput");if(inp&&inp.value!==typed)inp.value=typed;
  if(!running){running=true;startAt=Date.now();clearInterval(timerInt);timerInt=setInterval(updateTimer,250);updateTimer()}
  correct=0;for(let i=0;i<typed.length;i++)if(typed[i]===passageText[i])correct++;
  if(typed.length>prev.length)Sound.key(typed[typed.length-1]===passageText[typed.length-1]);
  else if(typed.length<prev.length)Sound.backspace();
  paint();
  const prog=correct/passageText.length;
  $("#progressLabel").textContent=`Line ${Math.min(currentLineIndex()+1,lines.length)} / ${lines.length}  ·  ${typed.length} / ${passageText.length}`;
  const wpmNow=Math.round(correct/5/Math.max((Date.now()-startAt)/60000,.01));
  const accNow=(typed.length?Math.round(correct/typed.length*100):100);
  $("#wpm").textContent=wpmNow;$("#accuracy").textContent=accNow+"%";
  const slot=(mode==='friends'&&roomRole)?mySlot:0;
  setCarProgress(slot,prog);
  if(players[slot]){players[slot].progress=prog;players[slot].wpm=wpmNow;players[slot].acc=accNow;}
  if(mode==='friends'&&roomRole==='host'){broadcast({type:'progress',slot:0,progress:prog,wpm:wpmNow,acc:accNow});}
  if(mode==='friends'&&roomRole==='guest'&&connections[0]?.open){try{connections[0].send({type:'progress',progress:prog,wpm:wpmNow,acc:accNow});}catch(_){}}
  if(typed.length>=passageText.length)finishRace();
}
const typingInput=$("#typingInput");
typingInput.addEventListener("keydown",e=>{
  if(!started||finished||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==="Backspace"){e.preventDefault();handleTypingChange(typed.slice(0,-1));}
  else if(e.key.length===1&&typed.length<passageText.length){e.preventDefault();handleTypingChange(typed+e.key);}
});
typingInput.addEventListener("input",e=>{
  if(!started||finished)return;
  const val=e.target.value;
  if(val.length>typed.length)handleTypingChange(typed+val.slice(typed.length));
  else if(val.length<typed.length)handleTypingChange(val);
  else e.target.value=typed;
});
document.addEventListener("keydown",e=>{
  if(!started||finished||e.target===typingInput||e.ctrlKey||e.metaKey||e.altKey)return;
  const t=e.target;
  if(t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.isContentEditable))return;
  if(e.key==="Backspace"){e.preventDefault();focusTyping();handleTypingChange(typed.slice(0,-1));}
  else if(e.key.length===1&&typed.length<passageText.length){e.preventDefault();focusTyping();handleTypingChange(typed+e.key);}
});
function focusPassage(e){
  if(e&&e.target&&e.target.closest&&e.target.closest("button"))return;
  focusTyping();
}
$("#passage").addEventListener("click",focusPassage);
$("#typingArea").addEventListener("click",focusPassage);
function updateTimer(){if(!started||!running||finished)return;let s=Math.floor((Date.now()-startAt)/1000);$("#timer").textContent=`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`}
function buildSoloStandings(){
  const ids=Object.keys(players).map(Number).sort((a,b)=>a-b);
  const rows=ids.map(id=>{const p=players[id]||{};return {slot:id,name:p.name||names[id]||('Racer '+(id+1)),wpm:+(p.wpm||0),acc:+(p.acc||100),done:!!p.done,finishedAt:p.finishedAt||null,elapsedMs:p.elapsedMs==null?null:+p.elapsedMs,disconnected:false,progress:+(p.progress||0)}});
  // Solo ranking is driven by actual completion times, independent of multiplayer standings.
  const finished=rows.filter(r=>r.done&&r.elapsedMs!=null).sort((a,b)=>a.elapsedMs-b.elapsedMs||b.wpm-a.wpm||b.acc-a.acc||a.slot-b.slot);
  const dnf=rows.filter(r=>!(r.done&&r.elapsedMs!=null)).sort((a,b)=>b.progress-a.progress||b.wpm-a.wpm||a.slot-b.slot);
  return finished.concat(dnf).map((r,i)=>Object.assign({},r,{place:i+1}));
}
function showSoloResults(elapsedMs,wpm,acc){
  const standings=buildSoloStandings();
  raceStandings=standings;
  exitRaceScreen();
  renderPodium(standings,true);
  $("#finalWpm").textContent=wpm;
  $("#finalAccuracy").textContent=acc+"%";
  $("#finalTime").textContent=formatRaceTime(elapsedMs);
  $("#results").classList.add("show");
  $("#results").scrollIntoView({behavior:"smooth",block:"center"});
}
function startBots(){
  clearInterval(botInt);
  const p=[0,0,0,0,0],botWpm=[0,0,0,0,0];
  for(let i=1;i<5;i++){
    if(players[i])Object.assign(players[i],{progress:0,wpm:0,acc:100,done:false,finishedAt:null,elapsedMs:null});
    const c=$("#car"+i);if(c)c.style.left="0%";
  }
  let firstBotNotified=false;
  botInt=setInterval(()=>{
    if(!started||!running||finished)return;
    for(let i=1;i<5;i++){
      if(players[i]&&players[i].done)continue;
      const wpm=botspeed[difficulty]*(.82+Math.random()*.36);
      botWpm[i]=Math.round(wpm);
      p[i]+=(wpm*5/60000*400)/passageText.length;
      if(p[i]>=1){
        p[i]=1;
        const elapsedMs=Math.max(1,Date.now()-(startAt||Date.now()));
        const acc=96+((i*3)%4);
        if(players[i])Object.assign(players[i],{progress:1,done:true,elapsedMs,finishedAt:(startAt||Date.now())+elapsedMs,wpm:botWpm[i],acc});
        setCarProgress(i,1);
        if(!firstBotNotified){firstBotNotified=true;toast(((players[i]&&players[i].name)||names[i])+" crossed the line first!");}
        continue;
      }
      setCarProgress(i,p[i]);
      if(players[i])players[i].progress=p[i];
    }
    if(p.slice(1).every(x=>x>=1))clearInterval(botInt);
  },400);
}
function finishRace(){
  if(localFinishSent) return;
  Sound.finish();
  const now=Date.now();
  const elapsedMs=Math.max(1,now-(startAt||now)),secs=Math.max(1,elapsedMs/1000),wpm=Math.round(correct/5/(secs/60)),acc=typed.length?Math.round(correct/typed.length*100):100;
  finished=true;started=false;running=false;localFinishSent=true;
  clearInterval(timerInt);clearInterval(botInt);
  $("#typingInput").disabled=true;
  const myName=getPlayerName();
  const payload={name:myName,wpm,acc,elapsedMs};

  if(mode==='solo'){
    if(players[mySlot]) Object.assign(players[mySlot],{progress:1,wpm,acc,name:myName,done:true,elapsedMs,finishedAt:(startAt||now)+elapsedMs});
    setCarProgress(mySlot,1);
    showSoloResults(elapsedMs,wpm,acc);
    if(typeof submitRaceResult==="function"){try{submitRaceResult(myName,wpm,acc,elapsedMs)}catch(e){}}
    return;
  }

  if(roomRole==='host'){
    // Host is authoritative: record its finish, compute standings, and broadcast to all guests.
    handleFinishReport(0,payload);
    $("#results").scrollIntoView({behavior:"smooth",block:"center"});
  }else if(roomRole==='guest'&&connections[0]?.open){
    if(players[mySlot]) Object.assign(players[mySlot],{progress:1,wpm,acc,name:myName,done:true,elapsedMs,finishedAt:now});
    setCarProgress(mySlot,1);
    try{connections[0].send(Object.assign({type:'finish'},payload));}catch(_){}
    $("#finalWpm").textContent=wpm; $("#finalAccuracy").textContent=acc+"%"; $("#finalTime").textContent=formatRaceTime(elapsedMs);
    $("#resultTitle").textContent="Finish line crossed!";
    $("#resultText").textContent="Waiting for official standings...";
    $("#results").classList.add("show");
    $("#results").scrollIntoView({behavior:"smooth",block:"center"});
  }
  if(typeof submitRaceResult==="function"){try{submitRaceResult(myName,wpm,acc,elapsedMs)}catch(e){}}
}
$("#typingInput").disabled=true;renderTrack(5);setMode("solo");
syncPlayerNameInput();
syncSoundButton();
$("#soundBtn").onclick=()=>{const on=Sound.toggle();syncSoundButton();toast(on?"Sound effects enabled":"Sound effects muted")};
$$(".mode,.diff,.secondary,.primary,.text-btn,.icon-btn:not(#soundBtn)").forEach(b=>b.addEventListener("click",()=>Sound.click()));
let pageLeaving=false;
function handlePageLeave(){
  if(pageLeaving) return;
  pageLeaving=true;
  if(roomRole==="host"){
    broadcast({type:"room-closed",reason:"host",message:"Host has closed the room."});
    closingRoom=true;roomJoinable=false;
  } else if(roomRole==="guest"&&connections[0]&&connections[0].open){
    try{connections[0].send({type:"leave",slot:mySlot})}catch(_){}
  }
  // Let queued notifications flush before PeerJS connections are torn down.
  setTimeout(()=>{if(pageLeaving){try{cleanupPeer()}catch(_){};pageLeaving=false}},150);
}
window.addEventListener("pageshow",e=>{
  if(!e.persisted||!pageLeaving) return;
  pageLeaving=false;
  if(roomRole==="host"&&!started&&!finished){closingRoom=false;roomJoinable=true;broadcastState();renderLobby()}
});
window.addEventListener("pagehide",handlePageLeave);
window.addEventListener("beforeunload",handlePageLeave);
