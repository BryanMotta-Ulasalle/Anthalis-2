import { backup } from '../../config/data.js'
import compositions from '../../config/flower-compositions.json' with {type:'json'}

const originalProducts = new Map(backup.productos.map(product => [product.id, product]))
const collator = new Intl.Collator('es', { sensitivity: 'base' })
const flowerNames = {
  rosa: 'rosas', lirio: 'lirios', girasol: 'girasoles', tulipan: 'tulipanes',
  gerbera: 'gerberas', astromelia: 'astromelias', clavel: 'claveles',
  hortensia: 'hortensias', margarita: 'margaritas', orquidea: 'orquideas', peonia: 'peonias',
  anturio: 'anturios',
}
const colorNames = {
  rosa: 'rosado', rosada: 'rosado', rosadas: 'rosado', rosados: 'rosado',
  roja: 'rojo', rojas: 'rojo', rojos: 'rojo', blanca: 'blanco', blancas: 'blanco', blancos: 'blanco',
  amarilla: 'amarillo', amarillas: 'amarillo', amarillos: 'amarillo', azules: 'azul',
  morada: 'morado', moradas: 'morado', morados: 'morado', naranjas: 'naranja',
}
const labelNames = { orquideas: 'Orquídeas', peonias: 'Peonías' }

function keyFor(value) {
  const key = String(value ?? '').trim().toLowerCase().normalize('NFD')
    .replace(/\p{M}/gu, '').replace(/\s+/g, '-')
  return key.length <= 40 && /^[a-z]+(?:-[a-z]+)*$/.test(key) ? key : ''
}

function flowerKey(value) {
  const key = keyFor(value)
  return Object.hasOwn(flowerNames, key) ? flowerNames[key] : key
}

function colorKey(value) {
  const key = keyFor(value)
  return Object.hasOwn(colorNames, key) ? colorNames[key] : key
}

export function filterLabel(key) {
  return Object.hasOwn(labelNames, key) ? labelNames[key] : key.charAt(0).toUpperCase() + key.slice(1).replaceAll('-', ' ')
}

export function normalizeBouquetFilters({ flowers = [], color = '', flowerColors = {} } = {}) {
  const selected = [...new Set(flowers.map(flowerKey).filter(Boolean))].sort(collator.compare)
  const shades = new Map(Object.entries(flowerColors).map(([flower, shade]) => [flowerKey(flower), colorKey(shade)]))
  let sharedColor = colorKey(color)
  if (selected.length === 1 && sharedColor) {
    const [flower] = selected
    if (!shades.get(flower)) shades.set(flower, sharedColor)
    sharedColor = ''
  }
  return {
    flowers: selected,
    color: sharedColor,
    flowerColors: Object.fromEntries(selected.filter(flower => shades.get(flower)).map(flower => [flower, shades.get(flower)])),
  }
}

export const hasBouquetFilters = ({ flowers, color }) => flowers.length > 0 || Boolean(color)
export const colorForFlower = ({ flowerColors = {} }, flower) => Object.hasOwn(flowerColors, flower) ? flowerColors[flower] : ''

export function bouquetFilterSummary(filters) {
  const labels = filters.flowers.map(flower => {
    const color = colorForFlower(filters, flower)
    return color ? `${filterLabel(flower)} (${filterLabel(color).toLowerCase()})` : filterLabel(flower)
  })
  if (filters.color) labels.push(filterLabel(filters.color))
  return labels.join(' · ')
}

function productComposition(product) {
  const configured = product.flores_y_colores?.trim()
  const original = originalProducts.get(product.id)
  const matchesOriginal = original && product.descripcion === original.descripcion && product.imagen === original.imagen
  // La clasificación local solo corresponde a las descripciones e imágenes iniciales.
  const source = configured || (matchesOriginal ? compositions[product.id] : '') || ''
  const composition = new Map()
  for (const part of source.split('|')) {
    const [name, colors = ''] = part.split(':', 2)
    const flower = flowerKey(name)
    if (!flower) continue
    const values = composition.get(flower) || new Set()
    for (const key of colors.split(',').map(colorKey).filter(Boolean)) values.add(key)
    composition.set(flower, values)
  }
  return composition
}

export function indexBouquets(products) {
  return new Map(products
    .filter(product => product.visible !== 'NO' && product.disponible !== 'NO')
    .map(product => [product.id, productComposition(product)]))
}

export function bouquetOptions(index) {
  const colors = new Set()
  const colorsByFlower = new Map()
  for (const composition of index.values()) {
    for (const [flower, shades] of composition) {
      const available = colorsByFlower.get(flower) || new Set()
      colorsByFlower.set(flower, available)
      for (const shade of shades) {
        available.add(shade)
        colors.add(shade)
      }
    }
  }
  return {
    flowers: [...colorsByFlower.keys()].sort(collator.compare),
    colors: [...colors].sort(collator.compare),
    colorsByFlower: new Map([...colorsByFlower].map(([flower, shades]) => [flower, [...shades].sort(collator.compare)])),
  }
}

export function groupBouquets(products, index, filters) {
  const { flowers, color } = filters
  const exact = []
  const suggestions = []
  for (const product of products) {
    const composition = index.get(product.id)
    if (!composition?.size) continue
    const matchesFlowers = flowers.every(flower => {
      const shades = composition.get(flower)
      const shade = colorForFlower(filters, flower)
      return shades && (!shade || shades.has(shade))
    })
    if (!matchesFlowers) continue
    const selectedFlowers = flowers.length ? flowers : [...composition.keys()]
    if (color && !selectedFlowers.some(flower => composition.get(flower).has(color))) continue
    const hasAdditionalFlowers = flowers.length > 0 && composition.size > flowers.length
    if (hasAdditionalFlowers) suggestions.push(product)
    else exact.push(product)
  }
  return { exact, suggestions }
}
