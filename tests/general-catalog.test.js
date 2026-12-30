import test from 'node:test'
import assert from 'node:assert/strict'
import {backup} from '../src/config/data.js'
import {parseSection, validateSection} from '../src/utils/content.js'
import {
  normalizeProductType,
  prepareCatalog,
  productInSubcategory,
  productsForSubcategory,
  subcategoriesForCategory,
} from '../src/features/catalog/catalogModel.js'
import {
  arrangementCustomizationMessage,
  productCustomization,
} from '../src/features/bouquet/personalizationModel.js'

const csv = rows => [
  Object.keys(rows[0]).join(','),
  ...rows.map(row => Object.values(row).map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')),
].join('\n')

test('categorias_principales valida activo, alias visible, imagen opcional y versión de catálogo', () => {
  const parsed = parseSection('categorias_principales', csv(backup.categorias_principales))
  assert.equal(parsed.length, 4)
  assert.deepEqual(parsed.map(row => row.id), ['colecciones', 'regalos-y-ocasiones', 'eventos', 'tipos-de-arreglo'])

  const withVisibleAlias = parsed.map(({activo, ...row}) => ({
    ...row,
    visible: activo,
    imagen: row.id === 'colecciones' ? 'https://res.cloudinary.com/demo/image/upload/v1/col.webp' : '',
  }))
  const parsedAlias = parseSection('categorias_principales', csv(withVisibleAlias))
  assert(parsedAlias.every(row => row.activo === 'SI'))
  assert.equal(parsedAlias[0].imagen, 'https://res.cloudinary.com/demo/image/upload/v1/col.webp')

  assert.throws(() => parseSection('categorias_principales', csv([{...backup.categorias_principales[0], catalogo: '2026'}])))
  assert.throws(() => parseSection('categorias_principales', csv([{...backup.categorias_principales[0], activo: 'TAL_VEZ'}])))
  assert.throws(() => parseSection('categorias_principales', csv([{...backup.categorias_principales[0], imagen: 'http://evil.invalid/a.jpg'}])))
  assert.throws(() => {
    const {activo, ...withoutActive} = backup.categorias_principales[0]
    return parseSection('categorias_principales', csv([withoutActive]))
  })
})

test('categorias aplica categoria_padre por defecto colecciones incluso con celda vacía e imagen opcional', () => {
  const rows = backup.categorias.map(row => ({
    ...row,
    categoria_padre: row.id === 'aniversarios' ? 'regalos-y-ocasiones' : '',
    imagen: row.id === 'suspiros' ? 'suspiros-01' : '',
  }))
  const parsed = parseSection('categorias', csv(rows))
  assert.equal(parsed.find(row => row.id === 'suspiros').categoria_padre, 'colecciones')
  assert.equal(parsed.find(row => row.id === 'suspiros').imagen, 'suspiros-01')
  assert.equal(parsed.find(row => row.id === 'aniversarios').categoria_padre, 'regalos-y-ocasiones')
  assert.throws(() => parseSection('categorias', csv([{...rows[0], categoria_padre: 'INVALIDO!'}])))
  assert.throws(() => parseSection('categorias', csv([{...rows[0], imagen: 'https://evil.invalid/x.jpg'}])))
})

test('productos parsea subcategorias con | o , y normaliza tipo_producto con alias bouquet', () => {
  const base = backup.productos[0]
  const pipeParsed = parseSection('productos', csv([{...base, subcategorias: 'suspiros | aniversarios', tipo_producto: 'bouquet'}]))[0]
  assert.equal(pipeParsed.subcategorias, 'suspiros|aniversarios')
  assert.equal(pipeParsed.tipo_producto, 'ramo')

  const commaParsed = parseSection('productos', csv([{...base, subcategorias: 'suspiros, luna-de-rosa', tipo_producto: 'centro_de_mesa'}]))[0]
  assert.equal(commaParsed.subcategorias, 'suspiros|luna-de-rosa')
  assert.equal(commaParsed.tipo_producto, 'centro_de_mesa')

  const emptyParsed = parseSection('productos', csv([{...base, subcategorias: '', tipo_producto: ''}]))[0]
  assert.equal(emptyParsed.subcategorias, '')
  assert.equal(emptyParsed.tipo_producto, 'ramo')

  assert.throws(() => parseSection('productos', csv([{...base, tipo_producto: 'maceta'}])), /Tipo de producto/)
  assert.throws(() => parseSection('productos', csv([{...base, subcategorias: 'suspiros|NO VALIDO'}])), /Subcategoría/)
  assert.throws(() => validateSection('productos', [{...base, tipo_producto: 'escultura'}]), /Tipo de producto/)

  assert.equal(normalizeProductType('bouquet'), 'ramo')
  assert.equal(normalizeProductType(''), 'ramo')
  assert.equal(normalizeProductType('BOX'), 'box')
  assert.equal(normalizeProductType('canasta'), 'canasta')
  assert.equal(normalizeProductType('otra_base'), 'otra_base')
  assert.equal(normalizeProductType('centro_de_mesa'), 'centro_de_mesa')
})

test('prepareCatalog maneja M:N sin duplicados, visibilidad estricta y fallback de imagen', () => {
  const mains = [
    {id: 'eventos', nombre: 'Eventos', imagen: '', orden: '3', activo: 'SI', catalogo: '2027'},
    {id: 'colecciones', nombre: 'Colecciones', imagen: '', orden: '1', activo: 'SI', catalogo: '2027'},
    {id: 'regalos-y-ocasiones', nombre: 'Regalos y ocasiones', imagen: '', orden: '2', activo: 'SI', catalogo: '2027'},
    {id: 'inactiva', nombre: 'Inactiva', imagen: '', orden: '4', activo: 'NO', catalogo: '2027'},
  ]
  const subs = [
    {id: 'sub-b', nombre: 'Sub B', categoria_padre: 'regalos-y-ocasiones', imagen: '', visible: 'SI', orden: '2', catalogo: '2027'},
    {id: 'sub-a', nombre: 'Sub A', categoria_padre: 'colecciones', imagen: '', visible: 'SI', orden: '1', catalogo: '2027'},
    {id: 'sub-pendiente', nombre: 'Solo pendiente', categoria_padre: 'eventos', imagen: '', visible: 'SI', orden: '3', catalogo: '2027'},
    {id: 'sub-oculta', nombre: 'Oculta', categoria_padre: 'colecciones', imagen: '', visible: 'NO', orden: '4', catalogo: '2027'},
    {id: 'sub-en-inactiva', nombre: 'En inactiva', categoria_padre: 'inactiva', imagen: '', visible: 'SI', orden: '5', catalogo: '2027'},
  ]
  const prods = [
    {id: 'p1', nombre: 'Arreglo 1', categoria: 'sub-a', subcategorias: 'sub-a|sub-b, sub-oculta | fantasma', imagen: 'img-p1', visible: 'SI', disponible: 'SI', descripcion: '', tipo_producto: 'bouquet'},
    {id: 'p1', nombre: 'Arreglo 1 duplicado', categoria: 'sub-a', subcategorias: 'sub-a', imagen: 'img-dup', visible: 'SI', disponible: 'SI', descripcion: ''},
    {id: 'p2', nombre: 'Arreglo pendiente', categoria: 'sub-pendiente', subcategorias: '', imagen: 'img-p2', visible: 'SI', disponible: 'PENDIENTE', descripcion: ''},
    {id: 'p3', nombre: 'Arreglo oculto', categoria: 'sub-a', subcategorias: 'sub-a', imagen: 'img-p3', visible: 'NO', disponible: 'SI', descripcion: ''},
    {id: 'p4', nombre: 'Solo en inactiva', categoria: 'sub-en-inactiva', subcategorias: 'sub-en-inactiva', imagen: 'img-p4', visible: 'SI', disponible: 'SI', descripcion: ''},
  ]

  const model = prepareCatalog(mains, subs, prods)

  // Ordenadas por orden; excluye eventos (solo pendiente) e inactiva.
  assert.deepEqual(model.mainCategories.map(m => m.id), ['colecciones', 'regalos-y-ocasiones'])
  assert.deepEqual(model.subcategories.map(s => s.id), ['sub-a', 'sub-b'])
  // Fallback de imagen desde el primer producto disponible.
  assert.equal(model.subcategories[0].imagen, 'img-p1')
  assert.equal(model.subcategories[1].imagen, 'img-p1')
  assert.equal(model.mainCategories[0].imagen, 'img-p1')
  assert.equal(model.mainCategories[1].imagen, 'img-p1')

  // p1 aparece una sola vez con subcategorias limpias (sin inactivas ni inexistentes).
  const p1 = model.products.find(p => p.id === 'p1')
  assert.equal(model.products.filter(p => p.id === 'p1').length, 1)
  assert.deepEqual(p1.subcategorias, ['sub-a', 'sub-b'])
  assert.equal(p1.tipo_producto, 'ramo')
  assert.equal(productInSubcategory(p1, 'sub-a'), true)
  assert.equal(productInSubcategory(p1, 'sub-b'), true)
  assert.equal(productInSubcategory(p1, 'sub-oculta'), false)

  assert.deepEqual(subcategoriesForCategory(model.subcategories, 'regalos-y-ocasiones').map(s => s.id), ['sub-b'])
  assert.deepEqual(productsForSubcategory(model.products, 'sub-b').map(p => p.id), ['p1'])
  // p2 sigue disponible en el catálogo general de productos (para /colecciones y vistas legacy) pero no habilita sub-pendiente.
  assert(model.products.some(p => p.id === 'p2'))
  assert(!model.products.some(p => p.id === 'p3'))
})

test('productCustomization y mensaje de WhatsApp según tipo_producto', () => {
  const ramo = {id: 'r1', nombre: 'Ramo Sol', codigo: 'RS1', tipo_producto: 'ramo'}
  assert.deepEqual(productCustomization(ramo), {
    mode: 'customizer',
    type: 'ramo',
    label: 'Personalizar este ramo',
    href: null,
  })
  assert.equal(productCustomization({...ramo, tipo_producto: 'bouquet'}).mode, 'customizer')

  const centro = {id: 'cm1', nombre: 'Centro Otoño', codigo: 'CM-01', tipo_producto: 'centro_de_mesa'}
  const centroAction = productCustomization(centro, {productUrl: 'https://anthalis.pe/catalogo?todos=1'})
  assert.equal(centroAction.mode, 'whatsapp')
  assert.equal(centroAction.label, 'Personalizar este centro de mesa')
  const centroUrl = new URL(centroAction.href)
  assert.equal(centroUrl.pathname, '/51984997937')
  assert.equal(
    centroUrl.searchParams.get('text'),
    '¡Hola, Anthalis! Quisiera modificar este arreglo.\n\nProducto: Centro Otoño\nCódigo: CM-01\nhttps://anthalis.pe/catalogo?todos=1',
  )

  for (const tipo of ['box', 'canasta', 'otra_base']) {
    const prod = {id: 'id-' + tipo, nombre: 'Arreglo ' + tipo, codigo: '', tipo_producto: tipo}
    const action = productCustomization(prod)
    assert.equal(action.mode, 'whatsapp')
    assert.equal(action.label, 'Personalizar este arreglo')
    assert.equal(
      arrangementCustomizationMessage(prod),
      `¡Hola, Anthalis! Quisiera modificar este arreglo.\n\nProducto: Arreglo ${tipo}\nCódigo: Ref.: id-${tipo}`,
    )
  }
})
