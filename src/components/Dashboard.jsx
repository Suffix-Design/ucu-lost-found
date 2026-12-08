
function Dashboard({ userName, onNavigate, onLogout }) {
  return (
    <div className="uc-dash">
      {/* HEADER */}
      <div className="uc-dash-header">
        <div>
          <h1>Welcome back, {userName || 'Student'} </h1>
          <p>Here is what is happening with your lost & found items.</p>
        </div>
        
      </div>
      <button onClick={() => onNavigate('search')}>🔍 Search Items</button>
      <button onClick={() => onNavigate('my-reports')}> My Reports</button>
      <button onClick={() => onNavigate('my-claims')}> My Claims</button>
      <button onClick={() => onNavigate('my-reports')}>My Reports</button>
<button onClick={() => onNavigate('my-claims')}>My Claims</button>

      {/* STATS */}
      <div className="uc-dash-stats">
        <div className="uc-stat">
          <span className="uc-stat-emoji">🔴</span>
          <div>
            <h2>2</h2>
            <p>My Lost Items</p>
          </div>
        </div>
        <div className="uc-stat">
          <span className="uc-stat-emoji">🟢</span>
          <div>
            <h2>1</h2>
            <p>Items I Found</p>
          </div>
        </div>
        <div className="uc-stat">
          <span className="uc-stat-emoji">✅</span>
          <div>
            <h2>1</h2>
            <p>Recovered</p>
          </div>
        </div>
        <div className="uc-stat">
          <span className="uc-stat-emoji">📦</span>
          <div>
            <h2>12</h2>
            <p>Total Reports</p>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="uc-dash-actions">
        <button className="uc-btn-lost" onClick={() => onNavigate('home')}>+ Report Lost Item</button>
        <button className="uc-btn-found" onClick={() => onNavigate('home')}>+ Report Found Item</button>
        <button className="uc-btn-view" onClick={() => onNavigate('home')}>Browse All Items →</button>
        <button onClick={() => onNavigate('admin')}>🛡️ Admin Dashboard</button>
      </div>

      {/* MY ITEMS TABLE */}
      <div className="uc-dash-table-card">
        <h3>My Reported Items</h3>
        <table className="uc-dash-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Type</th>
              <th>Location</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>🪪 Student ID</td>
              <td><span className="uc-pill lost">Lost</span></td>
              <td>Main Library</td>
              <td>29 Nov 2026</td>
              <td><span className="uc-pill pending">Pending</span></td>
            </tr>
            <tr>
              <td>📱 iPhone 13</td>
              <td><span className="uc-pill found">Found</span></td>
              <td>Nkoyoyo Hall</td>
              <td>28 Nov 2026</td>
              <td><span className="uc-pill claimed">Claimed</span></td>
            </tr>
            <tr>
              <td>👛 Brown Wallet</td>
              <td><span className="uc-pill lost">Lost</span></td>
              <td>Canteen</td>
              <td>27 Nov 2026</td>
              <td><span className="uc-pill recovered">Recovered ✅</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Dashboard