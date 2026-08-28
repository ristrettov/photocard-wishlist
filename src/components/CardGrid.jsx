import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function CardGrid ({ items, onEdit }) {
  const { isLoggedIn, editMode } = useAuth()

  return (
    <div className='grid'>
      {items.map(item => (
        <div key={item.href} className='idol-card'>
            <Link className='card' to={item.href}>
              <img src={item.image} alt={item.name} />
              <p>
                {item.emoji} <span>{item.name} wishlist</span>
              </p>
            </Link>
          {isLoggedIn && editMode && (
            <button
              className='add-edit-buttons'
              onClick={e => {
                e.preventDefault()
                e.stopPropagation()
                onEdit(item)
              }}
            >
              edit
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
