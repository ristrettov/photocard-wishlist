import { useState } from 'react'

export default function EditableSelect ({ label, value, options, onChange }) {
  const [adding, setAdding] = useState(false)
  const [newValue, setNewValue] = useState('')

  function handleSelectChange (e) {
    if (e.target.value === '__add_new__') {
      setAdding(true)
      setNewValue('')
    } else {
      onChange(e.target.value)
    }
  }

  function confirmNewValue () {
    const trimmed = newValue.trim()
    if (trimmed) onChange(trimmed)
    setAdding(false)
  }

  if (adding) {
    return (
      <div className='editable-select'>
        <input
          autoFocus
          type='text'
          placeholder={`new ${label}`}
          value={newValue}
          onChange={e => setNewValue(e.target.value)}
          onBlur={confirmNewValue}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault()
              confirmNewValue()
            }
          }}
        />
      </div>
    )
  }

  return (
    <select value={value} onChange={handleSelectChange} required>
      <option value='' disabled>
        select {label}
      </option>
      {value && !options.includes(value) && (
        <option value={value}>{value}</option>
      )}
      {options.map(opt => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
      <option value='__add_new__'>+ add new {label}</option>
    </select>
  )
}
