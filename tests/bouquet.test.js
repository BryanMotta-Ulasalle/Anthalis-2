import test from 'node:test'
import assert from 'node:assert/strict'
import {bouquetConfig as config} from '../src/config/bouquet.js'
import {budgetRange, validBudget, bouquetMessage} from '../src/features/bouquet/bouquet.js'
import {whatsappLink} from '../src/utils/content.js'
import {businessWhatsApp} from '../src/config/site.js'

test('presupuesto rechaza vacío, fuera de rango y fracciones de céntimo', () => {
  const range=budgetRange(config,'m','temporada')
  for(const value of ['', ' ', 'abc', 89.99, 130.01, 100.001]) assert.equal(validBudget(value,range),false)
  for(const value of [90,130,100.10,100.01]) assert.equal(validBudget(value,range),true)
})

test('el mensaje conserva preferencias, aclara la propuesta y usa WhatsApp comercial', () => {
  const selection={size:'l',category:'especial',budget:200,colors:['blanco','rosa'],mode:'Recojo por coordinar',date:'2026-12-20',dedication:'Para ti & para mí 🌷',notes:'Sin lirios\nEnvoltura clara'}
  const message=bouquetMessage(config,selection)
  const url=new URL(whatsappLink(businessWhatsApp,message))
  assert.equal(url.pathname,'/'+businessWhatsApp)
  assert.equal(url.searchParams.get('text'),message)
  for(const text of ['pendientes de confirmación','Grande','Especial','200.00','Blanco, Rosa suave',selection.date,selection.dedication,selection.notes,'sin delivery']) assert.ok(message.includes(text),text)
  assert.ok(!bouquetMessage({...config,status:'confirmado'},selection).includes('Configuración de propuesta'))
})
