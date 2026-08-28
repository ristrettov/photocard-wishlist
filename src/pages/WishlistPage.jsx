import { useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import UsePhotocards from '../data/usePhotocards.js'
import WishlistFilters from '../components/WishlistFilters.jsx'
import Category from '../components/WishlistSections.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import NewPhotocardForm from '../components/NewPhotocardForm.jsx'
import Modal from '../components/Modal.jsx'
import UseIdols from '../data/useIdols.js'
import EditPhotocardForm from '../components/EditPhotocardForm.jsx'

const DEFAULT_FILTERS = {
  type: 'all-types',
  priority: 'show-all',
  owned: 'show-all'
}

export default function WishlistPage () {
  const { idol } = useParams()
  const {
    data: photocards,
    loading,
    error,
    categoriesByIdol,
    albumsByIdol,
    types
  } = UsePhotocards()
  const { data: idolsList, loading: idolsLoading } = UseIdols()
  const [editingCard, setEditingCard] = useState(null)
  const { isLoggedIn, editMode } = useAuth()

  const [draft, setDraft] = useState(DEFAULT_FILTERS)
  const [applied, setApplied] = useState(DEFAULT_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const [closedCategories, setClosedCategories] = useState(() => new Set())
  const [closedSections, setClosedSections] = useState(() => new Set())

  const [showAddForm, setShowAddForm] = useState(false)

  const idolExists = idolsList?.some(i => i.name === idol)

  const visibleCategories = useMemo(() => {
    if (!photocards) return []
    const data = photocards[idol]
    if (!data) return []

    return data.categories
      .map(category => {
        const sections = category.sections
          .map(section => {
            const cards = section.cards.filter(card => {
              const typeMatch =
                applied.type === 'all-types' || card.type === applied.type
              const ownedMatch =
                applied.owned === 'show-all' || card.owned === applied.owned
              const priorityMatch =
                applied.priority === 'show-all' ||
                card.priority === applied.priority
              return typeMatch && ownedMatch && priorityMatch
            })

            return { ...section, cards }
          })
          .filter(section => section.cards.length > 0)

        return { ...category, sections }
      })
      .filter(category => category.sections.length > 0)
  }, [idol, applied, photocards])

  function handleDraftChange (field, value) {
    setDraft(prev => ({ ...prev, [field]: value }))
  }

  function handleApply () {
    setApplied(draft)
  }

  function handleReset () {
    setDraft(DEFAULT_FILTERS)
    setApplied(DEFAULT_FILTERS)
  }

  function handleExpandAll () {
    setClosedCategories(new Set())
    setClosedSections(new Set())
  }

  function handleCollapseAll () {
    setClosedCategories(new Set(visibleCategories.map(c => c.name)))
    setClosedSections(
      new Set(visibleCategories.flatMap(c => c.sections.map(s => s.name)))
    )
  }

  function toggleCategory (name) {
    setClosedCategories(prev => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })
  }

  function toggleSection (name) {
    setClosedSections(prev => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })
  }

  if (loading || idolsLoading) {
    return (
      <>
        <h1 id='top'>
          <Link to='/'>wishlists</Link> / {idol}
        </h1>
        <p>loading wishlist...</p>
      </>
    )
  }

  if (error) {
    return (
      <>
        <h1 id='top'>
          <Link to='/'>wishlists</Link> / {idol}
        </h1>
        <p>couldn't load photocards ({error.message}). try refreshing.</p>
      </>
    )
  }

  if (!idolExists) {
    return (
      <>
        <h1 id='top'>
          <Link to='/'>wishlists</Link> / {idol}
        </h1>
        <p>no wishlist found for "{idol}".</p>
      </>
    )
  }

  return (
    <>
      <h1 id='top'>
        <Link to='/'>wishlists</Link> / {idol}
      </h1>

      {isLoggedIn && editMode && (
        <button
          className='add-edit-buttons'
          onClick={() => setShowAddForm(true)}
        >
          add photocard
        </button>
      )}
      {showAddForm && (
        <Modal onClose={() => setShowAddForm(false)}>
          <NewPhotocardForm
            idols={idolsList || []}
            categoriesByIdol={categoriesByIdol}
            albumsByIdol={albumsByIdol}
            types={types}
            defaultIdol={idol}
            onAdded={() => window.location.reload()}
          />
        </Modal>
      )}

      <section id='wl-filter'>
        <WishlistFilters
          draft={draft}
          onDraftChange={handleDraftChange}
          onApply={handleApply}
          onReset={handleReset}
          filtersOpen={filtersOpen}
          onToggleFiltersOpen={() => setFiltersOpen(open => !open)}
          onExpandAll={handleExpandAll}
          onCollapseAll={handleCollapseAll}
        />
      </section>

      <section id='content'>
        {visibleCategories.map(category => (
          <Category
            key={category.name}
            category={category}
            isOpen={!closedCategories.has(category.name)}
            onToggleCategory={() => toggleCategory(category.name)}
            isSectionOpen={name => !closedSections.has(name)}
            onToggleSection={toggleSection}
            isLoggedIn={isLoggedIn}
            onEdit={setEditingCard}
          />
        ))}

        {editingCard && (
          <Modal onClose={() => setEditingCard(null)}>
            <EditPhotocardForm
              card={editingCard}
              idols={idolsList || []}
              categoriesByIdol={categoriesByIdol}
              albumsByIdol={albumsByIdol}
              types={types}
              onSaved={() => window.location.reload()}
              onDeleted={() => window.location.reload()}
            />
          </Modal>
        )}
      </section>
    </>
  )
}
