"use strict";
const crypto=require("node:crypto");
const {bucket}=require("./storage.cjs");
const {locale,byId}=require("./catalog.cjs");
const studies=bucket("studies"), stats=bucket("metrics");
const fail=(code,message)=>{throw Object.assign(Error(message),{code})};
const id=()=>crypto.randomBytes(16).toString("hex");
function admin(key){
  const wanted=process.env.CLOSER_STUDIO_KEY;
  if(!wanted||wanted.length<24)fail(503,"studio_offline");
  const hash=s=>crypto.createHash("sha256").update(s).digest();
  if(typeof key!=="string"||!crypto.timingSafeEqual(hash(key),hash(wanted)))fail(403,"key_required");
}
function clean(s,max){
  if(typeof s!=="string"||!s.trim()||s.length>max)fail(400,"invalid_script");
  return s.trim();
}
function validate(x){
  if(!x||!Array.isArray(x.seconds)||!x.seconds.length||x.seconds.length>24||
     !x.seconds.every(v=>Number.isInteger(v)&&v>=5&&v<=180)||
     !Number.isInteger(x.price)||x.price<0||x.price>9999)fail(400,"invalid_script");
  const r={seconds:x.seconds,price:x.price,feedback:x.feedback===true,mode:x.mode==="auto"?"auto":"confirm",clips:{}};
  for(const l of ["de","en","pl"]){
    if(!x[l])continue;
    const t=x[l];
    r[l]={title:clean(t.title,80),description:clean(t.description,240)};
    for(const role of ["A","B"]){
      if(!Array.isArray(t[role])||t[role].length!==r.seconds.length)fail(400,"invalid_script");
      r[l][role]=t[role].map((s,i)=>{
        const k=l+role+i,c=x.clips?.[k];
        if(c){
          if(typeof c!=="string"||c.length>1400000||!/^data:audio\/(mpeg|mp4|wav|ogg|webm);base64,[A-Za-z0-9+/]+=*$/.test(c))fail(400,"invalid_clip");
          r.clips[k]=c;
        }
        return clean(s,440);
      });
    }
  }
  r.defaultLang=["de","en","pl"].find(l=>r[l]);
  if(!r.defaultLang)fail(400,"invalid_script");
  return r;
}
function get(key){return studies.get(key)||byId(key)}
function language(item,l){return item[locale(l)]?locale(l):item.defaultLang}
function summary(x,l){
  l=language(x,l);
  return {id:x.id,title:x[l].title,description:x[l].description,price:x.price,mode:x.mode,
    lang:l,steps:x.seconds.length,seconds:x.seconds.reduce((a,b)=>a+b,0),feedback:x.feedback};
}
const reasons=["audio","connection","timing","unclear","other"];
function metrics(key){
  return {interest:0,n:0,value:0,ease:0,sound:0,timing:0,repeat:[0,0,0],pay:[0,0,0],
    exits:Object.fromEntries(reasons.map(k=>[k,0])),...stats.get(key)};
}
// An authenticated archive can recreate a lost link. Never overwrite an existing version.
function archiveKey(){
  return crypto.createHash("sha256").update("closer/archive/v1/"+process.env.CLOSER_STUDIO_KEY).digest();
}
function archive(id){
  const item=studies.get(id);
  if(!item)fail(404,"unavailable");
  const nonce=crypto.randomBytes(12);
  const c=crypto.createCipheriv("aes-256-gcm",archiveKey(),nonce);
  const body=Buffer.concat([c.update(JSON.stringify({item,counts:metrics(id)}),"utf8"),c.final()]);
  return {v:1,copy:Buffer.concat([nonce,c.getAuthTag(),body]).toString("base64")};
}
function restore(d){
  let x;
  try{
    if(d.v!==1||typeof d.copy!=="string")throw Error();
    const raw=Buffer.from(d.copy,"base64");
    const c=crypto.createDecipheriv("aes-256-gcm",archiveKey(),raw.subarray(0,12));
    c.setAuthTag(raw.subarray(12,28));
    x=JSON.parse(Buffer.concat([c.update(raw.subarray(28)),c.final()]).toString("utf8"));
  }catch{fail(400,"invalid_archive")}
  if(studies.get(x.item.id)||stats.get(x.item.id)||studies.size>=40)fail(409,"conflict");
  const item={...validate(x.item),id:x.item.id,created:x.item.created,active:false};
  studies.set(item.id,item);stats.set(item.id,x.counts);
  return summary(item);
}
function feedback(r,role,d){
  if(r.item.feedback===false||r.roles[role].sent)fail(409,"unavailable");
  const s=metrics(r.scenario);
  if(r.phase==="stopped"){
    if(!reasons.includes(d.reason))fail(409,"invalid_reason");
    s.exits={...s.exits,[d.reason]:s.exits[d.reason]+1};
    stats.set(r.scenario,s);r.roles[role].sent=true;
    return {ok:true};
  }
  if(r.phase!=="finished")fail(409,"unavailable");
  for(const k of ["value","ease","sound","timing"]){
    if(![1,2,3,4,5].includes(d[k]))fail(400,"invalid_feedback");
    s[k]+=d[k];
  }
  for(const k of r.item.price?["repeat","pay"]:["repeat"]){
    const i=["yes","maybe","no"].indexOf(d[k]);
    if(i<0)fail(400,"invalid_feedback");
    s[k]=s[k].slice();s[k][i]++;
  }
  s.n++;stats.set(r.scenario,s);r.roles[role].sent=true;
  return {ok:true};
}
function route(p,d){
  if(p==="/api/interest"){
    const s=metrics("beta");
    stats.set("beta",{...s,interest:s.interest+1});return {ok:true};
  }
  if(p==="/api/test"){
    const x=studies.get(d.id);
    if(!x||!x.active)fail(404,"unavailable");
    return summary(x,d.lang);
  }
  admin(d.key);
  if(p==="/api/archive")return archive(d.id);
  if(p==="/api/restore")return restore(d);
  if(p==="/api/publish"){
    if(studies.size>=40)fail(409,"capacity");
    const x={...validate(d.project),id:id(),active:true,created:Date.now()};
    studies.set(x.id,x);return summary(x);
  }
  if(p==="/api/switch"){
    const x=studies.get(d.id);if(!x)fail(404,"unavailable");
    studies.set(x.id,{...x,active:d.active===true});return {ok:true};
  }
  if(p==="/api/insights"){
    const all=[...studies.values(),...require("./catalog.cjs").items];
    return {interest:metrics("beta").interest,items:all.map(x=>({...summary(x),active:x.active,created:x.created,metrics:metrics(x.id)}))};
  }
  fail(404,"not_found");
}
module.exports={get,route,feedback,language,admin,validate};
