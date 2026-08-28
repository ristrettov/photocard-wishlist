import { useState } from 'react'
import { supabase } from '../utils/supabase'

const IDOL_IMAGE_BUCKET = 'idol-images'

export default function NewIdolForm ({ onAdded }) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('')
  const [imageMode, setImageMode] = useState('link')
  const [imageLink, setImageLink] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  function ResetForm () {
    setName('')
    setEmoji('')
    setImageMode('link')
    setImageFile(null)
    setImageLink('')
  }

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

      const { error: insertError } = await supabase.from('idols').insert({
        name: normalisedName,
        emoji: emoji.trim(),
        image: imageValue
      })
      if (insertError) throw insertError

      ResetForm()
      onAdded()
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
      <button type='submit' disabled={submitting}>
        {submitting ? '...' : 'add idol'}
      </button>
    </form>
  )
}
