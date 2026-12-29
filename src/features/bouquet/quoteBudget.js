// Presupuesto solicitado por el cliente; no es un precio calculado ni un rango comercial.
export function validQuoteBudget(value,{required=false}={}) {
  const text=String(value??'').trim()
  if(!text) return !required
  return /^\d+(?:[.,]\d{1,2})?$/.test(text) && /[1-9]/.test(text)
}
export function formatQuoteBudget(value) {
  if(!validQuoteBudget(value,{required:true})) return ''
  const [whole,decimal='']=String(value).trim().split(/[.,]/)
  return (whole.replace(/^0+(?=\d)/,'')||'0')+'.'+decimal.padEnd(2,'0')
}
