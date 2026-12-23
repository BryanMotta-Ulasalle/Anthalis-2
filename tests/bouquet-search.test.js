import test from 'node:test'
import assert from 'node:assert/strict'
import { backup } from '../src/config/data.js'
import { parseSection } from '../src/utils/content.js'
import { bouquetSearchUrl, readRoute } from '../src/utils/navigation.js'
import { bouquetOptions, groupBouquets, indexBouquets, normalizeBouquetFilters } from '../src/features/bouquet-search/flowerFilters.js'

function filter(products, options) {
  return groupBouquets(products, indexBouquets(products), normalizeBouquetFilters(options))
}

test('pide todas las flores y separa las combinaciones con otras flores', () => {
  const products = [
    { id: 'exacto', flores_y_colores: 'Rosas: rosado | Lirios: blanco' },
    { id: 'sugerido', flores_y_colores: 'Rosas: rosado | Lirios: blanco | Girasoles: amarillo' },
    { id: 'incompleto', flores_y_colores: 'Rosas: rosado | Girasoles: amarillo' },
  ]
  const { exact, suggestions } = filter(products, { flowers: ['rosa', 'lirio'] })
  assert.deepEqual(exact.map(p => p.id), ['exacto'])
  assert.deepEqual(suggestions.map(p => p.id), ['sugerido'])
})

test('una rosa blanca con lirios rosados no coincide con rosas rosadas', () => {
  const products = [
    { id: 'otra-flor-rosada', flores_y_colores: 'Rosas: blanco | Lirios: rosado' },
    { id: 'rosa-rosada', flores_y_colores: 'Rosas: blancas, rosadas' },
    { id: 'sin-color', flores_y_colores: 'Rosas', descripcion: 'Envoltura rosada' },
  ]
  assert.deepEqual(filter(products, { flowers: ['rosas'], color: 'rosa' }).exact.map(p => p.id), ['rosa-rosada'])
  assert.equal(filter(products, { color: 'rosado' }).exact.length, 2)
  assert.equal(filter(products, { flowers: ['rosas'], color: 'rosado' }).suggestions.length, 0)
})

test('cada flor debe tener su propio color en coincidencias y sugerencias', () => {
  const products = [
    { id: 'exacto', flores_y_colores: 'Rosas: rosado | Lirios: blanco' },
    { id: 'sugerido', flores_y_colores: 'Rosas: rosado | Lirios: blanco | Girasoles: amarillo' },
    { id: 'colores-invertidos', flores_y_colores: 'Rosas: blanco | Lirios: rosado' },
    { id: 'color-faltante', flores_y_colores: 'Rosas: rosado | Lirios | Girasoles: amarillo' },
  ]
  const { exact, suggestions } = filter(products, {
    flowers: ['rosa', 'lirio'], flowerColors: { rosa: 'rosadas', lirio: 'blancos' },
  })
  assert.deepEqual(exact.map(p => p.id), ['exacto'])
  assert.deepEqual(suggestions.map(p => p.id), ['sugerido'])
  const anyLily = filter(products, { flowers: ['rosas', 'lirios'], flowerColors: { rosas: 'rosado' } })
  assert.deepEqual(anyLily.suggestions.map(p => p.id), ['sugerido', 'color-faltante'])
})

test('la selección inicial funciona y descarta composiciones desactualizadas o retiradas', () => {
  const greenWrapping = backup.productos.find(p => p.id === 'detalles-d5')
  const pinkWrapping = {...backup.productos.find(p => p.id === 'detalles-d1'),flores_y_colores:'Girasoles: amarillo'}
  const products = [greenWrapping, pinkWrapping]
  assert.deepEqual(bouquetOptions(indexBouquets(products)), {
    flowers: ['girasoles', 'tulipanes'], colors: ['amarillo','naranja'],
    colorsByFlower: new Map([['tulipanes', ['amarillo','naranja']], ['girasoles', ['amarillo']]]),
  })
  assert.equal(filter(products, { color: 'rosado' }).exact.length, 0)
  assert.equal(filter([{ ...pinkWrapping, flores_y_colores: '' }], { flowers: ['girasoles'] }).exact.length, 0)
  assert.equal(filter([{ ...pinkWrapping, disponible: 'NO' }], { flowers: ['girasoles'] }).exact.length, 0)
})

test('la columna opcional acepta la hoja anterior y tiene prioridad al completarla', () => {
  const {flores_y_colores,...product} = backup.productos.find(p=>p.id==='detalles-d5')
  const header = Object.keys(product).join(',')
  const row = Object.values(product).map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')
  const original = parseSection('productos', header + '\n' + row)
  const updated = parseSection('productos', header + ',flores_y_colores\n' + row + ',"Rosas: blanco, rosado | Lirios: blanco"')
  assert.equal(filter(original, { flowers: ['tulipanes'] }).exact.length, 0)
  assert.equal(filter(updated, { flowers: ['tulipanes'] }).exact.length, 0)
  assert.equal(filter(updated, { flowers: ['rosas'], color: 'rosado' }).suggestions.length, 1)
})

test('la búsqueda guarda flores, color, colección y texto en una URL recuperable', () => {
  const path = bouquetSearchUrl({ flowers: ['lirio', 'ROSAS', 'rosas'], color: 'Rosada' }, { collection: 'face-to-face', query: 'Ramo' })
  const route = readRoute({ href: 'https://anthalis.example' + path })
  assert.deepEqual(route.bouquet, { flowers: ['lirios', 'rosas'], color: 'rosado', flowerColors: {} })
  assert.equal(route.collection, 'face-to-face')
  assert.equal(route.query, 'Ramo')
  assert.equal(route.hash, '#filtros-ramos')
})

test('los colores por flor se recuperan al abrir un enlace y los enlaces anteriores siguen funcionando', () => {
  const path = bouquetSearchUrl({ flowers: ['rosas', 'lirios'], flowerColors: { rosas: 'rosado', lirios: 'blanco' } })
  assert.deepEqual(readRoute({ href: 'https://anthalis.example' + path }).bouquet, {
    flowers: ['lirios', 'rosas'], color: '', flowerColors: { lirios: 'blanco', rosas: 'rosado' },
  })
  assert.deepEqual(readRoute({ href: 'https://anthalis.example/colecciones?flor=rosas&color=rosado' }).bouquet, {
    flowers: ['rosas'], color: '', flowerColors: { rosas: 'rosado' },
  })
})
