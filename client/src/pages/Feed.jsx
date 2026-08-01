
import { useState, useEffect } from 'react';
import API from '../api';
export default function Feed(){
  const user=JSON.parse(localStorage.getItem('user')||'null');
  const [posts,setPosts]=useState([]);
  const [text,setText]=useState('');
  const dark=localStorage.getItem('theme')==='dark';
  useEffect(()=>{ API.get('/posts').then(r=>setPosts(r.data)).catch(()=>setPosts([])); },[]);
  const post=async()=>{
    if(!text.trim()) return;
    try{ const {data}=await API.post('/posts',{content:text}); setPosts([data,...posts]); setText(''); }
    catch{ alert('Post failed - check server running on 5000'); }
  };
  return (
    <div style={{maxWidth:'640px', margin:'0 auto', padding:'20px'}}>
      <div style={{display:'flex', gap:'14px', overflowX:'auto', padding:'8px 0 20px'}}>
        {[
          {n:'Your story', c:'linear-gradient(45deg,#c4ff61,#00e5a0)', l:user?.full_name?.[0]||'E'},
          {n:'joe', c:'linear-gradient(45deg,#ff006a,#ff7b00)', l:'J'},
          {n:'richard', c:'linear-gradient(45deg,#00c2ff,#8a2be2)', l:'R'},
        ].map((s,i)=><div key={i} style={{textAlign:'center', minWidth:'60px'}}><div style={{padding:'3px', borderRadius:'50%', background:s.c}}><div style={{width:'52px', height:'52px', borderRadius:'50%', background: dark?'#0f0f12':'white', display:'grid', placeItems:'center', fontWeight:800}}>{s.l}</div></div><div style={{fontSize:'11px', marginTop:'4px'}}>{s.n}</div></div>)}
      </div>
      <div style={{background: dark?'#14141a':'white', border:'1px solid #eee', borderRadius:'20px', padding:'14px', display:'flex', gap:'10px'}}>
        <div style={{width:'36px', height:'36px', borderRadius:'12px', background:'linear-gradient(135deg,#8a2be2,#ff006a)', display:'grid', placeItems:'center', color:'white', fontWeight:800}}>{user?.full_name?.[0]||'E'}</div>
        <div style={{flex:1}}>
          <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="share a past paper, thought, code? colourful & e2e" style={{width:'100%', background:'transparent', border:'none', outline:'none', resize:'none', fontSize:'14px', color: dark?'white':'#111'}} rows={2}/>
          <div style={{display:'flex', justifyContent:'flex-end', marginTop:'10px'}}><button onClick={post} style={{background:'linear-gradient(135deg,#8a2be2,#ff006a)', color:'white', border:'none', padding:'8px 16px', borderRadius:'20px', fontWeight:700, cursor:'pointer'}}>Post →</button></div>
        </div>
      </div>
      {posts.length===0? <div style={{textAlign:'center', padding:'60px 20px', color:'#888', marginTop:'20px', border:'1px dashed #e5d0ff', borderRadius:'20px'}}>🎨 quiet here • only 3 of you • be first to post<br/><span style={{fontSize:'11px'}}>real Supabase data, no fake posts</span></div> : posts.map(p=>(
        <div key={p.id} style={{marginTop:'14px', background: dark?'#14141a':'white', border:'1px solid #eee', borderRadius:'16px', padding:'14px'}}>
          <div style={{display:'flex', gap:'8px', alignItems:'center'}}><div style={{width:'28px', height:'28px', borderRadius:'50%', background:'#eee', display:'grid', placeItems:'center', fontWeight:700}}>{p.author?.full_name?.[0]||'E'}</div><b style={{fontSize:'13px'}}>{p.author?.full_name||'User'}</b><span style={{fontSize:'11px', color:'#888'}}>• @{p.author?.username||p.author?.full_name}</span></div>
          <div style={{marginTop:'10px', fontSize:'14px', lineHeight:'1.5'}}>{p.content}</div>
        </div>
      ))}
    </div>
  )
}
