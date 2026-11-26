import {Router} from 'express';
import {prisma,io} from '../index.js';
import {auth,allow} from '../middleware.js';
const r=Router(); r.use(auth);
// Drivers send GPS updates from a browser/mobile device while a trip is active.
r.post('/gps/:tripId',allow('ADMIN','MUNSHI','DRIVER'),async(req,res,next)=>{try{
 const {latitude,longitude,accuracy,speed}=req.body;
 if(!Number.isFinite(Number(latitude))||!Number.isFinite(Number(longitude))) return res.status(400).json({error:'Valid GPS coordinates required'});
 const trip=await prisma.trip.findUnique({where:{id:req.params.tripId}}); if(!trip)return res.status(404).json({error:'Trip not found'});
 if(req.user.role==='DRIVER'){const assigned=await prisma.driver.findFirst({where:{id:trip.driverId,userId:req.user.id}});if(!assigned)return res.sendStatus(403)}
 const point=await prisma.vehicleLocation.create({data:{tripId:trip.id,driverId:req.user.id,latitude:Number(latitude),longitude:Number(longitude),accuracy:accuracy==null?null:Number(accuracy),speed:speed==null?null:Number(speed)}});
 io.emit('gps:updated',{tripId:trip.id,point}); res.status(201).json(point);
}catch(e){next(e)}});
r.get('/gps/:tripId',allow('ADMIN','MUNSHI','DRIVER'),async(req,res,next)=>{try{
 const trip=await prisma.trip.findUnique({where:{id:req.params.tripId}});if(!trip)return res.sendStatus(404);
 if(req.user.role==='DRIVER'){const assigned=await prisma.driver.findFirst({where:{id:trip.driverId,userId:req.user.id}});if(!assigned)return res.sendStatus(403)}const points=await prisma.vehicleLocation.findMany({where:{tripId:trip.id},orderBy:{recordedAt:'desc'},take:100});res.json(points);
}catch(e){next(e)}});
r.post('/whatsapp/send',allow('ADMIN','MUNSHI'),async(req,res,next)=>{try{
 const to=String(req.body.to||'').replace(/[^0-9]/g,'');const message=String(req.body.message||'').trim();
 if(to.length<10||!message)return res.status(400).json({error:'Enter a valid phone number with country code and a message'});
 const {WHATSAPP_TOKEN,WHATSAPP_PHONE_NUMBER_ID,WHATSAPP_API_VERSION='v21.0'}=process.env;
 if(!WHATSAPP_TOKEN||!WHATSAPP_PHONE_NUMBER_ID)return res.status(503).json({error:'WhatsApp Cloud API is not configured. Add token and phone number ID to server .env'});
 const response=await fetch(`https://graph.facebook.com/${WHATSAPP_API_VERSION}/${WHATSAPP_PHONE_NUMBER_ID}/messages`,{method:'POST',headers:{Authorization:`Bearer ${WHATSAPP_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',recipient_type:'individual',to,type:'text',text:{preview_url:true,body:message}})});
 const payload=await response.json();if(!response.ok)return res.status(502).json({error:payload.error?.message||'WhatsApp delivery failed'});
 await prisma.notificationLog.create({data:{recipient:to,channel:'WHATSAPP',template:'FREEFORM_TEXT',status:'SUBMITTED',payload:JSON.stringify(payload)}});res.json({ok:true,result:payload});
}catch(e){next(e)}});
export default r;
