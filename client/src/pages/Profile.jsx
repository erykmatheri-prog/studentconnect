
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../api';
export default function Profile(){
  const {id}=useParams();
  const nav=useNavigate();
  const me=JSON.parse(localStorage.getItem('user')||'null');
  const [user,setUser]=useState(null);
  const [posts,setPosts]=useState([]);
  const [isFollowing,setIsFollowing]=useState(false);
  const [showSet,setShowSet]=useState(false);

  useEffect(()=>{
    API.get(`/users/${id}`).then(r=>{
      setUser(r.data.user||r.data); setPosts(r.data.posts||[]); setIsFollowing(r.data.isFollowing||false);
    }).catch(()=>{ setUser({id, full_name:'User', username:'user', bio:'campus member', email:'', followers:0, following:0}); });
  },[id]);

  const toggleFollow=async()=>{
    try{
      const {data}=await API.post(`/users/${id}/follow`);
      setIsFollowing(data.following);
      if(data.following){
        alert(`Followed @${user.username}! They get notification: "${me.full_name} followed you. follow back?"`);
      }
    }catch(e){ alert('Follow failed - is server running? '+e.message); }
  };

  if(!user) return <div style={{padding:'40px'}}>Loading @{id.slice(0,6)}...</div>;

  return (
    <div style={{maxWidth:'680px', margin:'0 auto'}}>
      <div style={{height:'160px', background:'linear-gradient(135deg,#8a2be2,#ff006a,#ffbe0b)', position:'relative'}}>
        <Link to="/" style={{position:'absolute', top:'14px', left:'14px', background:'rgba(0,0,0,0.3)', color:'white', padding:'6px 12px', borderRadius:'20px', textDecoration:'none', fontSize:'12px'}}>← Back</Link>
        <button onClick={()=>setShowSet(!showSet)} style={{position:'absolute', top:'14px', right:'14px', background:'rgba(0,0,0,0.3)', color:'white', border:'none', padding:'8px 12px', borderRadius:'20px', cursor:'pointer'}}>⚙️ Settings</button>
        {showSet && (
          <div style={{position:'absolute', top:'50px', right:'14px', background:'white', borderRadius:'16px', padding:'12px', minWidth:'220px', boxShadow:'0 20px 40px rgba(0,0,0,0.2)', zIndex:10}}>
            <div style={{fontWeight:700, fontSize:'12px', padding:'6px 8px'}}>⚙️ Profile Settings</div>
            <div style={{fontSize:'12px', padding:'8px', color:'#666', lineHeight:'1.5'}}>🎨 Edit pic (upload)<br/>✏️ Change @username<br/>🔔 Notifications → follow-back<br/>🔒 Privacy • e2e<br/>🌗 Theme colourful/dark<br/>🚪 Logout</div>
            <button onClick={()=>{localStorage.clear(); nav('/login');}} style={{width:'100%', background:'#ff006a15', border:'none', padding:'8px', borderRadius:'10px', color:'#ff006a', fontWeight:700, cursor:'pointer', marginTop:'8px'}}>Logout</button>
          </div>
        )}
      </div>
      <div style={{background:'white', padding:'20px', marginTop:'-30px', borderRadius:'20px 20px 0 0', position:'relative'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'flex-end'}}>
          <div style={{width:'80px', height:'80px', borderRadius:'20px', background:'linear-gradient(135deg,#8a2be2,#ff006a)', display:'grid', placeItems:'center', color:'white', fontSize:'28px', fontWeight:800, border:'4px solid white'}}>{user.full_name[0].toUpperCase()}</div>
          {me?.id!==id && <button onClick={toggleFollow} style={{background: isFollowing?'#f0f0ff':'linear-gradient(135deg,#8a2be2,#ff006a)', color: isFollowing?'#333':'white', border:'none', padding:'10px 18px', borderRadius:'20px', fontWeight:700, cursor:'pointer'}}>{isFollowing?'Following ✓':'Follow @'+(user.username||user.full_name)}</button>}
        </div>
        <h2 style={{marginTop:'12px', fontWeight:800}}>@{user.username||user.full_name} <span style={{background:'#c4ff61', color:'black', fontSize:'10px', padding:'2px 6px', borderRadius:'10px'}}>UNIQUE</span></h2>
        <div style={{fontSize:'13px', color:'#666', marginTop:'6px', whiteSpace:'pre-wrap'}}>{user.bio||'Campus member • unique @username, no phone needed • e2e encrypted'}</div>
        <div style={{display:'flex', gap:'12px', marginTop:'10px', fontSize:'13px'}}><span><b>{user.followers||0}</b> followers</span><span><b>{user.following||0}</b> following</span></div>
        <div style={{display:'flex', gap:'8px', marginTop:'14px'}}>
          <button onClick={()=>nav('/chat')} style={{flex:1, background:'#111', color:'white', border:'none', padding:'10px', borderRadius:'12px', fontWeight:700, cursor:'pointer'}}>💬 Message • e2e</button>
          <button onClick={()=>setShowSet(!showSet)} style={{background:'#f5f0ff', border:'none', padding:'10px 14px', borderRadius:'12px', cursor:'pointer'}}>⚙️</button>
        </div>
      </div>
      <div style={{padding:'20px', textAlign:'center', color:'#888', fontSize:'13px', background:'#faf5ff', marginTop:'12px', borderRadius:'16px'}}>
        No posts yet • colourful empty • when @{user.username} posts, appears here
      </div>
    </div>
  )
}
