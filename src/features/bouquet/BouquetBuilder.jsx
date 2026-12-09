import './bouquet.css'
import {useState} from 'react'
import {bouquetConfig as config} from '../../config/bouquet.js'
import {businessWhatsApp} from '../../config/site.js'
import {whatsappLink} from '../../utils/content.js'
import {budgetRange, validBudget, bouquetMessage} from './bouquet.js'
import Icon from '../../components/Icon.jsx'

function BouquetSketch({index}) {
  const scale = .65 + index * .11
  return <svg viewBox="0 0 120 130" aria-hidden="true" focusable="false">
    <path d="M43 86 56 120 64 120 77 86" fill="#e5d7bb" stroke="#9a8053"/>
    <g transform={`translate(60 75) scale(${scale}) translate(-60 -75)`} fill="none" stroke="#8b754e" strokeWidth="1.5">
      <path d="m60 113-25-70m25 70 25-70m-25 70V31M60 93Q25 94 23 73q26-4 37 20ZM60 82q29 0 35-22-27-3-35 22Z"/>
      {[[35,43],[60,31],[85,43],[45,66],[73,65]].map(([x,y])=><g key={x}><circle cx={x} cy={y} r="13" fill="#f4ede0"/><path d={`M${x-8} ${y}q8-17 16 0-8 17-16 0Z`}/><circle cx={x} cy={y} r="3" fill="#cfb079"/></g>)}
    </g><path d="m49 100 22 0m-11 0-8 9m8-9 9 8" stroke="#9a8053" fill="none"/>
  </svg>
}

export default function BouquetBuilder() {
  const [selection,setSelection] = useState(()=>({size:config.sizes[1].id,category:config.categories[0].id,budget:config.ranges[config.sizes[1].id][config.categories[0].id][0],colors:[],mode:config.deliveryModes[0],date:'',dedication:'',notes:''}))
  const [reviewed,setReviewed] = useState(false)
  const range=budgetRange(config,selection.size,selection.category)
  const budgetValid=validBudget(selection.budget,range)
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Lima'}).format(new Date())
  const valid=budgetValid && (!selection.date || selection.date >= today)
  const size=config.sizes.find(s=>s.id===selection.size)
  const category=config.categories.find(c=>c.id===selection.category)
  const message=bouquetMessage(config,selection)
  function update(key,value) {setReviewed(false);setSelection(s=>({...s,[key]:value}))}
  function choose(key,value) {
    setReviewed(false)
    setSelection(s=>{const next={...s,[key]:value};const [min,max]=budgetRange(config,next.size,next.category);return {...next,budget:Math.min(max,Math.max(min,Number(s.budget)||min))}})
  }
  function toggleColor(id) {
    update('colors',selection.colors.includes(id)?selection.colors.filter(c=>c!==id):[...selection.colors,id])
  }
  return <section id="crea-tu-ramo" className="bouquet-section" aria-labelledby="bouquet-title">
    <div className="wrap">
      <div className="bouquet-heading"><h2 id="bouquet-title">Crea <span className="script">tu ramo</span></h2><p>Elige lo que imaginas.<br/>Los últimos detalles los vemos contigo.</p></div>
      {config.status==='propuesta' && <p className="bouquet-proposal"><strong>Propuesta de personalización</strong> · Tamaños, estilos y presupuestos ilustrativos, pendientes de definición por Anthalis.</p>}
      <form className="bouquet-layout" onSubmit={e=>{e.preventDefault();if(valid){setReviewed(true);requestAnimationFrame(()=>document.getElementById('bouquet-message')?.focus())}}}>
        <div className="bouquet-fields">
          <fieldset><legend><span>01</span> ¿Qué tamaño imaginas?</legend><p className="bouquet-help">Ancho aproximado del ramo. Ilustraciones orientativas.</p><div className="bouquet-sizes">
            {config.sizes.map((s,i)=><label key={s.id} className="bouquet-size"><input type="radio" name="bouquet-size" value={s.id} checked={selection.size===s.id} onChange={()=>choose('size',s.id)}/><span className="bouquet-size-content"><BouquetSketch index={i}/><b>{s.label}</b><strong>{s.name}</strong><small>{s.width} cm aprox.</small></span></label>)}
          </div></fieldset>
          <fieldset><legend><span>02</span> Elige su estilo floral</legend><div className="bouquet-categories">{config.categories.map(c=><label key={c.id}><input type="radio" name="bouquet-category" value={c.id} checked={selection.category===c.id} onChange={()=>choose('category',c.id)}/><span><strong>{c.name}</strong><small>{c.description}</small></span></label>)}</div></fieldset>
          <fieldset><legend><span>03</span> Tú eliges el presupuesto</legend><p className="bouquet-help" id="bouquet-budget-help">Para esta combinación: S/ {range[0]} a S/ {range[1]}. Al cambiar tamaño o estilo, el monto se ajusta al rango.</p><label className="bouquet-budget-label" htmlFor="bouquet-budget">Presupuesto en soles</label><div className="bouquet-budget"><span>S/</span><input id="bouquet-budget" type="number" min={range[0]} max={range[1]} step="0.01" required value={selection.budget} aria-describedby="bouquet-budget-help bouquet-budget-error" aria-invalid={!budgetValid} onChange={e=>update('budget',e.target.value)}/></div><p id="bouquet-budget-error" className="bouquet-help" role="status">{!budgetValid?`Ingresa un monto entre S/ ${range[0]} y S/ ${range[1]}, con hasta dos decimales.`:'Presupuesto del ramo, sin incluir delivery.'}</p></fieldset>
          <fieldset><legend><span>04</span> Dale tu toque</legend><p className="bouquet-help">Elige hasta {config.maxColors} colores o déjalo en manos de Anthalis.</p><div className="bouquet-colors">{config.colors.map(c=><label key={c.id}><input type="checkbox" checked={selection.colors.includes(c.id)} disabled={!selection.colors.includes(c.id)&&selection.colors.length>=config.maxColors} onChange={()=>toggleColor(c.id)}/><span className="bouquet-swatch" style={{backgroundColor:c.hex}} aria-hidden="true">{selection.colors.includes(c.id)?'✓':''}</span><span>{c.name}</span></label>)}</div><p className="bouquet-help">Paletas para inspirarte</p><div className="bouquet-palettes">{config.palettes.map(p=><button key={p.id} type="button" aria-pressed={selection.colors.length===p.colors.length&&p.colors.every(c=>selection.colors.includes(c))} onClick={()=>update('colors',p.colors.slice(0,config.maxColors))}>{p.colors.map(id=><i key={id} style={{backgroundColor:config.colors.find(c=>c.id===id).hex}} aria-hidden="true"/>)}{p.name}</button>)}<button type="button" onClick={()=>update('colors',[])}>Dejarlo a su elección</button></div></fieldset>
          <fieldset><legend><span>05</span> Los pequeños detalles</legend><div className="bouquet-form-grid"><label>Modalidad<select value={selection.mode} onChange={e=>update('mode',e.target.value)}>{config.deliveryModes.map(m=><option key={m}>{m}</option>)}</select></label><label>Fecha deseada <small>(opcional)</small><input type="date" min={today} value={selection.date} onChange={e=>update('date',e.target.value)}/></label></div><label>Dedicatoria <small>(opcional)</small><textarea rows="2" maxLength={240} value={selection.dedication} onChange={e=>update('dedication',e.target.value)} placeholder="Las palabras que acompañarán tus flores"/></label><label>Flores, envoltura y otros detalles <small>(opcional)</small><textarea rows="3" maxLength={500} value={selection.notes} onChange={e=>update('notes',e.target.value)} placeholder="Cuéntanos para quién es y qué te gustaría incluir"/></label><p className="bouquet-photo-note"><Icon name="chat" size={20}/><span>¿Tienes una foto de inspiración? Puedes adjuntarla al continuar en WhatsApp.</span></p></fieldset>
        </div>
        <aside className="bouquet-summary" aria-label="Resumen de tu ramo">
          <p className="bouquet-kicker">UN DETALLE QUE HABLA DE TI</p><h3>Así lo imaginas.</h3>
          <dl><div><dt>Tamaño</dt><dd>{size.name} · {size.width} cm aprox.</dd></div><div><dt>Estilo</dt><dd>{category.name}</dd></div><div><dt>Colores</dt><dd>{selection.colors.length?config.colors.filter(c=>selection.colors.includes(c.id)).map(c=>c.name).join(', '):'A elección de Anthalis'}</dd></div><div><dt>Entrega</dt><dd>{selection.mode}{selection.date&&` · ${selection.date}`}</dd></div></dl>
          <div className="bouquet-total"><span>Tu presupuesto{config.status==='propuesta'?' · referencial':''}</span><strong>{budgetValid?`S/ ${Number(selection.budget).toFixed(2)}`:'Por definir'}</strong></div>
          <p className="bouquet-conditions">{config.conditions}</p>
          <button className="btn btn-gold full" disabled={!valid}><Icon name="chat" size={18}/>Revisar mi propuesta</button>
          {reviewed&&valid&&<div className="bouquet-review" role="status"><label htmlFor="bouquet-message">Tu mensaje para Anthalis</label><textarea id="bouquet-message" readOnly rows="10" value={message}/><a className="btn btn-gold full" href={whatsappLink(businessWhatsApp,message)} target="_blank" rel="noreferrer">Continuar por WhatsApp <Icon name="arrow" size={18}/></a><p>Revisa y envía el mensaje en WhatsApp. La fecha queda sujeta a confirmación.</p></div>}
        </aside>
      </form>
    </div>
  </section>
}
