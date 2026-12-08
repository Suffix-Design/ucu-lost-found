import './Footer.css'

function Footer() {
  return (
    <div className="footer">
      <div className="footer-top">
        <div className="footer-col">
          <div className="footer-logo">
            <div className="logo">U</div>
            <div>
              <b>UCU Lost & Found</b>
              <span>Arua Campus</span>
            </div>
          </div>
          <p>Helping UCU Arua students find what they lost and return what they found.</p>
        </div>

        <div className="footer-col">
          <b>Quick Links</b>
          <span>Home</span>
          <span>Search Items</span>
          <span>Report Lost</span>
          <span>Report Found</span>
        </div>

        <div className="footer-col">
          <b>Help</b>
          <span>How to Claim</span>
          <span>Student Office</span>
          <span>Library Desk</span>
          <span>Contact Us</span>
        </div>

        <div className="footer-col">
          <b>Contact</b>
          <span>📍 Arua Campus, Uganda</span>
          <span>📧 lostfound@ucu.ac.ug</span>
          <span>📞 +256 705139382</span>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 UCU Arua Campus • Lost & Found System</span>
        <span>Made for Students</span>
      </div>
    </div>
  )
}

export default Footer