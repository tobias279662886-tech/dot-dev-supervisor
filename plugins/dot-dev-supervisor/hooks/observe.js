"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {root,write}=require("../local-data.cjs");
try{
 // Off until the owner creates an allowlist and reviews the bundled hooks.
 const settings=JSON.parse(fs.readFileSync(path.join(root,"config.json"),"utf8").replace(/^\uFEFF/,""));
 if(!Array.isArray(settings.projects)||settings.projects.length===0)process.exit(0);
 const input=JSON.parse(fs.readFileSync(0,"utf8")),event=process.argv[2], sid=String(input.session_id||"");
 if(!sid||!["start","stop","interrupt"].includes(event)||typeof input.cwd!=="string")process.exit(0);
 const cwd=fs.realpathSync(input.cwd);
 const match=settings.projects.slice(0,100).find(p=>{
  if(!p||typeof p.path!=="string"||!path.isAbsolute(p.path))return false;
  try{const rel=path.relative(fs.realpathSync(p.path),cwd);return rel===""||(!rel.startsWith(".."+path.sep)&&rel!==".."&&!path.isAbsolute(rel))}catch{return false}
 });
 if(!match)process.exit(0);
 const id=crypto.createHash("sha256").update(sid).digest("hex").slice(0,12);
 const status=event==="start"?"in_progress":event==="stop"?"upcoming":"cancelled";
 const description=event==="start"?"Codex 开始本轮工作。":event==="stop"?"本轮结束；这不代表任务已验收。":"本轮已中断。";
 write("codex",{id:"codex-"+id,group:String(match.name||"本地项目").slice(0,80),title:"Codex 会话 "+id.slice(0,5),description,status,updated:new Date().toISOString(),items:[]});
}catch{}