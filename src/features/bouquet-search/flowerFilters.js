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
export const preferenceColors = ['blanco','rosado','rojo','amarillo','naranja','lila','morado','azul','verde','beige']
export const wrappingColors = {negro:'#252220', blanco:'#ffffff', rosado:'#e8b6c8', rojo:'#aa2138', beige:'#d7c3a1', lila:'#bca6d0'}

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

export function normalizeBouquetFilters({ flowers = [], color = '', flowerColors = {}, wrapping = '' } = {}) {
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
    ...((Object.hasOwn(wrappingColors,wrapping)||wrapping==='anthalis') ? {wrapping} : {}),
  }
}

export const hasBouquetFilters = ({ flowers, color, wrapping }) => flowers.length > 0 || Boolean(color) || Boolean(wrapping)
export const colorForFlower = ({ flowerColors = {} }, flower) => Object.hasOwn(flowerColors, flower) ? flowerColors[flower] : ''

export function bouquetFilterSummary(filters) {
  const labels = filters.flowers.map(flower => {
    const color = colorForFlower(filters, flower)
    return color ? `${filterLabel(flower)} (${filterLabel(color).toLowerCase()})` : filterLabel(flower)
  })
  if (filters.color) labels.push(filterLabel(filters.color))
  if (filters.wrapping) labels.push(filters.wrapping==='anthalis' ? 'Envoltorio a elección de Anthalis' : 'Envoltorio: '+filterLabel(filters.wrapping).toLowerCase())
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

export function groupBouquets(products, index, filters, {rank = true} = {}) {
  const { flowers, color } = filters
  const exact = []
  const suggestions = []
  const alternatives = []
  const scores = new Map()
  for (const product of products) {
    const composition = index.get(product.id)
    // El índice también delimita la visibilidad y disponibilidad: nunca se relajan.
    if (!composition || product.visible === 'NO' || product.disponible === 'NO') continue
    const matched = flowers.filter(flower => composition.has(flower))
    const preferredColors = matched.filter(flower => {
      const shade = colorForFlower(filters,flower)
      return shade && composition.get(flower).has(shade)
    }).length
    const sharedColor = color && [...composition.values()].some(shades => shades.has(color)) ? 1 : 0
    const wrappingMatch = filters.wrapping && filters.wrapping !== 'anthalis'
      && String(product.color_envoltorio ?? '').split(/[,|]/).some(shade => colorKey(shade) === filters.wrapping) ? 1 : 0
    scores.set(product.id,[matched.length,preferredColors,sharedColor,wrappingMatch])
    if (!flowers.length || matched.length === flowers.length) exact.push(product)
    else if (matched.length) suggestions.push(product)
    else alternatives.push(product)
  }
  const byPreference = (a,b) => {
    const x=scores.get(a.id), y=scores.get(b.id)
    for(let i=0;i<x.length;i++) if(x[i]!==y[i]) return y[i]-x[i]
    return 0
  }
  if (rank) { exact.sort(byPreference); suggestions.sort(byPreference); alternatives.sort(byPreference) }
  // Las alternativas sin flores coincidentes solo aparecen si no hubo ninguna coincidencia.
  return { exact, suggestions, alternatives:exact.length || suggestions.length ? [] : alternatives }
}

export const recommendationLabels = {
  exact: 'Coincidencia exacta',
  similar: 'Búsqueda similar',
  minimal: 'Coincidencia mínima',
  alternative: 'Otra opción',
}

export function recommendBouquets(products, index, filters) {
  const groups = groupBouquets(products,index,filters)
  const recommendations = [...groups.exact,...groups.suggestions,...groups.alternatives].map(product => {
    const composition=index.get(product.id)
    const matched=filters.flowers.filter(flower=>composition.has(flower)).length
    const allFlowers=matched===filters.flowers.length
    const flowerColorsMatch=filters.flowers.every(flower=>{
      const shade=colorForFlower(filters,flower)
      return !shade || composition.get(flower)?.has(shade)
    })
    const sharedColorMatches=!filters.color || [...composition.values()].some(shades=>shades.has(filters.color))
    const wrappingMatches=!filters.wrapping || filters.wrapping==='anthalis'
      || String(product.color_envoltorio ?? '').split(/[,|]/).some(shade=>colorKey(shade)===filters.wrapping)
    const kind=allFlowers
      ? flowerColorsMatch && sharedColorMatches && wrappingMatches ? 'exact' : 'similar'
      : matched ? 'minimal' : 'alternative'
    return {product,kind,matched,total:filters.flowers.length,label:recommendationLabels[kind]}
  })
  const priority={exact:0,similar:1,minimal:2,alternative:3}
  return recommendations.sort((a,b)=>priority[a.kind]-priority[b.kind] || b.matched-a.matched)
}
