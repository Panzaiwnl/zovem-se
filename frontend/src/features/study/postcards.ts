import amalfi from '../../assets/scenes/amalfi-tramonto.webp'
import autumn from '../../assets/scenes/inglaterra-outono.webp'
import londonBorough from '../../assets/scenes/london-borough.webp'
import londonCamden from '../../assets/scenes/london-camden.webp'
import londonTea from '../../assets/scenes/london-cha.webp'
import londonRain from '../../assets/scenes/london-chuva.webp'
import londonThames from '../../assets/scenes/london-tamisa.webp'
import londonFootball from '../../assets/scenes/london-futebol.webp'
import londonTube from '../../assets/scenes/london-metro.webp'
import londonWalk from '../../assets/scenes/london-passeio.webp'
import londonPub from '../../assets/scenes/london-pub.webp'
import dubrovnik from '../../assets/scenes/dubrovnik.webp'
import firenze from '../../assets/scenes/firenze-tramonto.webp'
import stadium from '../../assets/scenes/la-boca-estadio.webp'
import laBoca from '../../assets/scenes/la-boca-passeio.webp'
import marseilleMercado from '../../assets/scenes/marseille-mercado.webp'
import marseilleBistro from '../../assets/scenes/marseille-bistro.webp'
import marseilleCozinha from '../../assets/scenes/marseille-cozinha.webp'
import marseillePasseio from '../../assets/scenes/marseille-passeio.webp'
import marseilleFutebol from '../../assets/scenes/marseille-futebol.webp'
import marseilleCalanques from '../../assets/scenes/marseille-calanques.webp'
import marseilleDespedida from '../../assets/scenes/marseille-despedida.webp'
import milano from '../../assets/scenes/milano-duomo.webp'
import roma from '../../assets/scenes/roma-selfie.webp'
import venezia from '../../assets/scenes/venezia-gelato.webp'
import fushimi from '../../assets/scenes/kyoto-fushimi-inari.webp'
import matcha from '../../assets/scenes/kyoto-matcha.webp'
import ramen from '../../assets/scenes/toquio-ramen.webp'
import shibuya from '../../assets/scenes/toquio-shibuya.webp'
import highFive from '../../assets/scenes/zagreb-batida.webp'
import cafe from '../../assets/scenes/zagreb-cafe.webp'
import phone from '../../assets/scenes/zagreb-celular.webp'
import map from '../../assets/scenes/zagreb-mapa.webp'
import walk from '../../assets/scenes/zagreb-passeio.webp'
import selfie from '../../assets/scenes/zagreb-selfie.webp'

/**
 * Julian with Maggie around Italy, with Kat around Croatia and with Facundo in Buenos Aires and with Archie in England, with Kimiko in Tokyo and Kat with her in Kyoto, by the language
 * learned. Each one stands alone, so clothes may change from one to the next.
 */
const postcards: Record<string, string[]> = {
  it: [roma, venezia, firenze, milano, amalfi],
  hr: [walk, dubrovnik, cafe, selfie, map, highFive, phone],
  es: [laBoca, stadium],
  en: [londonWalk, londonTea, londonTube, londonBorough, londonPub, londonFootball, londonCamden, londonRain, londonThames, autumn],
  ja: [shibuya, ramen, fushimi, matcha],
  'fr-FR': [marseilleMercado, marseilleBistro, marseilleCozinha, marseillePasseio, marseilleFutebol, marseilleCalanques, marseilleDespedida],
}

/** What whoever finishes the day gets: a different one each day. Some languages have none yet. */
export function postcardOf(language: string | undefined, day: Date): string | undefined {
  const all = postcards[language ?? '']
  const days = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86_400_000
  return all?.[days % all.length]
}
