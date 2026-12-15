"use strict";
// One audio context per page. Decode before the session starts to avoid network gaps.
window.Clips=(()=>{
  let ctx,source,gain;
  function unlock(){
    ctx ||= new (window.AudioContext||window.webkitAudioContext)();
    return ctx.resume();
  }
  async function decode(url){
    const data=url.startsWith("data:")?Uint8Array.from(atob(url.split(",")[1]),s=>s.charCodeAt(0)).buffer:
      await (await fetch(url)).arrayBuffer();
    return ctx.decodeAudioData(data);
  }
  function stop(){
    if(source){source.onended=null;source.stop();source.disconnect();source=null}
    gain?.disconnect();
  }
  function play(buffer,offset=0,end=null,volume=CloserUX.prefs.volume){
    stop();
    source=ctx.createBufferSource();source.buffer=buffer;
    gain=ctx.createGain();gain.gain.value=volume;
    source.connect(gain);gain.connect(ctx.destination);
    source.onended=end;source.start(0,offset);
  }
  return {unlock,decode,play,stop,get now(){return ctx.currentTime}};
})();
if(document.querySelector(".cover"))home();
function home(){
  const $=id=>document.getElementById(id);
  const words={
    de:["Erlebnisse","Audio für zwei","Zwei Spuren.","Ein Moment.","Ihr hört beide etwas anderes. Was daraus entsteht, erlebt ihr gemeinsam.","Zu zweit starten →","Code eingeben","Allein reinhören","Spur","Wechsle die Spur und höre, was die andere Person hört.","Tippe die drei hellen Töne mit den Fingern nach.","Achte auf die Hände deines Gegenübers. Antworte mit deinen drei Tönen.","Tippt die letzten drei Töne gemeinsam.","Einladen","Öffne Echo und teile den QR-Code mit der zweiten Person. Zwei Handys, zwei Kopfhörer.","Abstimmen","Prüft den Ton und bestätigt beide, dass ihr bereit seid. Echo dauert 24 Sekunden.","Zusammen spielen","Folgt euren eigenen Tönen. Beide können jederzeit pausieren oder aufhören.","Lust auf die nächste Runde?","Dein Klick zählt als Interesse an der Beta. Wir speichern nur den Zähler. Keine Anmeldung, keine Kontaktaufnahme.","Ich wäre dabei","Danke, gezählt ✓","Neutrale Hörprobe · Ab 18 · Keine Zahlung","Abspielen","Pause","Audio konnte nicht geladen werden. Erneut versuchen.","Bitte erneut versuchen"],
    en:["Experiences","Audio for two","Two tracks.","One moment.","You each hear something different. What happens next is yours to discover together.","Start together →","Enter code","Listen solo","Track","Switch tracks to hear your partner’s part.","Tap along to the three bright notes.","Watch your partner’s hands. Answer with your three notes.","Tap the last three notes together.","Invite","Open Echo and share the QR code. Two phones, two sets of headphones.","Get ready","Check your audio and both confirm you’re ready. Echo lasts 24 seconds.","Play together","Follow your own sounds. Either of you can pause or stop at any time.","Up for another round?","Click to show interest in the beta. We store a count only. No sign-up or follow-up.","Count me in","Counted, thanks ✓","Neutral sample · 18+ · No payment","Play","Pause","Unable to load audio. Try again.","Please try again"],
    pl:["Sesje","Audio dla dwojga","Dwie ścieżki.","Jedna chwila.","Każde z was słyszy coś innego. Razem odkrywacie, co z tego wyniknie.","Zacznijcie razem →","Wpisz kod","Posłuchaj solo","Ścieżka","Zmień ścieżkę, by usłyszeć drugą rolę.","Wystukaj palcami trzy jasne dźwięki.","Obserwuj dłonie drugiej osoby. Odpowiedz na swoje trzy dźwięki.","Wystukajcie razem ostatnie trzy dźwięki.","Zaproś","Otwórz Echo i udostępnij kod QR. Dwa telefony, dwie pary słuchawek.","Przygotujcie się","Sprawdźcie dźwięk i potwierdźcie gotowość. Echo trwa 24 sekundy.","Grajcie razem","Podążajcie za dźwiękami. Każde z was może przerwać lub zakończyć sesję.","Chcesz więcej?","Kliknięcie oznacza zainteresowanie wersją beta. Zapisujemy tylko liczbę kliknięć. Bez rejestracji i kontaktu.","Chętnie","Dziękujemy ✓","Neutralna próbka · 18+ · Bez opłat","Odtwórz","Pauza","Nie udało się załadować dźwięku. Spróbuj ponownie.","Spróbuj ponownie"]
  };
  let lang=sessionStorage.getItem("closer-lang")||"de",role="A",playing=false,offset=0,base=0,bank,last=-1,loading=false;
  let counted=localStorage.getItem("closer-interest")==="yes";
  const t=i=>words[lang][i];
  const text=(id,s)=>$(id).textContent=s;
  function render(){
    document.documentElement.lang=lang;
    ["library","label","line","line2","subtitle","pair","join","solo"].forEach((id,i)=>text(id,t(i)));
    document.querySelectorAll(".how article").forEach((a,i)=>{
      a.querySelector("h2").textContent=t(13+2*i);a.querySelector("p").textContent=t(14+2*i);
    });
    text("try",t(19));text("note",t(20));text("interest",t(counted?22:21));text("notice",t(23));
    $("interest").disabled=counted;
    document.querySelectorAll(".langs button").forEach(b=>b.setAttribute("aria-pressed",b.textContent.toLowerCase()===lang));
    document.querySelectorAll("[data-role]").forEach(b=>{b.textContent=t(8)+" "+b.dataset.role;b.setAttribute("aria-pressed",b.dataset.role===role)});
    $("listen").setAttribute("aria-label",t(playing?25:24));
    $("listen").querySelector("path").setAttribute("d",playing?"M6 4h4v16H6zM14 4h4v16h-4z":"M7 4L20 12 7 20Z");
    update();
  }
  document.querySelectorAll(".langs button").forEach(b=>b.onclick=()=>{
    lang=b.textContent.toLowerCase();sessionStorage.setItem("closer-lang",lang);render();
  });
  document.querySelectorAll("[data-role]").forEach(b=>b.onclick=()=>{
    role=b.dataset.role;last=-1;render();art();
  });
  $("interest").onclick=async()=>{
    $("interest").disabled=true;
    try{
      const res=await fetch("/api/interest",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});
      if(!res.ok)throw Error();
      counted=true;localStorage.setItem("closer-interest","yes");render();
    }catch{text("interest",t(27));$("interest").disabled=false}
  };
  async function toggle(){
    if(loading)return;
    if(playing){offset=Math.min(24,Clips.now-base);playing=false;Clips.stop();render();return}
    loading=true;$("listen").disabled=true;
    try{
      await Clips.unlock();
      bank ||= await Promise.all(["A","B"].flatMap(r=>[0,1,2].map(n=>Clips.decode("/audio/"+r+n+".mp3"))));
      if(document.hidden)return;
      if(offset>=24)offset=0;
      base=Clips.now-offset;playing=true;last=-1;render();
    }catch{text("cue",t(26))}
    finally{loading=false;$("listen").disabled=false}
  }
  $("listen").onclick=toggle;
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&playing)toggle()});
  function update(){
    let s=playing?Clips.now-base:offset;
    if(playing&&s>=24){playing=false;offset=0;Clips.stop();render();return}
    const i=Math.min(2,Math.floor(s/8));
    if(playing&&last!==i){last=i;Clips.play(bank[i+(role==="A"?0:3)],s%8)}
    text("cue",t(s===0&&!playing?9:i===2?12:role==="A"?10:11));
    text("time","0:"+String(Math.floor(s)).padStart(2,"0")+" / 0:24");
    $("seek").firstChild.style.width=s/24*100+"%";
    text("counter","Echo");
  }
  const c=$("art").getContext("2d"),reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  function art(phase=0){
    c.clearRect(0,0,1000,860);
    c.globalCompositeOperation="lighter";
    for(let n=0;n<2;n++){
      const sign=n?1:-1,active=role===(n?"B":"A");
      c.save();c.translate(500+sign*116,420);c.rotate(sign*.47);
      for(let j=0;j<82;j++){
        const a=j/82;
        c.strokeStyle=n?"#a782ff":"#ff8c77";
        c.globalAlpha=(.09+.30*Math.pow(Math.sin(Math.PI*a),4))*(active?1:.63);
        c.lineWidth=1.5;c.beginPath();
        for(let k=0;k<=200;k++){
          const theta=k*Math.PI/100,rad=226+70*Math.sin(2*theta+a*3.1+phase)+40*Math.cos(3*theta+phase+a*1.7);
          const x=(rad+45*a)*Math.cos(theta),y=(rad+65*(1-a))*Math.sin(theta);
          if(k)c.lineTo(x,y);else c.moveTo(x,y);
        }
        c.stroke();
      }
      c.restore();
    }
  }
  render();art();setInterval(()=>{if(playing){update();if(!reduce)art(.65*Math.sin(Clips.now*.75))}},100);
}
