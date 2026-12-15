"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const money=n=>(n/100).toLocaleString("de-DE",{style:"currency",currency:"EUR"});
const notify=s=>$("status").textContent=s;
const LANG=["de","en","pl"],ROLES=["A","B"];
const testURL=id=>location.origin+"/app#test="+id;
const err=e=>notify(e.message||"Bitte erneut versuchen.");
let project,lang="de",step=0,db,timer,epoch=0,templates;
async function api(path,body={}){
  if(!$("key").value.trim())throw Error("Bitte zuerst den Teamschlüssel unten eingeben.");
  const res=await fetch("/api/"+path,{method:"POST",headers:{"Content-Type":"application/json","X-Closer-Key":$("key").value.trim()},body:JSON.stringify(body)});
  if(!res.ok)throw Error(({409:"Version bereits vorhanden oder Speicher voll. Es wurde nichts überschrieben.",403:"Teamschlüssel prüfen.",413:"Projekt zu groß. Bitte kürzere Aufnahmen verwenden.",429:"Zu viele Versuche. Bitte eine Minute warten.",503:"Teamzugang noch nicht eingerichtet."})[res.status]||"Bitte Titel, Beschreibung, Zeit und beide Spuren für alle gewählten Sprachen prüfen.");
  return res.json();
}
function download(data,name){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
  a.download=name+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function local(){
  return new Promise((ok,no)=>{
    const req=indexedDB.open("closer-studio",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("drafts");
    req.onsuccess=()=>{
      db=req.result;
      const r=db.transaction("drafts").objectStore("drafts").get("working");
      r.onsuccess=()=>ok(r.result);r.onerror=no;
    };
    req.onerror=no;
  });
}
function save(){
  clearTimeout(timer);
  if(!db){$("save").textContent="Nur im Tab · Bitte exportieren";return}
  $("save").textContent="Speichert …";
  timer=setTimeout(flush,350);
}
function flush(){
  if(!db||!project)return;
  try{
    const tx=db.transaction("drafts","readwrite");
    tx.objectStore("drafts").put(project,"working");
    tx.oncomplete=()=>$("save").textContent="Im Browser gespeichert";
    tx.onabort=()=>$("save").textContent="Speicher voll · Bitte exportieren";
  }catch{$("save").textContent="Bitte als Datei sichern"}
}
function normalize(x){
  if(!Array.isArray(x?.seconds)||!x.seconds.length||x.seconds.length>24||x.seconds.some(n=>!Number.isInteger(n)||n<5||n>180))throw Error("Ungültige Schrittzeiten.");
  const y={seconds:x.seconds,price:Number.isInteger(x.price)?x.price:0,feedback:x.feedback!==false,mode:x.mode==="auto"?"auto":"confirm",clips:{}};
  for(const l of LANG){
    const t=x[l];
    if(!t||typeof t.title!=="string"||typeof t.description!=="string")throw Error("Unvollständige Projektdatei.");
    y[l]={title:t.title,description:t.description};
    for(const r of ROLES){
      y[l][r]=x.seconds.map((_,i)=>{
        if(typeof t[r]?.[i]!=="string")throw Error("Unvollständige Spur.");
        const k=l+r+i,clip=x.clips?.[k];
        if(clip){
          if(typeof clip!=="string"||!/^data:audio\/(mpeg|mp4|wav|webm|ogg);base64,[A-Za-z0-9+/]+=*$/.test(clip))throw Error("Ungültige Audiodatei.");
          y.clips[k]=clip;
        }
        return t[r][i];
      });
    }
  }
  return y;
}
function stop(){
  epoch++;Clips.stop();window.speechSynthesis?.cancel();CloserUX.stop();
}
async function preview(role,generic=false){
  stop();const current=epoch;
  const clip=generic?null:project.clips[lang+role+step],s=generic?CloserUX.tr(lang).test:project[lang][role][step];
  if(!s&&!clip)throw Error("Bitte zuerst Text oder eine Aufnahme hinzufügen.");
  CloserUX.unlock();CloserUX.sync("running",false);
  const done=()=>{if(current===epoch){stop();notify("")}};
  notify("Hörprobe läuft · "+role);
  if(clip){
    await Clips.unlock();const buffer=await Clips.decode(clip);
    if(current===epoch)Clips.play(buffer,0,done);
  }else{
    if(!window.speechSynthesis)throw Error("Keine Systemstimme. Lade eine Audiodatei.");
    const u=CloserUX.speech(new SpeechSynthesisUtterance(s),lang);
    u.onend=done;
    u.onerror=()=>{if(current===epoch){stop();notify("Keine passende Stimme. Bitte eine Datei laden.")}};
    speechSynthesis.speak(u);
  }
}
function draw(){
  stop();notify("");
  const x=project[lang],n=project.seconds.length;
  const total=project.seconds.reduce((a,b)=>a+b,0);
  $("mix").innerHTML=`
    <div class="box">
      <div class="rowflex spread"><span class="micro">Szenario · ${n} Schritte · ${total} s</span>
      <div class="langs">${LANG.map(l=>`<button data-lang="${l}" aria-pressed="${lang===l}">${l.toUpperCase()}</button>`).join("")}</div></div>
      <div class="info"><label>Titel<input id="name" maxlength="80" value="${esc(x.title)}"></label>
      <label>Ablauf<select id="mode"><option value="confirm">Beide bestätigen</option><option value="auto" ${project.mode==="auto"?"selected":""}>Automatisch</option></select></label>
      <label>Testpreis in €<input type="number" step=".01" min="0" max="99.99" id="price" value="${project.price/100}"></label></div>
      <label>Beschreibung<input id="description" maxlength="240" value="${esc(x.description)}"></label>
      <label><input id="feedback" type="checkbox" ${project.feedback?"checked":""}> Freiwilliges Feedback nach Abschluss oder Abbruch anbieten</label>
    </div>
    <div class="timeline">${project.seconds.map((s,i)=>`<button data-step="${i}" class="${step===i?"on":""}"><span>${String(i+1).padStart(2,"0")}</span><small>${s} s</small></button>`).join("")}</div>
    <div class="box">
      <div class="rowflex spread"><h2>Schritt ${step+1}</h2><div class="rowflex">
        <button data-move="-1" aria-label="Nach vorne" ${!step?"disabled":""}>←</button>
        <button data-move="1" aria-label="Nach hinten" ${step===n-1?"disabled":""}>→</button>
        <button id="add" ${n>=24?"disabled":""}>+ Schritt</button>
        <button id="delete" ${n===1?"disabled":""}>Entfernen</button>
      </div></div>
      <div class="duo">${ROLES.map(r=>`<div class="track">
        <label><span class="micro">Person ${r}</span><textarea rows="4" data-text="${r}" maxlength="440">${esc(x[r][step])}</textarea></label>
        <div class="rowflex"><button class="primary" data-listen="${r}">▶ Anhören</button>
        <label class="file">Audio laden<input hidden data-file="${r}" type="file" accept="audio/*"></label>
        ${project.clips[lang+r+step]?`<button data-clear="${r}">Aufnahme entfernen</button>`:""}</div>
        <small>${project.clips[lang+r+step]?"Aufnahme hat Vorrang · Text bleibt sichtbar":"Systemstimme · externe Verarbeitung möglich"}</small></div>`).join("")}</div>
      <div class="rowflex spread"><label for="duration">Schrittdauer · <strong id="seconds">${project.seconds[step]}</strong> s</label>
      <button id="silence">■ Hörprobe stoppen</button></div>
      <input id="duration" type="range" min="5" max="180" value="${project.seconds[step]}">
      <small>Gemeinsame Dauer aller Sprachen. MP3, M4A, OGG, WAV oder WebM bis 1 MB pro Aufnahme. Maximal 6 MB inklusive Kodierung pro Testversion.</small>
    </div>`;
  $("sound").innerHTML=CloserUX.settings(lang);
  const rail=document.querySelector(".timeline"),active=rail.querySelector(".on");
  rail.scrollLeft=active.offsetLeft-rail.offsetLeft-rail.clientWidth/2+active.offsetWidth/2;
}
function reorder(order,index){
  const old=project.clips;project.clips={};
  project.seconds=order.map(i=>project.seconds[i]??20);
  for(const l of LANG)for(const r of ROLES){
    const track=project[l][r];
    project[l][r]=order.map((i,j)=>{
      if(old[l+r+i])project.clips[l+r+j]=old[l+r+i];
      return track[i]??"";
    });
  }
  step=index;draw();save();
}
async function attach(file,role){
  const type=({"audio/x-m4a":"audio/mp4","audio/x-wav":"audio/wav","audio/mp3":"audio/mpeg"})[file.type]||file.type;
  if(file.size>1000000||!/^audio\/(webm|ogg|mp4|mpeg|wav)$/.test(type))throw Error("Format oder Größe nicht unterstützt.");
  const target=project,key=lang+role+step,i=step;
  const data=await new Promise((ok,no)=>{
    const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;
    reader.readAsDataURL(new Blob([file],{type}));
  });
  await Clips.unlock();
  const buffer=await Clips.decode(data);
  if(project!==target||i!==step||key!==lang+role+step)throw Error("Schritt gewechselt. Bitte Datei erneut wählen.");
  if(buffer.duration>180)throw Error("Die Aufnahme ist länger als drei Minuten.");
  project.clips[key]=data;
  project.seconds[i]=Math.max(project.seconds[i],Math.ceil(buffer.duration));
  draw();save();notify("Aufnahme geladen · "+buffer.duration.toFixed(1)+" s");
}
async function publish(){
  stop();
  const data=structuredClone(project);
  for(const l of LANG){
    if(!$("include-"+l).checked){
      delete data[l];
      for(const k of Object.keys(data.clips))if(k.startsWith(l))delete data.clips[k];
    }
  }
  if(!LANG.some(l=>data[l]))throw Error("Mindestens eine Sprache auswählen.");
  if(new Blob([JSON.stringify(data)]).size>6000000)throw Error("Projekt über 6 MB. Bitte weniger Sprachen oder kleinere Dateien auswählen.");
  for(const [k,v] of Object.entries(data.clips)){
    await Clips.unlock();
    if((await Clips.decode(v)).duration>data.seconds[Number(k.slice(3))]+.05)throw Error("Schritt "+(Number(k.slice(3))+1)+" ist für die Aufnahme "+k.slice(0,3)+" zu kurz.");
  }
  const r=await api("publish",{project:data});
  $("open").href=testURL(r.id);$("open").hidden=false;
  $("share").innerHTML=linkBox(r.id);
  notify("Testversion freigegeben. Teile nur den Testlink.");
}
function linkBox(id){
  return `<div class="rowflex"><input readonly aria-label="Testlink" value="${esc(testURL(id))}"><button data-copy="${esc(id)}">Link kopieren</button></div>`;
}
async function init(){
  const insights=location.pathname==="/insights";
  $("refresh").hidden=!insights;
  if(insights){
    $("heading").textContent="Insights";
    $("refresh").onclick=()=>report().catch(err);
    return;
  }
  templates=await (await fetch("/api/templates")).json();
  let draft;
  try{draft=await local()}catch{}
  project=normalize(draft||templates[0]);
  $("editor").hidden=false;
  $("languages").innerHTML=LANG.map(l=>`<label><input id="include-${l}" type="checkbox" ${l==="de"?"checked":""}>${l.toUpperCase()}</label>`).join("");
  templates.forEach((v,i)=>$("template").add(new Option(v.de.title,i)));
  $("template").onchange=()=>{
    if($("template").value!==""&&confirm("Aktuellen Entwurf durch die Vorlage ersetzen? Bitte vorher exportieren.")){
      project=normalize(templates[Number($("template").value)]);step=0;draw();save();
    }
    $("template").value="";
  };
  $("backup").onclick=()=>download(project,"closer-studio");
  $("restore").onchange=async e=>{
    try{
      const f=e.target.files[0];if(!f)return;
      if(f.size>25000000)throw Error("Datei zu groß.");
      const next=normalize(JSON.parse(await f.text()));
      if(confirm("Aktuellen Entwurf ersetzen?")){project=next;step=0;draw();save()}
    }catch{notify("Projektdatei konnte nicht geladen werden.")}
    finally{e.target.value=""}
  };
  $("publish").onclick=async()=>{
    $("publish").disabled=true;
    try{await publish()}catch(e){err(e)}finally{$("publish").disabled=false}
  };
  $("mix").oninput=({target:b})=>{
    if(b.dataset.text)project[lang][b.dataset.text][step]=b.value;
    if(b.id==="name")project[lang].title=b.value;
    if(b.id==="description")project[lang].description=b.value;
    if(b.id==="price")project.price=Math.round(b.valueAsNumber*100);
    if(b.id==="feedback")project.feedback=b.checked;
    if(b.id==="mode")project.mode=b.value;
    if(b.id==="duration"){$("seconds").textContent=b.value;project.seconds[step]=Number(b.value)}
    save();
  };
  $("mix").onchange=({target:b})=>{
    if(b.dataset.file&&b.files[0])attach(b.files[0],b.dataset.file).catch(err);
    if(b.id==="duration"){
      document.querySelector(".timeline .on small").textContent=b.value+" s";
      document.querySelector("#mix .micro").textContent="Szenario · "+project.seconds.length+" Schritte · "+project.seconds.reduce((a,b)=>a+b,0)+" s";
    }
  };
  $("sound").onchange=e=>{if(e.target.dataset.ux)CloserUX.applyInput(e.target)};
  window.addEventListener("pagehide",()=>{flush();stop()});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){flush();stop()}});
  draw();save();
}
document.addEventListener("click",ev=>{
  const b=ev.target.closest("button");if(!b)return;
  const d=b.dataset;
  if(d.copy){CloserUX.copy(testURL(d.copy)).then(()=>notify("Link kopiert")).catch(()=>b.previousElementSibling.select());return}
  if(!project)return;
  const order=project.seconds.map((_,i)=>i);
  if(d.lang){lang=d.lang;draw()}
  if(d.step!==undefined){step=Number(d.step);draw()}
  if(d.move){
    const j=step+Number(d.move);[order[step],order[j]]=[order[j],order[step]];reorder(order,j);
  }
  if(b.id==="add"){order.splice(step+1,0,-1);reorder(order,step+1)}
  if(b.id==="delete"&&confirm("Schritt in allen Sprachen entfernen?")){order.splice(step,1);reorder(order,Math.min(step,order.length-1))}
  if(d.clear){delete project.clips[lang+d.clear+step];draw();save()}
  if(d.listen||d.action==="ux-preview")preview(d.listen||"A",!d.listen).catch(e=>{stop();err(e)});
  if(b.id==="silence"){stop();notify("")}
});
function result(x){
  const m=x.metrics;
  const labels={audio:"Ton",connection:"Verbindung",timing:"Tempo",unclear:"Ablauf",other:"Sonstiges"};
  const exits=Object.entries(m.exits).filter(([,n])=>n).map(([k,n])=>labels[k]+" "+n).join(" · ");
  const score=(k,title)=>`<div class="rowflex spread"><span>${title}</span><b>${(m[k]/m.n).toFixed(1)} / 5</b></div><div class="meter"><i style="width:${20*m[k]/m.n}%"></i></div>`;
  const count=(k,title)=>`<p>${title} · Ja ${m[k][0]} / Unsicher ${m[k][1]} / Nein ${m[k][2]}</p>`;
  return `<article class="box"><div class="rowflex spread"><h2>${esc(x.title)}</h2><span class="stamp">${m.n} Antworten</span></div>
    ${x.created?`<p>${new Date(x.created).toLocaleString("de-DE")} · ${x.active?"Aktiv":"Gesperrt"} · ${money(x.price)} · ${x.steps} Schritte</p>
    <button data-switch="${x.id}" data-next="${!x.active}">${x.active?"Neue Starts sperren":"Wieder öffnen"}</button> <button data-archive="${x.id}">Version sichern</button>${x.active?linkBox(x.id):""}`:""}
    ${exits?`<p class="tint">Gemeldete Abbruchgründe · ${exits}</p>`:""}
    ${m.n?`<div class="duo"><div>${score("value","Mehrwert")}${score("ease","Bedienung")}</div><div>${score("sound","Audio")}${score("timing","Timing")}</div></div>
    ${count("repeat","Erneut nutzen")}${x.price?count("pay","Würde "+money(x.price)+" zahlen"):""}`:"<p>Noch kein Feedback nach Abschluss.</p>"}</article>`;
}
async function report(){
  const data=await api("insights");
  const totals=data.items.reduce((s,x)=>s+x.metrics.n,0);
  $("report").innerHTML=`<div class="trio"><div class="box">Interesse · Klicks<br><b class="num">${data.interest}</b></div><div class="box">Einzelfeedbacks<br><b class="num">${totals}</b></div><div class="box">Aktive Testlinks<br><b class="num">${data.items.filter(x=>x.active).length}</b></div></div>
    <p>Freiwillige Einzelantworten nach Abschluss. Keine Paarzahlen, eindeutigen Besucher oder tatsächlichen Käufe. Interesse und Feedback sind unabhängig. Auf dem Testserver können die Daten bei Neustart verloren gehen.</p>
    <button id="export">Auswertung sichern</button> <label class="file">Version wiederherstellen<input hidden id="recover" type="file" accept=".json"></label>
    <p>„Version sichern“ enthält den Testlink, die Inhalte und den aktuellen Stand der Auswertung, verschlüsselt mit dem Teamschlüssel. Nach Datenverlust lässt sich eine fehlende Version mit demselben Schlüssel wiederherstellen. Der Link bleibt zunächst gesperrt.</p>${data.items.map(result).join("")}`;
  $("export").onclick=()=>download(data,"closer-insights");
  document.querySelectorAll("[data-archive]").forEach(b=>b.onclick=async()=>{
    try{download(await api("archive",{id:b.dataset.archive}),"closer-backup-"+b.dataset.archive.slice(0,8))}catch(e){err(e)}
  });
  $("recover").onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{
      if(f.size>9200000)throw Error("Archiv zu groß.");
      const {copy,v}=JSON.parse(await f.text());
      if(!copy||v!==1)throw Error("Bitte eine gesicherte Version auswählen.");
      await api("restore",{copy,v});await report();notify("Wiederhergestellt. Den Link bei Bedarf erneut öffnen.");
    }catch(e){err(e)}finally{e.target.value=""}
  };
  document.querySelectorAll("[data-switch]").forEach(b=>b.onclick=async()=>{
    try{await api("switch",{id:b.dataset.switch,active:b.dataset.next==="true"});await report()}catch(e){err(e)}
  });
  notify("");
}
init().catch(err);
