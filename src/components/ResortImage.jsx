import { useState } from 'react'

function ResortImage({ src, fallbackSrc, onError, ...imageProps }) {
  const [fallbackFor, setFallbackFor] = useState(null)
  const [failedFor, setFailedFor] = useState(null)
  const usingFallback = fallbackFor === src
  const hasFailed = failedFor === src

  function handleError(event) {
    if (!usingFallback && fallbackSrc) {
      setFallbackFor(src)
    } else {
      setFailedFor(src)
      onError?.(event)
    }
  }

  return <img {...imageProps} src={hasFailed ? undefined : usingFallback ? fallbackSrc : src} onError={handleError} />
}

export default ResortImage
