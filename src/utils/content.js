import { backup } from '../config/data.js'
import { sources, refreshMs, timeoutMs } from '../config/site.js'
import { cloudinaryImageUrl } from './imageSource.js'
import {customizationFields,validateCustomizationFields} from '../config/customizationFields.js'

export const money = cents => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(cents / 100)
export function whatsappLink(phone, message) {
  return /^[1-9]\d{7,14}$/.test(phone ?? '') ? 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message) : null
}
export function parseCsv(text) {
  if (typeof text !== 'string' || text.length > 1000000) throw Error('Respuesta inválida')
  const rows = []; let row = [], value = '', quoted = false, closed = false
  for (const c of text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')) {
    if (quoted) { if (c === '"') { quoted = false; closed = true } else value += c }
    else if (c === '"' && closed) { value += '"'; quoted = true; closed = false }
    else if (c === ',' || c === '\n') { row.push(value); value = ''; closed = false; if (c === '\n') { rows.push(row); row = [] } }
    else if (c === '"' && !value && !closed) quoted = true
    else { if (closed || c === '"') throw Error('Comillas inválidas'); value += c }
  }
  if (quoted) throw Error('CSV incompleto')
  row.push(value); rows.push(row)
  return rows.filter(cells => cells.some(cell => cell.trim()))
}
export function priceCents(value) {
  const text = String(value).trim().replace(/^S\/\s*/i, '')
  if (!/^\d{1,5}([.,]\d{1,2})?$/.test(text)) throw Error('Precio inválido')
  const [whole, decimal = ''] = text.split(/[.,]/)
  return Number(whole) * 100 + Number(decimal.padEnd(2, '0'))
}
const productDefaults = {mas_vendido:'NO', novedad:'NO', en_oferta:'NO', precio_oferta:'', orden_favoritos:'', fecha_ingreso:'', flores_y_colores:'', orden_destacados:'', premium:'', buchon:'', color_envoltorio:'', subcategorias:'', tipo_producto:'ramo', ...customizationFields}
const categoryDefaults = {descripcion:'', categoria_padre:'colecciones', imagen:''}
const mainCategoryDefaults = {imagen:''}
const carouselDefaults = {producto_id:'', subcategoria_id:'', titulo:'', descripcion:'', imagen:'', enlace:''}
const sectionDefaults = section => section === 'productos' ? productDefaults : section === 'categorias' ? categoryDefaults : section === 'categorias_principales' ? mainCategoryDefaults : section === 'carrusel' ? carouselDefaults : {}
const productTypes = new Set(['ramo', 'centro_de_mesa', 'box', 'canasta', 'otra_base'])
function normalizeProductTypeInput(value) {
  const raw = String(value ?? '').trim().toLowerCase()
  if (!raw || raw === 'bouquet') return 'ramo'
  if (!productTypes.has(raw)) throw Error('Tipo de producto inválido')
  return raw
}
// Estas pestañas de texto no dependen de la versión del catálogo de productos.
const legacyTextSection = section => ['informacion','preguntas'].includes(section)
const yesNo = value => ['SI', 'NO'].includes(value)
const idValid = value => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 64
export function validLink(value, host) {
  if (!value) return true
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password && (!host || url.hostname === host || url.hostname === 'www.' + host) } catch { return false }
}
export function validateSection(section, rows) {
  if (!Object.hasOwn(backup, section) || !Array.isArray(rows) || rows.length > 500 || (!rows.length && ['negocio', 'portada', 'informacion'].includes(section))) throw Error('Sección inválida')
  const defaults = sectionDefaults(section)
  const headers = [...new Set([...Object.keys(backup[section][0]), ...Object.keys(defaults)])]
  const ids = new Set()
  const cleaned = rows.map(raw => {
    const row = Object.fromEntries(headers.map(header => [header, String(raw[header] ?? defaults[header] ?? '').trim()]))
    if (!row.catalogo && legacyTextSection(section)) row.catalogo='2027'
    if (row.catalogo !== '2027') throw Error('La hoja corresponde a otro catálogo')
    if (section === 'productos') {
      validateCustomizationFields(row)
      row.tipo_producto = normalizeProductTypeInput(row.tipo_producto)
      if (row.subcategorias) {
        const subIds = row.subcategorias.split(/[|,]/).map(item => item.trim()).filter(Boolean)
        if (!subIds.length || subIds.some(subId => !idValid(subId))) throw Error('Subcategoría inválida')
        row.subcategorias = subIds.join('|')
      }
      for (const key of ['mas_vendido','novedad','en_oferta']) row[key] = row[key].toUpperCase() === 'SI' ? 'SI' : 'NO'
      for (const key of ['premium','buchon']) {
        row[key] = row[key].toUpperCase()
        if (row[key] && !yesNo(row[key])) throw Error('Usa SI o NO en las etiquetas')
      }
    }
    if (section === 'categorias') {
      if (!row.categoria_padre) row.categoria_padre = 'colecciones'
      if (!idValid(row.categoria_padre)) throw Error('Categoría padre inválida')
      if (row.imagen && !idValid(row.imagen) && !cloudinaryImageUrl(row.imagen)) throw Error('Usa una clave de imagen o un enlace HTTPS público de Cloudinary')
    }
    if (section === 'categorias_principales') {
      const activeVal = String(raw.activo || raw.visible || '').trim().toUpperCase()
      if (!yesNo(activeVal)) throw Error('Usa SI o NO')
      row.activo = activeVal
      if (row.imagen && !idValid(row.imagen) && !cloudinaryImageUrl(row.imagen)) throw Error('Usa una clave de imagen o un enlace HTTPS público de Cloudinary')
    }
    if (section === 'carrusel') {
      const activeVal = String(raw.activo || raw.visible || '').trim().toUpperCase()
      if (!yesNo(activeVal)) throw Error('Usa SI o NO')
      row.activo = activeVal
      if (row.producto_id && !idValid(row.producto_id)) throw Error('Producto inválido en carrusel')
      if (row.subcategoria_id && !idValid(row.subcategoria_id)) throw Error('Subcategoría inválida en carrusel')
      if (!row.producto_id && !row.subcategoria_id && !row.titulo) throw Error('Falta título o destino en carrusel')
      if (row.imagen && !idValid(row.imagen) && !cloudinaryImageUrl(row.imagen)) throw Error('Usa una clave de imagen o un enlace HTTPS público de Cloudinary')
      if (row.enlace && (!/^\/(?!\/)/.test(row.enlace) || row.enlace.length > 250)) throw Error('Enlace interno inválido en carrusel')
    }
    const key = row.id ?? row.clave
    if (!(row.id !== undefined ? idValid(key) : /^[a-z]+(?:_[a-z]+)*$/.test(key)) || ids.has(key)) throw Error('Identificador inválido o duplicado')
    ids.add(key)
    for (const [field, value] of Object.entries(row)) {
      const limit = field === 'imagen' ? 2048 : ['nombre', 'titulo'].includes(field) ? 100 : field === 'pregunta' ? 140 : ['descripcion', 'ayuda'].includes(field) ? 300 : 650
      if (value.length > limit) throw Error('Texto demasiado largo')
      if (['visible', 'activo', 'destacado', 'consultar_precio'].includes(field) && !yesNo(value)) throw Error('Usa SI o NO')
    }
    if (section !== 'productos' && 'orden' in row && !/^\d{1,4}$/.test(row.orden)) throw Error('Orden inválido')
    if ('nombre' in row && !row.nombre) throw Error('Falta nombre')
    if (section === 'productos') {
      if (!['SI','NO','PENDIENTE'].includes(row.disponible)) throw Error('Disponibilidad inválida')
      if (!['EJEMPLO','CONFIRMADO','PENDIENTE'].includes(row.precio_tipo)) throw Error('Tipo de precio inválido')
      if (!idValid(row.categoria)) throw Error('Categoría inválida')
      if (row.precio) priceCents(row.precio)
      if (row.imagen && !idValid(row.imagen) && !cloudinaryImageUrl(row.imagen)) throw Error('Usa una clave de imagen o un enlace HTTPS público de Cloudinary')
    }
    if (section === 'preguntas' && (!row.pregunta || !row.respuesta)) throw Error('Pregunta vacía')
    if (section === 'momentos' && (!row.descripcion || !idValid(row.imagen))) throw Error('Fotografía de entrega inválida')
    return row
  })
  if (['negocio', 'portada', 'informacion'].includes(section)) {
    const required = backup[section].map(row => row.clave)
    if (required.some(key => !ids.has(key)) || cleaned.length !== required.length) throw Error('Faltan campos de configuración')
    for (const row of cleaned) {
      const optional = ['whatsapp', 'instagram', 'direccion']
      if (!optional.includes(row.clave) && !row.valor) throw Error('Campo obligatorio vacío')
      if (row.clave === 'whatsapp' && row.valor && !/^[1-9]\d{7,14}$/.test(row.valor)) throw Error('WhatsApp inválido')
      if (row.clave === 'instagram' && !validLink(row.valor, 'instagram.com')) throw Error('Enlace inválido')
      const max = { nombre: 35, descriptor: 50, titulo: 55, acento: 35, boton: 35, etiqueta: 50, descripcion: 220, historia_titulo: 90, historia_texto: 500 }[row.clave] ?? 500
      if (row.valor.length > max) throw Error('Texto demasiado largo')
    }
  }
  return cleaned
}
export function parseSection(section, text) {
  const [headers, ...records] = parseCsv(text)
  if (!headers) throw Error('Cabeceras incorrectas')
  const names = headers.map(header => header.trim())
  if (section === 'categorias_principales') {
    const baseExpected = ['id', 'nombre', 'orden', 'catalogo']
    const optional = ['imagen', 'activo', 'visible']
    const hasActiveHeader = names.includes('activo') || names.includes('visible')
    if (new Set(names).size !== names.length || !hasActiveHeader || baseExpected.some(name => !names.includes(name)) || names.some(name => !baseExpected.includes(name) && !optional.includes(name))) throw Error('Cabeceras incorrectas')
  } else if (section === 'carrusel') {
    const baseExpected = ['id', 'orden', 'catalogo']
    const optional = [...Object.keys(carouselDefaults), 'activo', 'visible']
    const hasActiveHeader = names.includes('activo') || names.includes('visible')
    if (new Set(names).size !== names.length || !hasActiveHeader || baseExpected.some(name => !names.includes(name)) || names.some(name => !baseExpected.includes(name) && !optional.includes(name))) throw Error('Cabeceras incorrectas')
  } else {
    const defaults = sectionDefaults(section)
    const expected = Object.keys(backup[section][0]).filter(key=>(key!=='catalogo'||!legacyTextSection(section))&&(section!=='productos'||(key!=='orden'&&!Object.hasOwn(defaults,key)))&&(section!=='categorias'||!Object.hasOwn(defaults,key)))
    const optional = section === 'productos' ? [...Object.keys(defaults),'orden'] : section === 'categorias' ? Object.keys(defaults) : legacyTextSection(section)?['catalogo']:[]
    if (new Set(names).size !== names.length || expected.some(name => !names.includes(name)) || names.some(name => !expected.includes(name) && !optional.includes(name))) throw Error('Cabeceras incorrectas')
  }
  return validateSection(section, records.map(cells => {
    if (cells.length !== headers.length) throw Error('Fila incompleta')
    return Object.fromEntries(names.map((header, index) => [header, cells[index]]))
  }))
}

// Cache y validación independientes: una sección errónea no reemplaza las demás.
export async function loadSection(section, { url = sources[section], storage = () => localStorage, fetcher = fetch, now = Date.now } = {}) {
  let current = { rows: backup[section], source: 'demo', updatedAt: null, stale: false }
  if (!url) return current
  if (!validLink(url)) return { ...current, source: 'backup', stale: true }
  const cacheKey = 'anthalis:catalogo-2027:v2:' + section + ':' + url
  try {
    const cache = JSON.parse(storage().getItem(cacheKey))
    if (cache?.version === 1 && Number.isFinite(cache.updatedAt) && cache.updatedAt > 0 && cache.updatedAt <= now()) {
      current = { rows: validateSection(section, cache.rows), source: 'cache', updatedAt: cache.updatedAt, stale: now() - cache.updatedAt >= refreshMs }
    }
  } catch { /* El almacenamiento puede estar bloqueado o dañado. */ }
  if (current.updatedAt && !current.stale) return current
  const controller = new AbortController()
  let timer
  try {
    const rows = await Promise.race([
      (async () => {
        const response = await fetcher(url, { signal: controller.signal, cache: 'no-cache', credentials: 'omit' })
        if (!response.ok) throw Error('No disponible')
        return parseSection(section, await response.text())
      })(),
      new Promise((_, reject) => { timer = setTimeout(() => { controller.abort(); reject(Error('Tiempo agotado')) }, timeoutMs) }),
    ])
    const updatedAt = now()
    try { storage().setItem(cacheKey, JSON.stringify({ version: 1, rows, updatedAt })) } catch { /* Sigue disponible en memoria. */ }
    return { rows, source: 'sheets', updatedAt, stale: false }
  } catch { return { ...current, source: current.source === 'demo' ? 'backup' : current.source, stale: true } }
  finally { clearTimeout(timer) }
}

export function resolveItems(quantities, products, previous = new Map()) {
  return Object.entries(quantities).filter(([, quantity]) => quantity > 0).map(([id, quantity]) => {
    const current = products.find(product => product.id === id && product.visible === 'SI')
    return { ...(current ?? previous.get(id) ?? { id, nombre: 'Producto retirado' }), quantity, excluded: !current || current.disponible !== 'SI' }
  })
}
export function orderMessage(business, items, details) {
  const included = items.filter(item => !item.excluded)
  const allPriced = included.length && included.every(item => item.consultar_precio === 'NO')
  const lines = included.map(item => item.quantity + ' × ' + item.nombre + (item.consultar_precio === 'SI' ? ' · por cotizar' : ' · ' + money(priceCents(item.precio)) + ' c/u'))
  return [business.mensaje_inicial, ...lines, allPriced ? 'Subtotal referencial: ' + money(included.reduce((sum, item) => sum + priceCents(item.precio) * item.quantity, 0)) + ' (sin delivery).' : 'Importe por confirmar; puede incluir productos por cotizar.',
    'Modalidad: ' + details.modalidad, details.fecha && 'Fecha deseada: ' + details.fecha, details.dedicatoria && 'Dedicatoria: ' + details.dedicatoria, details.notas && 'Notas: ' + details.notas, '¿Me confirman disponibilidad, fecha, total y condiciones de entrega?'].filter(Boolean).join('\n')
}
