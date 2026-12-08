function Navbar({ onNavigate, searchQuery, setSearchQuery, user, onLogout }) {
  return (
    <nav style={{display:'flex',gap:'12px',alignItems:'center',padding:'12px 20px',background:'#1e293b',color:'white',flexWrap:'wrap',position:'sticky',top:0,zIndex:10}}>
      <b style={{cursor:'pointer',fontSize:'18px'}} onClick={()=>onNavigate('home')}>🎓 UCU Lost & Found</b>
      <input placeholder="Search anything... ID, Wallet, Phone..." value={searchQuery||''}
        onChange={(e)=>{ setSearchQuery(e.target.value); onNavigate('search') }}
        style={{padding:'8px 12px',borderRadius:'20px',border:'none',width:'240px',flex:1,minWidth:'160px'}} />
      <button onClick={()=>onNavigate('search')}>🔍</button>
      <button onClick={()=>onNavigate('dashboard')}>Dashboard</button>
      <button onClick={()=>onNavigate('my-reports')}>My Reports</button>
      <button onClick={()=>onNavigate('my-claims')}>My Claims</button>
      {user?.role==='admin' && <button onClick={()=>onNavigate('admin')}>Admin</button>}
      {user ? <><span>Hi, {user.name}</span><button onClick={onLogout}>Logout</button></> : <button onClick={()=>onNavigate('login')}>Login</button>}
    </nav>
  )
}
export default Navbar