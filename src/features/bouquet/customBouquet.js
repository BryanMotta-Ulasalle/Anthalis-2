import {validQuoteBudget,formatQuoteBudget} from './quoteBudget.js'

export function validCustomBudget(value) {
  return validQuoteBudget(value)
}

export function customBouquetMessage(details, product = null) {
  return [
    product ? 'Hola Anthalis, quisiera personalizar un ramo del catálogo y consultar la cotización de los cambios.' : 'Hola Anthalis, quisiera cotizar un ramo personalizado.',
    product && 'Diseño de referencia: '+product.nombre,
    product?.codigo && 'Código: '+product.codigo,
    product && 'ID del catálogo: '+product.id,
    product?.descripcion && 'Composición de referencia: '+product.descripcion,
    details.preferences.trim() && 'Flores y colores preferidos: '+details.preferences.trim(),
    details.budget.trim() && 'Mi presupuesto orientativo: S/ '+formatQuoteBudget(details.budget)+' (sin delivery).',
    details.date && 'Fecha deseada: '+details.date,
    details.notes.trim() && (product ? 'Cambios solicitados: ' : 'Mi idea: ')+details.notes.trim(),
    'Puedo adjuntar una foto de referencia en WhatsApp.',
    '¿Me confirman si es posible realizarlo, las flores y colores disponibles, el precio final y las condiciones de entrega?',
  ].filter(Boolean).join('\n')
}
