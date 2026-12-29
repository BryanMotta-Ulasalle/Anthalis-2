import test from 'node:test'
import assert from 'node:assert/strict'
import {backup} from '../src/config/data.js'
import {productAttributes} from '../src/features/bouquet/productAttributes.js'
import {createPersonalization,personalizationErrors,personalizationSummary,personalizationMessage} from '../src/features/bouquet/personalizationModel.js'
import {validQuoteBudget,formatQuoteBudget} from '../src/features/bouquet/quoteBudget.js'
import {parseSection,validateSection,whatsappLink} from '../src/utils/content.js'
import {businessWhatsApp} from '../src/config/site.js'

const product=id=>structuredClone(backup.productos.find(p=>p.id===id))
const clone=value=>structuredClone(value)

test('todos los productos producen una ficha dinámica sin mutar datos ni inventar atributos ausentes',()=>{
  const before=JSON.stringify(backup)
  for(const p of backup.productos){
    const draft=createPersonalization(p),{original}=draft
    assert.equal(original.id,p.id)
    assert.equal(original.name,p.nombre)
    assert.equal(original.code,p.codigo)
    assert.equal(draft.style,'original');assert.equal(draft.wrapping,'original');assert.equal(draft.ribbon,'original')
    assert.equal(draft.modifyFlowers,false)
    assert.deepEqual(personalizationErrors(draft),{})
    assert(personalizationMessage(draft).includes(p.nombre))
    for(const [key,extra] of Object.entries(original.decorations)) assert.equal(draft.decorations[key].action,extra.included?'keep':'none')
    for(const [key,gift] of Object.entries(original.gifts)) assert.equal(draft.gifts[key].action,gift.included?'keep':'none')
  }
  assert.equal(JSON.stringify(backup),before)
  const original=productAttributes(product('princesa-pg2'))
  assert.equal(original.style,'');assert.equal(original.ribbon,'');assert.equal(original.wrapping,'')
  assert.equal(original.flowers.find(f=>f.id==='rosas').quantity,'20')
  assert.equal(original.flowers.find(f=>f.id==='lirios').quantityLabel,'3 flores')
})

test('conserva cantidades literales y diferencia varas de flores, minis y claveles chinos',()=>{
  const single=productAttributes(product('princesa-pm3'))
  assert.equal(single.flowers.find(f=>f.id==='lirios').quantityLabel,'1 flor')
  const configured=validateSection('productos',[{...product('princesa-pm3'),flores_cantidades:'Rosas: 6 unidades | Lirios: 1 flor | Anturios: 1 unidad'}])[0]
  assert.equal(productAttributes(configured).flowers.find(f=>f.id==='lirios').quantityLabel,'1 flor')
  assert.equal(productAttributes(configured).flowers.find(f=>f.id==='anturios').quantityLabel,'1 unidad')
  const original=productAttributes(product('princesa-pp1'))
  assert.equal(original.flowers.find(f=>f.id==='lirios').quantityLabel,'1 vara')
  assert.equal(original.flowers.find(f=>f.id==='lisianthus').quantity,'')
  const mini=productAttributes(product('princesa-pm1')).flowers.map(f=>f.id)
  assert(mini.includes('mini-girasoles'));assert(mini.includes('mini-rosas'));assert(!mini.includes('girasoles'))
  assert(productAttributes(product('detalles-d1')).flowers.some(f=>f.id==='claveles-chinos'))
  const custom=productAttributes({...product('princesa-pg2'),flores_cantidades:'Rosas: 25 unidades | Lirios: ?'})
  assert.equal(custom.flowers.find(f=>f.id==='rosas').quantity,'25')
  assert.equal(custom.flowers.find(f=>f.id==='lirios').quantity,'')
})

test('composición solo cambia al solicitarlo y conservar original no delega cantidades desconocidas',()=>{
  const draft=createPersonalization(product('princesa-pg2'))
  draft.flowers[0].color='azul';draft.flowers[0].quantity='5';draft.flowers[0].quantityMode='custom'
  assert.match(personalizationSummary(draft)[1].text,/Mantener la composición original/)
  assert(!personalizationSummary(draft)[1].text.includes('Azul'))
  draft.modifyFlowers=true
  draft.flowers=draft.flowers.filter(f=>f.id!=='lirios')
  draft.flowers.push({id:'gerberas',color:'amarillo',quantity:'',unit:'unidades',quantityMode:'anthalis',other:''})
  const message=personalizationMessage(draft)
  for(const text of ['Modificar: Rosas · Azul · 5 unidades','Retirar: Lirios','Añadir: Gerberas · Amarillo · Cantidad a elección de Anthalis']) assert(message.includes(text))
  const partial=createPersonalization(product('princesa-pm1'));partial.modifyFlowers=true
  assert.match(personalizationSummary(partial)[1].text,/Cantidad no especificada/)
  assert(!personalizationSummary(partial)[1].text.includes('Cantidad a elección de Anthalis'))
  partial.flowers[0].quantityMode='custom'
  assert(personalizationErrors(partial).flowers)
  partial.flowers[0].quantity='-1';assert(personalizationErrors(partial).flowers)
})

test('complementos incluidos se mantienen, modifican o retiran y no reaparecen como adicionales',()=>{
  const draft=createPersonalization(product('princesa-pg1-40'))
  assert.equal(draft.decorations.crown.action,'keep')
  assert.equal(draft.decorations.butterflies.action,'keep')
  let message=personalizationMessage(draft)
  assert.match(message,/Mantener: Corona decorativa/)
  assert(!message.includes('Añadir: Corona'))
  draft.decorations.crown.action='remove'
  draft.decorations.butterflies={...draft.decorations.butterflies,action:'modify',color:'plateado'}
  draft.decorations.phrase={...draft.decorations.phrase,action:'add',color:'blanco'}
  message=personalizationMessage(draft)
  for(const text of ['Retirar: Corona decorativa','Modificar: Mariposas decorativas · Plateado','Añadir: Cinta personalizada · Blanco'])assert(message.includes(text))
  assert(!message.includes('Añadir: Mariposas'))
  const ribbon=createPersonalization(product('princesa-pg1-50'))
  ribbon.decorations.phrase.action='modify';ribbon.decorations.phrase.changePhrase=true;ribbon.decorations.phrase.color='negro'
  assert.match(personalizationMessage(ribbon),/Cambiar la frase original/)
  ribbon.decorations.phrase.action='keep'
  assert(!personalizationSummary(ribbon)[3].text.includes('Cambiar la frase original'))
})

test('regalos mantienen, cambian modelo y presentación o se retiran de forma independiente',()=>{
  const draft=createPersonalization(product('princesa-pm4'))
  assert.equal(draft.gifts.teddy.action,'keep')
  draft.gifts.teddy={...draft.gifts.teddy,action:'modify',presentation:'separate',changeModel:true}
  draft.gifts.chocolates={...draft.gifts.chocolates,action:'add',presentation:'integrated'}
  let message=personalizationMessage(draft)
  assert.match(message,/Modificar: Peluche · Por separado · Cambiar el modelo original/)
  assert.match(message,/Añadir: Chocolates · Integrado en el ramo/)
  assert(!message.includes('Añadir: Peluche'))
  draft.gifts.teddy.action='remove'
  assert.match(personalizationMessage(draft),/Retirar: Peluche/)
  const chocolate=createPersonalization(product('detalles-d3'))
  assert.equal(chocolate.gifts.chocolates.action,'keep')
  chocolate.gifts.chocolates.action='modify'
  assert.match(personalizationSummary(chocolate)[4].text,/Mantener: Chocolates/)
  chocolate.gifts.chocolates.changeModel=true
  assert.match(personalizationSummary(chocolate)[4].text,/Modificar: Chocolates.*Cambiar el modelo original/)
})

test('presupuesto libre no tiene intervalo comercial y conserva céntimos sin redondeos',()=>{
  for(const amount of ['1','0.01','1000000','12345678901234567890,25']) assert(validQuoteBudget(amount,{required:true}))
  for(const amount of ['','0','0.00','-1','1e3','1.001','abc','Infinity']) assert(!validQuoteBudget(amount,{required:true}))
  assert.equal(formatQuoteBudget('00012345678901234567890,25'),'12345678901234567890.25')
  const draft=createPersonalization(product('princesa-pg2'));draft.budgetMode='amount';draft.budget='1000000'
  assert.deepEqual(personalizationErrors(draft),{})
  assert.match(personalizationMessage(draft),/Presupuesto aproximado: S\/ 1000000.00/)
  draft.budgetMode='options'
  assert(!personalizationMessage(draft).includes('1000000.00'))
})

test('dedicatoria conserva texto al cambiar formato y bloquea ambos límites; otros colores requieren detalle',()=>{
  const draft=createPersonalization(product('princesa-pg2'))
  draft.ribbon='otro';assert(personalizationErrors(draft).ribbon)
  draft.ribbonOther='Verde oliva';draft.wrapping='otro';assert(personalizationErrors(draft).wrapping)
  draft.wrappingOther='Marfil'
  draft.dedication.enabled=true;draft.dedication.text=Array(46).fill('flor').join(' ')
  assert(personalizationErrors(draft).dedication);assert.equal(personalizationMessage(draft),'')
  const text=draft.dedication.text;draft.dedication.type='letter'
  assert.equal(draft.dedication.text,text);assert.deepEqual(personalizationErrors(draft),{})
  assert.match(personalizationMessage(draft),/Carta personalizada A4 · Adicional S\/ 1.00/)
  draft.dedication.text=Array(251).fill('flor').join(' ');assert(personalizationErrors(draft).dedication)
})

test('Sheets anterior sigue válido y los atributos explícitos tienen prioridad incluso con NO',()=>{
  const row={...product('princesa-pg1-40'),flores_cantidades:'Rosas: 30 unidades',estilo_ramo:'frontal',color_envoltorio:'negro',color_lazo:'blanco',corona_incluida:'NO',mariposas_incluidas:'SI',mariposas_color:'plateado',peluche_incluido:'SI',peluche_presentacion:'separado',peluche_modelo:'Osito blanco'}
  const validated=validateSection('productos',[row])[0]
  const original=productAttributes(validated)
  assert.equal(original.flowers.find(f=>f.id==='rosas').quantity,'30')
  assert.equal(original.style,'frontal');assert.equal(original.ribbon,'blanco')
  assert.equal(original.decorations.crown.included,false);assert.equal(original.decorations.butterflies.color,'plateado')
  assert.equal(original.gifts.teddy.presentation,'separate');assert.equal(original.gifts.teddy.model,'Osito blanco')
  const old=product('princesa-pg2'),headers=Object.keys(old)
  const csv=headers.join(',')+'\n'+headers.map(key=>'"'+String(old[key]).replaceAll('"','""')+'"').join(',')
  assert.equal(parseSection('productos',csv)[0].peluche_incluido,'')
  for(const invalid of [{corona_incluida:'quizás'},{estilo_ramo:'estimado'},{peluche_presentacion:'XX'},{flores_cantidades:'Rosas: -5'}]) assert.throws(()=>validateSection('productos',[{...old,...invalid}]))
})

test('mensaje distingue los PG1, mantiene producto original y prepara solo WhatsApp comercial',()=>{
  const first=createPersonalization(product('princesa-pg1-40')),other=createPersonalization(product('princesa-pg1-50'))
  const message=personalizationMessage(first,'referencia.webp')
  assert(message.includes('Código: PG1'));assert(message.includes('princesa-pg1-40'))
  assert(!message.includes('princesa-pg1-50'));assert.notEqual(message,personalizationMessage(other))
  assert.match(message,/referencia.webp.*directamente en WhatsApp/)
  assert.doesNotMatch(message,/blob:|file:|subtotal|precio final:|intervalo/i)
  const url=new URL(whatsappLink(businessWhatsApp,message));assert.equal(url.pathname,'/'+businessWhatsApp);assert.equal(url.searchParams.get('text'),message)
  assert.equal(personalizationSummary(first).at(-1).title,'Dedicatoria')
})
