import { type ChangeEvent, type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { errorText } from '../../i18n'
import { useRemovePhoto, useSavePhoto } from '../auth/useAuth'
import { useTexts } from '../courses/CourseProvider'
import { type Crop, maxPhotoBytes, maxZoom, move, photoTypes, shrink, squareOf } from './photo'
import styles from './Profile.module.css'

/** Chooses, frames and removes the photo. Each is saved at once, apart from the rest of the profile. */
export function PhotoPicker({ hasPhoto }: { hasPhoto: boolean }) {
  const t = useTexts()
  const p = t.profile.photo
  const input = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState<string>()
  const [problem, setProblem] = useState('')
  const save = useSavePhoto()
  const remove = useRemovePhoto()
  useEffect(() => {
    if (url) return () => URL.revokeObjectURL(url)
  }, [url])

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const tooBig = file.size > maxPhotoBytes
    save.reset()
    remove.reset()
    setProblem(tooBig ? p.tooBig : '')
    setUrl(tooBig ? undefined : URL.createObjectURL(file))
    // The same file can be chosen again.
    event.target.value = ''
  }

  function cannotOpen() {
    setUrl(undefined)
    setProblem(p.cannotOpen)
  }

  return (
    <div className={styles.photo}>
      <input ref={input} type="file" accept={photoTypes} onChange={choose} aria-label={p.choose} hidden />
      {url ? (
        <Framing
          key={url}
          url={url}
          isSaving={save.isPending}
          onBroken={cannotOpen}
          onCancel={() => {
            save.reset()
            setUrl(undefined)
          }}
          onDone={(photo) => save.mutate(photo, { onSuccess: () => setUrl(undefined) })}
        />
      ) : (
        <div className={styles.actions}>
          <Button variant="quiet" onClick={() => input.current?.click()}>
            {hasPhoto ? p.change : p.choose}
          </Button>
          {hasPhoto && (
            <Button variant="quiet" disabled={remove.isPending} onClick={() => remove.mutate()}>
              {p.remove}
            </Button>
          )}
        </div>
      )}
      <p role="alert" className={styles.error}>
        {problem || errorText(t, save.error ?? remove.error)}
      </p>
    </div>
  )
}

const steps: Record<string, [number, number]> = {
  ArrowLeft: [-0.05, 0],
  ArrowRight: [0.05, 0],
  ArrowUp: [0, -0.05],
  ArrowDown: [0, 0.05],
}

interface FramingProps {
  url: string
  isSaving: boolean
  onBroken: () => void
  onCancel: () => void
  onDone: (photo: Blob) => void
}

function Framing({ url, isSaving, onBroken, onCancel, onDone }: FramingProps) {
  const t = useTexts()
  const p = t.profile.photo
  const picture = useRef<HTMLImageElement>(null)
  const last = useRef<{ x: number; y: number }>(undefined)
  const [size, setSize] = useState<{ width: number; height: number }>()
  const [crop, setCrop] = useState<Crop>({ x: 0.5, y: 0.5, zoom: 1 })
  const square = size && squareOf(size, crop)
  const percent = (pixels: number) => `${square ? (100 * pixels) / square.side : 0}%`

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (!last.current || !size) return
    const width = event.currentTarget.clientWidth
    if (width <= 0) return
    // The picture follows the finger, so the square goes the other way.
    const dx = (last.current.x - event.clientX) / width
    const dy = (last.current.y - event.clientY) / width
    last.current = { x: event.clientX, y: event.clientY }
    setCrop((now) => move(size, now, dx, dy))
  }

  function nudge(event: KeyboardEvent) {
    const step = steps[event.key]
    if (!step || !size) return
    event.preventDefault()
    setCrop((now) => move(size, now, ...step))
  }

  return (
    <div className={styles.framing}>
      <p>{p.help}</p>
      <div
        className={styles.frame}
        role="group"
        aria-label={p.frame}
        tabIndex={0}
        onKeyDown={nudge}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          last.current = { x: event.clientX, y: event.clientY }
        }}
        onPointerMove={drag}
        onPointerUp={() => {
          last.current = undefined
        }}
        onPointerCancel={() => {
          last.current = undefined
        }}
      >
        <img
          ref={picture}
          src={url}
          alt=""
          draggable={false}
          onError={onBroken}
          onLoad={({ currentTarget: img }) => {
            if (img.naturalWidth < 1 || img.naturalHeight < 1) {
              onBroken()
              return
            }
            setSize({ width: img.naturalWidth, height: img.naturalHeight })
          }}
          style={
            size && square
              ? { width: percent(size.width), height: percent(size.height), left: percent(-square.left), top: percent(-square.top) }
              : { opacity: 0 }
          }
        />
      </div>
      <label className={styles.zoom}>
        {p.zoom}
        <input
          type="range"
          min={1}
          max={maxZoom}
          step={0.05}
          value={crop.zoom}
          onChange={(event) => setCrop({ ...crop, zoom: Number(event.target.value) })}
        />
      </label>
      <div className={styles.actions}>
        <Button disabled={!size || isSaving} aria-busy={isSaving || undefined} onClick={() => picture.current && shrink(picture.current, crop).then(onDone, onBroken)}>
          {isSaving ? t.loading : p.save}
        </Button>
        <Button variant="quiet" disabled={isSaving} onClick={onCancel}>
          {p.cancel}
        </Button>
      </div>
    </div>
  )
}
