import { colorForFlower, normalizeBouquetFilters } from '../features/bouquet-search/flowerFilters.js'
import {canonicalCollection} from '../features/catalog/catalogModel.js'

export const searchUrl = query => '/colecciones' + (String(query ?? '').trim() ? '?buscar=' + encodeURIComponent(String(query).trim().slice(0,80)) : '')
export const collectionUrl = (id = 'todos') => '/colecciones' + (id === 'todos' ? '' : '?coleccion=' + encodeURIComponent(canonicalCollection(id)))

export function bouquetSearchUrl(filters, { collection = 'todos', query = '' } = {}) {
  const normalized = normalizeBouquetFilters(filters)
  const params = new URLSearchParams()
  if (collection !== 'todos') params.set('coleccion', canonicalCollection(collection))
  if (query.trim()) params.set('buscar', query.trim().slice(0, 80))
  for (const flower of normalized.flowers) {
    const color = colorForFlower(normalized, flower)
    params.append('flor', color ? `${flower}:${color}` : flower)
  }
  if (normalized.color) params.set('color', normalized.color)
  if (normalized.wrapping) params.set('envoltorio',normalized.wrapping)
  const search = params.toString()
  return '/colecciones' + (search ? '?' + search : '') + '#filtros-ramos'
}

export function readRoute(location) {
  const url = new URL(location.href)
  const params = url.searchParams
  const flowerPairs = params.getAll('flor').map(value => value.split(':', 2))
  return {
    catalog: /^\/colecciones\/?$/.test(url.pathname),
    collection: canonicalCollection(params.get('coleccion') || 'todos'),
    query: (params.get('buscar') || '').slice(0, 80),
    bouquet: normalizeBouquetFilters({
      flowers: flowerPairs.map(([flower]) => flower),
      color: params.get('color'),
      flowerColors: Object.fromEntries(flowerPairs.filter(([, shade]) => shade)),
      wrapping: params.get('envoltorio') || '',
    }),
    hash: url.hash,
    key: url.pathname + url.search + url.hash,
  }
}
export function navigate(href) {
  const url = new URL(href, window.location.href)
  if (url.href === window.location.href) {
    const target=document.getElementById(url.hash.slice(1))
    if (target) target.scrollIntoView({behavior:'instant'})
    else {window.scrollTo({top:0,behavior:'instant'});document.getElementById('contenido')?.focus({preventScroll:true})}
    return
  }
  if (url.href !== window.location.href) window.history.pushState(null, '', url)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
