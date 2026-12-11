import test from 'node:test'
import assert from 'node:assert/strict'
import {collectionUrl,readRoute,searchUrl} from '../src/utils/navigation.js'

test('rutas de colecciones compartibles y filtros recuperados desde la URL',()=>{
  assert.equal(collectionUrl(),'/colecciones')
  assert.equal(collectionUrl('suspiros'),'/colecciones?coleccion=suspiros')
  const route=readRoute({href:'https://anthalis.example/colecciones?coleccion=face-to-face'})
  assert.equal(route.catalog,true);assert.equal(route.collection,'face-to-face')
  assert.equal(readRoute({href:'https://anthalis.example/colecciones/'}).catalog,true)
  assert.equal(readRoute({href:'https://anthalis.example/#como-pedir'}).catalog,false)
  assert.equal(readRoute({href:'https://anthalis.example/#como-pedir'}).hash,'#como-pedir')
})

test('búsqueda del menú se conserva en la URL y limita el texto',()=>{
  assert.equal(searchUrl('  rosas & lirios  '),'/colecciones?buscar=rosas%20%26%20lirios')
  assert.equal(searchUrl('  '),'/colecciones')
  assert.equal(readRoute({href:'https://anthalis.example'+searchUrl('rosas & lirios')}).query,'rosas & lirios')
  assert.equal(readRoute({href:'https://anthalis.example'+searchUrl('a'.repeat(100))}).query.length,80)
})
