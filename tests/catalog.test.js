import test from 'node:test'
import assert from 'node:assert/strict'
import {backup,valuesOf,imageFor} from '../src/config/data.js'
import {parseSection,validateSection,priceCents,loadSection} from '../src/utils/content.js'
import {orderItems,subtotal,buildMessage,orderLink} from '../src/features/order/order.js'
import {optimizedCloudinaryImage,cloudinaryImageUrl} from '../src/utils/imageSource.js'
import {sources,businessWhatsApp} from '../src/config/site.js'
import {requiresQuote,customerQuestion} from '../src/utils/presentation.js'
import {collectionDescription} from '../src/config/collections.js'
const csv=rows=>[Object.keys(rows[0]).join(','),...rows.map(r=>Object.values(r).map(v=>'"'+String(v).replaceAll('"','""')+'"').join(','))].join('\n')
test('catálogo 2027 coherente, sin duplicados ni precios inventados',()=>{
  assert.equal(backup.productos.length,55);assert.equal(backup.categorias.length,13)
  assert.equal(new Set(backup.productos.map(p=>p.id)).size,55)
  for(const [key,rows] of Object.entries(backup)) assert.equal(parseSection(key,csv(rows)).length,rows.length)
  for(const p of backup.productos){
    assert(backup.categorias.some(c=>c.id===p.categoria));assert(['SI','PENDIENTE'].includes(p.disponible))
    assert.notEqual(imageFor(p.imagen),'/media/pendiente.svg')
    if(p.consultar_precio==='SI'){assert.equal(p.precio,'');assert.equal(p.precio_tipo,'PENDIENTE')}
  }
  assert.equal(backup.productos.filter(p=>p.disponible==='SI').length,21)
  assert.equal(backup.productos.filter(p=>p.consultar_precio==='NO').length,23)
  assert.equal(priceCents(backup.productos.find(p=>p.id==='suspiros-01').precio),9000)
  assert.equal(priceCents(backup.productos.find(p=>p.id==='princesa-pg1-50').precio),16000)
  assert.equal(priceCents(backup.productos.find(p=>p.id==='reyna-rg1').precio),15000)
  assert.deepEqual(backup.productos.filter(p=>p.en_oferta==='SI').map(p=>[p.id,priceCents(p.precio_oferta)]),[['face-to-face-01',9900],['orbitas-doradas-01',12900],['orbitas-doradas-04',16000]])
  assert.equal(backup.productos.filter(p=>p.codigo==='PG1').length,2)
  assert.deepEqual(Object.keys(sources).sort(),Object.keys(backup).sort())
  for(const value of Object.values(sources).filter(Boolean)){const url=new URL(value);assert.equal(url.hostname,'docs.google.com');assert.equal(url.searchParams.get('output'),'csv');assert.equal(url.searchParams.get('single'),'true');assert(/^\d+$/.test(url.searchParams.get('gid')))}
})
test('cantidades, subtotal exacto y WhatsApp del negocio',()=>{
  const products=backup.productos.filter(p=>p.consultar_precio==='NO')
  const [p,q]=products,items=orderItems({[p.id]:2,[q.id]:3},products)
  assert.equal(subtotal(items),priceCents(p.precio)*2+priceCents(q.precio)*3)
  const message=buildMessage(valuesOf(backup.negocio),items,{modalidad:'Delivery',dedicatoria:'Para mamá & papá',notas:'Rosado'})
  const link=new URL(orderLink({whatsapp:''},message))
  assert.equal(businessWhatsApp,'51984997937')
  assert.equal(link.pathname,'/'+businessWhatsApp)
  assert.equal(link.searchParams.get('text'),message)
  assert.match(message,/Para mamá & papá/)
  assert.doesNotMatch(message,/demostraci|prueba|demo|fictici|ejemplo/i)
})
test('los importes sin confirmar se cotizan y no se suman al subtotal',()=>{
  const pending={...backup.productos[0],consultar_precio:'NO',precio_tipo:'PENDIENTE'},confirmed=backup.productos.find(p=>p.id==='reyna-rg1')
  assert.equal(requiresQuote(pending),true)
  assert.equal(requiresQuote(confirmed),false)
  assert.equal(requiresQuote({...confirmed,consultar_precio:'SI'}),true)
  const items=orderItems({[pending.id]:2,[confirmed.id]:1},[pending,confirmed])
  assert.equal(subtotal(items),priceCents(confirmed.precio))
  const quotedMessage=buildMessage(valuesOf(backup.negocio),orderItems({[pending.id]:1},[pending]),{modalidad:'Recojo'})
  assert.match(quotedMessage,/Importe por cotizar/)
  assert.doesNotMatch(quotedMessage,/Subtotal|S\//)
  const mixedMessage=buildMessage(valuesOf(backup.negocio),items,{modalidad:'Delivery'})
  assert.match(mixedMessage,/Subtotal:/)
  assert.match(mixedMessage,/productos por cotizar/)
})

test('dejar precio vacío admite la hoja y no transforma el producto en un importe cero',()=>{
  const product={...backup.productos[0],precio:'',consultar_precio:'NO',precio_tipo:'CONFIRMADO'}
  const parsed=parseSection('productos',csv([product]))[0]
  assert.equal(requiresQuote(parsed),true)
  const items=orderItems({[parsed.id]:1},[parsed])
  assert.equal(subtotal(items),0)
  const message=buildMessage(valuesOf(backup.negocio),items,{modalidad:'Recojo'})
  assert.match(message,/cotizar/)
  assert.doesNotMatch(message,/Subtotal|S\/\s*0/)
})
test('respuestas antiguas de Sheets no muestran el destino anterior ni textos internos',()=>{
  for(const id of ['comprar','precio']){
    const legacy={id,respuesta:'Esta propuesta usa un número de prueba y precios ficticios.'}
    const visible=customerQuestion(legacy)
    assert.doesNotMatch(visible.respuesta,/propuesta|prueba|fictici|demostraci/i)
    assert.match(visible.respuesta,/WhatsApp/)
  }
  const custom={id:'precio',respuesta:'Nuestros precios incluyen el envoltorio.'}
  assert.equal(customerQuestion(custom),custom)
})
test('retirados y no disponibles se excluyen; pendientes admiten consulta',()=>{const p={...backup.productos[0],disponible:'NO'};assert.equal(subtotal(orderItems({[p.id]:2},[p])),0);assert.equal(orderItems({missing:2},[])[0].excluded,true);assert.equal(orderItems({[p.id]:1},backup.productos)[0].excluded,false)})
test('CSV con coma, comillas y salto de línea; rechaza duplicados y precios erróneos',()=>{const rows=structuredClone(backup.productos);rows[0].descripcion='Flores, "rosadas"\ny blancas';assert.equal(parseSection('productos',csv(rows))[0].descripcion,rows[0].descripcion);rows[1].id=rows[0].id;assert.throws(()=>validateSection('productos',rows));assert.equal(priceCents('120,87'),12087);assert.throws(()=>priceCents('gratis'))})
test('Cloudinary optimizado, imágenes desconocidas y URLs inseguras',()=>{const url='https://res.cloudinary.com/demo/image/upload/v123/rosas.jpg';assert.match(optimizedCloudinaryImage(url),/c_limit,w_900/);assert.match(optimizedCloudinaryImage(url,180),/w_180/);assert.equal(cloudinaryImageUrl('http://res.cloudinary.com/demo/image/upload/x.jpg'),'');assert.equal(imageFor('https://evil.invalid/a.jpg'),'/media/pendiente.svg')})
test('CSV conectado, cache y respaldo ante fallo o CSV inválido',async()=>{const data=new Map(),storage=()=>({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}),url='https://docs.google.com/anthalis-test.csv',now=()=>100000;const loaded=await loadSection('productos',{url,storage,now,fetcher:async()=>({ok:true,text:async()=>csv(backup.productos)})});assert.equal(loaded.source,'sheets');const cached=await loadSection('productos',{url,storage,now,fetcher:()=>{throw Error('No debería consultar')}});assert.equal(cached.source,'cache');const bad=await loadSection('productos',{url,storage:()=>{throw Error('Bloqueado')},fetcher:async()=>({ok:true,text:async()=>'<html>Error</html>'})});assert.equal(bad.source,'backup');assert.equal(bad.stale,true);assert.equal(bad.rows.length,55)})


test('una hoja del catálogo anterior no reemplaza los datos 2027',async()=>{
  const oldRows=backup.categorias.map(({catalogo,...row})=>row)
  const loaded=await loadSection('categorias',{url:sources.categorias,storage:()=>{throw Error('Sin cache')},fetcher:async()=>({ok:true,text:async()=>csv(oldRows)})})
  assert.equal(loaded.source,'backup');assert.equal(loaded.rows,backup.categorias)
  assert.throws(()=>validateSection('productos',[{...backup.productos[0],catalogo:'2026'}]))
})

test('información y preguntas conservan compatibilidad sin marcador de catálogo',()=>{
  for(const name of ['informacion','preguntas']){
    const legacy=backup[name].map(({catalogo,...row})=>row)
    const parsed=parseSection(name,csv(legacy))
    assert.equal(parsed.length,legacy.length)
    assert(parsed.every(row=>row.catalogo==='2027'))
    assert.deepEqual(parsed.map(({catalogo,...row})=>row),legacy)
    assert.throws(()=>validateSection(name,[{...backup[name][0],catalogo:'2026'}]))
  }
})

test('categorías admite descripciones opcionales sin invalidar la hoja actual ni la caché',async()=>{
  const oldRows=parseSection('categorias',csv(backup.categorias))
  assert(oldRows.every(row=>row.descripcion===''))
  const rows=backup.categorias.map(row=>({...row,descripcion:row.id==='detalles'?' Un gesto, "para ti".\nFlores que acompañan. ':''}))
  const parsed=parseSection('categorias',csv(rows))
  const selected=parsed.find(row=>row.id==='detalles')
  assert.equal(collectionDescription(selected),'Un gesto, "para ti".\nFlores que acompañan.')
  assert.match(collectionDescription(oldRows.find(row=>row.id==='detalles')),/Pequeños gestos/)
  assert(backup.categorias.every(row=>collectionDescription(row)))
  assert.equal(collectionDescription({id:'nueva',descripcion:'Tu texto personalizado.'}),'Tu texto personalizado.')
  assert.equal(collectionDescription({id:'nueva'}),'Encuentra el detalle que acompaña tu momento.')
  assert.throws(()=>parseSection('categorias',csv([{...rows[0],descripcion:'a'.repeat(301)}])),/Texto demasiado largo/)
  const url=sources.categorias
  const loaded=await loadSection('categorias',{url,now:()=>100000,storage:()=>({getItem:()=>JSON.stringify({version:1,updatedAt:99999,rows:backup.categorias})}),fetcher:()=>{throw Error('No debe descargar una caché vigente')}})
  assert.equal(loaded.source,'cache')
  assert.equal(loaded.rows[0].descripcion,'')
})
