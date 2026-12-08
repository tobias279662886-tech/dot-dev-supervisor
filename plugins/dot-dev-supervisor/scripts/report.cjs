"use strict";
const fs=require("node:fs"),{write}=require("../local-data.cjs");
const states=new Set(["in_progress","complete","needs_attention","failed","cancelled","upcoming"]);
function clip(s,n){return typeof s==="string"?s.slice(0,n):""}
try{
 if(process.argv.length!==3)throw new Error("Usage: node scripts/report.cjs path/to/record.json");
 const r=JSON.parse(fs.readFileSync(process.argv[2],"utf8").replace(/^\uFEFF/,""));
 if(!r||!/^[-a-zA-Z0-9_]{1,72}$/.test(r.id||"")||!r.title||!states.has(r.status))throw new Error("Invalid id, title or status.");
 const items=Array.isArray(r.items)?r.items.slice(0,24).map(i=>{
  if(!i||!i.title||!states.has(i.status))throw new Error("Each step requires a title and status.");
  return {title:clip(i.title,160),status:i.status,description:clip(i.description,4000)};
 }):[];
 write("dot",{id:r.id,title:clip(r.title,160),group:clip(r.group,80)||"开发",description:clip(r.description,360),status:r.status,updated:new Date().toISOString(),items});
 console.log("Recorded "+r.id);
}catch(e){console.error(e.message);process.exitCode=1}