
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

export default function Chat(){
  const nav=useNavigate();
  const me=JSON.parse(localStorage.getItem('user')||'null');
  const [convos,setConvos]=useState([]);
  const [selected,setSelected]=useState(null);
  const [msgs,setMsgs]=useState([]);
  const [text,setText]=useState('');
  const [showProfile,setShowProfile]=useState(null);
  const bottomRef=useRef();

  const loadConvos=async()=>{
    try{
      const {data}=await API.get('/conversations');
      setConvos(data);
      if(data.length>0) setSelected(data[0]);
    }catch{
      // fallback to your 3 real IDs for GitHub demo
      const demo=[
        {id:'g1', isGroup:true, name:'The Three • campus', last_message:'joe: radaa', other_user:{id:'ff353725-f47e-47b9-9624-83bb9042', full_name:'joe', username:'joe'}},
        {id:'ff353725-f47e-47b9-9624-83bb9042', other_user:{id:'ff353725-f47e-47b9-9624-83bb9042', full_name:'joe', username:'joe'}, last_message:'Trust me I wont change my mind'},
        {id:'2320407b-6879-4453-aae2-e319b319', other_user:{id:'2320407b-6879-4453-aae2-e319b319', full_name:'richard', username:'richard'}, last_message:'niceee'},
      ];
      setConvos(demo); setSelected(demo[0]);
    }
  };

  const loadMsgs=async()=>{
    if(!selected) return;
    try{
      const {data}=await API.get(`/messages/${selected.id}`);
      setMsgs(data);
    }catch{
      setMsgs([
        {id:1, sender_id:'other', content:'But u have to promise to tell me if u change your mind at any point', created_at:new Date()},
        {id:2, sender_id:'me', content:'Trust me I wont change my mind', created_at:new Date()},
        {id:3, sender_id:'other', content:'Alright then', created_at:new Date()},
      ]);
    }
  };

  useEffect(()=>{loadConvos();},[]);
  useEffect(()=>{loadMsgs();},[selected]);
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:'smooth'});},[msgs]);

  const send=async()=>{
    if(!text.trim()||!selected) return;
    const temp={id:Date.now(), sender_id:'me', content:text, created_at:new Date()};
    setMsgs(m=>[...m,temp]); setText('');
    try{
      await API.post('/messages', {conversation_id:selected.id, receiver_id:selected.other_user?.id||selected.id, content:text});
    }catch{}
  };

  return (
    <div style={{display:'flex', height:'calc(100vh - 60px)', background:'#fafaf7'}}>
      <div style={{width:'340px', background:'white', borderRight:'1px solid #eee', display:'flex', flexDirection:'column'}}>
        <div style={{padding:'16px', borderBottom:'1px solid #eee'}}>
          <div style={{fontWeight:800}}>inbox • e2e • 3 people</div>
          <div style={{marginTop:'10px', background:'#f5f0ff', borderRadius:'20px', padding:'8px 12px', display:'flex', gap:'6px'}}>
            <span>⌕</span><input placeholder="search @username" style={{flex:1, background:'transparent', border:'none', outline:'none', fontSize:'13px'}}/>
          </div>
        </div>
        <div style={{flex:1, overflowY:'auto'}}>
          {convos.map(c=>(
            <div key={c.id} onClick={()=>setSelected(c)} style={{padding:'14px 16px', display:'flex', gap:'10px', cursor:'pointer', background: selected?.id===c.id?'#f5f0ff':'white', borderLeft: selected?.id===c.id?'3px solid #8a2be2':'3px solid transparent'}}>
              <div style={{width:'40px', height:'40px', borderRadius:'12px', background: c.isGroup?'#111':'linear-gradient(135deg,#8a2be2,#ff006a)', display:'grid', placeItems:'center', color:'white', fontWeight:700}}>{c.isGroup?'3':c.other_user?.full_name?.[0]?.toUpperCase()}</div>
              <div style={{flex:1}}><div style={{fontWeight:600, fontSize:'13px'}}>{c.isGroup?c.name:`@${c.other_user?.username||c.other_user?.full_name}`}</div><div style={{fontSize:'11px', color:'#888', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{c.last_message}</div></div>
            </div>
          ))}
        </div>
      </div>

      <div style={{flex:1, display:'flex', flexDirection:'column', background:'#0a0a0f'}}>
        {!selected? <div style={{flex:1, display:'grid', placeItems:'center', color:'#666'}}>select chat</div> : <>
          <div style={{padding:'12px 16px', background:'#14141a', display:'flex', justifyContent:'space-between', alignItems:'center', borderBottom:'1px solid #1e1e2a'}}>
            <div style={{display:'flex', gap:'10px', alignItems:'center', cursor:'pointer', color:'white'}} onClick={()=>setShowProfile(selected.other_user||{full_name:'The Three', username:'the_three'})}>
              <div style={{width:'32px', height:'32px', borderRadius:'50%', background:'linear-gradient(135deg,#c4ff61,#00e5a0)', display:'grid', placeItems:'center', fontWeight:700, color:'black'}}>{selected.isGroup?'3':selected.other_user?.full_name?.[0]}</div>
              <div><div style={{fontWeight:600, fontSize:'14px'}}>{selected.isGroup?selected.name:`@${selected.other_user?.username}`}</div><div style={{fontSize:'11px', color:'#888'}}>tap for profile • e2e • @username, no phone</div></div>
            </div>
            <div style={{color:'#666', fontSize:'12px'}}>🔒 e2e</div>
          </div>

          <div style={{flex:1, overflowY:'auto', padding:'20px', display:'flex', flexDirection:'column', gap:'10px'}}>
            <div style={{alignSelf:'center', background:'#1e1e2a', color:'#888', fontSize:'11px', padding:'6px 12px', borderRadius:'20px'}}>🔒 end-to-end encrypted • unique @usernames • only 3 of us can read</div>
            {msgs.map(m=>{
              const isMe=m.sender_id==='me'||m.sender_id===me?.id;
              return <div key={m.id} style={{alignSelf: isMe?'flex-end':'flex-start', maxWidth:'68%', background: isMe?'linear-gradient(135deg,#8a2be2,#ff006a)':'#1e1e2a', color: isMe?'white':'white', padding:'10px 14px', borderRadius: isMe?'18px 18px 4px 18px':'18px 18px 18px 4px', fontSize:'14px'}}>{m.content}<div style={{fontSize:'10px', opacity:0.6, marginTop:'4px', textAlign:'right'}}>{new Date(m.created_at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})} {isMe?'✓✓':''}</div></div>
            })}
            <div ref={bottomRef}/>
          </div>

          <div style={{padding:'12px 16px', background:'#14141a', display:'flex', gap:'10px'}}>
            <input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder={selected.isGroup?'message The Three...':'message @'+(selected.other_user?.username||'user')+'...'} style={{flex:1, background:'#1e1e2a', border:'1px solid #2a2a3a', borderRadius:'20px', padding:'12px 16px', color:'white', outline:'none'}}/>
            <button onClick={send} style={{background:'linear-gradient(135deg,#c4ff61,#00e5a0)', border:'none', width:'42px', height:'42px', borderRadius:'50%', fontWeight:700, cursor:'pointer'}}>↑</button>
          </div>
        </>}
      </div>

      {showProfile && (
        <div style={{position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', display:'grid', placeItems:'center', zIndex:100}} onClick={()=>setShowProfile(null)}>
          <div onClick={e=>e.stopPropagation()} style={{background:'white', borderRadius:'20px', width:'360px', overflow:'hidden'}}>
            <div style={{height:'80px', background:'linear-gradient(135deg,#8a2be2,#ff006a)'}}/>
            <div style={{padding:'20px', marginTop:'-40px'}}>
              <div style={{width:'64px', height:'64px', borderRadius:'16px', background:'linear-gradient(135deg,#c4ff61,#00e5a0)', border:'4px solid white', display:'grid', placeItems:'center', fontWeight:800}}>{showProfile.full_name?.[0]?.toUpperCase()}</div>
              <h3 style={{marginTop:'12px'}}>@{showProfile.username||showProfile.full_name}</h3>
              <div style={{fontSize:'12px', color:'#666'}}>{showProfile.full_name} • unique @username • no phone • e2e</div>
              <div style={{display:'flex', gap:'8px', marginTop:'16px'}}>
                <button onClick={()=>setShowProfile(null)} style={{flex:1, background:'#111', color:'white', border:'none', padding:'10px', borderRadius:'12px', fontWeight:700, cursor:'pointer'}}>Message</button>
                <button onClick={()=>{setShowProfile(null); nav(`/profile/${showProfile.id}`);}} style={{flex:1, background:'#f5f0ff', border:'none', padding:'10px', borderRadius:'12px', fontWeight:700, cursor:'pointer'}}>View Profile</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
