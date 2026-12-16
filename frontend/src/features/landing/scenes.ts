import stadium from '../../assets/scenes/la-boca-estadio.webp'
import laBoca from '../../assets/scenes/la-boca-passeio.webp'
import autumn from '../../assets/scenes/inglaterra-outono.webp'
import londonWalk from '../../assets/scenes/london-passeio.webp'
import fushimi from '../../assets/scenes/kyoto-fushimi-inari.webp'
import matcha from '../../assets/scenes/kyoto-matcha.webp'
import ramen from '../../assets/scenes/toquio-ramen.webp'
import shibuya from '../../assets/scenes/toquio-shibuya.webp'
import caffe from '../../assets/scenes/torino-caffe.webp'
import piazzaCastello from '../../assets/scenes/torino-piazza-castello.webp'
import strettaDiMano from '../../assets/scenes/torino-stretta-di-mano.webp'
import cafe from '../../assets/scenes/zagreb-cafe.webp'
import meeting from '../../assets/scenes/zagreb-encontro.webp'
import walk from '../../assets/scenes/zagreb-passeio.webp'

/** Up to three drawings of each season of the story. The others show the two over their city. */
export const scenesOf: Record<string, { images: string[]; wide?: boolean }> = {
  croatia: { images: [meeting, walk, cafe], wide: true },
  'torino-maggie': { images: [piazzaCastello, strettaDiMano, caffe] },
  'buenos-aires': { images: [laBoca, stadium] },
  london: { images: [londonWalk, autumn] },
  japao: { images: [shibuya, ramen] },
  kyoto: { images: [fushimi, matcha] },
}
