import './ItemCard.css'

function ItemCard(props) {
  return (
    <div className="uc-item-card">
      <div className="uc-item-img" style={{ background: props.bg }}>
        {props.emoji}
      </div>

      <span className="uc-item-badge">{props.type}</span>
      <b>{props.title}</b>
      <p>📍 {props.location} • {props.date}</p>
      <p>{props.desc}</p>
      <button>View Details</button>
    </div>
  )
}

export default ItemCard