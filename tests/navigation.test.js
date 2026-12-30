import test from 'node:test'
import assert from 'node:assert/strict'
import {collectionUrl,generalCatalogUrl,readRoute,searchUrl} from '../src/utils/navigation.js'

test('rutas de colecciones compartibles y filtros recuperados desde la URL',()=>{
  assert.equal(collectionUrl(),'/colecciones')
  assert.equal(collectionUrl('suspiros'),'/colecciones?coleccion=suspiros')
  const route=readRoute({href:'https://anthalis.example/colecciones?coleccion=face-to-face'})
  assert.equal(route.catalog,true);assert.equal(route.generalCatalog,false);assert.equal(route.collection,'face-to-face')
  assert.equal(readRoute({href:'https://anthalis.example/colecciones/'}).catalog,true)
  assert.equal(readRoute({href:'https://anthalis.example/#como-pedir'}).catalog,false)
  assert.equal(readRoute({href:'https://anthalis.example/#como-pedir'}).hash,'#como-pedir')
})

test('rutas del catálogo general /catalogo y compatibilidad con /colecciones',()=>{
  assert.equal(generalCatalogUrl(),'/catalogo')
  assert.equal(generalCatalogUrl({all:true}),'/catalogo?todos=1')
  assert.equal(generalCatalogUrl({category:'colecciones'}),'/catalogo?categoria=colecciones')
  assert.equal(generalCatalogUrl({category:'colecciones',subcategory:'princesa-premium'}),'/catalogo?categoria=colecciones&subcategoria=princesa')
  assert.equal(generalCatalogUrl({subcategory:'suspiros'}),'/catalogo?subcategoria=suspiros')

  const root=readRoute({href:'https://anthalis.example/catalogo'})
  assert.equal(root.generalCatalog,true);assert.equal(root.catalog,false);assert.equal(root.allProducts,false)
  assert.equal(readRoute({href:'https://anthalis.example/catalogo/'}).generalCatalog,true)

  const cat=readRoute({href:'https://anthalis.example/catalogo?categoria=colecciones'})
  assert.equal(cat.category,'colecciones');assert.equal(cat.subcategory,'')

  const sub=readRoute({href:'https://anthalis.example/catalogo?categoria=colecciones&subcategoria=reyna-premium'})
  assert.equal(sub.category,'colecciones');assert.equal(sub.subcategory,'reyna')

  const onlySub=readRoute({href:'https://anthalis.example/catalogo?subcategoria=suspiros'})
  assert.equal(onlySub.category,'');assert.equal(onlySub.subcategory,'suspiros')

  const all=readRoute({href:'https://anthalis.example/catalogo?todos=1'})
  assert.equal(all.allProducts,true)
})

test('búsqueda del menú se conserva en la URL y limita el texto',()=>{
  assert.equal(searchUrl('  rosas & lirios  '),'/colecciones?buscar=rosas%20%26%20lirios')
  assert.equal(searchUrl('  '),'/colecciones')
  assert.equal(readRoute({href:'https://anthalis.example'+searchUrl('rosas & lirios')}).query,'rosas & lirios')
  assert.equal(readRoute({href:'https://anthalis.example'+searchUrl('a'.repeat(100))}).query.length,80)
})
