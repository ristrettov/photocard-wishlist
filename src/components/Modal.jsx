import { useEffect } from 'react'

export default function Modal ({ onClose, children }) {
  useEffect(() => {
    function handleKey (e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div className='modal-overlay' onClick={onClose}>
      <div className='modal-content' onClick={e => e.stopPropagation()}>
        <button className='modal-close' onClick={onClose}>
          x
        </button>
        {children}
      </div>
    </div>
  )
}
