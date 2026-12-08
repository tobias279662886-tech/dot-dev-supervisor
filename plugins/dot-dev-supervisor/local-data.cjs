"use strict";
const os=require("node:os"), fs=require("node:fs"), path=require("node:path"), crypto=require("node:crypto");
const root=path.resolve(process.env.DOT_SUPERVISOR_HOME||path.join(os.homedir(),".dot-dev-supervisor"));
function write(category,row) {
 if(!["dot","codex"].includes(category)||!/^[-a-zA-Z0-9_]{1,72}$/.test(row.id)) throw new Error("Invalid record id");
 const dir=path.join(root,category);fs.mkdirSync(dir,{recursive:true});
 const file=path.join(dir,row.id+".json");
 const temp=path.join(dir,row.id+"."+crypto.randomBytes(7).toString("hex")+".tmp");
 try{fs.writeFileSync(temp,JSON.stringify(row),{mode:0o600,flag:"wx"});fs.renameSync(temp,file);}
 finally{try{fs.unlinkSync(temp)}catch{}}
}
module.exports={root,write};