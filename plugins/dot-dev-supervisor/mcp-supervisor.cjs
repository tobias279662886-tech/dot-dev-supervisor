"use strict";
const fs=require("node:fs"),path=require("node:path"),readline=require("node:readline");
const URI="ui://dot-dev-supervisor/board.html";
const dirs=["dot","codex"], root=require("./local-data.cjs").root;
const statusLabels={in_progress:"进行中",complete:"已完成",failed:"失败",cancelled:"已取消",needs_attention:"待处理",upcoming:"待确认"};
function steps(e){
 return Array.isArray(e.items)?e.items.slice(0,24).filter(i=>i&&typeof i.title==="string").map(i=>({title:i.title.slice(0,160),description:String(i.description||"").slice(0,4000),updated:i.updated,status:Object.hasOwn(statusLabels,i.status)?i.status:null})):[];
}
function read(){
 const rows=[];
 for(const category of dirs){
  const dir=path.join(root,category);
  try{
   for(const name of fs.readdirSync(dir).filter(x=>/^[\w-]+\.json$/.test(x)).slice(0,200)){
    try{
     const e=JSON.parse(fs.readFileSync(path.join(dir,name),"utf8").replace(/^\uFEFF/,""));
     const age=Date.now()-Date.parse(e.updated);
     if(!e.id||!e.title||!Object.hasOwn(statusLabels,e.status)||!Number.isFinite(age)||age>604800000)continue;
     rows.push({id:String(e.id).slice(0,90),group:String(e.group||"开发").slice(0,80),title:String(e.title).slice(0,160),description:String(e.description||"").slice(0,360),status:e.status==="in_progress"&&age>900000?"upcoming":e.status,updated:e.updated,source:category,items:steps(e)});
    }catch{}
   }
  }catch{}
 }
 rows.sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated)); return {rows,observedAt:new Date().toISOString()};
}
const resource={uri:URI,name:"开发监督",description:"本机只读的自动更新开发监督面板",mimeType:"text/html;profile=mcp-app"};
const base={inputSchema:{type:"object",properties:{},additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}};
const tools=[
 {...base,name:"show_supervisor",title:"打开开发监督",description:"在支持 MCP Apps 的 Codex 桌面任务中打开开发监督面板。",_meta:{ui:{resourceUri:URI}, "openai/outputTemplate":URI}},
 {...base,name:"read_supervisor",title:"读取本机开发状态",description:"只读已接入项目的状态与时间；不读聊天内容。",_meta:{ui:{visibility:["app"]},"openai/widgetAccessible":true}}
];
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
function answer(req){
 switch(req.method){
 case "initialize":return {protocolVersion:req.params?.protocolVersion||"2025-06-18",capabilities:{tools:{},resources:{}},serverInfo:{name:"dot-dev-supervisor",version:"1.2.0"}};
 case "ping":return {};
 case "tools/list":return {tools};
 case "resources/list":return {resources:[resource]};
 case "resources/templates/list":return {resourceTemplates:[]};
 case "resources/read":
  if(req.params?.uri!==URI)return null;
  return {contents:[{...resource,text:fs.readFileSync(path.join(__dirname,"ui","embedded.html"),"utf8"),_meta:{ui:{prefersBorder:true,csp:{connectDomains:[],resourceDomains:[]}}}}]};
 case "tools/call":{
  if(!tools.some(x=>x.name===req.params?.name))return null;
  const state=read(),s=state.rows.map(x=>x.group+" / "+x.title+"："+statusLabels[x.status]).join("\n");
  return {structuredContent:state,content:[{type:"text",text:s||"暂时没有接入的本机开发任务。"}]};
 }
 default:return null;
 }
}
rl.on("line",line=>{
 try{
  const req=JSON.parse(line);
  if(!Object.hasOwn(req,"id"))return;
  const result=answer(req);
  process.stdout.write(JSON.stringify(result===null?{jsonrpc:"2.0",id:req.id,error:{code:-32601,message:"Not available"}}:{jsonrpc:"2.0",id:req.id,result})+"\n");
 }catch{}
});

