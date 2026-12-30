import {useEffect,useId,useRef,useState} from 'react'
import Icon from '../../components/Icon.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import {businessWhatsApp} from '../../config/site.js'
import {whatsappLink} from '../../utils/content.js'
import {wrapperColors,ribbonColors,choiceLabel} from './designerModel.js'
import {createPersonalization,personalizationErrors,personalizationSummary,personalizationMessage,originalText,originalFlowerText,decorationNames,giftNames} from './personalizationModel.js'
import {Colors,Photo,PhotoChoices,BudgetFields,FlowerFields,DedicationFields,ReferenceFields,useReferenceImage} from './QuoteFields.jsx'
import {designerReferences as photos} from './designerReferences.js'
import './custom-bouquet.css'
import './designer.css'

const steps=['Presupuesto','Flores','Estilo y colores','Complementos','Otros cambios','Dedicatoria']
const stepErrors=[['budget'],['flowers'],['wrapping','ribbon'],[],[],['dedication']]

function ExtraAction({name,base,value,onChange,photo}) {
  const id=useId()
  return <>
    <div className="designer-extra-main">{photo&&<Photo photo={photo}/>}<div>
      <h4>{name}</h4>
      {base.included?<><span className="personalizer-included">Incluido en el diseño original</span><p>{base.color?choiceLabel(base.color):base.model||'Se conserva según la referencia original.'}</p></>:<label className="designer-extra-toggle"><input type="checkbox" checked={value==='add'} onChange={e=>onChange(e.target.checked?'add':'none')}/>Añadir {name.toLowerCase()}</label>}
      {base.included&&base.phrase&&<p>Frase original: {base.phrase}</p>}
    </div></div>
    {base.included&&<div className="designer-radio-list" role="radiogroup" aria-label={'Qué deseas hacer con '+name.toLowerCase()}>
      {[['keep','Mantener el original'],['modify','Modificar'],['remove','Retirar']].map(([action,label])=><label key={action}><input type="radio" name={id} checked={value===action} onChange={()=>onChange(action)}/>{label}</label>)}
    </div>}
  </>
}

export default function ProductCustomizer({product, label = 'Personalizar este ramo'}) {
  const id=useId(),dialog=useRef(null),trigger=useRef(null),heading=useRef(null)
  const [draft,setDraft]=useState(()=>createPersonalization(product))
  const [open,setOpen]=useState(false),[step,setStep]=useState(0),[review,setReview]=useState(false)
  const [furthest,setFurthest]=useState(0),[editingReview,setEditingReview]=useState(false)
  const reference=useReferenceImage(),{image,preview,fileError}=reference
  const {original}=draft,errors=personalizationErrors(draft),currentErrors=stepErrors[step].filter(key=>errors[key])
  useEffect(()=>{
    if(!open)return
    const overflow=document.body.style.overflow
    document.body.style.overflow='hidden';dialog.current.showModal()
    return ()=>{document.body.style.overflow=overflow}
  },[open])
  useEffect(()=>{if(open){dialog.current.scrollTo(0,0);heading.current?.focus()}},[open,step,review])
  function update(key,value){setDraft(current=>({...current,[key]:value}))}
  function updateFlower(id,values){setDraft(current=>({...current,flowers:current.flowers.map(f=>f.id===id?{...f,...values}:f)}))}
  function toggleFlower(id){setDraft(current=>{
    if(current.flowers.some(f=>f.id===id))return {...current,flowers:current.flowers.filter(f=>f.id!==id)}
    const base=original.flowers.find(f=>f.id===id)
    return {...current,flowers:[...current.flowers,{id,color:base?'original':'anthalis',quantity:base?.quantity||'',unit:base?.unit||'unidades',quantityMode:base?'original':'anthalis',other:''}]}
  })}
  function updateExtra(group,key,values){setDraft(current=>({...current,[group]:{...current[group],[key]:{...current[group][key],...values}}}))}
  function close(){dialog.current?.close();setOpen(false);trigger.current?.focus()}
  function edit(target){if(review)setEditingReview(true);setReview(false);setStep(target)}
  function submit(event){
    event.preventDefault()
    if(currentErrors.length||(step===4&&fileError))return
    if(!editingReview&&step<steps.length-1){setFurthest(value=>Math.max(value,step+1));setStep(step+1);return}
    if(fileError){setStep(4);return}
    const invalidStep=stepErrors.findIndex(keys=>keys.some(key=>errors[key]))
    if(invalidStep>=0){setStep(invalidStep);return}
    setReview(true)
  }
  return <>
    <button ref={trigger} type="button" className="piece-customize" onClick={()=>setOpen(true)} aria-label={'Personalizar '+product.nombre}><Icon name="flower" size={18}/>{label}</button>
    {open&&<dialog ref={dialog} className="custom-bouquet-dialog designer personalizer" aria-labelledby={id+'-title'} onCancel={event=>{event.preventDefault();close()}} onClose={()=>setOpen(false)}>
      <header><div><p className="designer-eyebrow">Tu toque en un diseño Anthalis</p><h2 id={id+'-title'}>Personaliza tu ramo</h2></div><button type="button" className="icon-button" aria-label="Cerrar personalización de ramo" onClick={close}><Icon name="close"/></button></header>
      <div className="custom-bouquet-reference"><ProductImage image={original.image} alt={original.name} maxWidth={180} width="90" height="110"/><div><strong>{original.name}</strong><p>Código: {original.code||'Sin código comercial'} · Ref.: {original.id}</p><p>{original.description}</p></div></div>
      <p>Modifica únicamente lo que desees. Todo lo demás se conserva como en el diseño original. Disponibilidad y cotización se confirman por WhatsApp.</p>
      <details className="personalizer-original"><summary>Ver características originales registradas</summary>
        <p>{original.flowers.map(originalFlowerText).join('\n')||original.description}</p>
        <p>Estilo: {originalText(original.style)}<br/>Envoltorio: {originalText(original.wrapping)}<br/>Lazo: {originalText(original.ribbon)}</p>
        <p>{Object.entries(original.decorations).filter(([,d])=>d.included).map(([key,d])=>decorationNames[key]+': '+(d.color?choiceLabel(d.color):'Color original no especificado')).join('\n')||'No hay complementos decorativos registrados.'}</p>
        <p>{Object.entries(original.gifts).filter(([,g])=>g.included).map(([key,g])=>giftNames[key]+': '+(g.model||'Modelo original')+' · '+(g.presentation==='integrated'?'Integrado en el ramo':g.presentation==='separate'?'Por separado':'Presentación original no especificada')).join('\n')||'No hay regalos registrados.'}</p>
        <small>Los datos no especificados se conservan según la fotografía y descripción del ramo; Anthalis los confirma durante la cotización.</small>
      </details>
      {!review&&<nav className="designer-steps" aria-label="Pasos de la personalización">{steps.map((name,index)=><button key={name} type="button" aria-current={step===index?'step':undefined} disabled={index>furthest} onClick={()=>edit(index)}><span>{index+1}</span>{name}</button>)}</nav>}
      <h3 ref={heading} tabIndex={-1} className="designer-step-title">{review?'Revisa tu solicitud':`${step+1}. ${steps[step]}`}</h3>
      {review?<section className="designer-summary" aria-label="Resumen de la personalización">
        {personalizationSummary(draft,image?.name).map(section=><div key={section.title}><div className="designer-summary-heading"><h4>{section.title}</h4><button type="button" className="text-link" onClick={()=>edit(section.step)} aria-label={'Modificar '+section.title.toLowerCase()}>Modificar</button></div><p>{section.text}</p></div>)}
        {preview&&<img className="designer-image-preview" src={preview} alt="Tu imagen de referencia"/>}
        {image&&<p className="designer-notice">Adjunta la imagen directamente en WhatsApp. Se conserva en tu dispositivo y no se sube con el mensaje.</p>}
        <p>Los complementos que se mantienen forman parte del diseño original. Los cambios y regalos se cotizan con Anthalis; esta solicitud no confirma un pedido.</p>
        <a className="btn custom-bouquet-start" href={whatsappLink(businessWhatsApp,personalizationMessage(draft,image?.name))} target="_blank" rel="noreferrer">Continuar en WhatsApp<Icon name="arrow" size={18}/></a>
        <button type="button" className="btn designer-back" onClick={()=>edit(5)}>Volver al formulario</button>
      </section>:<form onSubmit={submit}>
        {step===0&&<BudgetFields draft={draft} update={update} error={errors.budget}/>}
        {step===1&&<>
          <label className="designer-extra-toggle"><input type="checkbox" checked={draft.modifyFlowers} onChange={e=>update('modifyFlowers',e.target.checked)}/>Deseo modificar las flores</label>
          {draft.modifyFlowers?<FlowerFields selected={draft.flowers} updateFlower={updateFlower} toggleFlower={toggleFlower} original={original.flowers}/>:<p className="personalizer-preserve">Se conserva la composición original: {original.flowers.map(originalFlowerText).join('; ')||original.description}</p>}
        </>}
        {step===2&&<>
          <PhotoChoices title="Estilo del ramo" value={draft.style} onChange={value=>update('style',value)} options={[
            {value:'original',label:'Mantener el estilo original',help:original.style?choiceLabel(original.style):'Como en el diseño de referencia.'},
            {value:'redondo',label:'Redondo',photo:photos.round},{value:'frontal',label:'Frontal',photo:photos.front},
          ]}/>
          <Colors title="Color del envoltorio" options={[...wrapperColors.filter(color=>color!=='anthalis'),'original']} value={draft.wrapping} onChange={value=>update('wrapping',value)} labels={{original:'Mantener el envoltorio original'}}/>
          {draft.wrapping==='otro'&&<label>Otro color del envoltorio<input maxLength={80} value={draft.wrappingOther} onChange={e=>update('wrappingOther',e.target.value)} required/></label>}
          <Colors title="Color del lazo" options={[...ribbonColors.filter(color=>color!=='anthalis'),'otro','original']} value={draft.ribbon} onChange={value=>update('ribbon',value)} labels={{original:'Mantener el lazo original'}}/>
          {draft.ribbon==='otro'&&<label>Otro color del lazo<input maxLength={80} value={draft.ribbonOther} onChange={e=>update('ribbonOther',e.target.value)} required/></label>}
        </>}
        {step===3&&<>
          <fieldset className="designer-extras"><legend>Complementos decorativos</legend>{[
            ['phrase',photos.phrase,['rosado','blanco','negro','morado']],['crown',photos.crown,['dorado','plateado']],['butterflies',photos.butterflies,['dorado','plateado','anthalis']],
          ].map(([key,photo,colors])=>{
            const extra=draft.decorations[key],base=original.decorations[key]
            return <section className="designer-extra" key={key}>
              <ExtraAction name={decorationNames[key]} base={base} value={extra.action} onChange={action=>updateExtra('decorations',key,{action})} photo={photo}/>
              {['add','modify'].includes(extra.action)&&<>
                <Colors title={'Color de '+decorationNames[key].toLowerCase()} options={colors} value={extra.color} onChange={color=>updateExtra('decorations',key,{color})}/>
                {key==='phrase'&&<>{base.included&&<label className="designer-extra-toggle"><input type="checkbox" checked={extra.changePhrase} onChange={e=>updateExtra('decorations',key,{changePhrase:e.target.checked})}/>Deseo cambiar la frase original</label>}<p>La frase y su extensión se coordinan posteriormente por WhatsApp.</p></>}
              </>}
            </section>
          })}</fieldset>
          <fieldset className="designer-extras"><legend>Regalos y acompañamientos</legend>{[['chocolates',photos.chocolateIntegrated,photos.chocolateSeparate],['teddy',photos.teddyIntegrated,photos.teddySeparate]].map(([key,integrated,separate])=>{
            const gift=draft.gifts[key],base=original.gifts[key]
            return <section className="designer-extra" key={key}>
              <ExtraAction name={giftNames[key]} base={base} value={gift.action} onChange={action=>updateExtra('gifts',key,{action})}/>
              {['add','modify'].includes(gift.action)&&<>
                <PhotoChoices title={'Presentación de '+giftNames[key].toLowerCase()} value={gift.presentation} onChange={presentation=>updateExtra('gifts',key,{presentation})} options={[
                  ...(base.included?[{value:'original',label:'Mantener la presentación original'}]:[]),
                  {value:'integrated',label:key==='chocolates'?'Integrados en el ramo':'Integrado en el ramo',photo:integrated},
                  {value:'separate',label:'Por separado',photo:separate},
                ]}/>
                {base.included&&<label className="designer-extra-toggle"><input type="checkbox" checked={gift.changeModel} onChange={e=>updateExtra('gifts',key,{changeModel:e.target.checked})}/>Deseo cambiar {key==='chocolates'?'los chocolates originales':'el modelo del peluche original'}</label>}
              </>}
            </section>
          })}<p>Modelos, cantidades, precios y posibilidades de integración se confirman por WhatsApp. Fotografías referenciales.</p></fieldset>
        </>}
        {step===4&&<><label>Otros cambios · Opcional<textarea rows="4" maxLength={1200} value={draft.notes} onChange={e=>update('notes',e.target.value)} placeholder="Indica los otros detalles que deseas modificar…"/></label><ReferenceFields reference={reference}/></>}
        {step===5&&<DedicationFields dedication={draft.dedication} onChange={value=>update('dedication',value)} error={errors.dedication}/>}
        {currentErrors.map(key=><p role="status" className="designer-error" key={key}>{errors[key]}</p>)}
        <div className="designer-actions">{step>0&&<button type="button" className="btn designer-back" onClick={()=>setStep(step-1)}>← Volver</button>}<button type="submit" className="btn custom-bouquet-start" disabled={currentErrors.length>0||(step===4&&Boolean(fileError))}>{editingReview?'Actualizar resumen':step===5?'Solicitar cotización':'Continuar'}<Icon name="arrow" size={18}/></button></div>
      </form>}
      <p className="designer-draft-note">Se conserva el borrador al volver entre pasos o cerrar el formulario mientras sigas en esta página. No se añade automáticamente al pedido.</p>
    </dialog>}
  </>
}
