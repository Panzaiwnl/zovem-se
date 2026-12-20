// Draws src/features/culture/maps.json from countries-50m.json of the npm package world-atlas 2.0.2
// (Natural Earth, public domain): node tools/maps/maps.mjs <countries-50m.json> <maps.json>
import { readFileSync, writeFileSync } from 'node:fs'
const [, , input, output] = process.argv
const topo = JSON.parse(readFileSync(input, 'utf8'))
const { scale: [kx, ky], translate: [tx, ty] } = topo.transform
const arcs = topo.arcs.map((arc) => { let x = 0, y = 0; return arc.map(([a, b]) => [(x += a) * kx + tx, (y += b) * ky + ty]) })
const ring = (ids) => ids.flatMap((i, n) => { const a = i < 0 ? [...arcs[~i]].reverse() : arcs[i]; return n ? a.slice(1) : a })
const polygons = (g) => (g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [])
const W = 200, H = 150
const views = {
  zagreb: { id: '191', at: [15.98, 45.81], box: [13.0, 19.9, 42.2, 46.8] },
  rio: { id: '076', at: [-43.2, -22.91], box: [-75, -33, -35, 6.5] },
  'buenos-aires': { id: '032', at: [-58.38, -34.6], box: [-74, -53, -56, -21] },
  torino: { id: '380', at: [7.69, 45.07], box: [6.3, 18.8, 36.4, 47.3] },
  london: { id: '826', at: [-0.13, 51.51], box: [-8.5, 2, 49.8, 59.5] },
  marseille: { id: '250', at: [5.37, 43.3], box: [-5, 9.7, 41.3, 51.2] },
  kyoto: { id: '392', at: [135.77, 35.01], box: [128.5, 146, 30.8, 45.8] },
}
const clip = (pts, inside, cut) => pts.flatMap((p, i) => {
  const q = pts[(i + pts.length - 1) % pts.length]
  return inside(p) ? (inside(q) ? [p] : [cut(q, p), p]) : inside(q) ? [cut(q, p)] : []
})
const M = 3
const toBox = (pts) => {
  for (const [axis, limit, sign] of [[0, -M, 1], [0, W + M, -1], [1, -M, 1], [1, H + M, -1]]) {
    pts = clip(pts, (p) => (p[axis] - limit) * sign >= 0, (a, b) => { const t = (limit - a[axis]) / (b[axis] - a[axis]); return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])] })
    if (!pts.length) return pts
  }
  return pts
}
const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y }, 0) / 2)
const out = {}
for (const [city, { id, at, box: [w, e, s, n] }] of Object.entries(views)) {
  const squeeze = Math.cos((((s + n) / 2) * Math.PI) / 180)
  const k = Math.min((W - 16) / ((e - w) * squeeze), (H - 16) / (n - s))
  const to = ([x, y]) => [W / 2 + (x - (w + e) / 2) * squeeze * k, H / 2 - (y - (s + n) / 2) * k]
  const draw = (g, smallest) => polygons(g).flatMap((poly) => poly.map((r) => {
    const degrees = ring(r)
    const lon = degrees.map((p) => p[0])
    // An island on the date line would become a stripe around the world.
    if (Math.max(...lon) - Math.min(...lon) > 180) return ''
    const raw = degrees.map(to)
    const pts = toBox(raw)
    if (pts.length < 3 || area(pts) < smallest) return ''
    const kept = []
    for (const p of pts) { const q = kept.at(-1); if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) >= 1) kept.push(p) }
    if (kept.length < 3) return ''
    let [px, py] = kept[0].map((v) => Math.round(v * 10)), d = `M${px / 10} ${py / 10}l`
    d += kept.slice(1).map((p) => { const [x, y] = p.map((v) => Math.round(v * 10)); const step = `${(x - px) / 10} ${(y - py) / 10}`; px = x; py = y; return step }).join(' ')
    return d + 'z'
  })).join('')
  const all = topo.objects.countries.geometries
  const mine = all.find((g) => g.id === id)
  const [x, y] = to(at).map((v) => Math.round(v * 10) / 10)
  out[city] = { country: draw(mine, 0.4), around: all.filter((g) => g !== mine).map((g) => draw(g, 1)).join(''), x, y }
}
writeFileSync(output, JSON.stringify(out, null, 2) + '\n')
for (const [c, m] of Object.entries(out)) console.log(c, m.country.length, m.around.length, m.x, m.y)
