import { useEffect, useRef, useState } from 'react'

const MAX_RETRIES = 3

export default function PhotocardImage ({ src, alt }) {
  const [retryCount, setRetryCount] = useState(0)
  const timeoutRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const handleError = () => {
    if (retryCount >= MAX_RETRIES) return
    timeoutRef.current = setTimeout(() => {
      setRetryCount(count => count + 1)
    }, 1000)
  }

  const separator = src?.includes('?') ? '&' : '?'
  const resolvedSrc = retryCount === 0 ? src : `${src}${separator}retry=${retryCount}`

  return (
    <img src={resolvedSrc} alt={alt} loading='lazy' onError={handleError} />
  )
}
