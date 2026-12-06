"use strict";
const http=require("node:http"),crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path");
const SCENARIOS={
demo:{title:"Synchronisationstest",steps:[
{seconds:8,A:"Person A. Zeige mit der Hand die Zahl eins.",B:"Person B. Zeige mit der Hand die Zahl zwei."},
{seconds:12,A:"Person A. Sage das Wort Blau.",B:"Person B. Sage das Wort Grün."},
{seconds:10,A:"Person A. Warte, bis Person B bereit ist.",B:"Person B. Bestätige deine Bereitschaft, wenn du so weit bist."},
{seconds:8,A:"Person A. Der Audiotest ist fast abgeschlossen.",B:"Person B. Der Audiotest ist fast abgeschlossen."}
]},
rhythm:{title:"Rhythmus & Rollen",steps:[
{seconds:10,A:"Person A. Zähle leise bis drei.",B:"Person B. Höre auf die nächste Ansage."},
{seconds:15,A:"Person A. Warte auf die Bestätigung.",B:"Person B. Zähle leise bis fünf."},
{seconds:10,A:"Person A. Bestätige, wenn du bereit bist.",B:"Person B. Bestätige, wenn du bereit bist."}
]}};
function makeRoom(code,token,scenario,mode,now){return {code,scenario,mode,roles:{A:{token,ready:false,seen:now},B:null},phase:"lobby",step:0,version:0,until:0,left:0,created:now,touched:now}}
function duration(r){return SCENARIOS[r.scenario].steps[r.step].seconds*1000}
function begin(r,now){r.phase="running";r.roles.A.ready=r.roles.B.ready=false;r.left=duration(r);r.until=now+r.left;r.version++}
function pause(r,now){if(r.phase==="running"){r.left=Math.max(0,r.until-now);r.phase="paused";r.version++}}
function advance(r,now){if(r.step+1===SCENARIOS[r.scenario].steps.length){r.phase="finished";r.version++;return}r.step++;begin(r,now)}
function tick(r,now){if(r.phase!=="running")return;if(!r.roles.B||now-r.roles.A.seen>10000||now-r.roles.B.seen>10000){pause(r,now);return}if(now>=r.until&&(r.mode==="auto"||(r.roles.A.ready&&r.roles.B.ready)))advance(r,now)}
function act(r,role,action,now){if(action==="stop"&&!["finished","stopped"].includes(r.phase)){r.phase="stopped";r.version++;return}
if(action==="ready"&&r.phase==="lobby"){r.roles[role].ready=true;if(r.roles.B&&r.roles.A.ready&&r.roles.B.ready)begin(r,now);return}
if(action==="pause"){pause(r,now);return}
if(action==="resume"&&r.phase==="paused"){if(!r.roles.B||now-r.roles.A.seen>10000||now-r.roles.B.seen>10000)return;r.phase="running";r.until=now+r.left;r.version++;return}
if(action==="next"&&r.phase==="running"&&r.mode==="confirm"){r.roles[role].ready=true;tick(r,now)}
}
function view(r,role,now){const s=SCENARIOS[r.scenario];return {code:r.code,role,title:s.title,mode:r.mode,phase:r.phase,step:r.step+1,total:s.steps.length,version:r.version,remaining:r.phase==="running"?Math.max(0,r.until-now):r.phase==="paused"?r.left:0,partner:!!r.roles.B&&now-r.roles[role==="A"?"B":"A"].seen<=10000,ready:r.roles[role].ready,partnerReady:!!(r.roles[role==="A"?"B":"A"]||{}).ready,prompt:["running","paused"].includes(r.phase)?s.steps[r.step][role]:""}}

const rooms=new Map(),limits=new Map(),TTL=2*60*60*1000;
const rand=n=>crypto.randomBytes(n).toString("hex");
function cleanup(){const now=Date.now();for(const [id,r] of rooms){if(now-r.touched>TTL||now-r.created>TTL){rooms.delete(id);continue}tick(r,now)}for(const [k,v] of limits)if(now-v.start>60000)limits.delete(k)}
setInterval(cleanup,500).unref();
function json(res,status,obj){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(obj))}
async function body(req){let s="";for await(const chunk of req){s+=chunk;if(s.length>4096)throw Error("Request too large")}return JSON.parse(s||"{}")}
function rate(req){const ip=String(req.headers["x-forwarded-for"]||req.socket.remoteAddress).split(",")[0].trim();let v=limits.get(ip);if(!v||Date.now()-v.start>60000){v={start:Date.now(),n:0};limits.set(ip,v)}return ++v.n<=240}
function auth(d){const r=rooms.get(String(d.code||"").toUpperCase());if(!r||typeof d.token!=="string")return null;const role=["A","B"].find(k=>r.roles[k]&&r.roles[k].token===d.token);return role?{r,role}:null}
const server=http.createServer(async(req,res)=>{try{
const url=new URL(req.url,"http://localhost"),p=url.pathname;
if(req.method==="GET"&&p==="/"){res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"});return res.end(fs.readFileSync(path.join(__dirname,"index.html")))}
if(req.method==="GET"&&p==="/health")return json(res,200,{ok:true});
if(req.method!=="POST"||!["/api/create","/api/join","/api/state","/api/action"].includes(p))return json(res,404,{error:"Nicht gefunden"});
if(!rate(req))return json(res,429,{error:"Zu viele Anfragen"});
const d=await body(req),now=Date.now();if(!d||typeof d!=="object")return json(res,400,{error:"Ungültige Eingabe"});
if(p==="/api/create"){if(!Object.hasOwn(SCENARIOS,d.scenario)||!["auto","confirm"].includes(d.mode))return json(res,400,{error:"Unbekannte Konfiguration"});if(rooms.size>=100)return json(res,503,{error:"Kapazitätsgrenze erreicht"});let code;do{code=rand(4).toUpperCase()}while(rooms.has(code));const token=rand(24),r=makeRoom(code,token,d.scenario,d.mode,now);rooms.set(code,r);return json(res,201,{token,state:view(r,"A",now)})}
if(p==="/api/join"){const r=rooms.get(String(d.code||"").trim().toUpperCase());if(!r||r.phase!=="lobby"||r.roles.B)return json(res,404,{error:"Session nicht verfügbar oder bereits vollständig"});const token=rand(24);r.roles.B={token,ready:false,seen:now};r.touched=now;return json(res,200,{token,state:view(r,"B",now)})}
const a=auth(d);if(!a)return json(res,404,{error:"Session abgelaufen oder ungültig"});const {r,role}=a;r.roles[role].seen=now;r.touched=now;tick(r,now);
if(p==="/api/action"){if(!["ready","pause","resume","next","stop"].includes(d.action))return json(res,400,{error:"Ungültige Aktion"});if(d.version===r.version||d.action==="stop"||d.action==="pause")act(r,role,d.action,now)}
return json(res,200,{state:view(r,role,now)});
}catch(e){return json(res,400,{error:"Anfrage konnte nicht verarbeitet werden"})}});
server.listen(Number(process.env.PORT)||8080,"0.0.0.0");
