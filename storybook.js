// Use the same HTML audio element for the local name prefix and the story.
// Nothing is queued on the device speech synthesizer.
let reading = null;
function releaseStory(){
  if(!reading) return;
  const {dialog,clip}=reading;
  reading=null;
  clip.onended=clip.onerror=clip.onplaying=clip.ontimeupdate=null;
  dialog.querySelector(".spoken")?.classList.remove("spoken");
  dialog.classList.remove("telling");
  dialog.querySelector(".read").textContent="もういちど きく";
  dialog.querySelector(".stop-reading").hidden=true;
  dialog.querySelector(".read").hidden=false;
  dialog.querySelector("output").textContent="";
}
function closeStory(){
  const d=document.querySelector("#story-book");
  if(!d) return;
  if(reading) stopVoice();
  if(d.open) d.close();
  d.remove();
}
function openStory(i,preview=false){
  if(!itinerary[i] || (!preview && !logbook().visits[i]) || $("#story-book")) return;
  const [name,id,,event]=itinerary[i];
  const prefix=player && i%3===0 ? player+"！" : "";
  const d=document.createElement("dialog");
  d.id="story-book";
  d.setAttribute("aria-labelledby","story-title");
  const goal=departures.includes(i+1)||i===itinerary.length-1;
  d.innerHTML=`<div class="scene realm${worldAt(i)}">
    ${turtle("happy",state.wear)}${encounter(event)||placeIcon(id)}
    ${goal?goalArt(prizeAt(worldAt(i))):""}</div>
    <h2 id="story-title">${name}</h2>
    <div class="pages">${prefix}${storyLines[i].map(line=>'<p>'+line+'</p>').join("")}</div>
    <output aria-live="polite"></output>
    <footer><button class="primary read">おはなしを きく</button>
    <button hidden class="stop-reading">おはなしを とめる</button>
    <button class="leave">つぎへ</button></footer>`;
  document.body.append(d);
  const read=d.querySelector(".read"), stop=d.querySelector(".stop-reading"), status=d.querySelector("output");
  let guard=0, retryBody=false;
  function play(){
    if(reading || !d.isConnected || performance.now()<guard) return;
    guard=performance.now()+550;
    stopVoice();
    if(!canSpeak() || !window.Audio){
      status.textContent=state.voice && state.volume.voice?"おはなしを よんでね":"せっていで こえを つけてね";
      return;
    }
    const clip=new Audio();
    currentVoice=clip;
    reading={dialog:d,clip};
    clip.volume=state.volume.voice/100;
    syncMusic();
    read.hidden=true;
    stop.hidden=false;
    const pages=d.querySelector(".pages");
    pages.scrollTop=0;
    let follow=true, last=-1;
    pages.ontouchstart=pages.onwheel=()=>{follow=false};
    const file="story/"+String(i+1).padStart(2,"0")+".mp3";
    const source=embeddedVoices[file] || "assets/audio/voice/"+file+"?v=0.9.1";
    function start(src,isName){
      if(currentVoice!==clip) return;
      function fail(){
        if(currentVoice!==clip || clip.onerror!==fail) return;
        if(isName) return start(source,false);
        retryBody=true;
        stopVoice();
        status.textContent="もういちど おしてみてね。もじでも よめるよ";
      }
      clip.onplaying=()=>{if(currentVoice===clip){d.classList.add("telling");if(!isName)retryBody=false}};
      clip.ontimeupdate=isName?null:()=>{
        if(currentVoice!==clip) return;
        const j=storyPauses[i].filter(at=>clip.currentTime>=at).length;
        if(j===last) return;
        last=j;
        pages.querySelector(".spoken")?.classList.remove("spoken");
        const line=pages.children[j];
        line.classList.add("spoken");
        if(follow && line.offsetTop+line.offsetHeight>pages.scrollTop+pages.clientHeight)
          pages.scrollTop=line.offsetTop-6;
      };
      clip.onerror=fail;
      clip.onended=()=>{
        if(currentVoice!==clip) return;
        if(isName) start(source,false);
        else {
          stopVoice();
          if(goal || event) effect(goal ? "yes" : "coin");
        }
      };
      clip.src=src;
      try {clip.play()?.catch(fail)} catch {fail()}
    }
    if(!retryBody && prefix && callBank[prefix]) start("data:audio/mpeg;base64,"+callBank[prefix],true);
    else start(source,false);
  }
  read.onclick=play;
  stop.onclick=()=>{
    if(performance.now()<guard) return;
    guard=performance.now()+450;
    stopVoice();
  };
  d.querySelector(".leave").onclick=()=>{
    if(performance.now()<guard) return;
    if(reading){status.textContent="とめてから すすんでね";return}
    closeStory();
  };
  d.oncancel=e=>{e.preventDefault();closeStory()};
  if(d.showModal) d.showModal();
  else d.setAttribute("open","");
  play();
}
