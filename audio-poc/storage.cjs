"use strict";
// One writer per instance. Use a mounted directory for durable deployments.
const {DatabaseSync}=require("node:sqlite");
const db=new DatabaseSync(process.env.CLOSER_DB || require("node:path").join(__dirname,"closer.sqlite"));
db.exec("PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS kv (bucket TEXT, id TEXT, body TEXT NOT NULL, PRIMARY KEY(bucket,id))");
const read=db.prepare("SELECT id,body FROM kv WHERE bucket=?");
const write=db.prepare("INSERT OR REPLACE INTO kv VALUES (?,?,?)");
const remove=db.prepare("DELETE FROM kv WHERE bucket=? AND id=?");
function bucket(name){
  const values=new Map(read.all(name).map(row=>[row.id,JSON.parse(row.body)]));
  return {
    get:id=>values.get(id), get size(){return values.size},
    values:()=>values.values(),
    set(id,value){write.run(name,id,JSON.stringify(value));values.set(id,value)},
    delete(id){remove.run(name,id);values.delete(id)}
  };
}
module.exports={bucket};
