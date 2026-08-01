
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';
export default function Login(){
  const [email,setEmail]=useState(''); const [pw,setPw]=useState('');
  const nav=useNavigate();
  const submit=async(e)=>{
    e.preventDefault();
    try{
      const {data}=await API.post('/auth/login',{email, password:pw});
      localStorage.setItem('token',data.token); localStorage.setItem('user',JSON.stringify(data.user)); nav('/');
    }catch(err){ alert(err.response?.data?.error||'Login failed - check server on 5000'); }
  };
  return (
    <div style={{minHeight:'100vh', display:'grid', placeItems:'center', background:'radial-gradient(800px at 20% -10%, #e9d5ff, transparent), radial-gradient(800px at 80% 110%, #fecdd3, transparent), #fefcff', padding:'20px'}}>
      <div style={{background:'white', width:'100%', maxWidth:'380px', padding:'28px', borderRadius:'24px', boxShadow:'0 20px 60px rgba(0,0,0,0.08)'}}>
        <div style={{fontWeight:800, fontSize:'22px'}}>Welcome back <span style={{color:'#8a2be2'}}>●</span></div>
        <div style={{color:'#888', fontSize:'13px', marginTop:'6px'}}>e2e encrypted • @usernames • 3 of us special</div>
        <form onSubmit={submit} style={{marginTop:'20px', display:'flex', flexDirection:'column', gap:'12px'}}>
          <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="erykmatheri@gmail.com" style={{padding:'12px 14px', borderRadius:'12px', border:'1px solid #eee', outline:'none'}} required/>
          <input type="password" value={pw} onChange={e=>setPw(e.target.value)} placeholder="password" style={{padding:'12px 14px', borderRadius:'12px', border:'1px solid #eee', outline:'none'}} required/>
          <button style={{background:'linear-gradient(135deg,#8a2be2,#ff006a)', color:'white', border:'none', padding:'12px', borderRadius:'12px', fontWeight:700, cursor:'pointer'}}>Login →</button>
        </form>
        <div style={{textAlign:'center', marginTop:'14px', fontSize:'12px'}}>No account? <Link to="/register" style={{color:'#8a2be2', fontWeight:700, textDecoration:'none'}}>Create @username</Link></div>
        <div style={{marginTop:'12px', fontSize:'11px', color:'#888', textAlign:'center', background:'#f5f0ff', padding:'8px', borderRadius:'10px'}}>Test: erykmatheri@gmail.com / joe@gmail.com / richardkerage@gmail.com</div>
      </div>
    </div>
  )
}
