import {Router} from 'express';import {prisma,io} from '../index.js';import {auth,allow} from '../middleware.js';const r=Router();r.use(auth);
r.get('/',async(req,res,next)=>{try{res.json(await prisma.trip.findMany({include:{vehicle:true,driver:true,consignments:true},orderBy:{createdAt:'desc'}}))}catch(e){next(e)}});
r.post('/',allow('ADMIN','MUNSHI'),async(req,res,next)=>{try{const t=await prisma.trip.create({data:{tripNo:`TRIP-${Date.now().toString().slice(-7)}`,vehicleId:req.body.vehicleId,driverId:req.body.driverId,origin:req.body.origin,destination:req.body.destination}});res.status(201).json(t)}catch(e){next(e)}});
r.post('/:id/assign',allow('ADMIN','MUNSHI'),async(req,res,next)=>{try{const c=await prisma.consignment.update({where:{id:req.body.consignmentId},data:{tripId:req.params.id}});io.emit('consignment:updated',c);res.json(c)}catch(e){next(e)}});
export default r;
