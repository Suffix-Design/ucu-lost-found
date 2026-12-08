function Home({ onNavigate }) {
  return (
    <div style={{textAlign:'center', padding:'40px 20px'}}>
      <h1>UGANDA CHRISTIAN UNIVERSITY</h1>
      <h2>Lost & Found</h2>
      <p>Find what you lost. Return what you found.</p>

      {/* THE 2 MAIN BUTTONS FOR STUDENTS */}
      <div style={{display:'flex', gap:'12px', justifyContent:'center', marginTop:'20px', flexWrap:'wrap'}}>
        <button onClick={() => onNavigate('report-lost')} style={{padding:'14px 28px', fontSize:'16px', background:'#dc2626', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'bold'}}>
          Report Lost 🔴
        </button>
        <button onClick={() => onNavigate('report-found')} style={{padding:'14px 28px', fontSize:'16px', background:'#16a34a', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'bold'}}>
          Report Found 🟢
        </button>
        <button onClick={() => onNavigate('search')} style={{padding:'14px 28px', fontSize:'16px', background:'#2563eb', color:'white', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:'bold'}}>
          Search Items 🔍
        </button>
      </div>

      <p style={{marginTop:'20px', color:'#666'}}>Click Report Lost to report what you have lost.</p>
    </div>
  )
}

export default Home