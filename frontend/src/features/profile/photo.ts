/** The largest file a person may choose. What is sent is much smaller. */
export const maxPhotoBytes = 10 * 1024 * 1024

/**
 * The formats every browser opens. Asking only for them also makes iPhones
 * turn their own format into one of these.
 */
export const photoTypes = 'image/jpeg,image/png,image/webp'

/** Width and height of the photo that is sent. */
const photoSide = 256

export const maxZoom = 4

/** Which square of the picture is kept: its centre, from 0 to 1, and how close. */
export interface Crop {
  x: number
  y: number
  zoom: number
}

interface Size {
  width: number
  height: number
}

/** The square to keep, in pixels of the picture, always inside it. */
export function squareOf({ width, height }: Size, { x, y, zoom }: Crop) {
  const side = Math.min(width, height) / zoom
  const inside = (centre: number, length: number) => Math.min(Math.max(centre * length - side / 2, 0), length - side)
  return { left: inside(x, width), top: inside(y, height), side }
}

/** Moves the crop by a part of the circle: 1 is its whole width. Never past the border. */
export function move(size: Size, crop: Crop, dx: number, dy: number): Crop {
  const { left, top, side } = squareOf(size, crop)
  const x = (left + side / 2 + dx * side) / size.width
  const y = (top + side / 2 + dy * side) / size.height
  const moved = squareOf(size, { ...crop, x, y })
  return { zoom: crop.zoom, x: (moved.left + side / 2) / size.width, y: (moved.top + side / 2) / size.height }
}

/** Draws the chosen square, small. Nothing else of the file comes along. */
export function shrink(picture: HTMLImageElement, crop: Crop): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = photoSide
  canvas.height = photoSide
  const context = canvas.getContext('2d')
  const { left, top, side } = squareOf({ width: picture.naturalWidth, height: picture.naturalHeight }, crop)
  return new Promise((resolve, reject) => {
    if (!context) return reject(new Error('no canvas'))
    // JPEG has no transparency, and would show it in black.
    context.fillStyle = '#fff'
    context.fillRect(0, 0, photoSide, photoSide)
    context.imageSmoothingQuality = 'high'
    context.drawImage(picture, left, top, side, side, 0, 0, photoSide, photoSide)
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('no photo'))), 'image/jpeg', 0.85)
  })
}
