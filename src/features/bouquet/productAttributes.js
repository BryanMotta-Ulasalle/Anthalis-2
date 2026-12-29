import {normalizeBouquetFilters} from '../bouquet-search/flowerFilters.js'

const fold=text=>String(text??'').trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
const aliases={
  rosas:['rosas','rosa'],lirios:['lirios','lirio'],gerberas:['gerberas','gerbera'],
  girasoles:['girasoles','girasol'],'mini-girasoles':['mini girasoles','mini girasol','mini-girasoles'],
  tulipanes:['tulipanes','tulipan'],astromelias:['astromelias','astromelia'],
  'mini-rosas':['mini rosas','mini rosa','mini-rosas'],anturios:['anturios','anturio'],
  hortensias:['hortensias','hortensia'],'claveles-rellenos':['claveles rellenos','clavel relleno'],
  'claveles-chinos':['claveles chinos','clavel chino'],claveles:['claveles','clavel'],
  lisianthus:['lisianthus'],margaritas:['margaritas','margarita'],
}
const names=Object.entries(aliases).flatMap(([id,values])=>values.map(name=>({id,name}))).sort((a,b)=>b.name.length-a.name.length)
const escape=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const namePattern=new RegExp('(?<![\\p{L}-])('+names.map(row=>escape(row.name)).join('|')+')(?![\\p{L}-])','gu')
const flowerId=name=>names.find(row=>row.name===fold(name))?.id || normalizeBouquetFilters({flowers:[name]}).flowers[0]
const colorList=value=>[...new Set(String(value||'').split(/[,|]/).map(color=>normalizeBouquetFilters({color}).color).filter(Boolean))]
export const formatFlowerQuantity=(quantity,unit='unidades')=>`${quantity} ${String(quantity)==='1'?({varas:'vara',flores:'flor',unidades:'unidad'}[unit]||unit):unit}`
const quantityLabel=(quantity,unit)=>quantity?formatFlowerQuantity(quantity,unit):'Cantidad no especificada'
const explicitIncluded=(value,fallback)=>value==='SI'?true:value==='NO'?false:fallback
const originalShade=value=>({dorada:'dorado',doradas:'dorado',plateada:'plateado',plateadas:'plateado'}[fold(value)]||colorList(value)[0]||'')

// Resuelve una ficha por producto, con prioridad a los atributos explícitos de Sheets.
// Solo extrae cantidades/unidades literales de la descripción, sin estimar por foto o talla.
export function productAttributes(product) {
  const description=fold(product.descripcion)
  const mentioned=new Map()
  for(const match of description.matchAll(namePattern)) {
    const id=flowerId(match[0]), prefix=description.slice(0,match.index)
    const quantity=prefix.match(/(?:^|\s)(\d+|un|una)\s+(?:(flor(?:es)?|varas?)\s+de\s+)?$/)
    if(!mentioned.has(id)) mentioned.set(id,{id,quantity:quantity?(quantity[1]==='un'||quantity[1]==='una'?'1':quantity[1]):'',unit:quantity?.[2]?(quantity[2].startsWith('vara')?'varas':'flores'):'unidades'})
  }
  const composition=new Map()
  for(const part of String(product.flores_y_colores||'').split('|')) {
    const [name,shades]=part.split(':')
    if(!name?.trim()) continue
    let id=flowerId(name)
    // La ficha de búsqueda antigua agrupa mini girasoles y claveles: se conserva la variedad literal.
    if(id==='girasoles'&&!mentioned.has(id)&&mentioned.has('mini-girasoles')) id='mini-girasoles'
    if(id==='claveles'&&!mentioned.has(id)) id=['claveles-chinos','claveles-rellenos'].find(key=>mentioned.has(key))||id
    composition.set(id,{id,colors:colorList(shades),quantity:'',unit:'unidades',...mentioned.get(id)})
  }
  for(const [id,row] of mentioned) if(!composition.has(id)) composition.set(id,{...row,colors:[]})
  for(const part of String(product.flores_cantidades||'').split('|').filter(part=>part.trim())) {
    const [name,amount]=part.split(':')
    const id=flowerId(name)
    const parsed=amount?.trim().match(/^(\d+)(?:\s+(unidad(?:es)?|flor(?:es)?|varas?))?$/i)
    const previous=composition.get(id)||{id,colors:[]}
    composition.set(id,{...previous,quantity:parsed?.[1]||'',unit:parsed?.[2]?.toLowerCase().startsWith('vara')?'varas':parsed?.[2]?.toLowerCase().startsWith('flor')?'flores':'unidades'})
  }
  const wrapping=product.color_envoltorio?.trim()||description.match(/envolt(?:ura|orio)\s+([\p{L}]+(?:\s+y\s+[\p{L}]+)?)/u)?.[1]||''
  const ribbon=product.color_lazo?.trim()||description.match(/lazo\s+([\p{L}]+)/u)?.[1]||''
  const style=fold(product.estilo_ramo)||(/\bredondo\b/.test(description)?'redondo':/\bfrontal\b/.test(description)?'frontal':'')
  const decoration=(prefix,includeField,mentioned)=>({included:explicitIncluded(product[includeField],mentioned),color:originalShade(product[prefix+'_color']),phrase:prefix==='cinta'?product.cinta_frase?.trim()||'':undefined})
  const gift=(prefix,includeField,mentioned)=>({included:explicitIncluded(product[includeField],mentioned),presentation:{integrado:'integrated',separado:'separate'}[fold(product[prefix+'_presentacion'])]||'',model:product[prefix+'_modelo']?.trim()||''})
  return {
    id:product.id,code:product.codigo||'',name:product.nombre,description:product.descripcion||'',image:product.imagen,
    flowers:[...composition.values()].map(f=>({...f,quantityLabel:quantityLabel(f.quantity,f.unit)})),style,wrapping,ribbon,
    decorations:{
      phrase:decoration('cinta','cinta_incluida',/cinta[^.]*frase/.test(description)),
      crown:decoration('corona','corona_incluida',/\bcorona\b/.test(description)),
      butterflies:decoration('mariposas','mariposas_incluidas',/\bmariposas?\b/.test(description)),
    },
    gifts:{chocolates:gift('chocolates','chocolates_incluidos',/\bchocolates?\b/.test(description)),teddy:gift('peluche','peluche_incluido',/\bpeluches?\b/.test(description))},
  }
}
