import { useLayoutEffect, useRef, useState } from 'react'
import Icon from '../../components/Icon.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import { imageFor } from '../../config/data.js'
import { searchUrl } from '../../utils/navigation.js'
import { bySelection } from '../catalog/summary.js'
import './featured-works.css'

const positionLabel = number => String(number).padStart(2, '0')
const wrapIndex = (index, count) => (index % count + count) % count

export default function FeaturedWorks({ hero, products }) {
  const illustrated = products
    .filter(product => product.disponible !== 'NO' && imageFor(product.imagen) !== '/media/pendiente.svg')
    .sort(bySelection)
  const featured = illustrated.filter(product => product.destacado === 'SI')
  const slides = (featured.length ? featured : illustrated).slice(0, 6)
  const lead = slides.findIndex(product => product.id === 'abrazos-de-flor-01')
  const leadPosition = slides.length > 2 ? 1 : 0
  if (lead >= 0 && lead !== leadPosition) {
    const [product] = slides.splice(lead, 1)
    slides.splice(leadPosition, 0, product)
  }

  return <section className="featured-works" aria-labelledby="portada-title">
    <div className="wrap featured-works-layout" data-has-photos={slides.length > 0}>
      <div className="featured-works-intro">
        <p className="featured-works-location">{hero.etiqueta}</p>
        <h1 id="portada-title">{hero.titulo} <em>{hero.acento}</em></h1>
        <p className="featured-works-description">{hero.descripcion}</p>
      </div>
      {slides.length > 0 && <WorksCarousel key={slides.map(product => product.id).join(',')} products={slides}/>}
      <div className="featured-works-actions">
        <a href="/colecciones" className="btn featured-works-primary">{hero.boton}<Icon name="arrow" size={18}/></a>
        <a href="#como-pedir" className="btn featured-works-secondary">Cómo pedir</a>
      </div>
    </div>
  </section>
}

function WorksCarousel({ products }) {
  const count = products.length
  const sideCopies = count > 1 ? 2 : 0
  const gallery = [...products.slice(count - sideCopies), ...products, ...products.slice(0, sideCopies)]
  const track = useRef(null)
  const drag = useRef(null)
  const suppressClick = useRef(false)
  const frame = useRef(0)
  const motion = useRef(0)
  const settleTimer = useRef(0)
  const current = useRef(sideCopies)
  const [active, setActive] = useState(sideCopies)
  const activeProduct = wrapIndex(active - sideCopies, count)

  function centerOffset(index) {
    const element = track.current
    const card = element.children[index]
    return card.offsetLeft + (card.offsetWidth - element.clientWidth) / 2
  }

  function center(index) {
    track.current.scrollTo({ left: centerOffset(index), behavior: 'instant' })
  }

  function stopMotion() {
    if (!motion.current) return
    cancelAnimationFrame(motion.current)
    motion.current = 0
    delete track.current.dataset.animating
  }

  useLayoutEffect(() => {
    const element = track.current
    function recenter() {
      stopMotion()
      center(current.current)
      paint()
    }
    recenter()
    const observer = new ResizeObserver(recenter)
    observer.observe(element)
    element.addEventListener('scrollend', settle)
    return () => {
      observer.disconnect()
      element.removeEventListener('scrollend', settle)
      stopMotion()
      cancelAnimationFrame(frame.current)
      frame.current = 0
      clearTimeout(settleTimer.current)
    }
  }, [])

  function scrollPosition() {
    const element = track.current
    const first = element.children[0]
    const second = element.children[1]
    if (!second) return 0
    const firstCenter = first.offsetLeft + first.offsetWidth / 2
    const step = second.offsetLeft - first.offsetLeft
    if (step <= 0) return current.current
    return (element.scrollLeft + element.clientWidth / 2 - firstCenter) / step
  }

  function nearest(position) {
    return Math.max(0, Math.min(gallery.length - 1, Math.round(position)))
  }

  function paint() {
    const position = scrollPosition()
    const next = nearest(position)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const focusPosition = reducedMotion && !drag.current?.moved ? next : position
    for (const [index, card] of Array.from(track.current.children).entries()) {
      const distance = Math.min(1, Math.abs(index - focusPosition))
      const proximity = 1 - distance
      const prominence = proximity * proximity * (3 - 2 * proximity)
      card.style.setProperty('--prominence', prominence)
    }
    if (current.current !== next) {
      current.current = next
      setActive(next)
    }
  }

  function settle() {
    if (motion.current || drag.current) return
    const index = nearest(scrollPosition())
    const original = sideCopies + wrapIndex(index - sideCopies, count)
    // Las copias de los extremos permiten seguir desplazando en la misma dirección.
    if (original !== index) center(original)
    paint()
  }

  function moveTo(index, duration = 440) {
    const next = Math.max(0, Math.min(gallery.length - 1, index))
    const element = track.current
    stopMotion()
    const from = element.scrollLeft
    const to = centerOffset(next)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion || Math.abs(to - from) < 1) {
      center(next)
      settle()
      return
    }

    element.dataset.animating = 'true'
    const start = performance.now()
    function advance(now) {
      const elapsed = Math.min(1, (now - start) / duration)
      const eased = elapsed * elapsed * (3 - 2 * elapsed)
      element.scrollLeft = from + (to - from) * eased
      if (elapsed < 1) {
        motion.current = requestAnimationFrame(advance)
      } else {
        motion.current = 0
        delete element.dataset.animating
        settle()
      }
    }
    motion.current = requestAnimationFrame(advance)
  }

  function onScroll() {
    if (!frame.current) {
      frame.current = requestAnimationFrame(() => {
        frame.current = 0
        paint()
      })
    }
    if (!('onscrollend' in track.current)) {
      clearTimeout(settleTimer.current)
      settleTimer.current = setTimeout(settle, 150)
    }
  }

  function onKeyDown(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    moveTo(current.current + (event.key === 'ArrowRight' ? 1 : -1))
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0 || count < 2) return
    const element = track.current
    const interrupted = Boolean(motion.current)
    if (interrupted) element.dataset.dragging = 'true'
    stopMotion()
    suppressClick.current = false
    const position = scrollPosition()
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: element.scrollLeft,
      position,
      index: nearest(position),
      started: performance.now(),
      interrupted,
      moved: false,
    }
  }

  function dragTrack(event) {
    const gesture = drag.current
    if (!gesture || event.pointerId !== gesture.id) return
    const dx = event.clientX - gesture.x
    const element = track.current
    if (!gesture.moved) {
      const dy = Math.abs(event.clientY - gesture.y)
      if (dy >= 8 && dy > Math.abs(dx)) {
        finishDrag(event)
        return
      }
      if (Math.abs(dx) < 8 || Math.abs(dx) < dy * 1.2) return
      gesture.moved = true
      suppressClick.current = true
      element.dataset.dragging = 'true'
      element.setPointerCapture(event.pointerId)
    }
    element.scrollLeft = gesture.left - dx
    onScroll()
  }

  function finishDrag(event) {
    const gesture = drag.current
    if (!gesture || event.pointerId !== gesture.id) return
    if (event.type === 'lostpointercapture' && event.target !== event.currentTarget) return
    drag.current = null
    const position = scrollPosition()
    let target = nearest(position)
    if (gesture.moved && event.type === 'pointerup' && target === gesture.index) {
      const progress = position - gesture.position
      const travel = track.current.scrollLeft - gesture.left
      const flick = Math.abs(travel) >= 24 && performance.now() - gesture.started < 270
      if (Math.abs(progress) >= .24 || flick) target += Math.sign(travel)
    }
    if (gesture.moved || gesture.interrupted) {
      const remaining = Math.min(1, Math.abs(target - position))
      moveTo(target, 155 + remaining * 180)
    }
    delete track.current.dataset.dragging
  }

  function preventSwipeClick(event) {
    if (!suppressClick.current || event.detail === 0) return
    suppressClick.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  return <div className="featured-works-carousel" role="region" aria-label="Arreglos destacados del catálogo">
    <div className="featured-works-stage">
      <div className="featured-works-track" id="trabajos-destacados" ref={track} onScroll={onScroll}
        tabIndex={products.length > 1 ? 0 : undefined} aria-label="Fotos de los arreglos" onKeyDown={onKeyDown}
        onPointerDown={startDrag} onPointerMove={dragTrack} onPointerUp={finishDrag} onWheel={stopMotion}
        onPointerCancel={finishDrag} onLostPointerCapture={finishDrag} onClickCapture={preventSwipeClick}>
        {gallery.map((product, index) => {
          const duplicate = index < sideCopies || index >= sideCopies + count
          const centered = active === index
          return <figure key={product.id + '-' + index} className="featured-works-slide" data-active={centered} aria-hidden={duplicate || undefined}>
            <button type="button" className="featured-works-image" aria-current={centered && !duplicate ? 'true' : undefined}
              aria-label={'Centrar foto de ' + product.nombre} tabIndex={duplicate ? -1 : undefined}
              onMouseDown={duplicate ? event => event.preventDefault() : undefined} onClick={() => moveTo(index)}>
              <ProductImage image={product.imagen} alt="" width="900" height="900" decoding="async" draggable={false}
                loading={Math.abs(index - sideCopies) <= 1 ? 'eager' : 'lazy'} fetchPriority={index === sideCopies ? 'high' : undefined}/>
            </button>
            <figcaption className="featured-works-caption">
              <h2>{product.nombre}</h2>
              {product.descripcion && <p>{product.descripcion}</p>}
              <a href={searchUrl(product.nombre)} className="featured-works-link" tabIndex={centered && !duplicate ? undefined : -1}>
                Ver en el catálogo <Icon name="arrow" size={16}/>
              </a>
            </figcaption>
          </figure>
        })}
      </div>
    </div>
    {products.length > 1 && <div className="featured-works-controls">
      <div className="featured-works-position" aria-hidden="true">
        {positionLabel(activeProduct + 1)}
        <span className="featured-works-progress" style={{'--progress': (activeProduct + 1) / count * 100 + '%'}}/>
        <span>{positionLabel(count)}</span>
      </div>
      <span className="sr-only" role="status">Foto {activeProduct + 1} de {count}. {products[activeProduct].nombre}</span>
      <div className="featured-works-arrows">
        <button type="button" onClick={() => moveTo(current.current - 1)}
          aria-label="Foto anterior de trabajos" aria-controls="trabajos-destacados"><Icon name="arrow" size={20}/></button>
        <button type="button" onClick={() => moveTo(current.current + 1)}
          aria-label="Siguiente foto de trabajos" aria-controls="trabajos-destacados"><Icon name="arrow" size={20}/></button>
      </div>
    </div>}
  </div>
}
