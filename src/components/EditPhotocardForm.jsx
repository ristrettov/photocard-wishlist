import { useState } from 'react'
import { supabase } from '../utils/supabase.js'
import EditableSelect from './EditableSelect.jsx'

const IMAGE_BUCKET = 'photocard-images'

export default function EditPhotocardForm ({
  card,
  idols,
  categoriesByIdol,
  albumsByIdol,
  types,
  onSaved,
  onDeleted
}) {
  const [idol, setIdol] = useState(card.idol)
  const [category, setCategory] = useState(card.category)
  const [album, setAlbum] = useState(card.album)
  const [type, setType] = useState(card.type || '')
  const [description, setDescription] = useState(card.description || '')
  const [owned, setOwned] = useState(card.owned === 'y')
  const [priority, setPriority] = useState(card.priority === '1')
  const [imageMode, setImageMode] = useState('link')
  const [imageLink, setImageLink] = useState(card.image || '')
  const [imageFile, setImageFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const idolCategories = categoriesByIdol[idol] || []
  const idolAlbums = albumsByIdol[idol] || []

  function handleIdolChange (e) {
    setIdol(e.target.value)
    setCategory('')
    setAlbum('')
  }

  async function handleSubmit (e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      let imageValue = imageLink.trim()

      if (imageMode === 'file') {
        if (!imageFile) throw new Error('choose a file to upload')

        const MAX_SIZE = 1 * 1024 * 1024
        if (imageFile.size > MAX_SIZE)
          throw new Error('file size must be under 1MB')

        const path = `${idol}/${Date.now()}-${imageFile.name}`
        const { error: uploadError } = await supabase.storage
          .from(IMAGE_BUCKET)
          .upload(path, imageFile)
        if (uploadError) throw uploadError
        imageValue = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path)
          .data.publicUrl
      }
      if (!imageValue) throw new Error('provide an image link or file')

      const { error: insertError } = await supabase
        .from('photocards')
        .update({
          idol,
          category,
          album,
          type,
          description,
          owned: owned ? 'y' : 'n',
          priority: priority ? '1' : '0',
          image: imageValue
        })
        .eq('id', card.id)
      if (insertError) throw insertError

      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete () {
    const confirmed = window.confirm(
      'delete this photocard? this cannot be undone.'
    )
    if (!confirmed) return

    setSubmitting(true)
    setError(null)
    try {
      const bucketMarker = '/photocard-images/'
      const markerIndex = card.image?.indexOf(bucketMarker)
      if (markerIndex !== undefined && markerIndex !== -1) {
        const storagePath = card.image.slice(markerIndex + bucketMarker.length)
        const { error: storageError } = await supabase.storage
          .from(IMAGE_BUCKET)
          .remove([storagePath])
        if (storageError) {
          console.error(
            'failed to delete image from storage: ',
            storageError.message
          )
          await supabase.from('error_logs').insert({
            context: 'image delete on photocard delete',
            message: storageError.message
          })
        }
      }

      const { error: deleteError } = await supabase
        .from('photocards')
        .delete()
        .eq('id', card.id)
      if (deleteError) throw deleteError

      onDeleted()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className='edit-photocard-form' onSubmit={handleSubmit}>
      <select value={idol} onChange={handleIdolChange}>
        {idols.map(i => (
          <option key={i.name} value={i.name}>
            {i.name}
          </option>
        ))}
      </select>

      <EditableSelect
        label='category'
        value={category}
        options={idolCategories}
        onChange={setCategory}
      />
      <EditableSelect
        label='album'
        value={album}
        options={idolAlbums}
        onChange={setAlbum}
      />
      <EditableSelect
        label='type'
        value={type}
        options={types}
        onChange={setType}
      />

      <input
        type='text'
        placeholder='description (eg z ver 1)'
        value={description}
        onChange={e => setDescription(e.target.value)}
        required
      />

      <label>
        <input
          type='checkbox'
          checked={owned}
          onChange={e => setOwned(e.target.checked)}
        />{' '}
        owned?{' '}
      </label>
      <label>
        <input
          type='checkbox'
          checked={priority}
          onChange={e => setPriority(e.target.checked)}
        />{' '}
        priority?{' '}
      </label>

      <div className='image-input'>
        <label>
          <input
            type='radio'
            name='imageMode'
            checked={imageMode === 'link'}
            onChange={() => setImageMode('link')}
          />
          link
        </label>
        <label>
          <input
            type='radio'
            name='imageMode'
            checked={imageMode === 'file'}
            onChange={() => setImageMode('file')}
          />
          file
        </label>
        {imageMode === 'link' ? (
          <input
            type='url'
            placeholder='image url'
            value={imageLink}
            onChange={e => setImageLink(e.target.value)}
          />
        ) : (
          <input
            type='file'
            accept='image/*'
            onChange={e => setImageFile(e.target.files[0])}
          />
        )}
      </div>

      {error && <p className='form-error'>{error}</p>}
      <div className='form-buttons'>
        <button type='submit' disabled={submitting}>
          {submitting ? '...' : 'save changes'}
        </button>
        <button
          type='button'
          className='delete-button'
          onClick={handleDelete}
          disabled={submitting}
        >
          delete photocard
        </button>
      </div>
    </form>
  )
}
