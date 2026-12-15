"use strict";
const http=require("node:http"),crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path");
const catalog=require("./catalog.cjs"),commerce=require("./commerce.cjs"),{assets}=require("./pwa.cjs");
const SCENARIOS=Object.fromEntries(catalog.items.map(x=>[x.id,{steps:x.seconds.map(seconds=>({seconds}))}]));
function makeRoom(code,token,scenario,mode,now){return {code,scenario,mode,roles:{A:{token,ready:false,seen:now},B:null},phase:"lobby",step:0,version:0,until:0,left:0,created:now,touched:now}}
function duration(r){return Math.round(SCENARIOS[r.scenario].steps[r.step].seconds*1000*(r.pace||1))}
function begin(r,now){r.phase="running";r.roles.A.ready=r.roles.B.ready=false;r.left=duration(r);r.until=now+r.left;r.version++}
function pause(r,now){if(r.phase==="running"){r.left=Math.max(0,r.until-now);r.phase="paused";if(r.roles.B){r.roles.A.ready=false;r.roles.B.ready=false}r.version++}}
function advance(r,now){if(r.step+1===SCENARIOS[r.scenario].steps.length){r.phase="finished";r.version++;return}r.step++;begin(r,now)}
function tick(r,now){if(r.phase!=="running")return;if(!r.roles.B||now-r.roles.A.seen>10000||now-r.roles.B.seen>10000){pause(r,now);return}if(now>=r.until&&(r.mode==="auto"||(r.roles.A.ready&&r.roles.B.ready)))advance(r,now)}
function act(r,role,action,now){if(action==="stop"&&!["finished","stopped"].includes(r.phase)){r.phase="stopped";r.version++;return}
if(action==="ready"&&r.phase==="lobby"){r.roles[role].ready=true;if(r.roles.B&&r.roles.A.ready&&r.roles.B.ready)begin(r,now);return}
if(action==="pause"){pause(r,now);return}
if(action==="resume"&&r.phase==="paused"){if(!r.roles.B||now-r.roles.A.seen>10000||now-r.roles.B.seen>10000)return;r.phase="running";r.until=now+r.left;r.version++;return}
if(action==="next"&&r.phase==="running"&&r.mode==="confirm"){r.roles[role].ready=true;tick(r,now)}
}
function view(r,role,now){const item=catalog.byId(r.scenario),lang=r.roles[role].lang||"de",s=SCENARIOS[r.scenario],localized=item[lang];return {code:r.code,role,title:localized.title,lang,pace:r.pace||1,mode:r.mode,phase:r.phase,step:r.step+1,total:s.steps.length,version:r.version,remaining:r.phase==="running"?Math.max(0,r.until-now):r.phase==="paused"?r.left:0,partner:!!r.roles.B&&now-r.roles[role==="A"?"B":"A"].seen<=10000,ready:r.roles[role].ready,partnerReady:!!(r.roles[role==="A"?"B":"A"]||{}).ready,prompt:["running","paused"].includes(r.phase)?localized[role][r.step]:""}}

const rooms=new Map(),limits=new Map(),authLimits=new Map(),TTL=2*60*60*1000;
const rand=n=>crypto.randomBytes(n).toString("hex");
function cleanup(){const now=Date.now();for(const [id,r] of rooms){if(now-r.touched>TTL||now-r.created>TTL){rooms.delete(id);continue}tick(r,now)}for(const [k,v] of limits)if(now-v.start>60000)limits.delete(k)}
setInterval(cleanup,500).unref();setInterval(commerce.cleanup,60000).unref();
function json(res,status,obj){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(obj))}
async function body(req){let s="";for await(const chunk of req){s+=chunk;if(s.length>4096)throw Error("Request too large")}return JSON.parse(s||"{}")}
function rate(req){const ip=String(req.headers["x-forwarded-for"]||req.socket.remoteAddress).split(",")[0].trim();let v=limits.get(ip);if(!v||Date.now()-v.start>60000){v={start:Date.now(),n:0};limits.set(ip,v)}return ++v.n<=240}
function authRate(req){const ip=String(req.headers["x-forwarded-for"]||req.socket.remoteAddress).split(",")[0].trim();const now=Date.now();for(const [k,v] of authLimits)if(now-v.start>60000)authLimits.delete(k);let v=authLimits.get(ip);if(!v){v={start:now,n:0};authLimits.set(ip,v)}return ++v.n<=12}
function auth(d){const r=rooms.get(String(d.code||"").toUpperCase());if(!r||typeof d.token!=="string")return null;const role=["A","B"].find(k=>r.roles[k]&&r.roles[k].token===d.token);return role?{r,role}:null}
const server=http.createServer(async(req,res)=>{try{
const url=new URL(req.url,"http://localhost"),p=url.pathname;
if(req.method==="GET"&&Object.hasOwn(assets,p)){const [type,value]=assets[p];res.writeHead(200,{"Content-Type":type,"Cache-Control":"no-cache","X-Content-Type-Options":"nosniff"});return res.end(value)}
if(req.method==="GET"&&p==="/experience.js"){res.writeHead(200,{"Content-Type":"application/javascript; charset=utf-8","Cache-Control":"no-cache","X-Content-Type-Options":"nosniff"});return res.end(fs.readFileSync(path.join(__dirname,"experience.js")))}
if(req.method==="GET"&&p==="/"){res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"});return res.end(fs.readFileSync(path.join(__dirname,"index.html")))}
if(req.method==="GET"&&p==="/health")return json(res,200,{ok:true,version:"3"});
if(req.method==="GET"&&p==="/api/catalog")return json(res,200,{items:catalog.list(url.searchParams.get("lang"))});
if(req.method!=="POST"||!["/api/create","/api/join","/api/state","/api/action","/api/register","/api/login","/api/logout","/api/library","/api/checkout","/api/confirm"].includes(p))return json(res,404,{error:"Nicht gefunden"});
if(!rate(req))return json(res,429,{error:"Zu viele Anfragen"});
const d=await body(req),now=Date.now();if(!d||typeof d!=="object")return json(res,400,{error:"Ungültige Eingabe"});
if(p==="/api/register"||p==="/api/login"){if(!authRate(req))return json(res,429,{error:"rate_limit"});return json(res,200,commerce.login(d,p==="/api/register"))}
if(p==="/api/logout"){commerce.logout(d.accountToken);return json(res,200,{ok:true})}
if(p==="/api/library")return json(res,200,{alias:commerce.principal(d.accountToken),library:commerce.store.library(commerce.principal(d.accountToken))});
if(p==="/api/checkout")return json(res,200,commerce.checkout(commerce.principal(d.accountToken),d.product));
if(p==="/api/confirm")return json(res,200,commerce.complete(commerce.principal(d.accountToken),d.orderId));
if(p==="/api/create"){const alias=commerce.principal(d.accountToken);if(!commerce.store.owns(alias,d.scenario))return json(res,403,{error:"not_owned"});if(!Object.hasOwn(SCENARIOS,d.scenario)||!["auto","confirm"].includes(d.mode))return json(res,400,{error:"Unbekannte Konfiguration"});if(rooms.size>=100)return json(res,503,{error:"Kapazitätsgrenze erreicht"});let code;do{code=rand(4).toUpperCase()}while(rooms.has(code));const token=rand(24),r=makeRoom(code,token,d.scenario,d.mode,now);r.roles.A.lang=catalog.locale(d.lang);r.pace=[0.8,1,1.35].includes(d.pace)?d.pace:1;rooms.set(code,r);return json(res,201,{token,state:view(r,"A",now)})}
if(p==="/api/join"){const r=rooms.get(String(d.code||"").trim().toUpperCase());if(!r||r.phase!=="lobby"||r.roles.B)return json(res,404,{error:"Session nicht verfügbar oder bereits vollständig"});const token=rand(24);r.roles.B={token,ready:false,seen:now,lang:catalog.locale(d.lang)};r.touched=now;return json(res,200,{token,state:view(r,"B",now)})}
const a=auth(d);if(!a)return json(res,404,{error:"Session abgelaufen oder ungültig"});const {r,role}=a;r.roles[role].seen=now;if(d.lang)r.roles[role].lang=catalog.locale(d.lang);r.touched=now;tick(r,now);
if(p==="/api/action"){if(!["ready","pause","resume","next","stop"].includes(d.action))return json(res,400,{error:"Ungültige Aktion"});if(d.version===r.version||d.action==="stop"||d.action==="pause")act(r,role,d.action,now)}
return json(res,200,{state:view(r,role,now)});
}catch(e){return json(res,e.code&&Number.isInteger(e.code)?e.code:400,{error:e.code&&Number.isInteger(e.code)?e.message:"request_failed"})}});
server.listen(Number(process.env.PORT)||8080,"0.0.0.0");
