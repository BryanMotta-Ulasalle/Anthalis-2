import test from 'node:test'
import assert from 'node:assert/strict'
import { backup } from '../src/config/data.js'
import { parseSection } from '../src/utils/content.js'
import { bouquetSearchUrl, readRoute } from '../src/utils/navigation.js'
import { bouquetOptions, groupBouquets, indexBouquets, normalizeBouquetFilters } from '../src/features/bouquet-search/flowerFilters.js'

function filter(products, options) {
  return groupBouquets(products, indexBouquets(products), normalizeBouquetFilters(options))
}

test('agrupa todas las flores y también devuelve coincidencias parciales', () => {
  const products = [
    { id: 'exacto', flores_y_colores: 'Rosas: rosado | Lirios: blanco' },
    { id: 'sugerido', flores_y_colores: 'Rosas: rosado | Lirios: blanco | Girasoles: amarillo' },
    { id: 'incompleto', flores_y_colores: 'Rosas: rosado | Girasoles: amarillo' },
  ]
  const { exact, suggestions } = filter(products, { flowers: ['rosa', 'lirio'] })
  assert.deepEqual(exact.map(p => p.id), ['exacto','sugerido'])
  assert.deepEqual(suggestions.map(p => p.id), ['incompleto'])
})

test('el color preferido prioriza su flor y nunca excluye los otros colores', () => {
  const products = [
    { id: 'otra-flor-rosada', flores_y_colores: 'Rosas: blanco | Lirios: rosado' },
    { id: 'rosa-rosada', flores_y_colores: 'Rosas: blancas, rosadas' },
    { id: 'sin-color', flores_y_colores: 'Rosas', descripcion: 'Envoltura rosada' },
  ]
  assert.deepEqual(filter(products, { flowers: ['rosas'], color: 'rosa' }).exact.map(p => p.id), ['rosa-rosada','otra-flor-rosada','sin-color'])
  assert.equal(filter(products, { color: 'rosado' }).exact.length, 3)
  assert.equal(filter(products, { flowers: ['rosas'], color: 'rosado' }).suggestions.length, 0)
})

test('los colores de cada flor ordenan las coincidencias sin descartar colores distintos o desconocidos', () => {
  const products = [
    { id: 'exacto', flores_y_colores: 'Rosas: rosado | Lirios: blanco' },
    { id: 'sugerido', flores_y_colores: 'Rosas: rosado | Lirios: blanco | Girasoles: amarillo' },
    { id: 'colores-invertidos', flores_y_colores: 'Rosas: blanco | Lirios: rosado' },
    { id: 'color-faltante', flores_y_colores: 'Rosas: rosado | Lirios | Girasoles: amarillo' },
  ]
  const { exact, suggestions } = filter(products, {
    flowers: ['rosa', 'lirio'], flowerColors: { rosa: 'rosadas', lirio: 'blancos' },
  })
  assert.deepEqual(exact.map(p => p.id), ['exacto','sugerido','color-faltante','colores-invertidos'])
  assert.deepEqual(suggestions, [])
  const anyLily = filter(products, { flowers: ['rosas', 'lirios'], flowerColors: { rosas: 'rosado' } })
  assert.deepEqual(anyLily.exact.map(p => p.id), ['exacto','sugerido','color-faltante','colores-invertidos'])
})

test('la selección inicial funciona y descarta composiciones desactualizadas o retiradas', () => {
  const greenWrapping = backup.productos.find(p => p.id === 'detalles-d5')
  const pinkWrapping = {...backup.productos.find(p => p.id === 'detalles-d1'),flores_y_colores:'Girasoles: amarillo'}
  const products = [greenWrapping, pinkWrapping]
  assert.deepEqual(bouquetOptions(indexBouquets(products)), {
    flowers: ['girasoles', 'tulipanes'], colors: ['amarillo','naranja'],
    colorsByFlower: new Map([['tulipanes', ['amarillo','naranja']], ['girasoles', ['amarillo']]]),
  })
  assert.equal(filter(products, { color: 'rosado' }).exact.length, 2)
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
  assert.equal(filter(updated, { flowers: ['rosas'], color: 'rosado' }).exact.length, 1)
})

test('Anturios y rosas incluye Anturios y gerberas; mayor número de flores precede al color',()=>{
  const products=[
    {id:'parcial',flores_y_colores:'Anturios: blanco | Gerberas: rosado'},
    {id:'completo',flores_y_colores:'Anturios: rojo | Rosas: rojo'},
    {id:'solo-rosas',flores_y_colores:'Rosas: blanco'},
    {id:'otra-flor',flores_y_colores:'Tulipanes: blanco'},
  ]
  const result=filter(products,{flowers:['anturios','rosas'],flowerColors:{anturios:'blanco'}})
  assert.deepEqual(result.exact.map(p=>p.id),['completo'])
  assert.deepEqual(result.suggestions.map(p=>p.id),['parcial','solo-rosas'])
  assert.deepEqual(result.alternatives,[])
})

test('si no coincide ninguna flor ofrece alternativas sin incluir ocultos ni no disponibles',()=>{
  const products=[{id:'idea',flores_y_colores:'Gerberas'}, {id:'sin-composicion'}, {id:'oculto',visible:'NO',flores_y_colores:'Rosas'}, {id:'agotado',disponible:'NO',flores_y_colores:'Anturios'}]
  const result=filter(products,{flowers:['anturios','rosas']})
  assert.deepEqual(result.exact,[])
  assert.deepEqual(result.suggestions,[])
  assert.deepEqual(result.alternatives.map(p=>p.id),['idea','sin-composicion'])
  assert.deepEqual(filter([],{flowers:['rosas']}),{exact:[],suggestions:[],alternatives:[]})
})

test('el envoltorio es una preferencia recuperable y no exige conocer el color del producto',()=>{
  const path=bouquetSearchUrl({flowers:['rosas'],wrapping:'lila',flowerColors:{rosas:'blanco'}})
  const route=readRoute({href:'https://anthalis.example'+path})
  assert.equal(route.bouquet.wrapping,'lila')
  assert.equal(route.bouquet.flowerColors.rosas,'blanco')
  assert.equal(readRoute({href:'https://anthalis.example'+bouquetSearchUrl({wrapping:'anthalis'})}).bouquet.wrapping,'anthalis')
  assert.equal(normalizeBouquetFilters({wrapping:'no-admitido'}).wrapping,undefined)
  const products=[{id:'desconocido',flores_y_colores:'Rosas'}, {id:'preferido',flores_y_colores:'Rosas',color_envoltorio:'blanco, lila'}, {id:'otro',flores_y_colores:'Rosas',color_envoltorio:'negro'}]
  assert.deepEqual(filter(products,{flowers:['rosas'],wrapping:'lila'}).exact.map(p=>p.id),['preferido','desconocido','otro'])
  const unranked=groupBouquets(products,indexBouquets(products),normalizeBouquetFilters({wrapping:'lila'}),{rank:false})
  assert.deepEqual(unranked.exact.map(p=>p.id),['desconocido','preferido','otro'])
})

test('las coincidencias parciales se ordenan por cantidad de flores antes que preferencias de color',()=>{
  const products=[{id:'una',flores_y_colores:'Rosas: blanco'}, {id:'dos',flores_y_colores:'Rosas: rojo | Lirios: rojo'}]
  const result=filter(products,{flowers:['rosas','lirios','anturios'],flowerColors:{rosas:'blanco'}})
  assert.deepEqual(result.suggestions.map(p=>p.id),['dos','una'])
})

test('la columna opcional color_envoltorio es compatible con la hoja actual',()=>{
  const row={...backup.productos[0],color_envoltorio:'negro, rosado'}
  const csv=Object.keys(row).join(',')+'\n'+Object.values(row).map(value=>'"'+String(value).replaceAll('"','""')+'"').join(',')
  assert.equal(parseSection('productos',csv)[0].color_envoltorio,'negro, rosado')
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
