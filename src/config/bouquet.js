// Propuesta pendiente de aprobación por Anthalis. Todos los importes son en soles.
// Cambiar a 'confirmado' solo después de acordar tamaños, rangos y condiciones.
export const bouquetConfig = {
  // Activar para volver a mostrar la sección y su enlace en el menú.
  enabled: false,
  status: 'propuesta',
  title: 'Crea tu ramo',
  maxColors: 5,
  sizes: [
    {id:'s', name:'Pequeño', label:'S', width:25},
    {id:'m', name:'Mediano', label:'M', width:35},
    {id:'l', name:'Grande', label:'L', width:45},
    {id:'xl', name:'Extragrande', label:'XL', width:55},
  ],
  categories: [
    {id:'temporada', name:'De temporada', description:'Una mezcla de flores de estación.'},
    {id:'especial', name:'Especial', description:'Flores de temporada con acentos especiales.'},
    {id:'autor', name:'De autor', description:'Una composición con flores protagonistas.'},
  ],
  // Cada tamaño debe tener un rango para cada categoría: [mínimo, máximo].
  ranges: {
    s:{temporada:[60,90], especial:[90,120], autor:[120,160]},
    m:{temporada:[90,130], especial:[130,170], autor:[170,220]},
    l:{temporada:[130,180], especial:[180,240], autor:[240,310]},
    xl:{temporada:[180,240], especial:[240,320], autor:[320,420]},
  },
  colors: [
    {id:'blanco',name:'Blanco',hex:'#fffdf6'},
    {id:'rosa',name:'Rosa suave',hex:'#e9b9c1'},
    {id:'durazno',name:'Durazno',hex:'#edb48d'},
    {id:'amarillo',name:'Amarillo',hex:'#e4c85c'},
    {id:'lavanda',name:'Lavanda',hex:'#b6a4ce'},
    {id:'rojo',name:'Rojo',hex:'#a33c48'},
    {id:'fucsia',name:'Fucsia',hex:'#bd4984'},
    {id:'verde',name:'Verde',hex:'#89977b'},
  ],
  palettes: [
    {id:'suave',name:'Un gesto suave',colors:['blanco','rosa','durazno']},
    {id:'luz',name:'Un poco de sol',colors:['blanco','amarillo','verde']},
    {id:'intenso',name:'Con todo el corazón',colors:['rojo','rosa','fucsia']},
  ],
  deliveryModes:['Delivery por coordinar','Recojo por coordinar'],
  conditions:'La composición, disponibilidad de flores, precio final y entrega se confirman por WhatsApp. El presupuesto no incluye delivery.',
}
