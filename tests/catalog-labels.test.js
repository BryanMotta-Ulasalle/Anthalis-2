import test from 'node:test'
import assert from 'node:assert/strict'
import {backup} from '../src/config/data.js'
import {prepareCatalog,productLabels} from '../src/features/catalog/catalogModel.js'
import {parseSection} from '../src/utils/content.js'
import {readRoute,collectionUrl,bouquetSearchUrl} from '../src/utils/navigation.js'

test('agrupa las seis colecciones sin perder productos, IDs, precios ni mutar la fuente',()=>{
  const ids=['detalles','sorpresa-premium','princesa','princesa-premium','reyna','reyna-premium']
  const categories=backup.categorias.filter(category=>ids.includes(category.id))
  const original=structuredClone(backup)
  const model=prepareCatalog(categories,backup.productos)
  assert.deepEqual(model.categories.map(category=>category.id).sort(),['detalles','princesa','reyna'])
  assert.deepEqual(model.categories.map(category=>model.products.filter(product=>product.categoria===category.id).length),[13,6,15])
  assert.equal(model.products.length,34)
  assert.equal(new Set(model.products.map(product=>product.id)).size,34)
  for(const product of model.products) {
    const source=backup.productos.find(row=>row.id===product.id)
    assert.equal(product.precio,source.precio)
    assert.equal(product.imagen,source.imagen)
    if(source.categoria.endsWith('-premium')) assert.equal(product.premium,'SI')
  }
  assert.deepEqual(backup,original)
})

test('no reactiva categorías ni productos ocultos y conserva las demás colecciones',()=>{
  const categories=backup.categorias.map(category=>({...category,visible:category.id==='princesa'?'NO':'SI'}))
  const products=backup.productos.map(product=>({...product,visible:product.id==='detalles-d1'?'NO':'SI'}))
  const model=prepareCatalog(categories,products)
  assert(!model.products.some(product=>product.categoria==='princesa'||product.id==='detalles-d1'))
  assert(model.categories.some(category=>category.id==='suspiros'))
  const hiddenSource=prepareCatalog(backup.categorias.map(category=>({...category,visible:category.id==='reyna-premium'?'NO':'SI'})),backup.productos)
  assert(!hiddenSource.products.some(product=>product.id.startsWith('reyna-ri')))
})

test('etiquetas combinables, Clásica de reserva y decisiones explícitas de la hoja',()=>{
  const names=product=>productLabels(product).map(label=>label.name)
  assert.deepEqual(names({premium:'SI',buchon:'SI'}),['Premium','Buchón'])
  assert.deepEqual(names({premium:'NO',buchon:'NO'}),['Clásica'])
  assert.deepEqual(names({categoria:'princesa-premium'}),['Premium'])
  assert.deepEqual(names({descripcion:'Ramo buchón de 60 rosas.'}),['Buchón'])
  assert.deepEqual(names({categoria:'reyna-premium',premium:'NO',descripcion:'Ramo buchón',buchon:'NO'}),['Clásica'])
  assert.deepEqual(names({categoria:'reyna',descripcion:'50 rosas y follaje.'}),['Clásica'])
})

test('hoja anterior y caché sin columnas nuevas siguen válidas; SI y NO controlan las etiquetas',()=>{
  const csv=row=>[Object.keys(row).join(','),Object.values(row).map(value=>'"'+String(value).replaceAll('"','""')+'"').join(',')].join('\n')
  const old=parseSection('productos',csv(backup.productos[0]))[0]
  assert.equal(old.premium,'')
  assert.equal(old.buchon,'')
  const explicit=parseSection('productos',csv({...backup.productos[0],premium:' si ',buchon:'NO'}))[0]
  assert.equal(explicit.premium,'SI')
  assert.equal(explicit.buchon,'NO')
  assert.throws(()=>parseSection('productos',csv({...backup.productos[0],premium:'quizás'})),/SI o NO/)
})

test('enlaces anteriores abren la colección fusionada y conservan búsqueda y flores',()=>{
  const route=readRoute({href:'https://anthalis.test/colecciones?coleccion=princesa-premium&buscar=tulipanes&flor=tulipanes:rosado'})
  assert.equal(route.collection,'princesa')
  assert.equal(route.query,'tulipanes')
  assert.equal(route.bouquet.flowerColors.tulipanes,'rosado')
  assert.equal(collectionUrl('reyna-premium'),'/colecciones?coleccion=reyna')
  assert.match(bouquetSearchUrl(route.bouquet,{collection:'sorpresa-premium'}),/coleccion=detalles/)
})
