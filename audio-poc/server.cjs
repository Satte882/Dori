"use strict";
const http=require("node:http"),crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path");
const catalog=require("./catalog.cjs"),commerce=require("./commerce.cjs"),{assets}=require("./pwa.cjs");
const pilot=require("./pilot.cjs");
const routes={
  "/":"home.html","/app":"index.html","/studio":"studio.html","/insights":"studio.html",
  "/beta.css":"beta.css","/beta.js":"beta.js","/studio.js":"studio.js","/experience.js":"experience.js"
};
const mime={html:"text/html",js:"application/javascript",css:"text/css"};
function makeRoom(code,token,scenario,mode,now){return {item:pilot.get(scenario),code,scenario,mode,roles:{A:{token,ready:false,seen:now},B:null},phase:"lobby",step:0,version:0,until:0,left:0,created:now,touched:now}}
function duration(r){return Math.round(r.item.seconds[r.step]*1000*(r.pace||1))}
function begin(r,now){r.phase="running";r.roles.A.ready=r.roles.B.ready=false;r.left=duration(r);r.until=now+r.left;r.version++}
function pause(r,now){if(r.phase==="running"){r.left=Math.max(0,r.until-now);r.phase="paused";if(r.roles.B){r.roles.A.ready=false;r.roles.B.ready=false}r.version++}}
function advance(r,now){if(r.step+1===r.item.seconds.length){r.phase="finished";r.version++;return}r.step++;begin(r,now)}
function tick(r,now){if(["lobby","paused"].includes(r.phase)){for(const p of Object.values(r.roles))if(p&&now-p.seen>10000)p.ready=false}if(r.phase!=="running")return;if(!r.roles.B||now-r.roles.A.seen>10000||now-r.roles.B.seen>10000){pause(r,now);return}if(now>=r.until&&(r.mode==="auto"||(r.roles.A.ready&&r.roles.B.ready)))advance(r,now)}
function act(r,role,action,now){if(action==="stop"&&!["finished","stopped"].includes(r.phase)){r.phase="stopped";r.version++;return}
if(action==="unready"&&r.phase==="lobby"){r.roles[role].ready=false;return}
if(action==="ready"&&r.phase==="lobby"){r.roles[role].ready=true;if(r.roles.B&&r.roles.A.ready&&r.roles.B.ready&&now-r.roles.A.seen<10000&&now-r.roles.B.seen<10000)begin(r,now);return}
if(action==="pause"){pause(r,now);r.roles[role].ready=false;return}
if(action==="resume"&&r.phase==="paused"){if(!r.roles.B||now-r.roles.A.seen>10000||now-r.roles.B.seen>10000)return;r.roles[role].ready=true;if(!r.roles.A.ready||!r.roles.B.ready)return;r.roles.A.ready=r.roles.B.ready=false;r.phase="running";r.until=now+r.left;r.version++;return}
if(action==="next"&&r.phase==="running"&&r.mode==="confirm"){r.roles[role].ready=true;tick(r,now)}
}
function view(r,role,now){const item=r.item,lang=pilot.language(item,r.roles[role].lang),localized=item[lang];return {scenario:r.scenario,price:item.price,feedback:item.feedback!==false,code:r.code,role,title:localized.title,lang,pace:r.pace||1,mode:r.mode,phase:r.phase,step:r.step+1,total:item.seconds.length,version:r.version,duration:duration(r),remaining:r.phase==="running"?Math.max(0,r.until-now):r.phase==="paused"?r.left:0,partner:!!r.roles.B&&now-r.roles[role==="A"?"B":"A"].seen<=10000,ready:r.roles[role].ready,partnerReady:!!(r.roles[role==="A"?"B":"A"]||{}).ready,prompt:["running","paused"].includes(r.phase)?localized[role][r.step]:""}}

const rooms=new Map(),limits=new Map(),authLimits=new Map(),TTL=2*60*60*1000;
const rand=n=>crypto.randomBytes(n).toString("hex");
function cleanup(){const now=Date.now();for(const [id,r] of rooms){if(now-r.touched>TTL||now-r.created>TTL){rooms.delete(id);continue}tick(r,now)}for(const [k,v] of limits)if(now-v.start>60000)limits.delete(k)}
setInterval(cleanup,500).unref();setInterval(commerce.cleanup,60000).unref();
function json(res,status,obj){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(obj))}
async function body(req,max=4096){
  const chunks=[];let n=0;
  for await(const chunk of req){
    n+=chunk.length;
    if(n>max)throw Object.assign(Error("too_large"),{code:413});
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8")||"{}");
}
function rate(req){const ip=String(req.headers["x-forwarded-for"]||req.socket.remoteAddress).split(",")[0].trim();let v=limits.get(ip);if(!v||Date.now()-v.start>60000){v={start:Date.now(),n:0};limits.set(ip,v)}return ++v.n<=240}
function authRate(req){const ip=String(req.headers["x-forwarded-for"]||req.socket.remoteAddress).split(",")[0].trim();const now=Date.now();for(const [k,v] of authLimits)if(now-v.start>60000)authLimits.delete(k);let v=authLimits.get(ip);if(!v){v={start:now,n:0};authLimits.set(ip,v)}return ++v.n<=12}
function auth(d){const r=rooms.get(String(d.code||"").toUpperCase());if(!r||typeof d.token!=="string")return null;const role=["A","B"].find(k=>r.roles[k]&&r.roles[k].token===d.token);return role?{r,role}:null}
const server=http.createServer(async(req,res)=>{try{
const url=new URL(req.url,"http://localhost"),p=url.pathname;
if(req.method==="GET"&&Object.hasOwn(assets,p)){const [type,value]=assets[p];res.writeHead(200,{"Content-Type":type,"Cache-Control":"no-cache","X-Content-Type-Options":"nosniff"});return res.end(value)}
if(req.method==="GET"&&p==="/"&&url.searchParams.has("join")){
  res.writeHead(302,{Location:"/app?join="+encodeURIComponent(url.searchParams.get("join")),"Cache-Control":"no-store"});return res.end();
}
if(req.method==="GET"&&Object.hasOwn(routes,p)){
  const name=routes[p];
  res.writeHead(200,{"Content-Type":mime[name.split(".").pop()]+"; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; media-src 'self' blob: data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});
  return res.end(fs.readFileSync(path.join(__dirname,name)));
}
if(req.method==="GET"&&/^\/audio\/[AB][012]\.mp3$/.test(p)){
  res.writeHead(200,{"Content-Type":"audio/mpeg","Cache-Control":"public,max-age=86400"});
  return res.end(fs.readFileSync(path.join(__dirname,p)));
}
if(req.method==="GET"&&p==="/api/templates")return json(res,200,catalog.items.filter(x=>x.id!=="duet"));
if(req.method==="GET"&&p==="/health")return json(res,200,{ok:true,version:"4"});
if(req.method==="GET"&&p==="/api/catalog")return json(res,200,{items:catalog.list(url.searchParams.get("lang"))});
if(req.method!=="POST"||!["/api/archive","/api/restore","/api/test","/api/publish","/api/switch","/api/insights","/api/feedback","/api/tracks","/api/interest","/api/create","/api/join","/api/state","/api/action","/api/register","/api/login","/api/logout","/api/library","/api/checkout","/api/confirm"].includes(p))return json(res,404,{error:"Nicht gefunden"});
if(!rate(req))return json(res,429,{error:"Zu viele Anfragen"});
if(!/^application\/json\b/i.test(req.headers["content-type"]||""))return json(res,415,{error:"json_required"});
if(p==="/api/publish"||p==="/api/restore")pilot.admin(req.headers["x-closer-key"]);
const d=await body(req,p==="/api/publish"?6500000:p==="/api/restore"?9200000:4096),now=Date.now();if(!d||typeof d!=="object")return json(res,400,{error:"Ungültige Eingabe"});
if(["/api/archive","/api/restore","/api/test","/api/publish","/api/switch","/api/insights","/api/interest"].includes(p)){
  if(p!=="/api/test"&&!authRate(req))return json(res,429,{error:"rate_limit"});
  return json(res,200,pilot.route(p,{...d,key:req.headers["x-closer-key"]}));
}
if(p==="/api/register"||p==="/api/login"){if(!authRate(req))return json(res,429,{error:"rate_limit"});return json(res,200,commerce.login(d,p==="/api/register"))}
if(p==="/api/logout"){commerce.logout(d.accountToken);return json(res,200,{ok:true})}
if(p==="/api/library")return json(res,200,{alias:commerce.principal(d.accountToken),library:commerce.store.library(commerce.principal(d.accountToken))});
if(p==="/api/checkout")return json(res,200,commerce.checkout(commerce.principal(d.accountToken),d.product));
if(p==="/api/confirm")return json(res,200,commerce.complete(commerce.principal(d.accountToken),d.orderId));
if(p==="/api/create"){const item=pilot.get(d.scenario);
if(!item||item.active===false)return json(res,404,{error:"unavailable"});
if(!item.active&&item.id!=="duet"&&!commerce.store.owns(commerce.principal(d.accountToken),item.id))return json(res,403,{error:"not_owned"});
if(item.mode)d.mode=item.mode;
if(!["auto","confirm"].includes(d.mode))return json(res,400,{error:"Unbekannte Konfiguration"});if(rooms.size>=100)return json(res,503,{error:"Kapazitätsgrenze erreicht"});let code;do{code=rand(4).toUpperCase()}while(rooms.has(code));const token=rand(24),r=makeRoom(code,token,d.scenario,d.mode,now);r.roles.A.lang=catalog.locale(d.lang);r.pace=item.active||item.id==="duet"?1:[0.8,1,1.35].includes(d.pace)?d.pace:1;rooms.set(code,r);return json(res,201,{token,state:view(r,"A",now)})}
if(p==="/api/join"){const r=rooms.get(String(d.code||"").trim().toUpperCase());if(!r||r.phase!=="lobby"||r.roles.B)return json(res,404,{error:"Session nicht verfügbar oder bereits vollständig"});const token=rand(24);r.roles.B={token,ready:false,seen:now,lang:catalog.locale(d.lang)};r.touched=now;return json(res,200,{token,state:view(r,"B",now)})}
const a=auth(d);if(!a)return json(res,404,{error:"Session abgelaufen oder ungültig"});const {r,role}=a;tick(r,now);r.roles[role].seen=now;r.touched=now;
if(p==="/api/feedback")return json(res,200,pilot.feedback(r,role,d));
if(p==="/api/tracks"){
  const l=pilot.language(r.item,r.roles[role].lang);
  const clips=r.item.seconds.map((_,i)=>r.item.id==="duet"?"/audio/"+role+i+".mp3":r.item.clips?.[l+role+i]||null);
  return json(res,200,{clips});
}
if(p==="/api/action"){if(!["ready","unready","pause","resume","next","stop"].includes(d.action))return json(res,400,{error:"Ungültige Aktion"});if(d.version===r.version||d.action==="stop"||d.action==="pause")act(r,role,d.action,now)}
return json(res,200,{state:view(r,role,now)});
}catch(e){return json(res,e.code&&Number.isInteger(e.code)?e.code:400,{error:e.code&&Number.isInteger(e.code)?e.message:"request_failed"})}});
server.listen(Number(process.env.PORT)||8080,"0.0.0.0");
