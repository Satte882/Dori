"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const {spawn}=require("node:child_process");
const key=require("node:crypto").randomBytes(24).toString("hex");
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),"closer-test-"));
const port=32000+Math.floor(Math.random()*8000),base="http://127.0.0.1:"+port;
let proc;
async function start(){
  proc=spawn(process.execPath,["server.cjs"],{cwd:__dirname,env:{...process.env,PORT:port,CLOSER_DB:path.join(tmp,"db"),CLOSER_STUDIO_KEY:key},stdio:"inherit"});
  for(let n=0;n<60;n++){
    await new Promise(resolve=>setTimeout(resolve,50));
    try{if((await fetch(base+"/health")).ok)return}catch{}
  }
  throw Error("Test server did not start");
}
async function stop(){
  if(proc.exitCode!==null||proc.signalCode)return;
  await new Promise(resolve=>{proc.once("exit",resolve);proc.kill()});
}
async function api(endpoint,data={},status=200,admin=false){
  const res=await fetch(base+"/api/"+endpoint,{method:"POST",headers:{"Content-Type":"application/json",...(admin?{"X-Closer-Key":key}:{})},body:JSON.stringify(data)});
  const json=await res.json();
  assert.equal(res.status,status,endpoint+" "+JSON.stringify(json).slice(0,120));
  return json;
}
test.before(start);
test.after(async()=>{await stop();fs.rmSync(tmp,{recursive:true,force:true})});
test("public routes, translations, real audio and QR entry",async()=>{
  for(const p of ["/","/app","/studio","/insights","/beta.js","/studio.js","/sw.js","/manifest.webmanifest","/?join=ABCDEF12"]){
    const r=await fetch(base+p);assert.equal(r.status,200,p);
    if(p.includes("join"))assert.equal(r.url,base+"/app?join=ABCDEF12");
  }
  for(const l of ["de","en","pl"])assert.equal((await (await fetch(base+"/api/catalog?lang="+l)).json()).items.length,6);
  for(const role of ["A","B"])for(const i of [0,1,2]){
    const r=await fetch(base+"/audio/"+role+i+".mp3");assert.equal(r.headers.get("content-type"),"audio/mpeg");assert.ok((await r.arrayBuffer()).byteLength>1000);
  }
  assert.equal((await fetch(base+"/closer.sqlite")).status,404);
});
test("Echo is account-free. Partner tracks, pause, dual resume and stop are isolated",async()=>{
  const a=await api("create",{scenario:"duet",mode:"auto",lang:"de"},201);
  const code=a.state.code,b=await api("join",{code,lang:"pl"});
  await api("join",{code},404);await api("tracks",{code},404);
  for(const [person,r] of [[a,"A"],[b,"B"]]){
    const {clips}=await api("tracks",{code,token:person.token});
    assert.equal(clips[0],"/audio/"+r+"0.mp3");
  }
  const act=async(p,action,version)=>(await api("action",{code,token:p.token,action,version})).state;
  assert.equal((await act(a,"ready",0)).phase,"lobby");
  assert.equal((await act(b,"ready",0)).lang,"pl");
  assert.equal((await act(a,"pause",1)).phase,"paused");
  assert.equal((await act(b,"resume",2)).phase,"paused");
  assert.equal((await act(b,"resume",2)).phase,"paused");
  assert.equal((await act(a,"resume",2)).phase,"running");
  assert.equal((await act(b,"stop",0)).phase,"stopped");
  await api("feedback",{code,token:a.token},409);
  await api("feedback",{code,token:a.token,reason:"audio"});
  await api("feedback",{code,token:a.token,reason:"audio"},409);
  const echo=(await api("insights",{},200,true)).items.find(x=>x.id==="duet");
  assert.equal(echo.metrics.exits.audio,1);assert.equal(echo.metrics.n,0);
});
test("restricted study, per-role clips, feedback validation and version switch",async()=>{
  const project={mode:"auto",price:799,seconds:[5],de:{title:"Test",description:"Probe",A:["Eins"],B:["Zwei"]},feedback:true,clips:{deA0:"data:audio/mpeg;base64,"+fs.readFileSync(path.join(__dirname,"audio/A0.mp3")).toString("base64")}};
  await api("publish",{project},403);await api("insights",{},403);
  await api("publish",{project:{...project,seconds:[0]}},400,true);
  const {id}=await api("publish",{project},200,true);
  assert.equal((await api("test",{id,lang:"en"})).lang,"de");
  const a=await api("create",{scenario:id,lang:"pl"},201),code=a.state.code;
  const b=await api("join",{code}),A={code,token:a.token},B={code,token:b.token};
  assert.deepEqual((await api("tracks",A)).clips,[project.clips.deA0]);
  assert.deepEqual((await api("tracks",B)).clips,[null]);
  await api("action",{...A,action:"ready",version:0});
  assert.equal((await api("action",{...B,action:"ready",version:0})).state.prompt,"Zwei");
  await new Promise(resolve=>setTimeout(resolve,5100));
  assert.equal((await api("state",A)).state.phase,"finished");
  const vote={value:4,ease:4,sound:3,timing:5,repeat:"yes",pay:"maybe"};
  await api("feedback",{...A,...vote,pay:"other"},400);
  await api("feedback",{...A,...vote});await api("feedback",{...A,...vote},409);
  await api("feedback",{...B,...vote});await api("interest");
  const summary=await api("insights",{},200,true);
  assert.equal(summary.interest,1);
  assert.deepEqual(summary.items[0].metrics.pay,[0,2,0]);
  assert.equal(summary.items[0].metrics.value,8);
  assert(!JSON.stringify(summary).includes(a.token));
  await api("switch",{id,active:false},200,true);await api("create",{scenario:id},404);
});
test("demo checkout and SQLite restoration after process restart",async()=>{
  const d={alias:"test-user",pin:"693246"},a=await api("register",d);
  const other=await api("register",{...d,alias:"second"});
  await api("create",{scenario:"calm",accountToken:a.token,mode:"auto"},403);
  const {order}=await api("checkout",{accountToken:a.token,product:"calm",amount:1});
  assert.equal(order.amount,899);
  await api("confirm",{accountToken:other.token,orderId:order.id},404);
  await api("confirm",{accountToken:a.token,orderId:order.id});
  await api("confirm",{accountToken:a.token,orderId:order.id});
  await stop();await start();
  await api("library",{accountToken:a.token},401);
  assert.deepEqual((await api("login",d)).library,["calm"]);
  const report=await api("insights",{},200,true);
  assert.equal(report.items[0].metrics.n,2);assert.equal(report.items[0].active,false);
});

test("restore lost study without overwriting existing results",async()=>{
  const x=(await api("insights",{},200,true)).items[0];
  const snapshot=await api("archive",{id:x.id},200,true);
  await api("restore",snapshot,409,true);
  await api("restore",{...snapshot,copy:snapshot.copy.slice(10)},400,true);
  await stop();
  fs.renameSync(path.join(tmp,"db"),path.join(tmp,"old"));
  await start();
  await api("restore",snapshot,200,true);
  await api("test",{id:x.id},404);
  await api("switch",{id:x.id,active:true},200,true);
  assert.equal((await api("test",{id:x.id})).id,x.id);
  assert.deepEqual((await api("insights",{},200,true)).items[0].metrics,x.metrics);
});
