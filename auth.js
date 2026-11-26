import {Router} from 'express';import bcrypt from 'bcryptjs';import jwt from 'jsonwebtoken';import {prisma} from '../index.js';import {auth} from '../middleware.js';
const r=Router();
r.post('/login',async(req,res,next)=>{try{const {identifier,password}=req.body;const u=await prisma.user.findFirst({where:{active:true,OR:[{email:identifier},{phone:identifier}]}});if(!u||!await bcrypt.compare(password,u.passwordHash))return res.status(401).json({error:'Incorrect login details'});const token=jwt.sign({id:u.id,role:u.role,shopId:u.shopId,name:u.name},process.env.JWT_SECRET,{expiresIn:'12h'});res.json({token,user:{id:u.id,name:u.name,role:u.role,shopId:u.shopId}})}catch(e){next(e)}});
r.get('/me',auth,async(req,res)=>{const u=await prisma.user.findUnique({where:{id:req.user.id},select:{id:true,name:true,role:true,shopId:true,active:true}});res.json(u)});
export default r;
