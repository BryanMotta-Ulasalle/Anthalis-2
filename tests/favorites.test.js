import test from 'node:test'
import assert from 'node:assert/strict'
import {backup} from '../src/config/data.js'
import {parseSection,validateSection} from '../src/utils/content.js'
import {hasOffer,salePriceCents} from '../src/utils/pricing.js'
import {favoriteProducts} from '../src/features/catalog/favorites.js'
import {subtotal,buildMessage} from '../src/features/order/order.js'
import {summarize,byPrice,priceComparator} from '../src/features/catalog/summary.js'

const product={...backup.productos[0],precio:'100',precio_tipo:'CONFIRMADO',consultar_precio:'NO',visible:'SI',disponible:'SI',en_oferta:'SI',precio_oferta:'85',quantity:2,mas_vendido:'SI',novedad:'SI',orden_favoritos:'1',fecha_ingreso:''}
test('ambos órdenes usan la oferta y mantienen los precios por cotizar al final',()=>{
  const products=[{...product,id:'consulta',consultar_precio:'SI'}, {...product,id:'normal',precio:'90',en_oferta:'NO'}, {...product,id:'oferta'}, {...product,id:'caro',precio:'200',en_oferta:'NO'}]
  assert.deepEqual([...products].sort(priceComparator('precio')).map(p=>p.id),['oferta','normal','caro','consulta'])
  assert.deepEqual([...products].sort(priceComparator('precio-desc')).map(p=>p.id),['caro','normal','oferta','consulta'])
})
test('oferta válida se aplica al subtotal, WhatsApp, orden por precio y resumen de colección',()=>{
  assert.equal(hasOffer(product),true)
  assert.equal(salePriceCents(product),8500)
  assert.equal(subtotal([product]),17000)
  const message=buildMessage({mensaje_inicial:'Hola'},[product],{modalidad:'Recojo'})
  assert.match(message,/85[.,]00/);assert.match(message,/170[.,]00/)
  assert.ok(byPrice(product,{...product,precio:90,en_oferta:'NO'})<0)
  assert.match(summarize({id:product.categoria},[product],{}).from,/85[.,]00/)
})
test('ofertas desactivadas o inválidas conservan el precio normal; cotizables no tienen oferta',()=>{
  for(const patch of [{en_oferta:'NO'},{precio_oferta:''},{precio_oferta:'mal'},{precio_oferta:'0'},{precio_oferta:'100'},{precio_oferta:'110'},{precio_tipo:'EJEMPLO'},{consultar_precio:'SI'}]) {
    const p={...product,...patch};assert.equal(hasOffer(p),false);assert.equal(salePriceCents(p),10000)
  }
})
test('favoritos admite varios filtros, orden alfabético y excluye ocultos y no disponibles',()=>{
  const products=[product,{...product,id:'otro',orden_favoritos:'2'},{...product,id:'oculto',visible:'NO'},{...product,id:'sin-stock',disponible:'NO'},{...product,id:'sin-oferta',en_oferta:'NO',mas_vendido:'NO',novedad:'NO'}]
  for(const filter of ['mas_vendido','novedad','en_oferta']) assert.deepEqual(favoriteProducts(products,filter).map(p=>p.id),['otro',product.id])
  assert.equal(favoriteProducts([{...product,precio_oferta:'200'}],'en_oferta').length,0)
})
test('CSV anterior, ampliado y parcialmente completado son compatibles',()=>{
  const {mas_vendido,novedad,en_oferta,...base}=backup.productos[0]
  const csv=row=>Object.keys(row).join(',')+'\n'+Object.values(row).map(v=>'\"'+String(v).replaceAll('\"','\"\"')+'\"').join(',')
  const old=parseSection('productos',csv(base))[0]
  assert.equal(old.mas_vendido,'NO');assert.equal(old.precio_oferta,'')
  const newRow=parseSection('productos',csv({...base,mas_vendido:'SI',novedad:'',en_oferta:'SI',precio_oferta:40,orden_favoritos:2}))[0]
  assert.equal(newRow.mas_vendido,'SI');assert.equal(newRow.novedad,'NO');assert.equal(newRow.precio_oferta,'40')
  assert.equal(validateSection('productos',[{...product,precio_oferta:'incorrecto'}])[0].precio_oferta,'incorrecto')
  assert.throws(()=>parseSection('productos',csv({...base,mas_venddio:'SI'})),/Cabeceras/)
})

test('orden alfabético, popularidad y últimas no dependen de columnas de orden',()=>{
  const items=[{...product,id:'z',nombre:'Zinnia',orden:1,orden_favoritos:1,mas_vendido:'NO',novedad:'NO'}, {...product,id:'a',nombre:'Ámbar 10',orden:99,orden_favoritos:99,mas_vendido:'SI',novedad:'NO',fecha_ingreso:'2026-12-01'}, {...product,id:'b',nombre:'Ámbar 2',mas_vendido:'NO',novedad:'SI',fecha_ingreso:'2026-12-09'}]
  assert.deepEqual([...items].sort(priceComparator('seleccion')).map(p=>p.id),['b','a','z'])
  assert.deepEqual([...items].sort(priceComparator('popularidad')).map(p=>p.id),['a','b','z'])
  assert.deepEqual([...items].sort(priceComparator('ultimas')).map(p=>p.id),['b','a','z'])
  assert.deepEqual([...items.map(({fecha_ingreso,...p})=>p)].sort(priceComparator('ultimas')).map(p=>p.id),['b','a','z'])
})
test('productos admite CSV sin orden y con fecha_ingreso opcional',()=>{
  const {orden,...base}=backup.productos[0]
  const csv=row=>Object.keys(row).join(',')+'\n'+Object.values(row).map(v=>'\"'+String(v).replaceAll('\"','\"\"')+'\"').join(',')
  assert.equal(parseSection('productos',csv({...base,fecha_ingreso:'2026-12-09'}))[0].fecha_ingreso,'2026-12-09')
})

test('Destacados respeta el orden manual; vacíos e inválidos quedan después sin alterar portada ni favoritos',()=>{
  const items=[
    {...product,id:'sin-numero',nombre:'Ámbar',destacado:'SI'},
    {...product,id:'segundo',nombre:'Zinnia',destacado:'NO',orden_destacados:'2'},
    {...product,id:'primero',nombre:'Tulipán',destacado:'NO',orden_destacados:'1'},
    {...product,id:'vacio',nombre:'Rosa',destacado:'NO',orden_destacados:''},
    {...product,id:'invalido',nombre:'Lirio',destacado:'NO',orden_destacados:'incorrecto'},
  ]
  assert.deepEqual([...items].sort(priceComparator('destacados')).map(p=>p.id),['primero','segundo','sin-numero','invalido','vacio'])
  assert.equal(summarize({id:product.categoria},items,{}).lead.id,'sin-numero')
  assert.equal(favoriteProducts(items,'mas_vendido')[0].id,'sin-numero')
  for(const value of ['0','-1','1.5','10000','Infinity']) {
    const invalid={...items[2],orden_destacados:value}
    assert(priceComparator('destacados')(items[1],invalid)<0)
  }
  const tied=[{...items[1],orden_destacados:'1'},items[2]]
  assert.deepEqual(tied.sort(priceComparator('destacados')).map(p=>p.id),['primero','segundo'])
})

test('orden_destacados es opcional y se conserva al leer el CSV y validar la caché',()=>{
  const csv=row=>Object.keys(row).join(',')+'\n'+Object.values(row).map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')
  const old=parseSection('productos',csv(backup.productos[0]))[0]
  assert.equal(old.orden_destacados,'')
  const parsed=parseSection('productos',csv({...backup.productos[0],orden_destacados:' 12 '}))[0]
  assert.equal(parsed.orden_destacados,'12')
  assert.equal(validateSection('productos',[parsed])[0].orden_destacados,'12')
})
