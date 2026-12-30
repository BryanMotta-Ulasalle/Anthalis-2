import catalog from './catalog.json' with {type:'json'}
import images from './image-manifest.json' with {type:'json'}
import {cloudinaryImageUrl} from '../utils/imageSource.js'
export const backup=catalog
export const valuesOf=rows=>Object.fromEntries(rows.map(row=>[row.clave,row.valor]))
export const imageFor = key => {
  const clean = String(key ?? '').trim()
  return cloudinaryImageUrl(clean) || (Object.hasOwn(images, clean) ? images[clean].src : '') || (/^(suspiros|face-to-face|abrazos-de-flor|todo-de-mi|luna-de-rosa|orbitas-doradas)-0[1-4]$/.test(clean) || ['hero', 'logo'].includes(clean) ? '/media/' + clean + '.webp' : '/media/pendiente.svg')
}
export const imageSize=key=>Object.hasOwn(images,key)?images[key]:{width:900,height:900}

