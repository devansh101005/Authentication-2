import express from 'express';
import db from '../db/index.js';
import{usersTable,userSessions} from '../db/schema.js ';
import {eq} from 'drizzle-orm';
import {randomBytes,createHmac} from "node:crypto";

const router =express.Router();

router.patch('/',async(req,res)=> {
  const user =req.user;


if(!user){
  return res.status(401).json({error:'you are not logged in'});
}

const {name} =req.body;
await db.update(usersTable).set({name}).where(eq(usersTable.id,user.id))

  return res.json({ status: 'success', message: 'User updated successfully' });
});


router.get('/',async(req,res)=> {
const useer=req.user;

  //const sessionId=req.headers['session-id']
  if(!sessionId){
    return res.status(401).json({error:"you are not logged in"});
  }

//   const [data]=await db 
//   .select({
//     id:userSessions.id,
//     userId:userSessions.userId,
//     name:usersTable.name,
//     email:usersTable.email
// })
// .from(userSessions)
// .rightJoin(usersTable,eq(usersTable.id,userSessions.userId))
// .where((table)=>eq(table.id,sessionId));

// if(!data){
//     return res.status(401).json({error:"you are not logged in"});
//   }
  return res.json({user});

});

router.post('/signup',async(req,res)=> {
  const {name,email,password}=req.body;

  const [existingUser]=await db
  .select({
    email:usersTable.email,
  })
  .from(usersTable)
  .where(table=>eq(table.email,email));

  if(existingUser){
    return res.status(400)
    .json({error:`user with email ${email} already exists!`})
  }

  const salt =randomBytes(256).toString('hex');
  const hashedPassword=createHmac('sha256',salt).update(password).digest('hex')

  const [user] =await db.insert(usersTable).values({
    name,
    email,
    password:hashedPassword,
    salt//wrong 
    //use node crypton random to generrate saly
  })
  .returning({id:usersTable.id})

   return res.status(201)
    .json({status:'success',data:{userId:user.id}});
})

router.post('/login',async (req,res)=>{
const{email,password} =req.body;
const [existingUser]=await db
  .select({
    id:usersTable.id,
    email:usersTable.email,
    salt:usersTable.salt,
    password:usersTable.password
  })
  .from(usersTable)
  .where(table=>eq(table.email,email));

  if(!existingUser) {
    return res 
    .status(404)
    .json({error:`user with this email ${email} does not exist!`})
  }
const salt =existingUser.salt
const existingHash=existingUser.password

const newHash=createHmac('sha256',salt).update(password).digest('hex');

if(newHash!==existingHash){
    return res.status(400).json({error:'Incorrect password'});
}

//Genearte a session for user
//actually login means to generate a session fror user in database  so he can workm 
const [session] =await db.insert(userSessions).values({
    userId:existingUser.id,
}).returning({id:userSessions.id});
return res.cookie().json({status:'success',sessionId:session.id});

});

export default router;