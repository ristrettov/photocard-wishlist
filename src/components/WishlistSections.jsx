import PhotocardImage from './PhotocardImage.jsx'
import { useAuth } from '../context/AuthContext.jsx'

function Section ({
  section,
  isOpen,
  onToggle,
  onEdit
}) {
  const { isLoggedIn, editMode } = useAuth()
  
  return (
    <div className={`section ${isOpen ? 'open' : ''}`}>
      <button className='section-toggle' onClick={onToggle}>
        <span className='arrow'>▶︎</span>
        {section.name}
      </button>

      <div className='section-content'>
        <div className='photocards-grid'>
          {section.cards.map((card, index) => (
            <div
              key={`${card.image}-${index}`}
              className='photocard'
              data-owned={card.owned}
              data-priority={card.priority}
            >
              <div className='image-wrapper'>
                <PhotocardImage src={card.image} alt={card.description} />
              </div>
              <p>{card.description}</p>
              {isLoggedIn && editMode && (
                <button className='add-edit-buttons' onClick={() => onEdit(card)}>
                  edit
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Category ({
  category,
  isOpen,
  onToggleCategory,
  isSectionOpen,
  onToggleSection,
  isLoggedIn,
  onEdit
}) {
  return (
    <div className={`category ${isOpen ? 'open' : ''}`}>
      <button className='category-toggle' onClick={onToggleCategory}>
        <span className='arrow'>▶︎</span>
        {category.name}
      </button>

      <div className='category-content'>
        {category.sections.map(section => (
          <Section
            key={section.name}
            section={section}
            isOpen={isSectionOpen(section.name)}
            onToggle={() => onToggleSection(section.name)}
            isLoggedIn={isLoggedIn}
            onEdit={onEdit}
          />
        ))}
      </div>

      <a href='#top' className='top-arrow'>
        ▲ back to top
      </a>
    </div>
  )
}
