import './Sidebar.css'

function Sidebar() {
  return (
    <div className="sidebar">
      <h3>Menu</h3>
      <span className="side-link active">🏠 Dashboard</span>
      <span className="side-link">📢 Report Lost</span>
      <span className="side-link">✅ Report Found</span>
      <span className="side-link">🔍 Search Items</span>
      <span className="side-link">📋 My Reports</span>
      <span className="side-link">🎯 My Claims</span>
      <span className="side-link">🛡️ Admin</span>
    </div>
  )
}

export default Sidebar