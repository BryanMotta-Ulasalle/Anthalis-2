import test from 'node:test'
import assert from 'node:assert/strict'
import {flowers,createDesign,designErrors,designMessage,designSummary,wordCount,referenceImageError} from '../src/features/bouquet/designerModel.js'
import {whatsappLink} from '../src/utils/content.js'
import {businessWhatsApp} from '../src/config/site.js'

test('diseño recupera las preferencias por flor y no inventa cantidades ni talla',()=>{
  const draft=createDesign({flowers:['lirios','rosas','lisianthus'],flowerColors:{lirios:'blanco',rosas:'rosado',lisianthus:'lila'},wrapping:'negro'})
  assert.equal(draft.composition,'choose')
  assert.deepEqual(draft.flowers.map(f=>[f.id,f.color,f.quantity]),[['lirios','blanco',''],['lisianthus','lila',''],['rosas','rosado','']])
  assert.equal(draft.wrapping,'negro')
  assert.equal(createDesign({flowers:['rosas'],color:'rojo'}).flowers[0].color,'rojo')
  assert.match(designMessage(createDesign({color:'morado'})),/Color de flores preferido: Morado/)
  assert.equal(flowers.length,12)
  assert.deepEqual(flowers.find(f=>f.id==='mini-girasoles').colors,['amarillo'])
  assert.deepEqual(flowers.find(f=>f.id==='tulipanes').colors,['blanco','rosado','fucsia','morado','rojo','amarillo','naranja'])
  assert(!('size' in draft || 'price' in draft || 'volume' in draft))
})

test('composición y cantidades delegables, cantidades enteras opcionales y presupuesto por decisión',()=>{
  const draft=createDesign()
  assert.deepEqual(designErrors(draft),{})
  assert.match(designMessage(draft),/Composición y cantidades a elección de Anthalis/)
  draft.composition='choose'
  assert(designErrors(draft).flowers)
  draft.flowers=[{id:'rosas',color:'blanco',quantity:'',other:''}]
  assert.deepEqual(designErrors(draft),{})
  for(const quantity of ['0','-1','1.5','1e2','10000']) {draft.flowers[0].quantity=quantity;assert(designErrors(draft).flowers)}
  draft.flowers[0].quantity='12'
  assert.match(designMessage(draft),/12 unidades solicitadas/)
  draft.budgetMode='amount'
  for(const amount of ['','0','-1','1.001']) {draft.budget=amount;assert(designErrors(draft).budget)}
  draft.budget='150,50'
  assert.match(designMessage(draft),/Aproximado: S\/ 150.50/)
  draft.budgetMode='options'
  assert.doesNotMatch(designMessage(draft),/150.50/)
  assert.match(designMessage(draft),/conocer las opciones y sus precios/)
})

test('extras desmarcados no se envían, ni se pierden al cambiar su selección',()=>{
  const draft=createDesign()
  assert(Object.values(draft.decorations).every(d=>!d.enabled))
  assert(Object.values(draft.gifts).every(g=>!g.enabled))
  draft.decorations.phrase={enabled:true,color:'negro'}
  draft.decorations.crown={enabled:true,color:'plateado'}
  draft.decorations.butterflies={enabled:true,color:'anthalis'}
  draft.gifts.chocolates={enabled:true,presentation:'separate'}
  draft.gifts.teddy={enabled:true,presentation:'integrated'}
  let message=designMessage(draft)
  for(const text of ['texto y extensión por coordinar','Negro','Plateado','A elección de Anthalis','Chocolates: Por separado','Peluche: Integrado en el ramo']) assert(message.includes(text))
  draft.decorations.phrase.enabled=false
  draft.gifts.chocolates.enabled=false
  message=designMessage(draft)
  assert(!message.includes('Cinta con frase'))
  assert(!message.includes('Chocolates:'))
  assert.equal(draft.decorations.phrase.color,'negro')
  assert.equal(draft.gifts.chocolates.presentation,'separate')
})

test('dedicatoria bloquea 46 y carta bloquea 251 palabras sin descartar el texto',()=>{
  const draft=createDesign()
  assert.equal(wordCount('  Hola\n mamá\t y  papá 🌹 '),5)
  draft.dedication.enabled=true
  assert(designErrors(draft).dedication)
  draft.dedication.text=Array(45).fill('flor').join(' ')
  assert.deepEqual(designErrors(draft),{})
  draft.dedication.text+=' flor'
  assert(designErrors(draft).dedication)
  assert.equal(designMessage(draft),'')
  const text=draft.dedication.text
  draft.dedication.type='letter'
  assert.equal(draft.dedication.text,text)
  assert.deepEqual(designErrors(draft),{})
  assert.match(designMessage(draft),/Carta personalizada A4 · Adicional S\/ 1.00/)
  draft.dedication.text=Array(250).fill('palabra').join(' ')
  assert.deepEqual(designErrors(draft),{})
  draft.dedication.text+=' palabra'
  assert(designErrors(draft).dedication)
  draft.dedication.enabled=false
  assert.deepEqual(designErrors(draft),{})
  assert(!designMessage(draft).includes('Carta personalizada A4'))
})

test('resumen completo conserva otra flor, otro envoltorio y prepara WhatsApp sin enlaces locales',()=>{
  const draft=createDesign()
  draft.composition='choose';draft.flowers=[{id:'otra',color:'anthalis',quantity:'',other:'Peonías'}]
  draft.style='frontal';draft.wrapping='otro'
  assert(designErrors(draft).wrapping)
  draft.wrappingOther='Verde oliva';draft.ribbon='dorado';draft.notes='Para mamá & papá 🌷'
  const message=designMessage(draft,'mi-idea.jpg')
  for(const text of ['Peonías','Frontal','Verde oliva','Dorado',draft.notes,'mi-idea.jpg','directamente en WhatsApp']) assert(message.includes(text))
  assert.equal(designSummary(draft).at(-1).title,'Dedicatoria')
  assert.doesNotMatch(message,/blob:|file:|precio final:|subtotal|talla|volumen/i)
  const url=new URL(whatsappLink(businessWhatsApp,message))
  assert.equal(url.pathname,'/'+businessWhatsApp)
  assert.equal(url.searchParams.get('text'),message)
})

test('referencia solo admite imágenes compatibles de hasta 10 MB',()=>{
  assert.equal(referenceImageError({type:'image/jpeg',size:10*1024*1024}),'')
  assert(referenceImageError({type:'image/jpeg',size:10*1024*1024+1}))
  assert(referenceImageError({type:'image/svg+xml',size:10}))
  assert(referenceImageError({type:'video/mp4',size:10}))
  for(const type of ['image/png','image/webp']) assert.equal(referenceImageError({type,size:300}),'')
})
