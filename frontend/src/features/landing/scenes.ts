import caffe from '../../assets/scenes/torino-caffe.webp'
import piazzaCastello from '../../assets/scenes/torino-piazza-castello.webp'
import strettaDiMano from '../../assets/scenes/torino-stretta-di-mano.webp'
import cafe from '../../assets/scenes/zagreb-cafe.webp'
import meeting from '../../assets/scenes/zagreb-encontro.webp'
import walk from '../../assets/scenes/zagreb-passeio.webp'

/** Three drawings of each season of the story. The others show the two over their city. */
export const scenesOf: Record<string, { images: string[]; wide?: boolean }> = {
  croatia: { images: [meeting, walk, cafe], wide: true },
  'torino-maggie': { images: [piazzaCastello, strettaDiMano, caffe] },
}
