
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';
export default function Register(){
  const [form,setForm]=useState({full_name:'', email:'', password:'', username:''});
  const nav=useNavigate();
  const submit=async(e)=>{
    e.preventDefault();
    try{
      const {data}=await API.post('/auth/register',{...form, course:'BIT'});
      localStorage.setItem('token',data.token); localStorage.setItem('user',JSON.stringify(data.user)); nav('/');
    }catch(err){ alert(err.response?.data?.error||'Register failed'); }
  };
  return (
    <div style={{minHeight:'100vh', display:'grid', placeItems:'center', background:'radial-gradient(800px at 20% -10%, #c4ff61, transparent), radial-gradient(800px at 80% 110%, #a8a8ff, transparent), #fefcff', padding:'20px'}}>
      <div style={{background:'white', width:'100%', maxWidth:'400px', padding:'28px', borderRadius:'24px', boxShadow:'0 20px 60px rgba(0,0,0,0.08)'}}>
        <div style={{fontWeight:800, fontSize:'22px'}}>Create @username <span style={{color:'#c4ff61'}}>●</span></div>
        <div style={{color:'#888', fontSize:'12px', marginTop:'6px'}}>unique, no phone needed • e2e • colourful</div>
        <form onSubmit={submit} style={{marginTop:'20px', display:'flex', flexDirection:'column', gap:'10px'}}>
          <input value={form.full_name} onChange={e=>setForm({...form, full_name:e.target.value})} placeholder="Full name - Eryk Matheri" style={{padding:'12px', borderRadius:'12px', border:'1px solid #eee'}} required/>
          <input value={form.username} onChange={e=>setForm({...form, username:e.target.value.toLowerCase().replace(/\s/g,'_')})} placeholder="Username - mastopper_001 (unique)" style={{padding:'12px', borderRadius:'12px', border:'1px solid #eee'}} required/>
          <input value={form.email} onChange={e=>setForm({...form, email:e.target.value})} placeholder="Email" type="email" style={{padding:'12px', borderRadius:'12px', border:'1px solid #eee'}} required/>
          <input value={form.password} onChange={e=>setForm({...form, password:e.target.value})} placeholder="Password" type="password" style={{padding:'12px', borderRadius:'12px', border:'1px solid #eee'}} required/>
          <button style={{background:'linear-gradient(135deg,#8a2be2,#ff006a)', color:'white', border:'none', padding:'12px', borderRadius:'12px', fontWeight:700, cursor:'pointer', marginTop:'6px'}}>Create account → e2e</button>
        </form>
        <div style={{textAlign:'center', marginTop:'14px', fontSize:'12px'}}>Have account? <Link to="/login" style={{color:'#8a2be2', fontWeight:700, textDecoration:'none'}}>Login</Link></div>
      </div>
    </div>
  )
}
