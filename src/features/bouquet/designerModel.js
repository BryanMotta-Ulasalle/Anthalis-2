import {filterLabel,normalizeBouquetFilters} from '../bouquet-search/flowerFilters.js'
import {validCustomBudget} from './customBouquet.js'
import {formatQuoteBudget} from './quoteBudget.js'

export const flowers = [
  ['rosas','Rosas',['blanco','rosado','morado','azul','rojo']],
  ['lirios','Lirios',['blanco','rosado','morado','rojo','azul']],
  ['gerberas','Gerberas',['blanco','rosado','amarillo','rojo','naranja']],
  ['girasoles','Girasoles',['amarillo']],
  ['mini-girasoles','Mini girasoles',['amarillo']],
  ['tulipanes','Tulipanes',['blanco','rosado','fucsia','morado','rojo','amarillo','naranja']],
  ['astromelias','Astromelias',['blanco','rosado','rojo','amarillo','morado']],
  ['mini-rosas','Mini rosas',['blanco','rojo','fucsia','amarillo','rosado']],
  ['anturios','Anturios',['blanco','rojo','rosado','verde']],
  ['hortensias','Hortensias',['blanco','rosado','morado','azul']],
  ['claveles-rellenos','Claveles rellenos',['rojo','blanco','rosado']],
  ['claveles-chinos','Claveles chinos',['rojo','blanco','rosado']],
].map(([id,label,colors])=>({id,label,colors}))
export const swatches={blanco:'#fffdf8',rosado:'#e9b4c9',morado:'#825097',azul:'#345cac',rojo:'#af243d',amarillo:'#e8c84c',naranja:'#e8994e',fucsia:'#cd3583',verde:'#66885a',negro:'#252220',beige:'#ddc8aa',lila:'#bda7d4',celeste:'#9bcddd',dorado:'#c8a45c',plateado:'#c1c6ca'}
export const wrapperColors=['negro','blanco','rosado','rojo','beige','lila','azul','celeste','otro','anthalis']
export const ribbonColors=['blanco','rosado','rojo','dorado','lila','azul','anthalis']
export const choiceLabel=value=>value==='original'?'Mantener el original':value==='anthalis'?'A elección de Anthalis':value==='any'?'Cualquier color':value==='otro'?'Otro color':filterLabel(value||'')
export const flowerLabel=id=>flowers.find(f=>f.id===id)?.label || (id==='otra'?'Otra flor':filterLabel(id))
export const wordCount=text=>(String(text).trim().match(/\S+/gu)||[]).length
export const dedicationLimit=draft=>draft.dedication.type==='letter'?250:45

export function createDesign(preferences) {
  const initial=normalizeBouquetFilters(preferences)
  return {
    composition:initial.flowers.length?'choose':'anthalis',
    floralColor:initial.color||'anthalis',
    flowers:initial.flowers.map(id=>({id,color:initial.flowerColors[id]||initial.color||'anthalis',quantity:'',other:''})),
    budgetMode:'options',budget:'',style:'anthalis',wrapping:initial.wrapping||'anthalis',wrappingOther:'',ribbon:'anthalis',
    decorations:{phrase:{enabled:false,color:'rosado'},crown:{enabled:false,color:'dorado'},butterflies:{enabled:false,color:'anthalis'}},
    gifts:{chocolates:{enabled:false,presentation:'integrated'},teddy:{enabled:false,presentation:'integrated'}},
    notes:'',dedication:{enabled:false,type:'card',text:''},
  }
}

export function designErrors(draft) {
  const errors={}
  if(draft.composition==='choose') {
    if(!draft.flowers.length) errors.flowers='Elige al menos una flor o deja la composición a elección de Anthalis.'
    else if(draft.flowers.some(f=>f.quantity!=='' && !/^[1-9]\d{0,3}$/.test(String(f.quantity)))) errors.flowers='Las cantidades deben ser números enteros entre 1 y 9999, o quedar a elección de Anthalis.'
  }
  if(draft.budgetMode==='amount' && (!draft.budget.trim() || !validCustomBudget(draft.budget))) errors.budget='Indica un presupuesto mayor a cero, con un máximo de dos decimales.'
  if(draft.wrapping==='otro' && !draft.wrappingOther.trim()) errors.wrapping='Indica el otro color de envoltorio que prefieres.'
  if(draft.dedication.enabled) {
    if(!draft.dedication.text.trim()) errors.dedication='Escribe tu mensaje especial o selecciona «No».'
    else if(wordCount(draft.dedication.text)>dedicationLimit(draft)) errors.dedication='Tu mensaje supera el máximo de '+dedicationLimit(draft)+' palabras.'
  }
  return errors
}

export function designSummary(draft,referenceName='') {
  const floral=draft.composition==='anthalis'?'Composición y cantidades a elección de Anthalis.'+(draft.floralColor!=='anthalis'?'\nColor de flores preferido: '+choiceLabel(draft.floralColor):''):draft.flowers.map(f=>
    `${flowerLabel(f.id)}${f.id==='otra'?(f.other.trim()?': '+f.other.trim():' (a coordinar por WhatsApp)'):''} · ${choiceLabel(f.color)} · ${f.quantity?f.quantity+' unidades solicitadas':'Cantidad a elección de Anthalis'}`
  ).join('\n')
  const decorations=Object.entries(draft.decorations).filter(([,d])=>d.enabled).map(([key,d])=>
    `${{phrase:'Cinta con frase (texto y extensión por coordinar)',crown:'Corona decorativa',butterflies:'Mariposas decorativas'}[key]}: ${choiceLabel(d.color)}`
  ).join('\n')||'Sin complementos decorativos.'
  const gifts=Object.entries(draft.gifts).filter(([,g])=>g.enabled).map(([key,g])=>
    `${key==='chocolates'?'Chocolates':'Peluche'}: ${g.presentation==='integrated'?'Integrado'+(key==='chocolates'?'s':'')+' en el ramo':'Por separado'}`
  ).join('\n')||'Sin regalos adicionales.'
  return [
    {step:0,title:'Composición floral',text:floral},
    {step:0,title:'Presupuesto',text:draft.budgetMode==='amount'?'Aproximado: S/ '+formatQuoteBudget(draft.budget):'Prefiero conocer las opciones y sus precios.'},
    {step:1,title:'Estilo y acabado',text:`Estilo: ${choiceLabel(draft.style)}\nEnvoltorio: ${draft.wrapping==='otro'?draft.wrappingOther.trim():choiceLabel(draft.wrapping)}\nLazo: ${choiceLabel(draft.ribbon)}`},
    {step:2,title:'Complementos decorativos',text:decorations},
    {step:2,title:'Regalos y acompañamientos',text:gifts},
    {step:3,title:'Indicaciones adicionales',text:draft.notes.trim()||'Sin indicaciones adicionales.'},
    {step:3,title:'Imagen de referencia',text:referenceName?`${referenceName} — la adjuntaré directamente en WhatsApp.`:'Sin imagen de referencia.'},
    {step:4,title:'Dedicatoria',text:draft.dedication.enabled?(draft.dedication.type==='letter'?'Carta personalizada A4 · Adicional S/ 1.00':'Tarjeta A7 · Incluida en el pedido')+'\n'+draft.dedication.text.trim():'Sin mensaje especial.'},
  ]
}

export function designMessage(draft,referenceName='') {
  if(Object.keys(designErrors(draft)).length) return ''
  return ['Hola Anthalis, quisiera solicitar una cotización para diseñar mi ramo.',
    ...designSummary(draft,referenceName).map(section=>section.title+':\n'+section.text),
    'Las fotos son referenciales. Flores, colores, cantidades, complementos, modelos de regalos y su integración están sujetos a confirmación.',
    '¿Me ayudan con la composición definitiva, la cotización y las condiciones de entrega?'
  ].join('\n\n')
}

export function referenceImageError(file) {
  if(!file) return ''
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)) return 'Elige una imagen JPG, PNG o WebP.'
  return file.size>10*1024*1024?'La imagen debe pesar como máximo 10 MB.':''
}
