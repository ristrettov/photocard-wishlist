import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import CardGrid from '../components/CardGrid.jsx'
import UseIdols from '../data/useIdols.js'
import Modal from '../components/Modal.jsx'
import NewIdolForm from '../components/NewIdolForm.jsx'
import EditIdolForm from '../components/EditIdolForm.jsx'

export default function Home () {
  const { data: idols, loading, error } = UseIdols()
  const { isLoggedIn, editMode } = useAuth()
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingIdol, setEditingIdol] = useState(null)

  if (loading) return <p>loading...</p>
  if (error) return <p>couldn't load idols. try refreshing.</p>

  const items = idols.map(idol => ({
    id: idol.id,
    href: `/${idol.name}`,
    image: idol.image,
    emoji: idol.emoji,
    name: idol.name
  }))

  return (
    <>
      <div>
        <h1>wishlists</h1>

        {isLoggedIn && editMode && (
          <button className='add-edit-buttons' onClick={() => setShowAddForm(true)}>add idol</button>
        )}
        {showAddForm && (
          <Modal onClose={() => setShowAddForm(false)}>
            <NewIdolForm onAdded={() => window.location.reload()} />
          </Modal>
        )}
        {editingIdol && (
          <Modal onClose={() => setEditingIdol(null)}>
            <EditIdolForm
              idol={editingIdol}
              onSaved={() => window.location.reload()}
              onDeleted={() => window.location.reload()}
            />
          </Modal>
        )}

        <section id='wl-filter' />
        <section id='content'>
          <CardGrid
            items={items}
            onEdit={setEditingIdol}
          />
        </section>
      </div>
    </>
  )
}
