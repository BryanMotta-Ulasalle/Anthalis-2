import test from 'node:test'
import assert from 'node:assert/strict'
import {indexBouquets,normalizeBouquetFilters,recommendBouquets} from '../src/features/bouquet-search/flowerFilters.js'
import {validCustomBudget,customBouquetMessage} from '../src/features/bouquet/customBouquet.js'
import {whatsappLink} from '../src/utils/content.js'
import {businessWhatsApp} from '../src/config/site.js'

const recommendations=(products,filters)=>recommendBouquets(products,indexBouquets(products),normalizeBouquetFilters(filters))

test('una sola lista prioriza exactas, similares y mínimas sin duplicar productos',()=>{
  const products=[
    {id:'minima',flores_y_colores:'Rosas: blanco | Gerberas: rosado',color_envoltorio:'rojo'},
    {id:'similar',flores_y_colores:'Rosas: rojo | Lirios: blanco',color_envoltorio:'rojo'},
    {id:'envoltorio-desconocido',flores_y_colores:'Rosas: blanco | Lirios: rosado'},
    {id:'exacta',flores_y_colores:'Rosas: blanco | Lirios: rosado | Gerberas',color_envoltorio:'blanco, rojo'},
    {id:'otra',flores_y_colores:'Tulipanes'},
  ]
  const result=recommendations(products,{flowers:['rosas','lirios'],flowerColors:{rosas:'blanco',lirios:'rosado'},wrapping:'rojo'})
  assert.deepEqual(result.map(row=>[row.product.id,row.kind]),[
    ['exacta','exact'],['envoltorio-desconocido','similar'],['similar','similar'],['minima','minimal'],
  ])
  assert.equal(new Set(result.map(row=>row.product.id)).size,result.length)
  assert.deepEqual(result.map(row=>row.label),['Coincidencia exacta','Búsqueda similar','Búsqueda similar','Coincidencia mínima'])
})

test('envoltorio o color distintos impiden exacta, pero no descartan todas las flores',()=>{
  const product={id:'ramo',flores_y_colores:'Rosas: blanco',color_envoltorio:'negro'}
  assert.equal(recommendations([product],{flowers:['rosas'],flowerColors:{rosas:'rosado'},wrapping:'negro'})[0].kind,'similar')
  assert.equal(recommendations([product],{flowers:['rosas'],flowerColors:{rosas:'blanco'},wrapping:'rosado'})[0].kind,'similar')
  assert.equal(recommendations([product],{flowers:['rosas'],flowerColors:{rosas:'blanco'},wrapping:'negro'})[0].kind,'exact')
  assert.equal(recommendations([product],{flowers:['rosas'],wrapping:'anthalis'})[0].kind,'exact')
  assert.equal(recommendations([{id:'sin-color',flores_y_colores:'Rosas'}],{flowers:['rosas'],flowerColors:{rosas:'rosado'}})[0].kind,'similar')
})

test('las parciales conservan su cantidad y las alternativas no se presentan como coincidencias',()=>{
  const products=[{id:'una',flores_y_colores:'Rosas'}, {id:'dos',flores_y_colores:'Rosas | Lirios'}]
  const partials=recommendations(products,{flowers:['rosas','lirios','anturios']})
  assert.deepEqual(partials.map(row=>[row.product.id,row.kind,row.matched,row.total]),[['dos','minimal',2,3],['una','minimal',1,3]])
  assert(recommendations(products,{flowers:['peonias']}).every(row=>row.kind==='alternative' && row.label==='Otra opción'))
  assert.deepEqual(recommendations(products.map(product=>({...product,disponible:'NO'})),{flowers:['rosas']}),[])
  assert.deepEqual(recommendations(products.map(product=>({...product,visible:'NO'})),{flowers:['rosas']}),[])
})

test('cotización personalizada sin tarifas inventadas y con presupuesto opcional válido',()=>{
  for(const value of ['', ' ', '90', '100.25']) assert.equal(validCustomBudget(value),true)
  for(const value of ['0','-10','abc','1.001']) assert.equal(validCustomBudget(value),false)
  const details={preferences:'Rosas blancas · Envoltorio: negro',budget:'',date:'2027-01-10',notes:'Tamaño grande, para mamá & papá 🌷'}
  const message=customBouquetMessage(details)
  assert(message.includes(details.preferences))
  assert(message.includes(details.notes))
  assert(message.includes(details.date))
  assert.doesNotMatch(message,/S\/|cm|pendientes de definición|temporada.*60/i)
  assert.match(message,/cotizar|precio final/)
  const budgetMessage=customBouquetMessage({...details,budget:'150.50'})
  assert.match(budgetMessage,/presupuesto orientativo: S\/ 150\.50/)
  const link=new URL(whatsappLink(businessWhatsApp,budgetMessage))
  assert.equal(link.pathname,'/'+businessWhatsApp)
  assert.equal(link.searchParams.get('text'),budgetMessage)
})

test('personalizar conserva el diseño original y distingue productos con el mismo código sin copiar su precio',()=>{
  const details={preferences:'Envoltorio blanco',budget:'',date:'',notes:'Cambiar las rosas por rosadas y retirar las mariposas.'}
  const base={id:'princesa-pg1-40',codigo:'PG1',nombre:'Princesa · PG1 (40 rosas)',descripcion:'40 rosas, astromelias, mariposas y una corona.',precio:'150'}
  const message=customBouquetMessage(details,base)
  assert.match(message,/personalizar un ramo del catálogo/)
  for(const value of [base.id,base.codigo,base.nombre,base.descripcion,details.notes,details.preferences]) assert(message.includes(value))
  assert.match(message,/Cambios solicitados:/)
  assert.doesNotMatch(message,/S\/|150/)
  const other=customBouquetMessage(details,{...base,id:'princesa-pg1-50',nombre:'Princesa · PG1 (50 rosas)',descripcion:'50 rosas y gypsophila.'})
  assert(other.includes('princesa-pg1-50'))
  assert(!other.includes('princesa-pg1-40'))
  assert.notEqual(message,other)
})
