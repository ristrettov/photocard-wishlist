import { useState } from 'react'
import { supabase } from '../utils/supabase'

const IDOL_IMAGE_BUCKET = 'idol-images'

export default function EditIdolForm ({ idol, onSaved, onDeleted }) {
  const [name, setName] = useState(idol.name)
  const [emoji, setEmoji] = useState(idol.emoji || '')
  const [imageMode, setImageMode] = useState('link')
  const [imageLink, setImageLink] = useState(idol.image || '')
  const [imageFile, setImageFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit (e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const normalisedName = name.trim().toLowerCase()
      if (!normalisedName) throw new Error('name is required')
      if (/[^a-z0-9-]/.test(normalisedName)) {
        throw new Error(
          'name can only contain lowercase letters, numbers, or hyphens'
        )
      }

      let imageValue = imageLink.trim()

      if (imageMode === 'file') {
        if (!imageFile) throw new Error('choose a file to upload')

        const MAX_SIZE = 1 * 1024 * 1024
        if (imageFile.size > MAX_SIZE)
          throw new Error('file size must be under 1MB')

        const path = `${normalisedName}-${Date.now()}-${imageFile.name}`
        const { error: uploadError } = await supabase.storage
          .from(IDOL_IMAGE_BUCKET)
          .upload(path, imageFile)
        if (uploadError) throw uploadError
        imageValue = supabase.storage.from(IDOL_IMAGE_BUCKET).getPublicUrl(path)
          .data.publicUrl
      }
      if (!imageValue) throw new Error('provide an image link or file')

      const { error: insertError } = await supabase
        .from('idols')
        .update({
          name: normalisedName,
          emoji: emoji.trim(),
          image: imageValue
        })
        .eq('id', idol.id)
      if (insertError) throw insertError

      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete () {
    setError(null)
    const { data: relatedCards, error: fetchError } = await supabase
      .from('photocards')
      .select('id, image')
      .eq('idol', idol.name)

    if (fetchError) {
      setError(fetchError.message)
      return
    }

    const count = relatedCards.length
    const confirmed = window.confirm(
      `delete ${
        idol.name
      }? this will also permanently delete all ${count} photocard${
        count === 1 ? '' : 's'
      } in their wishlist`
    )
    if (!confirmed) return

    setSubmitting(true)
    try {
      const bucketMarker = '/photocard-images/'
      for (const card of relatedCards) {
        const markerIndex = card.image?.indexOf(bucketMarker)
        if (markerIndex !== undefined && markerIndex !== -1) {
          const storagePath = card.image.slice(
            markerIndex + bucketMarker.length
          )
          const { error: storageError } = await supabase.storage
            .from('photocard-images')
            .remove([storagePath])
          if (storageError) {
            console.error(
              'failed to delete image from storage: ',
              storageError.message
            )
            await supabase.from('error_logs').insert({
              context: 'storage delete on idol delete',
              message: storageError.message
            })
          }
        }
      }

      const idolMarker = '/idol-images/'
      const idolMarkerIndex = idol.image?.indexOf(idolMarker)
      if (idolMarkerIndex !== undefined && idolMarkerIndex !== -1) {
        const idolPath = idol.image.slice(idolMarkerIndex + idolMarker.length)
        const { error: idolStorageError } = await supabase.storage
          .from('idol-images')
          .remove([idolPath])
        if (idolStorageError) {
          console.error(
            'failed to delete image from storage: ',
            idolStorageError.message
          )
          await supabase.from('error_logs').insert({
            context: 'idol image delete on idol delete',
            message: idolStorageError.message
          })
        }
      }

      const { error: deleteError } = await supabase
        .from('idols')
        .delete()
        .eq('id', idol.id)
      if (deleteError) throw deleteError

      onDeleted()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className='new-idol-form' onSubmit={handleSubmit}>
      <input
        type='text'
        placeholder='name (eg sunoo)'
        value={name}
        onChange={e => setName(e.target.value)}
        required
      />
      <input
        type='text'
        placeholder='emoji'
        value={emoji}
        onChange={e => setEmoji(e.target.value)}
      />

      <div className='image-input'>
        <label>
          <input
            type='radio'
            name='idolImageMode'
            checked={imageMode === 'link'}
            onChange={() => setImageMode('link')}
          />
          link
        </label>
        <label>
          <input
            type='radio'
            name='idolImageMode'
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
          delete idol
        </button>
      </div>
    </form>
  )
}
