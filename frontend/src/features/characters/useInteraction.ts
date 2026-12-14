import { useEffect, useState } from 'react'
import { type Cast, type Clip, clipOf, type Cue, type InteractionState } from './interactions'

const loading = new Map<string, Promise<void>>()

/** Each image is asked for only once. One that fails is tried again later. */
export function load(image: string) {
  let promise = loading.get(image)
  if (!promise) {
    promise = new Promise<void>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve()
      img.onerror = reject
      img.src = image
    })
    promise.catch(() => loading.delete(image))
    loading.set(image, promise)
  }
  return promise
}

const longestWait = 1500

/** The state of this moment: the one of the cue and, when it ends, its rest. */
export function useInteraction(cast: Cast, { id, state, rest, ms }: Cue): InteractionState {
  const [ended, setEnded] = useState<string>()
  const { image, durationMs } = clipOf(cast, state)
  const lasts = rest === undefined ? undefined : (ms ?? durationMs)

  useEffect(() => {
    if (lasts === undefined) return
    let timer: ReturnType<typeof setTimeout> | undefined
    let started = false
    const start = () => {
      if (started) return
      started = true
      clearTimeout(timer)
      timer = setTimeout(() => setEnded(id), lasts)
    }
    // It counts from when it can be seen, but a slow network holds nothing up.
    timer = setTimeout(start, longestWait)
    load(image).then(start, start)
    return () => {
      started = true
      clearTimeout(timer)
    }
  }, [id, image, lasts])

  return ended === id && rest ? rest : state
}

export interface Drawing {
  key: string
  clip: Clip
}

/**
 * What is on the screen: the drawing that loaded last and, under it, the one
 * it takes the place of, so that one melts into the other and nothing blinks.
 */
export function useDrawings(clip: Clip, cue: string) {
  const [drawings, setDrawings] = useState<Drawing[]>([])
  // A loop goes on from one cue to the next. The others start over.
  const key = clip.loop ? clip.image : `${clip.image} ${cue}`
  useEffect(() => {
    let current = true
    load(clip.image).then(
      () => current && setDrawings((shown) => (shown.at(-1)?.key === key ? shown : [...shown.filter((d) => d.key !== key).slice(-1), { key, clip }])),
      () => {}, // whatever was there stays
    )
    return () => {
      current = false
    }
  }, [clip, key])
  return drawings
}
