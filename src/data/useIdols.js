import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../utils/supabase'

function resolveIdolImage (image) {
  if (!image) return image
  if (/^https?:\/\//i.test(image) || image.startsWith('/')) return image
  return `/images/${image}`
}

export default function UseIdols () {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null
  })

  const fetchIdols = useCallback(() => {
    setState(prev => ({ ...prev, loading: true }))
    supabase
      .from('idols')
      .select('*')
      .order('id', { ascending: true })
      .then(({ data, error }) => {
        if (error) setState({ data: null, loading: false, error })
        else
          setState({
            data: data.map(i => ({ ...i, image: resolveIdolImage(i.image) })),
            loading: false,
            error: null
          })
      })
  }, [])

  useEffect(() => {
    fetchIdols()
  }, [fetchIdols])

  return { ...state, refetch: fetchIdols }
}
