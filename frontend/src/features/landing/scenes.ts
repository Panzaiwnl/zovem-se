import stadium from '../../assets/scenes/la-boca-estadio.webp'
import laBoca from '../../assets/scenes/la-boca-passeio.webp'
import autumn from '../../assets/scenes/inglaterra-outono.webp'
import londonWalk from '../../assets/scenes/london-passeio.webp'
import fushimi from '../../assets/scenes/kyoto-fushimi-inari.webp'
import matcha from '../../assets/scenes/kyoto-matcha.webp'
import ramen from '../../assets/scenes/toquio-ramen.webp'
import shibuya from '../../assets/scenes/toquio-shibuya.webp'
import vieuxPort from '../../assets/scenes/marseille-encontro.webp'
import kitchen from '../../assets/scenes/marseille-cozinha.webp'
import calanques from '../../assets/scenes/marseille-calanques.webp'
import caffe from '../../assets/scenes/torino-caffe.webp'
import piazzaCastello from '../../assets/scenes/torino-piazza-castello.webp'
import strettaDiMano from '../../assets/scenes/torino-stretta-di-mano.webp'
import urca from '../../assets/scenes/rio-futuro.webp'
import lapa from '../../assets/scenes/rio-gostar.webp'
import copacabana from '../../assets/scenes/rio-verbos.webp'
import cafe from '../../assets/scenes/zagreb-acusativo.webp'
import sunset from '../../assets/scenes/zagreb-futuro.webp'
import square from '../../assets/scenes/zagreb-lugar.webp'

/** Up to three drawings of each season of the story. */
export const scenesOf: Record<string, { images: string[]; wide?: boolean }> = {
  croatia: { images: [cafe, square, sunset], wide: true },
  rio: { images: [copacabana, lapa, urca], wide: true },
  'torino-maggie': { images: [piazzaCastello, strettaDiMano, caffe] },
  'buenos-aires': { images: [laBoca, stadium] },
  london: { images: [londonWalk, autumn] },
  japao: { images: [shibuya, ramen] },
  'kimiko-pt': { images: [shibuya, ramen] },
  marseille: { images: [vieuxPort, kitchen, calanques], wide: true },
  kyoto: { images: [fushimi, matcha] },
}
