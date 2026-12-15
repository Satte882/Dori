"use strict";
const crypto=require("node:crypto");
const {byId}=require("./catalog.cjs");
const random=()=>crypto.randomBytes(24).toString("hex");
const {bucket}=require("./storage.cjs");
const accounts=bucket("accounts"),sessions=new Map(),orders=bucket("orders");
const store={
 account:alias=>accounts.get(alias),
 saveAccount:a=>accounts.set(a.alias,a),
 session:t=>sessions.get(t),
 saveSession:(t,s)=>sessions.set(t,s),
 revoke:t=>sessions.delete(t),
 order:id=>orders.get(id),
 saveOrder:o=>orders.set(o.id,o),
 findOrder:(alias,product)=>[...orders.values()].find(o=>o.alias===alias&&o.product===product),
 owns:(alias,product)=>[...orders.values()].some(o=>o.alias===alias&&o.product===product&&o.status==="paid"),
 library:alias=>[...new Set([...orders.values()].filter(o=>o.alias===alias&&o.status==="paid").map(o=>o.product))]
};
const failure=(code,message)=>Object.assign(new Error(message),{code});
const normalize=x=>String(x||"").trim().toLowerCase();
function credentials(d){const alias=normalize(d.alias),pin=String(d.pin||"");if(!/^[a-z0-9_-]{3,24}$/.test(alias)||!/^\d{6}$/.test(pin))throw failure(400,"invalid_credentials");return {alias,pin}}
function login(d,create){const {alias,pin}=credentials(d);let a=store.account(alias);if(create){if(a)throw failure(409,"alias_taken");if(accounts.size>=1000)throw failure(503,"capacity");const salt=random();a={alias,salt,hash:crypto.scryptSync(pin,salt,32).toString("hex")};store.saveAccount(a)}else if(!a||!crypto.timingSafeEqual(Buffer.from(a.hash,"hex"),crypto.scryptSync(pin,a.salt,32)))throw failure(401,"login_failed");
if(sessions.size>=5000)throw failure(503,"capacity");const token=random();store.saveSession(token,{alias,expires:Date.now()+86400000});return {token,alias,library:store.library(alias)}}
function principal(token){const s=store.session(token);if(!s||s.expires<Date.now())throw failure(401,"sign_in");return s.alias}
function logout(t){store.revoke(t)}
// Payment adapter contract: create a provider checkout and verify its completion.
// Only a verified provider event may call grantPaid. Never trust a client success flag.
const dummyProvider={name:"dummy",createCheckout:o=>({provider:"dummy",orderId:o.id,simulated:true}),verifyCompletion:(o,event)=>event.type==="demo-confirm"&&o.provider==="dummy"};
function grantPaid(o){store.saveOrder({...o,status:"paid",paidAt:Date.now()})}
function checkout(alias,product){const item=byId(product);if(!item)throw failure(404,"unknown_product");let o=store.findOrder(alias,product);if(o?.status==="paid")return {owned:true,product};if(!o||o.status!=="pending"){o={id:random(),alias,product,amount:item.price,currency:"EUR",provider:dummyProvider.name,status:"pending",createdAt:Date.now()};store.saveOrder(o)}return {owned:false,order:{id:o.id,product:o.product,amount:o.amount,currency:o.currency,status:o.status},checkout:dummyProvider.createCheckout(o)}}
function complete(alias,id){const o=store.order(id);if(!o||o.alias!==alias)throw failure(404,"unknown_order");if(o.status==="pending"){if(!dummyProvider.verifyCompletion(o,{type:"demo-confirm"}))throw failure(409,"payment_unverified");grantPaid(o)}if(store.order(id).status!=="paid")throw failure(409,"payment_unverified");return {product:o.product,library:store.library(alias),simulated:true}}
function cleanup(){for(const [t,s] of sessions)if(s.expires<Date.now())sessions.delete(t)}
module.exports={store,login,principal,logout,checkout,complete,cleanup};
