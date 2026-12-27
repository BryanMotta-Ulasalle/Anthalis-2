// Ambientación visual de cada colección, tomada de las páginas del catálogo original.
// Una colección nueva añadida en la hoja recibe un ambiente de reserva por turno.
const ambience = {
  'princesa': { bg: '#f0ccd5', ink: '#431522', soft: '#693744' },
  'princesa-premium': { bg: '#ebc5d5', ink: '#431522', soft: '#693744' },
  'detalles': { bg: '#c7ad87', ink: '#311f18', soft: '#543d2a' },
  'reyna': { bg: '#650f1b', ink: '#fff1e9', soft: '#f1cfc5' },
  'reyna-premium': { bg: '#420e17', ink: '#fff1e9', soft: '#f1cfc5' },
  'sorpresa-premium': { bg: '#1e1718', ink: '#fff1e9', soft: '#e9c9c1' },
  'suspiros': { bg: '#6e5644', ink: '#f7f0e6', soft: '#e6d6c2' },
  'face-to-face': { bg: '#26331f', ink: '#f2eee4', soft: '#cfd8c3' },
  'abrazos-de-flor': { bg: '#8a1426', ink: '#fdf0ec', soft: '#f3cfcf' },
  'todo-de-mi': { bg: '#f2c6dc', ink: '#2b1520', soft: '#5d3546' },
  'luna-de-rosa': { bg: '#2a1518', ink: '#f7ede9', soft: '#dcc2c5', texture: 'marmol' },
  'orbitas-doradas': { bg: '#8fbac9', ink: '#0f222a', soft: '#21424f' },
}
const reserve = [
  { bg: '#3b2a1f', ink: '#f6eee2', soft: '#dccbb6' },
  { bg: '#1d2a33', ink: '#eef2f4', soft: '#c3d0d8' },
  { bg: '#5a1f2c', ink: '#fbeef0', soft: '#ebc7cd' },
]
export function collectionAmbience(id, index = 0) {
  return ambience[id] || reserve[index % reserve.length]
}
export function collectionStyle(id, index) {
  const a = collectionAmbience(id, index)
  return { '--c-bg': a.bg, '--c-ink': a.ink, '--c-soft': a.soft }
}
export const collectionTexture = (id, index) => collectionAmbience(id, index).texture || null

// Paleta suave de las tarjetas del inicio; el catálogo conserva su ambientación.
const cardColors = {detalles:'#dfcca9', princesa:'#efd2dd', reyna:'#d6b7ba'}
export function collectionCardStyle(id, index) {
  return Object.hasOwn(cardColors,id)
    ? {'--c-bg':cardColors[id], '--c-ink':'#38241f', '--c-soft':'#59453e'}
    : collectionStyle(id,index)
}

// Textos de reserva: una descripción escrita en categorias tiene prioridad.
const descriptions = {
  'detalles': 'Pequeños gestos, grandes sentimientos.\n\nRamos de talla pequeña, perfectos para sorprender de una manera delicada y especial.',
  'princesa': 'La delicadeza hecha flores.\n\nCreaciones que combinan romanticismo, dulzura y elegancia en cada pétalo.',
  'princesa-premium': 'La delicadeza de los tulipanes en el centro de tu regalo. Solos o acompañados de gerberas y lirios, para dedicar un momento lleno de ternura.',
  'reyna': 'La grandeza de un sentimiento.\n\nCreaciones imponentes y sofisticadas que expresan admiración, pasión y distinción.',
  'reyna-premium': 'Tulipanes que hablan por ti. Ramos con follaje y combinaciones con gerberas y lirios para regalar un gesto de admiración.',
  'sorpresa-premium': 'Una sorpresa que reúne rosas y lirios en un mismo abrazo floral. Un diseño para acompañar esas palabras que quieres hacer inolvidables.',
  'suspiros': 'Hay emociones que empiezan con un suspiro. Tulipanes, rosas y girasoles para convertir lo que sientes en un gesto de flores.',
  'face-to-face': 'Flores para ese encuentro que tanto esperas. Rosas y lirios en ramos pensados para expresar de cerca lo que llevas dentro.',
  'abrazos-de-flor': 'Un abrazo hecho de rosas rosadas y lirios blancos. Un ramo para acompañar con flores a esa persona que quieres tener cerca.',
  'todo-de-mi': 'Una forma de decirlo todo con flores. Gerberas, rosas, lirios y tulipanes en diseños para compartir una parte de ti.',
  'luna-de-rosa': 'Las rosas como protagonistas de tu dedicatoria. Tonos rojos, rosados y claros para dar forma a un gesto romántico.',
  'orbitas-doradas': 'La alegría de los girasoles para iluminar una dedicatoria. Solos o en compañía de rosas y otras flores, con la calidez de sus tonos dorados.',
  'aniversarios': 'Flores para celebrar lo que han compartido y todo lo que está por venir. Una dedicatoria para seguir sumando momentos juntos.',
}

export function collectionDescription(collection) {
  return collection.descripcion?.trim()
    || (Object.hasOwn(descriptions, collection.id) ? descriptions[collection.id] : 'Encuentra el detalle que acompaña tu momento.')
}
