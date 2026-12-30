import {businessWhatsApp} from '../../config/site.js'
import {whatsappLink} from '../../utils/content.js'
import {normalizeProductType} from '../catalog/catalogModel.js'
import {createDesign,designErrors,choiceLabel,flowerLabel} from './designerModel.js'
import {validQuoteBudget,formatQuoteBudget} from './quoteBudget.js'
import {productAttributes,formatFlowerQuantity} from './productAttributes.js'

export function arrangementCustomizationMessage(product, productUrl = '') {
  const code = String(product?.codigo ?? '').trim()
  const cleanUrl = String(productUrl || product?.url || '').trim()
  return [
    '¡Hola, Anthalis! Quisiera modificar este arreglo.',
    '',
    `Producto: ${product?.nombre ?? ''}`,
    `Código: ${code || 'Ref.: ' + (product?.id ?? '')}`,
    ...(cleanUrl ? [cleanUrl] : []),
  ].join('\n')
}

export function productCustomization(product, { phone = businessWhatsApp, productUrl = '' } = {}) {
  const type = normalizeProductType(product?.tipo_producto)
  if (type === 'ramo') {
    return { mode: 'customizer', type, label: 'Personalizar este ramo', href: null }
  }
  const label = type === 'centro_de_mesa'
    ? 'Personalizar este centro de mesa'
    : 'Personalizar este arreglo'
  return {
    mode: 'whatsapp',
    type,
    label,
    href: whatsappLink(phone, arrangementCustomizationMessage(product, productUrl)),
  }
}

export const decorationNames={phrase:'Cinta personalizada',crown:'Corona decorativa',butterflies:'Mariposas decorativas'}
export const giftNames={chocolates:'Chocolates',teddy:'Peluche'}
export const originalText=value=>value?choiceLabel(value):'No especificado en la ficha; conservar el diseño original'
export const originalFlowerText=flower=>`${flowerLabel(flower.id)} · ${flower.colors.length?flower.colors.map(choiceLabel).join(' / '):'Color original no especificado'} · ${flower.quantityLabel}`
const presentationText=value=>value==='integrated'?'Integrado en el ramo':value==='separate'?'Por separado':'Presentación original no especificada'

export function createPersonalization(product) {
  const original=productAttributes(product)
  const colors={phrase:['rosado','blanco','negro','morado'],crown:['dorado','plateado'],butterflies:['anthalis','dorado','plateado']}
  return {
    ...createDesign(),original,modifyFlowers:false,composition:'choose',
    flowers:original.flowers.map(f=>({id:f.id,color:'original',quantity:f.quantity,unit:f.unit,quantityMode:'original',other:''})),
    style:'original',wrapping:'original',ribbon:'original',ribbonOther:'',
    decorations:Object.fromEntries(Object.entries(original.decorations).map(([key,value])=>[key,{action:value.included?'keep':'none',color:colors[key].includes(value.color)?value.color:colors[key][0],changePhrase:false}])),
    gifts:Object.fromEntries(Object.entries(original.gifts).map(([key,value])=>[key,{action:value.included?'keep':'none',presentation:value.included?'original':'integrated',changeModel:false}])),
  }
}

export function personalizationErrors(draft) {
  const errors=designErrors({...draft,budgetMode:'options',composition:draft.modifyFlowers?'choose':'anthalis',flowers:draft.flowers.map(f=>({...f,quantity:f.quantityMode==='custom'?f.quantity:''}))})
  if(draft.budgetMode==='amount'&&!validQuoteBudget(draft.budget,{required:true})) errors.budget='Indica un monto mayor a cero, con hasta dos decimales. No hay rangos predefinidos.'
  if(draft.modifyFlowers&&draft.flowers.some(f=>f.quantityMode==='custom'&&!f.quantity)) errors.flowers='Indica las cantidades solicitadas o deja su elección a Anthalis.'
  if(draft.ribbon==='otro'&&!draft.ribbonOther.trim()) errors.ribbon='Indica el otro color de lazo que prefieres.'
  return errors
}

function flowerChanges(draft) {
  const base=draft.original.flowers
  if(!draft.modifyFlowers) return 'Mantener la composición original.\n'+(base.map(originalFlowerText).join('\n')||draft.original.description)
  const lines=draft.flowers.map(f=>{
    const original=base.find(row=>row.id===f.id)
    const color=f.color==='original'?(original?.colors.length?original.colors.map(choiceLabel).join(' / '):'Color original no especificado'):choiceLabel(f.color)
    const quantity=f.quantityMode==='original'?(original?.quantityLabel||'Conservar cantidad original'):f.quantityMode==='anthalis'?'Cantidad a elección de Anthalis':formatFlowerQuantity(f.quantity,f.unit)+' (cantidad solicitada)'
    const same=original&&f.color==='original'&&f.quantityMode==='original'
    return `${same?'Mantener':original?'Modificar':'Añadir'}: ${flowerLabel(f.id)}${f.id==='otra'&&f.other.trim()?': '+f.other.trim():''} · ${color} · ${quantity}`
  })
  for(const f of base) if(!draft.flowers.some(row=>row.id===f.id)) lines.push('Retirar: '+flowerLabel(f.id))
  lines.push('Conservar los follajes y detalles originales no modificados; confirmar la composición definitiva.')
  return lines.join('\n')
}

export function personalizationSummary(draft,referenceName='') {
  const {original}=draft
  const decorations=Object.entries(draft.decorations).map(([key,d])=>{
    const base=original.decorations[key],label=decorationNames[key]
    if(base.included) {
      if(d.action==='remove') return 'Retirar: '+label
      if(d.action==='keep') return `Mantener: ${label} · ${base.color||'Color original'}${key==='phrase'?' · Conservar la frase original':''}`
      return `Modificar: ${label} · ${choiceLabel(d.color)}${key==='phrase'?(d.changePhrase?' · Cambiar la frase original (por coordinar en WhatsApp)':' · Conservar la frase original'):''}`
    }
    return d.action==='add'?`Añadir: ${label} · ${choiceLabel(d.color)}${key==='phrase'?' · Frase por coordinar en WhatsApp':''}`:''
  }).filter(Boolean).join('\n')||'Sin cambios ni complementos adicionales solicitados.'
  const gifts=Object.entries(draft.gifts).map(([key,g])=>{
    const base=original.gifts[key],label=giftNames[key]
    if(base.included) {
      if(g.action==='remove') return 'Retirar: '+label
      if(g.action==='keep'||(g.action==='modify'&&!g.changeModel&&(g.presentation==='original'||g.presentation===base.presentation))) return `Mantener: ${label} · ${presentationText(base.presentation)}${base.model?' · '+base.model:' · Modelo original'}`
      return `Modificar: ${label} · ${g.presentation==='original'?'Mantener la presentación original':presentationText(g.presentation)} · ${g.changeModel?'Cambiar el modelo original (por coordinar)':'Conservar el modelo original'}`
    }
    return g.action==='add'?`Añadir: ${label} · ${presentationText(g.presentation)} · Modelo por coordinar`:''
  }).filter(Boolean).join('\n')||'Sin cambios ni regalos adicionales solicitados.'
  return [
    {step:0,title:'Presupuesto',text:draft.budgetMode==='amount'?'Presupuesto aproximado: S/ '+formatQuoteBudget(draft.budget):'Prefiero conocer las opciones y sus precios.'},
    {step:1,title:'Composición floral',text:flowerChanges(draft)},
    {step:2,title:'Estilo y acabado',text:[
      draft.style==='original'?'Mantener el estilo original'+(original.style?' ('+choiceLabel(original.style)+')':''):'Cambiar estilo a: '+choiceLabel(draft.style),
      draft.wrapping==='original'?'Mantener el envoltorio original'+(original.wrapping?' ('+original.wrapping+')':''):'Cambiar envoltorio a: '+(draft.wrapping==='otro'?draft.wrappingOther.trim():choiceLabel(draft.wrapping)),
      draft.ribbon==='original'?'Mantener el lazo original'+(original.ribbon?' ('+original.ribbon+')':''):'Cambiar lazo a: '+(draft.ribbon==='otro'?draft.ribbonOther.trim():choiceLabel(draft.ribbon)),
    ].join('\n')},
    {step:3,title:'Complementos decorativos',text:decorations},
    {step:3,title:'Regalos y acompañamientos',text:gifts},
    {step:4,title:'Otros cambios',text:draft.notes.trim()||'Sin indicaciones adicionales.'},
    {step:4,title:'Imagen de referencia',text:referenceName?`${referenceName} — la adjuntaré directamente en WhatsApp.`:'Sin imagen de referencia.'},
    {step:5,title:'Dedicatoria',text:draft.dedication.enabled?(draft.dedication.type==='letter'?'Carta personalizada A4 · Adicional S/ 1.00':'Tarjeta A7 · Incluida en el pedido')+'\n'+draft.dedication.text.trim():'Sin mensaje especial.'},
  ]
}

export function personalizationMessage(draft,referenceName='') {
  if(Object.keys(personalizationErrors(draft)).length) return ''
  const original=draft.original
  return [
    'Hola Anthalis, quisiera cotizar la personalización de un ramo del catálogo.',
    `Producto original: ${original.name}\nCódigo: ${original.code||'Sin código comercial; referencia '+original.id}\nID: ${original.id}\nDescripción original: ${original.description}`,
    ...personalizationSummary(draft,referenceName).map(section=>section.title+':\n'+section.text),
    'Conservar todas las características originales no modificadas. Los elementos que se mantienen no son adicionales.',
    'Confirmar disponibilidad, modelos, cantidades, posibilidades de integración y cotización final por WhatsApp. Esta solicitud no confirma un pedido.',
  ].join('\n\n')
}
