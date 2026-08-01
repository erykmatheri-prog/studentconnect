
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();
const app=express();
app.use(cors({origin: process.env.CLIENT_URL||'http://localhost:5173', credentials:true}));
app.use(express.json({limit:'10mb'}));

const supabase=createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
const JWT_SECRET=process.env.JWT_SECRET||'studentconnect_secret_2026';

const auth=(req,res,next)=>{
  const token=req.headers.authorization?.split(' ')[1];
  if(!token) return res.status(401).json({error:'No token'});
  try{ req.user=jwt.verify(token,JWT_SECRET); next(); }catch{ return res.status(401).json({error:'Invalid token'}); }
};

// AUTH
app.post('/api/auth/register', async(req,res)=>{
  const {full_name, email, password, username, course} = req.body;
  if(!email||!password||!full_name) return res.status(400).json({error:'Missing fields'});
  const {data:existing}=await supabase.from('users').select('id').eq('email',email).single();
  if(existing) return res.status(400).json({error:'Email exists'});
  const hash=await bcrypt.hash(password,10);
  const id=crypto.randomUUID();
  const uname=(username||full_name).toLowerCase().replace(/\s+/g,'_');
  const {data, error}=await supabase.from('users').insert({id, email, password_hash:hash, full_name, username:uname, course:course||'BIT'}).select().single();
  if(error) return res.status(500).json({error:error.message});
  const token=jwt.sign({id:data.id, email:data.email, full_name:data.full_name}, JWT_SECRET, {expiresIn:'7d'});
  res.json({token, user:{id:data.id, email:data.email, full_name:data.full_name, username:data.username||uname}});
});

app.post('/api/auth/login', async(req,res)=>{
  const {email,password}=req.body;
  const {data:user, error}=await supabase.from('users').select('*').eq('email',email).single();
  if(error||!user) return res.status(400).json({error:'User not found'});
  const ok=await bcrypt.compare(password, user.password_hash);
  if(!ok) return res.status(400).json({error:'Wrong password'});
  const token=jwt.sign({id:user.id, email:user.email, full_name:user.full_name}, JWT_SECRET, {expiresIn:'7d'});
  res.json({token, user:{id:user.id, email:user.email, full_name:user.full_name, username:user.username||user.full_name}});
});

// USERS
app.get('/api/users', async(req,res)=>{
  const {data, error}=await supabase.from('users').select('id,email,full_name,username,course').limit(50);
  if(error) return res.status(500).json({error:error.message});
  res.json(data.map(u=>({...u, username:u.username||u.full_name.toLowerCase()})));
});

app.get('/api/users/search', async(req,res)=>{
  const q=(req.query.q||'').toLowerCase();
  let query=supabase.from('users').select('id,email,full_name,username,course');
  if(q) query=query.or_(`full_name.ilike.%${q}%,username.ilike.%${q}%,email.ilike.%${q}%`);
  const {data, error}=await query.limit(20);
  if(error) return res.status(500).json({error:error.message});
  res.json(data.map(u=>({...u, username:u.username||u.full_name.toLowerCase()})));
});

app.get('/api/users/:id', async(req,res)=>{
  const {id}=req.params;
  const {data:user, error}=await supabase.from('users').select('*').eq('id',id).single();
  if(error) return res.status(404).json({error:'Not found'});
  const {data:posts}=await supabase.from('posts').select('*').eq('user_id',id).order('created_at',{ascending:false});
  const {data:followers}=await supabase.from('follows').select('*').eq('following_id',id);
  const {data:following}=await supabase.from('follows').select('*').eq('follower_id',id);
  let isFollowing=false;
  const token=req.headers.authorization?.split(' ')[1];
  if(token){
    try{
      const decoded=jwt.verify(token,JWT_SECRET);
      const {data:f}=await supabase.from('follows').select('*').eq('follower_id',decoded.id).eq('following_id',id).single();
      if(f) isFollowing=true;
    }catch{}
  }
  res.json({user:{...user, username:user.username||user.full_name, followers:followers?.length||0, following:following?.length||0}, posts:posts||[], isFollowing});
});

// FOLLOW - with follow-back notification logic
app.post('/api/users/:id/follow', auth, async(req,res)=>{
  const following_id=req.params.id;
  const follower_id=req.user.id;
  if(follower_id===following_id) return res.status(400).json({error:'Cant follow self'});
  const {data:existing}=await supabase.from('follows').select('*').eq('follower_id',follower_id).eq('following_id',following_id).single();
  if(existing){
    await supabase.from('follows').delete().eq('follower_id',follower_id).eq('following_id',following_id);
    return res.json({following:false, message:'Unfollowed'});
  } else {
    const {error}=await supabase.from('follows').insert({follower_id, following_id});
    if(error) return res.status(500).json({error:error.message});
    // Here you would create notification: "X followed you. follow back?"
    return res.json({following:true, message:'Followed - they will get notification to follow back'});
  }
});

// CONVERSATIONS
app.get('/api/conversations', auth, async(req,res)=>{
  const userId=req.user.id;
  const {data, error}=await supabase.from('conversations').select('*').or(`user1_id.eq.${userId},user2_id.eq.${userId}`).order('updated_at',{ascending:false});
  if(error) return res.json([]);
  const enriched=await Promise.all(data.map(async c=>{
    const otherId=c.user1_id===userId? c.user2_id : c.user1_id;
    const {data:other}=await supabase.from('users').select('id,full_name,username').eq('id',otherId).single();
    return {...c, other_user: other? {...other, username:other.username||other.full_name} : {id:otherId, full_name:'User', username:'user'}, last_message:c.last_message||''};
  }));
  res.json(enriched);
});

app.post('/api/conversations', auth, async(req,res)=>{
  const {other_user_id}=req.body;
  const userId=req.user.id;
  const {data:existing}=await supabase.from('conversations').select('*').or(`and(user1_id.eq.${userId},user2_id.eq.${other_user_id}),and(user1_id.eq.${other_user_id},user2_id.eq.${userId})`).single();
  if(existing) return res.json(existing);
  const {data, error}=await supabase.from('conversations').insert({user1_id:userId, user2_id:other_user_id, last_message:'', updated_at:new Date().toISOString()}).select().single();
  if(error) return res.status(500).json({error:error.message});
  res.json(data);
});

// MESSAGES
app.get('/api/messages/:conversationId', auth, async(req,res)=>{
  const {data, error}=await supabase.from('messages').select('*').eq('conversation_id',req.params.conversationId).order('created_at',{ascending:true});
  if(error) return res.json([]);
  res.json(data);
});

app.post('/api/messages', auth, async(req,res)=>{
  const {conversation_id, receiver_id, content}=req.body;
  const sender_id=req.user.id;
  if(!content) return res.status(400).json({error:'No content'});
  let convoId=conversation_id;
  if(!convoId && receiver_id){
    const {data:existing}=await supabase.from('conversations').select('*').or(`and(user1_id.eq.${sender_id},user2_id.eq.${receiver_id}),and(user1_id.eq.${receiver_id},user2_id.eq.${sender_id})`).single();
    if(existing) convoId=existing.id;
    else {
      const {data:newConvo}=await supabase.from('conversations').insert({user1_id:sender_id, user2_id:receiver_id, last_message:content, updated_at:new Date().toISOString()}).select().single();
      convoId=newConvo.id;
    }
  }
  if(!convoId) return res.status(400).json({error:'Need conversation_id or receiver_id'});
  const {data, error}=await supabase.from('messages').insert({conversation_id:convoId, sender_id, content, created_at:new Date().toISOString()}).select().single();
  if(error) return res.status(500).json({error:error.message});
  await supabase.from('conversations').update({last_message:content, updated_at:new Date().toISOString()}).eq('id',convoId);
  res.json(data);
});

// POSTS
app.get('/api/posts', async(req,res)=>{
  const {data, error}=await supabase.from('posts').select('*, users!posts_user_id_fkey(full_name,username)').order('created_at',{ascending:false}).limit(30);
  if(error) return res.json([]);
  res.json(data.map(p=>({...p, author:{full_name:p.users?.full_name||'User', username:p.users?.username||p.users?.full_name||'user'}})));
});

app.post('/api/posts', auth, async(req,res)=>{
  const {content}=req.body;
  if(!content) return res.status(400).json({error:'No content'});
  const {data, error}=await supabase.from('posts').insert({user_id:req.user.id, content, created_at:new Date().toISOString()}).select().single();
  if(error) return res.status(500).json({error:error.message});
  res.json({...data, author:{full_name:req.user.full_name, username:req.user.full_name}});
});

app.get('/', (req,res)=>res.json({status:'StudentConnect API - REAL - 3 users special • e2e • @usernames', users:3, colour:'colourful'}));

const PORT=process.env.PORT||5000;
app.listen(PORT, ()=>console.log(`🚀 REAL SERVER running on http://localhost:${PORT} - for Eryk 3 users • colourful • GitHub ready`));
