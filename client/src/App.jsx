
import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Feed from './pages/Feed';
import Profile from './pages/Profile';
import Search from './pages/Search';
import Login from './pages/Login';
import Register from './pages/Register';
import Chat from './pages/Chat';

function Navbar(){
  const [open,setOpen]=useState(false);
  const [showSet,setShowSet]=useState(false);
  const [dark,setDark]=useState(localStorage.getItem('theme')==='dark');
  const nav=useNavigate();
  const loc=useLocation();
  const user=JSON.parse(localStorage.getItem('user')||'null');
  const notifs=JSON.parse(localStorage.getItem('notifs')||'[]');

  useEffect(()=>{
    document.documentElement.setAttribute('data-theme', dark?'dark':'light');
    document.body.style.background = dark? '#08080a' : '#fefcff';
    localStorage.setItem('theme', dark?'dark':'light');
  },[dark]);

  const logout=()=>{ localStorage.clear(); nav('/login'); window.location.reload(); };
  const isActive=(p)=> loc.pathname===p;

  return (
    <>
    <nav style={{
      padding:'12px 16px',
      background: dark? '#0f0f12' : 'white',
      borderBottom:`1px solid ${dark?'#1e1e24':'#f2e6ff'}`,
      display:'flex', justifyContent:'space-between', alignItems:'center',
      position:'sticky', top:0, zIndex:100
    }}>
      <Link to="/" style={{textDecoration:'none', display:'flex', alignItems:'center', gap:'10px'}}>
        <div style={{width:'38px', height:'38px', borderRadius:'12px', background:'linear-gradient(135deg,#8a2be2,#ff006a,#ffbe0b)', display:'grid', placeItems:'center', color:'white', fontWeight:900}}>S</div>
        <span style={{fontWeight:900, fontSize:'19px', letterSpacing:'-1px', color: dark?'white':'#111'}}>StudentConnect<span style={{color:'#8a2be2'}}>●</span></span>
      </Link>

      <div style={{display:'flex', gap:'6px', alignItems:'center'}} className="desk-nav">
        <Link to="/" style={{textDecoration:'none', padding:'8px 14px', borderRadius:'20px', fontWeight:700, fontSize:'13px', background: isActive('/')? 'linear-gradient(135deg,#8a2be2,#5a189a)':'transparent', color: isActive('/')?'white': dark?'#888':'#666'}}>Feed</Link>
        <Link to="/chat" style={{textDecoration:'none', padding:'8px 14px', borderRadius:'20px', fontWeight:700, fontSize:'13px', background: isActive('/chat')? 'linear-gradient(135deg,#ff006a,#ff7b00)':'transparent', color: isActive('/chat')?'white': dark?'#888':'#666'}}>Chat {notifs.length>0 && <span style={{background:'#c4ff61', color:'black', borderRadius:'10px', padding:'1px 6px', marginLeft:'4px', fontSize:'10px'}}>{notifs.length}</span>}</Link>
        <Link to="/search" style={{textDecoration:'none', padding:'8px 14px', borderRadius:'20px', fontWeight:700, fontSize:'13px', background: isActive('/search')? 'linear-gradient(135deg,#00c2ff,#8a2be2)':'transparent', color: isActive('/search')?'white': dark?'#888':'#666'}}>Search</Link>
        {user && <Link to={`/profile/${user.id}`} style={{textDecoration:'none', padding:'8px 14px', borderRadius:'20px', fontWeight:700, fontSize:'13px', background: loc.pathname.startsWith('/profile')? 'linear-gradient(135deg,#c4ff61,#00e5a0)':'transparent', color: loc.pathname.startsWith('/profile')?'black': dark?'#888':'#666'}}>Profile</Link>}

        <button onClick={()=>setDark(!dark)} style={{width:'36px', height:'36px', borderRadius:'50%', border:`1px solid ${dark?'#222':'#eee'}`, background: dark?'#1a1a1f':'#f8f0ff', cursor:'pointer'}}>{dark?'☀️':'🌙'}</button>

        <div style={{position:'relative'}}>
          <button onClick={()=>setShowSet(!showSet)} style={{width:'36px', height:'36px', borderRadius:'50%', border:'none', background:'linear-gradient(135deg,#8a2be2,#ff006a)', color:'white', fontWeight:800, cursor:'pointer'}}>{user?.full_name?.[0]?.toUpperCase()||'?'}</button>
          {showSet && (
            <div style={{position:'absolute', top:'48px', right:0, background: dark?'#14141a':'white', border:`1px solid ${dark?'#222':'#eee'}`, borderRadius:'16px', padding:'12px', minWidth:'240px', boxShadow:'0 20px 60px rgba(0,0,0,0.2)', zIndex:200}}>
              <div style={{padding:'8px 12px', borderBottom:'1px solid #eee', marginBottom:'8px'}}>
                <div style={{fontWeight:700, fontSize:'14px'}}>@{user?.full_name||'guest'}</div>
                <div style={{fontSize:'11px', color:'#888'}}>{user?.email||'3 users • special'}</div>
              </div>
              <button onClick={()=>{setShowSet(false); nav(`/profile/${user?.id||'me'}`);}} style={{width:'100%', textAlign:'left', background:'transparent', border:'none', padding:'10px 12px', borderRadius:'10px', cursor:'pointer', fontSize:'13px'}}>👤 View Profile • colourful</button>
              <button onClick={()=>setDark(!dark)} style={{width:'100%', textAlign:'left', background:'transparent', border:'none', padding:'10px 12px', borderRadius:'10px', cursor:'pointer', fontSize:'13px'}}>🌗 Theme: {dark?'Light Colourful':'Dark Neon'}</button>
              <button style={{width:'100%', textAlign:'left', background:'transparent', border:'none', padding:'10px 12px', borderRadius:'10px', cursor:'pointer', fontSize:'13px'}}>🔔 Notifications {notifs.length>0 && <span style={{background:'#ff006a', color:'white', padding:'2px 6px', borderRadius:'10px', fontSize:'10px'}}>{notifs.length} follow-back</span>}</button>
              <button style={{width:'100%', textAlign:'left', background:'transparent', border:'none', padding:'10px 12px', borderRadius:'10px', cursor:'pointer', fontSize:'13px'}}>🔒 Privacy • e2e • no phone • @username</button>
              <button style={{width:'100%', textAlign:'left', background:'transparent', border:'none', padding:'10px 12px', borderRadius:'10px', cursor:'pointer', fontSize:'13px'}}>⚙️ Settings • edit pic, @username</button>
              <hr style={{border:'none', borderTop:'1px solid #eee', margin:'8px 0'}}/>
              <button onClick={logout} style={{width:'100%', textAlign:'left', background:'#ff006a15', border:'none', padding:'10px 12px', borderRadius:'10px', cursor:'pointer', color:'#ff006a', fontWeight:700, fontSize:'13px'}}>🚪 Logout • clear session</button>
            </div>
          )}
        </div>
      </div>

      <button onClick={()=>setOpen(!open)} style={{display:'none', width:'40px', height:'40px', borderRadius:'12px', border:'none', background: dark?'#1a1a1f':'#f5f0ff', fontSize:'20px'}} className="mob-btn">☰</button>

      {open && (
        <div style={{position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', zIndex:200, display:'grid', placeItems:'center'}} onClick={()=>setOpen(false)}>
          <div onClick={e=>e.stopPropagation()} style={{background: dark?'#14141a':'white', width:'90%', maxWidth:'340px', borderRadius:'24px', padding:'20px'}}>
            <div style={{display:'flex', justifyContent:'space-between', marginBottom:'16px'}}><b style={{background:'linear-gradient(90deg,#8a2be2,#ff006a)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', fontSize:'18px'}}>StudentConnect • colourful</b><button onClick={()=>setOpen(false)} style={{width:'32px', height:'32px', borderRadius:'50%', border:'none', background:'#eee'}}>✕</button></div>
            <div style={{display:'flex', flexDirection:'column', gap:'8px'}}>
              <Link onClick={()=>setOpen(false)} to="/" style={{textDecoration:'none', padding:'14px', borderRadius:'14px', background:'linear-gradient(135deg,#8a2be2,#5a189a)', color:'white', fontWeight:700}}>🏠 Feed</Link>
              <Link onClick={()=>setOpen(false)} to="/chat" style={{textDecoration:'none', padding:'14px', borderRadius:'14px', background:'linear-gradient(135deg,#ff006a,#ff7b00)', color:'white', fontWeight:700}}>💬 Chat • The Three • e2e {notifs.length>0?`• ${notifs.length}`:''}</Link>
              <Link onClick={()=>setOpen(false)} to="/search" style={{textDecoration:'none', padding:'14px', borderRadius:'14px', background:'linear-gradient(135deg,#00c2ff,#8a2be2)', color:'white', fontWeight:700}}>🔍 Search • @usernames</Link>
              {user && <Link onClick={()=>setOpen(false)} to={`/profile/${user.id}`} style={{textDecoration:'none', padding:'14px', borderRadius:'14px', background:'linear-gradient(135deg,#c4ff61,#00e5a0)', color:'black', fontWeight:700}}>👤 Profile • @{user.full_name}</Link>}
              <button onClick={()=>setDark(!dark)} style={{padding:'14px', borderRadius:'14px', border:'none', background:'#111', color:'white', fontWeight:700, display:'flex', justifyContent:'space-between'}}><span>Theme</span><span>{dark?'☀️ Colourful Light':'🌙 Dark Neon'}</span></button>
              <div style={{background:'#f9f5ff', padding:'12px', borderRadius:'12px', fontSize:'11px', lineHeight:'1.5', color:'#666'}}>⚙️ Settings under Profile:<br/>• Edit pic (upload)<br/>• Change @username<br/>• Notifications → follow-back<br/>• Privacy → e2e<br/>• Logout</div>
              <button onClick={()=>{setOpen(false); logout();}} style={{padding:'14px', borderRadius:'14px', border:'none', background:'#ff006a', color:'white', fontWeight:800}}>🚪 Logout {user?.full_name}</button>
            </div>
          </div>
        </div>
      )}
    </nav>

    <Routes>
      <Route path="/chat" element={<Chat/>} />
      <Route path="/" element={<Feed/>}/>
      <Route path="/search" element={<Search/>}/>
      <Route path="/profile/:id" element={<Profile/>}/>
      <Route path="/login" element={<Login/>}/>
      <Route path="/register" element={<Register/>}/>
    </Routes>

    <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;800&display=swap'); *{font-family:'Plus Jakarta Sans',sans-serif} @media(max-width:768px){ .desk-nav{display:none !important} .mob-btn{display:block !important} }`}</style>
    </>
  )
}

export default function App(){ return <Navbar/>; }
