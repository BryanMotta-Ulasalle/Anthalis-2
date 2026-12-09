export function budgetRange(config, size, category) {
  return config.ranges[size][category]
}

export function validBudget(value, [min, max]) {
  return String(value).trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= min && Number(value) <= max && Math.abs(Number(value) * 100 - Math.round(Number(value) * 100)) < 0.000001
}

export function bouquetMessage(config, selection) {
  const size = config.sizes.find(s=>s.id===selection.size)
  const category = config.categories.find(c=>c.id===selection.category)
  const colors = config.colors.filter(c=>selection.colors.includes(c.id)).map(c=>c.name)
  return [
    'Hola Anthalis, quisiera consultar un ramo personalizado.',
    config.status === 'propuesta' && 'Configuración de propuesta: tamaños y rangos referenciales pendientes de confirmación.',
    `Tamaño: ${size.label} · ${size.name} (${size.width} cm de ancho aprox.).`,
    `Estilo floral: ${category.name}.`,
    `Presupuesto deseado: S/ ${Number(selection.budget).toFixed(2)} (sin delivery).`,
    `Colores: ${colors.length ? colors.join(', ') : 'A elección de Anthalis'}.`,
    `Modalidad: ${selection.mode}.`,
    selection.date && `Fecha deseada: ${selection.date}.`,
    selection.dedication.trim() && `Dedicatoria: ${selection.dedication.trim()}`,
    selection.notes.trim() && `Preferencias: ${selection.notes.trim()}`,
    'Puedo adjuntar una foto de referencia en esta conversación.',
    '¿Me confirman las flores disponibles, la fecha y el precio final?'
  ].filter(Boolean).join('\n')
}
