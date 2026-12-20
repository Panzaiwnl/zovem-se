export type City = 'zagreb' | 'rio' | 'buenos-aires' | 'torino' | 'london' | 'kyoto' | 'marseille'

/** Where the language of a course is spoken the way we teach it. */
export function cityOf(language: string | undefined): City {
  if (language?.startsWith('pt')) return 'rio'
  if (language?.startsWith('es')) return 'buenos-aires'
  if (language?.startsWith('it')) return 'torino'
  if (language?.startsWith('en')) return 'london'
  if (language?.startsWith('ja')) return 'kyoto'
  if (language?.startsWith('fr')) return 'marseille'
  return 'zagreb'
}

/** Who took the photos behind the pages. Their licenses ask for the credit. */
export const cityPhotos = [
  {
    place: 'Rio de Janeiro',
    author: 'Wilfredo Rodríguez',
    license: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:Rio_de_Janeiro_skyline_and_Sugarloaf_Mountain_at_sunset,_Brazil_2.jpg',
  },
  {
    place: 'Zagreb',
    author: 'Nikolai Karaneschev',
    license: 'CC BY 3.0',
    source:
      'https://commons.wikimedia.org/wiki/File:Zagreb_2015_-_Zagreba%C4%8Dka_katedrala_-_pogled_s_Gornjeg_Grada_(Zagreb_Cathedral_-_view_from_Upper_Town)_-_panoramio.jpg',
  },
  {
    place: 'Buenos Aires',
    author: 'Enrico Fantoni, Gobierno de la Ciudad de Buenos Aires',
    license: 'CC BY 2.5 AR',
    source: 'https://commons.wikimedia.org/wiki/File:20181210_OBELISCO_VISTA_IMG_6525.jpg',
  },
  {
    place: 'Torino',
    author: 'Abbrey82',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Mole_Antonelliana_di_sera.jpg',
  },
  {
    place: 'London',
    author: 'Diliff',
    license: 'CC BY-SA 2.5',
    source: 'https://commons.wikimedia.org/wiki/File:Palace_of_Westminster,_London_-_Feb_2007.jpg',
  },
  {
    place: 'Kyoto',
    author: 'New Japan',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Kiyomizu-dera_in_Kyoto.jpg',
  },
  {
    place: 'Marseille',
    author: 'Chensiyuan',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:1_marseille_vieux_port_pano.jpg',
  },
]
