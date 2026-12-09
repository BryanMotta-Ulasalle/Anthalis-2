import test from 'node:test'
import assert from 'node:assert/strict'
import {backup} from '../src/config/data.js'
import {parseSection,validateSection} from '../src/utils/content.js'
import {hasOffer,salePriceCents} from '../src/utils/pricing.js'
import {favoriteProducts} from '../src/features/catalog/favorites.js'
import {subtotal,buildMessage} from '../src/features/order/order.js'
import {summarize,byPrice,priceComparator} from '../src/features/catalog/summary.js'

const product={...backup.productos[0],precio:'100',precio_tipo:'CONFIRMADO',consultar_precio:'NO',visible:'SI',disponible:'SI',en_oferta:'SI',precio_oferta:'85',quantity:2,mas_vendido:'SI',novedad:'SI',orden_favoritos:'1'}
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
test('favoritos admite varios filtros, orden independiente y excluye ocultos y no disponibles',()=>{
  const products=[product,{...product,id:'otro',orden_favoritos:'2'},{...product,id:'oculto',visible:'NO'},{...product,id:'sin-stock',disponible:'NO'},{...product,id:'sin-oferta',en_oferta:'NO',mas_vendido:'NO',novedad:'NO'}]
  for(const filter of ['mas_vendido','novedad','en_oferta']) assert.deepEqual(favoriteProducts(products,filter).map(p=>p.id),[product.id,'otro'])
  assert.equal(favoriteProducts([{...product,precio_oferta:'200'}],'en_oferta').length,0)
})
test('CSV anterior, ampliado y parcialmente completado son compatibles',()=>{
  const base=backup.productos[0]
  const csv=row=>Object.keys(row).join(',')+'\n'+Object.values(row).join(',')
  const old=parseSection('productos',csv(base))[0]
  assert.equal(old.mas_vendido,'NO');assert.equal(old.precio_oferta,'')
  const newRow=parseSection('productos',csv({...base,mas_vendido:'SI',novedad:'',en_oferta:'SI',precio_oferta:40,orden_favoritos:2}))[0]
  assert.equal(newRow.mas_vendido,'SI');assert.equal(newRow.novedad,'NO');assert.equal(newRow.precio_oferta,'40')
  assert.equal(validateSection('productos',[{...product,precio_oferta:'incorrecto'}])[0].precio_oferta,'incorrecto')
  assert.throws(()=>parseSection('productos',csv({...base,mas_venddio:'SI'})),/Cabeceras/)
})
