# Imagens das histórias novas

São 16 cenas, uma para abrir cada episódio: 8 em Zagreb (`pt-hr`) e 8 no Rio (`hr-pt`). Todas já foram geradas e estão em `frontend/src/assets/scenes`. Os prompts ficam aqui para refazer uma ou criar outras no mesmo estilo.

## Como usar

1. Anexe como referência `frontend/src/assets/scenes/zagreb-encontro.webp` e `zagreb-cafe.webp`. Elas definem o rosto, a roupa e o estilo.
2. Cole o **prompt base** e, no lugar de `[SCENE]`, o texto de uma cena.
3. Gere uma cena por vez, em 16:9. O tamanho usado no site é 1472 × 828.
4. Salve com o nome indicado, converta para WebP em `frontend/src/assets/scenes` e ligue ao campo `picture` do episódio.

Confira antes de aceitar: mãos com cinco dedos, roupa igual à referência, nenhum texto escrito na imagem e rostos fora das bordas, porque o celular mostra a cena menor.

## Prompt base

```text
Use the attached images as strict reference for the two main characters and for the art style. Keep their faces, hair, body proportions and clothes exactly the same.

STYLE: polished 3D-cartoon illustration, like a modern animated feature film, with clean dark outlines, big expressive eyes, rich saturated colors, warm cinematic light, detailed but slightly soft background.

JULIAN: young Brazilian man, light brown skin, messy black wavy hair, brown eyes, thick eyebrows. Teal hoodie with orange organic shapes, black backpack, black watch, green-yellow-blue bracelets.

KAT: young Croatian woman, fair freckled skin, blue eyes, very long wavy brown hair half up in a loose bun, silver hoop earrings, silver necklaces. Cream sweater with red-and-white checkered patches on the sleeves and a small checkered crest on the chest, black trousers with a round-buckle belt, small black crossbody bag.

They are friends. Their body language is friendly and playful, never romantic.

SCENE: [SCENE]

COMPOSITION: 16:9 horizontal, both characters from the waist up unless the scene says otherwise, faces in the central area and away from the edges, the place easy to recognise behind them.

AVOID: any written text, letters, numbers, logos, watermarks, speech bubbles, extra fingers, different clothes, photorealism.
```

## Zagreb

### 1. Quem faz o quê → `zagreb-verbos`

```text
A sunny morning in Zrinjevac park in Zagreb, tall plane trees, the white music pavilion and a fountain behind. Julian and Kat sit on a park bench with an open notebook between them. In front of them, a cheerful Brazilian couple in their sixties with sun hats hold a map upside down. Everybody has just burst out laughing.
```

### 2. A mesa está esperando → `zagreb-acusativo`

```text
A lively cafe terrace on a pedestrian street in central Zagreb, late afternoon. Kat sits at a round table with two empty chairs beside her, waving at someone arriving. Julian holds a glass of water and points with excitement at a blue tram passing at the end of the street. On the table: a black coffee, a beer and a glass of water.
```

### 3. Cinema debaixo das árvores → `zagreb-dativo`

```text
Night at an open-air cinema in the Tuskanac forest in Zagreb, string lights between tall trees, the glow of a big screen on everyone's faces (the screen itself is out of frame). Julian stumbles on a picnic blanket, balancing three buckets of popcorn in his arms, popcorn flying. Kat sits on the blanket laughing. Next to her, her brother Luka, a young man with short brown hair and a plain navy t-shirt, fans himself with a folded sheet.
```

### 4. Indo ou já lá? → `zagreb-lugar`

```text
Ban Jelacic Square in Zagreb in bright daylight, with the equestrian statue and a blue tram. Kat stands under the tall street clock where everyone meets, phone to her ear, one hand up as if asking "where are you?". A few meters behind her, Julian steps off the tram, phone to his ear, and has just spotted her with a big smile.
```

### 5. A cozinha vazia → `zagreb-genitivo`

```text
A small, cozy kitchen in an old Zagreb apartment on a Sunday morning, soft light from the window, red-tiled roofs outside. Kat, hair a little messier than usual, stares in horror at an open and completely empty cupboard, holding an empty coffee jar upside down. Julian leans on the counter with a glass of water, trying not to laugh.
```

### 6. Um doce em Samobor → `zagreb-instrumental`

```text
The main square of Samobor, a small Croatian town with pastel baroque houses, a little stream with a wooden footbridge and green hills behind. Julian and Kat sit at an outdoor cafe table. In front of Julian, two tall square slices of cream custard cake dusted with powdered sugar and a cheese sandwich. In front of Kat, a coffee with milk and one slice. Julian has powdered sugar on his nose and Kat points at it, laughing.
```

### 7. O trem que foi embora → `zagreb-passado`

```text
Golden hour on the shore of Jarun lake in Zagreb, calm water, trees and a few rowers far away. Julian and Kat sit on the grass. Kat tells a story with both arms open, imitating a train leaving. Julian listens with his mouth open, hands on his head, shocked and amused.
```

### 8. O que vem depois → `zagreb-futuro`

```text
Sunset from the Strossmayer promenade in Zagreb's Upper Town, red roofs and the twin spires of the cathedral below, city lights starting to turn on, chestnut trees and old lamps. Julian and Kat lean on the stone railing side by side, looking at the view. Julian points to the horizon. The mood is hopeful and a little nostalgic.
```

## Rio

Nas cenas do Rio, a Kat e o Julian usam a mesma roupa, com as mangas arregaçadas.

### 1. Tko što govori → `rio-verbos`

```text
Morning on the Copacabana promenade in Rio de Janeiro, with the black-and-white wave-pattern sidewalk, palm trees and the beach. Both have their sleeves rolled up. Kat holds a green coconut with a straw and talks happily to a tanned couple in their fifties sitting on a bench, delighted to have met people from her country. Julian watches, surprised, with another coconut. A smiling coconut seller stands by her cart.
```

### 2. Uvijek ili samo danas? → `rio-ser-estar`

```text
Late afternoon on the Arpoador rock in Rio de Janeiro, a crowded Ipanema beach and the Dois Irmaos mountain behind. Both have their sleeves rolled up. Kat sits on the rock, exhausted but happy, wiping her forehead with her hand. Julian stands beside her, phone to his ear, with a worried face.
```

### 3. Kofer je ženskog roda → `rio-artigos`

```text
A charming cafe in the hillside neighborhood of Santa Teresa in Rio, colorful old houses and a yellow tram outside the window. The table is covered with small blank sticky notes, blue and red, stuck on a coffee cup, a glass of water, a cold draft beer and a napkin holder. Julian sticks a blue note on the beer, concentrated. Kat holds a red note and looks at three suitcases by the door, one black, one blue and one brown, puzzled.
```

### 4. Sviđa mi se samba → `rio-gostar`

```text
Friday night under the white Lapa Arches in Rio, warm lights, people dancing samba in the street, musicians with a tambourine and a small guitar. Kat dances with joy, arms up. Beside her, the singer Bia, a Black Brazilian woman with big curly hair and a yellow dress, shows the steps. Julian tries to follow, stiff and clumsy, laughing at himself.
```

### 5. Gdje si? No, na, do, da → `rio-contracoes`

```text
A bright street in downtown Rio de Janeiro with old colorful buildings. Kat, sleeves rolled up, stands on a street corner in front of a small grocery shop, phone to her ear, proud, carrying a bag with water bottles. A yellow-and-blue city bus passes behind her. In the upper right corner, in a round inset picture, Julian lies on a beach chair in the sun, phone to his ear.
```

### 6. Meni, tebi, sa mnom → `rio-pronomes`

```text
The Sunday street fair in Ipanema, Rio, with white tents, paintings, colorful fabrics and handmade bags. Kat is overloaded with gift bags on both arms and a straw hat about to fall off her head, looking hopefully at a small wrapped gift with a bow that Julian offers her with a friendly grin.
```

### 7. Što si radila jučer? → `rio-passado`

```text
The historic Confeitaria Colombo in Rio de Janeiro, huge carved wooden mirrors, a stained-glass ceiling, marble tables. Julian and Kat have breakfast with coffee, cheese bread and pastries. Kat, her nose a little sunburned, tells last night's adventure, pretending to run after a bus. Julian laughs, almost spilling his coffee.
```

### 8. Što ćeš sutra? → `rio-futuro`

```text
Sunset on the low sea wall of Urca in Rio de Janeiro, with Sugarloaf Mountain, small boats on the bay and dark rain clouds breaking apart to let golden light through. Kat and Julian sit on the wall. Two friends arrive running: Bia, a Black Brazilian woman with big curly hair and a yellow dress, with bags of food, and Beto, a tall young man with a short beard and a green shirt, with a guitar. Everybody smiles. A warm farewell mood.
```
