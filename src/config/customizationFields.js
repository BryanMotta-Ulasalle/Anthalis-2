// Todas son opcionales para conservar compatibilidad con Sheets y la caché anterior.
export const customizationFields={
  flores_cantidades:'',estilo_ramo:'',color_lazo:'',
  cinta_incluida:'',cinta_color:'',cinta_frase:'',corona_incluida:'',corona_color:'',
  mariposas_incluidas:'',mariposas_color:'',
  chocolates_incluidos:'',chocolates_presentacion:'',chocolates_modelo:'',
  peluche_incluido:'',peluche_presentacion:'',peluche_modelo:'',
}
export function validateCustomizationFields(row) {
  if(row.flores_cantidades&&row.flores_cantidades.split('|').some(part=>!/^\s*[^:|]+:\s*(?:[1-9]\d{0,3}(?:\s+(?:unidad(?:es)?|flor(?:es)?|varas?))?|\?)\s*$/i.test(part))) throw Error('flores_cantidades: usa Rosas: 20 unidades | Lirios: 3 flores')
  for(const key of ['cinta_incluida','corona_incluida','mariposas_incluidas','chocolates_incluidos','peluche_incluido']) {
    row[key]=row[key].toUpperCase()
    if(row[key]&&!['SI','NO'].includes(row[key])) throw Error(key+': usa SI, NO o deja vacío')
  }
  if(row.estilo_ramo&&!['redondo','frontal'].includes(row.estilo_ramo.toLowerCase())) throw Error('estilo_ramo: usa redondo o frontal')
  for(const key of ['chocolates_presentacion','peluche_presentacion']) {
    if(row[key]&&!['integrado','separado'].includes(row[key].toLowerCase())) throw Error(key+': usa integrado o separado')
  }
}
