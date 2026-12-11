export const searchUrl = query => '/colecciones' + (String(query ?? '').trim() ? '?buscar=' + encodeURIComponent(String(query).trim().slice(0,80)) : '')
export const collectionUrl = (id = 'todos') => '/colecciones' + (id === 'todos' ? '' : '?coleccion=' + encodeURIComponent(id))
export function readRoute(location) {
  const url = new URL(location.href)
  return {catalog: /^\/colecciones\/?$/.test(url.pathname), collection: url.searchParams.get('coleccion') || 'todos', query: (url.searchParams.get('buscar') || '').slice(0,80), hash: url.hash, key: url.pathname + url.search + url.hash}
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
