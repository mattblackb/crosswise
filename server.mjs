import http from 'node:http'
import {readFile} from 'node:fs/promises'
const files={'/index.html':'text/html','/learn.html':'text/html','/lessons.js':'text/javascript','/robots.txt':'text/plain','/sitemap.xml':'application/xml','/favicon.svg':'image/svg+xml','/crosswise.png':'image/png','/layout.js':'text/javascript','/':'text/html','/app.js':'text/javascript','/library.js':'text/javascript','/style.css':'text/css'}
http.createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 if(!Object.hasOwn(files,path)){res.writeHead(404);return res.end()}
 try{
 const data=await readFile(new URL(path==='/'?'index.html':path.slice(1),import.meta.url))
 res.writeHead(200,{'Content-Type':files[path]+'; charset=utf-8','Cache-Control':'no-store'})
 res.end(data)
 }catch{res.writeHead(500);res.end()}
}).listen(8787,'127.0.0.1',()=>console.log('http://127.0.0.1:8787'))
