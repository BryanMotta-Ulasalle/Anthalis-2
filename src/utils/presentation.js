// Solo los importes confirmados se publican como precios de venta.
export const requiresQuote = product => !String(product.precio ?? '').trim() || product.consultar_precio === 'SI' || product.precio_tipo !== 'CONFIRMADO'

// Actualiza los rótulos anteriores sin que una hoja aún sin editar los reponga.
// Los títulos personalizados nuevos de Google Sheets se siguen respetando.
export function customerHomeContent(content) {
  const hero={...content}
  const title=(prefix,accent)=>`${prefix??''} ${accent??''}`.replace(/\s+/g,' ').trim().toLocaleLowerCase('es')
  if(title(hero.buscador_titulo,hero.buscador_acento)==='busca tu ramo perfecto'){
    hero.buscador_titulo='Encuentra tu';hero.buscador_acento='ramo ideal'
  }
  if(title(hero.favoritos_titulo,hero.favoritos_acento)==='los favoritos de nuestros clientes'){
    hero.favoritos_titulo='Ramos';hero.favoritos_acento='destacados'
  }
  if(String(hero.boton??'').trim().toLocaleLowerCase('es')==='explorar arreglos'){
    hero.boton='Explorar catálogo'
  }
  return hero
}

const customerAnswers = {
  comprar: 'Elige tus arreglos, ajusta las cantidades y completa los detalles. Revisa tu mensaje y envíalo por WhatsApp para coordinar disponibilidad, pago y entrega con Anthalis.',
  precio: 'Los precios publicados corresponden a los arreglos indicados. Si un diseño aparece como «Por cotizar», consulta su importe por WhatsApp. El costo de entrega se coordina por separado.',
}

// Compatibilidad con las respuestas antiguas que aún publica la hoja conectada.
export function customerQuestion(question) {
  if (customerAnswers[question.id] && /demostraci[oó]n|prueba|propuesta|fictici[oa]/i.test(question.respuesta)) {
    return { ...question, respuesta: customerAnswers[question.id] }
  }
  return question
}
