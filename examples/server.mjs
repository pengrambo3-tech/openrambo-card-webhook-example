import http from 'node:http'
import crypto from 'node:crypto'
const secret = process.env.WEBHOOK_SECRET
if (!secret) throw new Error('WEBHOOK_SECRET is required')
const seen = new Set()
const tolerance = Number(process.env.WEBHOOK_TOLERANCE_SECONDS || 300)
const server = http.createServer((req,res)=>{
  if (req.method !== 'POST' || req.url !== '/webhooks/cards') return res.writeHead(404).end()
  const chunks=[]; req.on('data',c=>chunks.push(c)); req.on('end',()=>{
    const raw=Buffer.concat(chunks); const supplied=String(req.headers['x-openrambo-signature']||'')
    const timestamp=Number(req.headers['x-openrambo-timestamp']); const expected=crypto.createHmac('sha256',secret).update(raw).digest('hex')
    const validTime=Number.isFinite(timestamp)&&Math.abs(Date.now()/1000-timestamp)<=tolerance
    const validSig=supplied.length===expected.length&&crypto.timingSafeEqual(Buffer.from(supplied),Buffer.from(expected))
    if(!validTime||!validSig) return res.writeHead(401,{'content-type':'application/json'}).end(JSON.stringify({ok:false,error:'invalid signature or timestamp'}))
    let event; try{event=JSON.parse(raw)}catch{return res.writeHead(400).end()}
    const duplicate=seen.has(event.id); seen.add(event.id)
    res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify({ok:true,duplicate,eventId:event.id}))
  })
})
server.listen(Number(process.env.WEBHOOK_PORT||8787),()=>console.log('listening'))
