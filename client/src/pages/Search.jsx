
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
export default function Search(){
  const [q,setQ]=useState('');
  const [users,setUsers]=useState([]);
  const load=async(query='')=>{
    try{
      const {data}=await API.get(`/users/search?q=${query}`);
      setUsers(data);
    }catch{
      setUsers([]);
    }
  };
  useEffect(()=>{load('');},[]);
  return (
    <div style={{maxWidth:'560px', margin:'0 auto', padding:'20px'}}>
      <h2 style={{fontWeight:800, marginBottom:'16px'}}>🔍 Search by @username</h2>
      <div style={{background:'#f5f0ff', borderRadius:'14px', padding:'10px 14px', display:'flex', gap:'8px'}}>
        <span>⌕</span><input value={q} onChange={e=>{setQ(e.target.value); load(e.target.value);}} placeholder="joe, richard, eryk - unique, no phone" style={{flex:1, background:'transparent', border:'none', outline:'none'}}/>
      </div>
      <div style={{marginTop:'20px', display:'flex', flexDirection:'column', gap:'8px'}}>
        {users.map(u=>(
          <Link key={u.id} to={`/profile/${u.id}`} style={{display:'flex', gap:'12px', alignItems:'center', padding:'12px', background:'white', borderRadius:'14px', border:'1px solid #f0e0ff', textDecoration:'none', color:'#111'}}>
            <div style={{width:'40px', height:'40px', borderRadius:'12px', background:'linear-gradient(135deg,#8a2be2,#ff006a)', display:'grid', placeItems:'center', color:'white', fontWeight:800}}>{u.full_name[0].toUpperCase()}</div>
            <div><div style={{fontWeight:700, fontSize:'14px'}}>@{u.username||u.full_name}</div><div style={{fontSize:'11px', color:'#666'}}>{u.full_name} • {u.email}</div></div>
            <div style={{marginLeft:'auto', fontSize:'12px', color:'#8a2be2'}}>view →</div>
          </Link>
        ))}
        {users.length===0 && <div style={{textAlign:'center', color:'#888', padding:'20px', fontSize:'13px'}}>No users - try "joe" or check server running</div>}
      </div>
    </div>
  )
}
