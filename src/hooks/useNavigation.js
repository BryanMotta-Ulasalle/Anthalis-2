import {useEffect,useState} from 'react'
import {readRoute,navigate} from '../utils/navigation.js'

export function useNavigation() {
  const [route,setRoute]=useState(()=>readRoute(window.location))
  useEffect(()=>{
    const update=()=>setRoute(readRoute(window.location))
    function click(event) {
      if (event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link=event.target.closest('a[href]')
      if (!link || link.hasAttribute('download') || (link.target && link.target!=='_self')) return
      const url=new URL(link.href,window.location.href)
      if (url.origin!==window.location.origin || !['/','/colecciones','/colecciones/','/catalogo','/catalogo/'].includes(url.pathname)) return
      // Dejar los enlaces de salto al contenido al navegador.
      if (link.getAttribute('href')==='#contenido') return
      event.preventDefault()
      navigate(url.href)
    }
    window.addEventListener('popstate',update)
    document.addEventListener('click',click)
    return ()=>{window.removeEventListener('popstate',update);document.removeEventListener('click',click)}
  },[])
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      const target=document.getElementById(route.hash.slice(1))
      if (target) target.scrollIntoView({behavior:'instant'})
      else window.scrollTo({top:0,behavior:'instant'})
      if (!route.hash) document.getElementById('contenido')?.focus({preventScroll:true})
    })
    document.title=route.generalCatalog?'Catálogo · Anthalis':route.catalog?'Colecciones · Anthalis':'Anthalis · Flores para grandes momentos'
    return ()=>cancelAnimationFrame(frame)
  },[route.key])
  return route
}
