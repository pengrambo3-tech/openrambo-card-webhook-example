import crypto from 'node:crypto'
const secret=process.env.WEBHOOK_SECRET
if(!secret) throw new Error('WEBHOOK_SECRET is required')
const body=JSON.stringify({id:'evt_demo_001',type:'card.authorization',createdAt:new Date().toISOString(),data:{cardId:'card_demo',amount:12.5,currency:'USD'}})
const timestamp=Math.floor(Date.now()/1000); const signature=crypto.createHmac('sha256',secret).update(body).digest('hex')
const response=await fetch('http://localhost:'+(process.env.WEBHOOK_PORT||8787)+'/webhooks/cards',{method:'POST',headers:{'content-type':'application/json','x-openrambo-timestamp':String(timestamp),'x-openrambo-signature':signature},body})
console.log(response.status,await response.text())
