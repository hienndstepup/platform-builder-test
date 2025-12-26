import React, { useEffect, useRef, useState } from 'react'

interface IMjpegPreview {
  url: string
}

const MjpegPreview = ({ url }: IMjpegPreview) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const animationRef = useRef<number | null>(null)
  const lastFrameTimeRef = useRef<number>(0)

  // refs for RAF loop to avoid stale closures
  const framesRef = useRef<string[]>([])
  const isPlayingRef = useRef<boolean>(false)
  const fpsRef = useRef<number>(30)
  const currentFrameRef = useRef<number>(0)

  const [frames, setFrames] = useState<string[]>([])
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [fps, setFps] = useState<number>(30)
  const [currentFrameIndex, setCurrentFrameIndex] = useState<number>(0)
  const [status, setStatus] = useState<string>('')

  useEffect(() => {
    if (!url) {
      setError('No URL provided')
      return
    }

    let aborted = false
    let created: string[] = []

    async function fetchAndParse() {
      try {
        setLoading(true)
        setError('')
        setStatus('Fetching MJPEG...')
        const separator = url.includes('?') ? '&' : '?'
        const res = await fetch(`${url}${separator}_=${Date.now()}`, { cache: 'no-store' })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const buffer = await res.arrayBuffer()
        if (aborted) return
        setStatus('Parsing frames...')
        const data = new Uint8Array(buffer)
        let offset = 0
        const len = data.length
        while (offset < len) {
          let soi = -1
          for (let i = offset; i < len - 1; i++) {
            if (data[i] === 0xff && data[i + 1] === 0xd8) {
              soi = i
              break
            }
          }
          if (soi === -1) break
          let eoi = -1
          for (let i = soi + 2; i < len - 1; i++) {
            if (data[i] === 0xff && data[i + 1] === 0xd9) {
              eoi = i + 2
              break
            }
          }
          if (eoi === -1) break
          const blob = new Blob([data.subarray(soi, eoi)], { type: 'image/jpeg' })
          const objUrl = URL.createObjectURL(blob)
          created.push(objUrl)
          offset = eoi
        }

        if (created.length === 0) {
          setError('No JPEG frames found in stream.')
          setLoading(false)
          setStatus('')
          return
        }

        if (aborted) {
          created.forEach(u => URL.revokeObjectURL(u))
          return
        }

        setFrames(created)
        framesRef.current = created
        setStatus(`Loaded ${created.length} frames`)
        setLoading(false)
      } catch (err: any) {
        console.error('Failed to load MJPEG:', err)
        setError(`Failed to load MJPEG: ${err?.message ?? err}`)
        setLoading(false)
        setStatus('')
      }
    }

    fetchAndParse()

    return () => {
      aborted = true
      created.forEach(u => URL.revokeObjectURL(u))
      created = []
    }
  }, [url])

  // sync framesRef if frames state is updated from elsewhere
  useEffect(() => {
    framesRef.current = frames
  }, [frames])

  // when frames change, set up canvas size and draw first frame
  useEffect(() => {
    if (!framesRef.current.length) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      drawFrame(0)
      startPlayback()
    }
    img.onerror = () => {
      setError('Failed to decode first frame')
    }
    img.src = framesRef.current[0]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frames])

  useEffect(() => {
    return () => {
      stopPlayback()
      framesRef.current.forEach(u => URL.revokeObjectURL(u))
      framesRef.current = []
      setFrames([])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function drawFrame(index: number) {
    if (!canvasRef.current) return
    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return
    const arr = framesRef.current
    if (index < 0 || index >= arr.length) return
    const img = new Image()
    img.onload = () => {
      ctx.clearRect(0, 0, canvasRef.current!.width, canvasRef.current!.height)
      ctx.drawImage(img, 0, 0, canvasRef.current!.width, canvasRef.current!.height)
    }
    img.src = arr[index]
    currentFrameRef.current = index
    setCurrentFrameIndex(index)
  }

  function playLoop(timestamp: number) {
    if (!isPlayingRef.current) return
    if (!lastFrameTimeRef.current) lastFrameTimeRef.current = timestamp
    const elapsed = timestamp - lastFrameTimeRef.current
    const interval = 1000 / Math.max(1, fpsRef.current)
    if (elapsed > interval) {
      const arr = framesRef.current
      if (arr.length === 0) {
        stopPlayback()
        return
      }
      const next = (currentFrameRef.current + 1) % arr.length
      drawFrame(next)
      lastFrameTimeRef.current = timestamp - (elapsed % interval)
    }
    animationRef.current = requestAnimationFrame(playLoop)
  }

  function startPlayback() {
    if (isPlayingRef.current || framesRef.current.length === 0) return
    setIsPlaying(true)
    isPlayingRef.current = true
    lastFrameTimeRef.current = 0
    animationRef.current = requestAnimationFrame(playLoop)
  }

  function stopPlayback() {
    setIsPlaying(false)
    isPlayingRef.current = false
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }
  }

  function togglePlay() {
    if (isPlayingRef.current) stopPlayback()
    else startPlayback()
  }

  // control handlers
  const onFpsChange = (v: number) => {
    setFps(v)
    fpsRef.current = v
  }

  const onScrub = (v: number) => {
    stopPlayback()
    drawFrame(v)
  }

  if (error) {
    return (
      <div style={{ padding: 12, color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: 8 }}>
        Error: {error}
      </div>
    )
  }

  const renderLoading = () => {
    if (loading) {
      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0,0,0,0.6)',
            color: '#fff',
            zIndex: 2
          }}
        >
          Loading stream...
        </div>
      )
    }
  }

  const renderControl = () => {
    if (framesRef.current.length <= 0) return;
    return (
        <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* <button onClick={togglePlay} style={{ padding: '6px 10px' }}>
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          Uncomment and wire up if needed
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label style={{ fontSize: 12 }}>FPS</label>
            <input
              type="range"
              min={1}
              max={60}
              value={fps}
              onChange={(e) => onFpsChange(parseInt(e.target.value))}
            />
            <div style={{ minWidth: 36, textAlign: 'right' }}>{fps}</div>
          </div>

          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="range"
              min={0}
              max={Math.max(0, framesRef.current.length - 1)}
              value={currentFrameIndex}
              onChange={(e) => onScrub(parseInt(e.target.value))}
              style={{ flex: 1 }}
            />
            <div style={{ minWidth: 56, textAlign: 'right', fontSize: 12 }}>
              {currentFrameIndex + 1} / {framesRef.current.length}
            </div>
          </div>
          <div style={{ fontSize: 12, color: '#666' }}>{status}</div> */}
        </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {renderLoading()}

      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: 'auto', backgroundColor: '#000', display: framesRef.current.length ? 'block' : 'none' }}
      />
      {!framesRef.current.length && !loading && (
        <div style={{ padding: 12, color: '#666', textAlign: 'center' }}>
          {status || 'No preview available'}
        </div>
      )}
    </div>
  )
}

export default MjpegPreview

