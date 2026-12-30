import test from 'node:test'
import assert from 'node:assert/strict'
import {backup} from '../src/config/data.js'
import {parseSection} from '../src/utils/content.js'
import {prepareFeaturedSlides} from '../src/features/featured/featuredModel.js'
import {customerHomeContent} from '../src/utils/presentation.js'
import {generalCatalogUrl, productUrl, readRoute} from '../src/utils/navigation.js'

const csv = rows => [
  Object.keys(rows[0]).join(','),
  ...rows.map(row => Object.values(row).map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')),
].join('\n')

test('carrusel valida CSV, alias visible y enlaces internos seguros', () => {
  const parsed = parseSection('carrusel', csv(backup.carrusel))
  assert.equal(parsed.length, 6)
  assert.deepEqual(parsed.map(r => r.id), ['bodas', 'ramo-destacado', 'centros-de-mesa', 'ceremonias-religiosas', 'arreglo-destacado', 'baby-shower'])

  const withVisible = parsed.map(({activo, ...row}) => ({...row, visible: activo}))
  assert(parseSection('carrusel', csv(withVisible)).every(row => row.activo === 'SI'))

  assert.throws(() => parseSection('carrusel', csv([{...backup.carrusel[0], enlace: 'https://evil.example/x'}])), /Enlace interno/)
  assert.throws(() => parseSection('carrusel', csv([{...backup.carrusel[0], enlace: '//evil.example/x'}])), /Enlace interno/)
  assert.throws(() => parseSection('carrusel', csv([{...backup.carrusel[0], producto_id: '', subcategoria_id: '', titulo: ''}])), /Falta título/)
  assert.throws(() => parseSection('carrusel', csv([{...backup.carrusel[0], catalogo: '2026'}])))
})

test('prepareFeaturedSlides hereda producto/subcategoría, permite sobrescribir sin mutar y limita a 6', () => {
  const products = [
    {id: 'ramo-1', nombre: 'Ramo Aurora', descripcion: 'Rosas y lirios.', imagen: 'https://res.cloudinary.com/demo/image/upload/v1/ramo-1.webp', disponible: 'SI', visible: 'SI', destacado: 'SI'},
    {id: 'box-1', nombre: 'Box Imperial', descripcion: 'Arreglo en caja.', imagen: 'https://res.cloudinary.com/demo/image/upload/v1/box-1.webp', disponible: 'SI', visible: 'SI', destacado: 'NO'},
  ]
  const categories = [
    {id: 'bodas', nombre: 'Bodas', categoria_padre: 'eventos', descripcion: 'Decoración de bodas', imagen: 'https://res.cloudinary.com/demo/image/upload/v1/bodas.webp'},
    {id: 'centros-de-mesa', nombre: 'Centros de mesa', categoria_padre: 'tipos-de-arreglo', descripcion: '', imagen: ''},
    {id: 'ceremonias-religiosas', nombre: 'Ceremonias religiosas', categoria_padre: 'eventos', descripcion: '', imagen: 'https://res.cloudinary.com/demo/image/upload/v1/ceremonia.webp'},
    {id: 'baby-shower', nombre: 'Baby shower', categoria_padre: 'eventos', descripcion: '', imagen: 'https://res.cloudinary.com/demo/image/upload/v1/baby.webp'},
  ]
  const rows = [
    {id: 'extra-7', producto_id: 'ramo-1', subcategoria_id: '', titulo: 'Séptima tarjeta', descripcion: '', imagen: '', enlace: '', orden: '7', activo: 'SI', catalogo: '2027'},
    {id: 'baby', producto_id: '', subcategoria_id: 'baby-shower', titulo: 'Baby shower', descripcion: 'Para celebrar.', imagen: '', enlace: '', orden: '6', activo: 'SI', catalogo: '2027'},
    {id: 'arreglo', producto_id: 'box-1', subcategoria_id: '', titulo: '', descripcion: 'Descripción especial solo carrusel', imagen: 'https://res.cloudinary.com/demo/image/upload/v1/box-hero.webp', enlace: '', orden: '5', activo: 'SI', catalogo: '2027'},
    {id: 'ceremonias', producto_id: '', subcategoria_id: 'ceremonias-religiosas', titulo: 'Ceremonias religiosas', descripcion: 'Arreglos solemnes.', imagen: '', enlace: '', orden: '4', activo: 'SI', catalogo: '2027'},
    {id: 'centros', producto_id: '', subcategoria_id: 'centros-de-mesa', titulo: 'Centros de mesa', descripcion: 'Para eventos.', imagen: 'https://res.cloudinary.com/demo/image/upload/v1/centro.webp', enlace: '', orden: '3', activo: 'SI', catalogo: '2027'},
    {id: 'ramo', producto_id: 'ramo-1', subcategoria_id: '', titulo: '', descripcion: '', imagen: '', enlace: '', orden: '2', activo: 'SI', catalogo: '2027'},
    {id: 'bodas', producto_id: '', subcategoria_id: 'bodas', titulo: 'Bodas', descripcion: 'Tu gran día.', imagen: '', enlace: '', orden: '1', activo: 'SI', catalogo: '2027'},
    {id: 'inactiva', producto_id: 'ramo-1', subcategoria_id: '', titulo: 'Oculta', descripcion: '', imagen: '', enlace: '', orden: '0', activo: 'NO', catalogo: '2027'},
  ]
  const snapshot = structuredClone(products)
  const slides = prepareFeaturedSlides(rows, {products, categories, subcategories: categories})

  assert.equal(slides.length, 6)
  assert.deepEqual(slides.map(s => s.id), ['bodas', 'ramo', 'centros', 'ceremonias', 'arreglo', 'baby'])
  assert.equal(slides[0].href, '/catalogo?categoria=eventos&subcategoria=bodas')
  assert.equal(slides[1].title, 'Ramo Aurora')
  assert.equal(slides[1].description, 'Rosas y lirios.')
  assert.equal(slides[1].image, products[0].imagen)
  assert.equal(slides[1].href, '/catalogo?producto=ramo-1')
  assert.equal(slides[2].href, '/catalogo?categoria=tipos-de-arreglo&subcategoria=centros-de-mesa')
  assert.equal(slides[3].href, '/catalogo?categoria=eventos&subcategoria=ceremonias-religiosas')
  // Sobrescritura exclusiva de carrusel sin mutar producto original.
  assert.equal(slides[4].title, 'Box Imperial')
  assert.equal(slides[4].description, 'Descripción especial solo carrusel')
  assert.equal(slides[4].image, 'https://res.cloudinary.com/demo/image/upload/v1/box-hero.webp')
  assert.equal(slides[4].href, '/catalogo?producto=box-1')
  assert.equal(slides[5].href, '/catalogo?categoria=eventos&subcategoria=baby-shower')
  assert.deepEqual(products, snapshot)
})

test('prepareFeaturedSlides omite tarjetas sin foto y respalda con productos destacados si está vacío', () => {
  const products = [
    {id: 'p1', nombre: 'Ramo Uno', descripcion: 'Desc 1', imagen: 'suspiros-01', disponible: 'SI', visible: 'SI', destacado: 'SI'},
  ]
  const emptySlides = [
    {id: 'sin-foto', producto_id: '', subcategoria_id: 'bodas', titulo: 'Bodas', descripcion: 'Sin foto aún', imagen: '', enlace: '', orden: '1', activo: 'SI', catalogo: '2027'},
  ]
  const fallback = prepareFeaturedSlides(emptySlides, {products})
  assert.equal(fallback.length, 1)
  assert.equal(fallback[0].id, 'p1')
  assert.equal(fallback[0].href, '/catalogo?producto=p1')
})

test('portada actualiza Explorar arreglos a Explorar catálogo y producto en URL', () => {
  assert.equal(customerHomeContent({boton: 'Explorar arreglos'}).boton, 'Explorar catálogo')
  assert.equal(customerHomeContent({boton: 'Ver catálogo 2027'}).boton, 'Ver catálogo 2027')
  assert.equal(productUrl('princesa-pm1'), '/catalogo?producto=princesa-pm1')
  assert.equal(generalCatalogUrl({product: 'reyna-rg1'}), '/catalogo?producto=reyna-rg1')
  const route = readRoute({href: 'https://anthalis.example/catalogo?producto=princesa-pm1'})
  assert.equal(route.generalCatalog, true)
  assert.equal(route.product, 'princesa-pm1')
})
