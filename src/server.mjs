import {createServer} from "node:http"; import {analisar} from "./core.js";
const porta=Number(process.env.PORT||3000);
createServer((req,res)=>{ const u=new URL(req.url,"http://127.0.0.1");
 const json=(code,obj)=>{res.writeHead(code,{"content-type":"application/json; charset=utf-8","x-content-type-options":"nosniff"});res.end(JSON.stringify(obj));};
 if(u.pathname==="/healthz") return json(200,{ok:true});
 if(u.pathname==="/api/ipva"){ const v={uf:u.searchParams.get("uf")||"",final:Number(u.searchParams.get("final")||0),valor:Number(u.searchParams.get("valor")||0)}; return json(200,analisar(v)); }
 return json(404,{erro:"rota não encontrada",rotas:["/healthz","/api/ipva?uf=SP&final=1&valor=2400"]});
}).listen(porta,"127.0.0.1",()=>console.log("API local em http://127.0.0.1:"+porta));
