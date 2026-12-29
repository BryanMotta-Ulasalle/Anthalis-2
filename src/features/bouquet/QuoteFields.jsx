import {useEffect,useId,useState} from 'react'
import {flowers,swatches,choiceLabel,flowerLabel,wordCount,dedicationLimit,referenceImageError} from './designerModel.js'

export function Colors({title,options,value,onChange,labels={}}) {
  const id=useId()
  return <fieldset className="designer-colors"><legend>{title}</legend><div>
    {options.map(color=><label key={color} className="designer-swatch" data-selected={value===color||undefined}>
      <input type="radio" name={id} value={color} checked={value===color} onChange={()=>onChange(color)}/>
      {swatches[color]&&<span aria-hidden="true" className="designer-color" style={{background:swatches[color]}}>{value===color?'✓':''}</span>}
      <span>{labels[color]||choiceLabel(color)}</span>
    </label>)}
  </div></fieldset>
}

export function Photo({photo}) {
  const [failed,setFailed]=useState(false)
  return <figure className="designer-photo">{failed?<p className="designer-photo-unavailable">No se pudo cargar la fotografía.</p>:<img src={photo.src} alt={photo.alt} loading="lazy" width="320" height="240" onError={()=>setFailed(true)} style={{objectPosition:photo.position||'center'}}/>}<figcaption>Foto referencial · <a href={failed?photo.source:photo.src} target="_blank" rel="noreferrer" aria-label={'Ver fotografía: '+photo.alt}>Ampliar</a></figcaption></figure>
}

export function PhotoChoices({title,value,onChange,options}) {
  const id=useId()
  return <fieldset><legend>{title}</legend><div className="designer-photo-choices">
    {options.map(option=><label key={option.value} className="designer-choice" data-selected={value===option.value||undefined}>
      {option.photo&&<Photo photo={option.photo}/>}
      <span><input type="radio" name={id} checked={value===option.value} onChange={()=>onChange(option.value)}/>{option.label}</span>
      {option.help&&<small>{option.help}</small>}
    </label>)}
  </div></fieldset>
}

export function BudgetFields({draft,update,error}) {
  const id=useId()
  return <>
    <fieldset><legend>Presupuesto</legend><div className="designer-radio-list">
      <label><input type="radio" name={id} checked={draft.budgetMode==='amount'} onChange={()=>update('budgetMode','amount')}/>Tengo un presupuesto aproximado</label>
      <label><input type="radio" name={id} checked={draft.budgetMode==='options'} onChange={()=>update('budgetMode','options')}/>Prefiero conocer las opciones y sus precios</label>
    </div></fieldset>
    {draft.budgetMode==='amount'&&<label>Presupuesto aproximado en soles<input type="text" inputMode="decimal" value={draft.budget} onChange={e=>update('budget',e.target.value)} aria-invalid={Boolean(error)} required placeholder="Escribe un monto"/><small>Monto libre, sin rangos predefinidos. La cotización final se confirma con Anthalis.</small></label>}
  </>
}

export function FlowerFields({selected,updateFlower,toggleFlower,original=[]}) {
  const choices=[...flowers,...selected.filter(f=>f.id!=='otra'&&!flowers.some(option=>option.id===f.id)).map(f=>({id:f.id,label:flowerLabel(f.id),colors:[]})),{id:'otra',label:'Otra flor',colors:[]}]
  return <>
    <fieldset><legend>Selecciona una o varias flores</legend><div className="designer-flower-picker">
      {choices.map(f=><label key={f.id} data-selected={selected.some(row=>row.id===f.id)||undefined}><input type="checkbox" checked={selected.some(row=>row.id===f.id)} onChange={()=>toggleFlower(f.id)}/>{f.label}</label>)}
    </div></fieldset>
    {selected.map(f=>{
      const option=choices.find(option=>option.id===f.id),base=original.find(row=>row.id===f.id)
      const colors=[...new Set([...(base?['original']:[]),...(option?.colors||[]),...(!['original','anthalis'].includes(f.color)?[f.color]:[]),'anthalis'])]
      return <section key={f.id} className="designer-flower-detail" aria-label={'Preferencias de '+flowerLabel(f.id)}>
        <div className="designer-summary-heading"><h4>{flowerLabel(f.id)}</h4><button type="button" className="text-link" onClick={()=>toggleFlower(f.id)} aria-label={'Eliminar '+flowerLabel(f.id)}>Eliminar</button></div>
        {f.id==='otra'&&<label>¿Qué flor te gustaría? · Opcional<input maxLength={100} value={f.other} onChange={e=>updateFlower(f.id,{other:e.target.value})} placeholder="También puedes indicarlo por WhatsApp"/></label>}
        <Colors title={'Color de '+flowerLabel(f.id).toLowerCase()} options={colors} value={f.color} onChange={color=>updateFlower(f.id,{color})} labels={{original:'Color original'+(base?.colors.length?' ('+base.colors.map(choiceLabel).join(' / ')+')':'')}}/>
        {base&&<p>Cantidad original: {base.quantityLabel}</p>}
        {f.quantityMode&&<label>Cantidad de {flowerLabel(f.id).toLowerCase()}<select value={f.quantityMode} onChange={e=>updateFlower(f.id,{quantityMode:e.target.value})}>
          {base&&<option value="original">Mantener la cantidad original</option>}
          <option value="custom">Indicar otra cantidad</option><option value="anthalis">A elección de Anthalis</option>
        </select></label>}
        {(!f.quantityMode||f.quantityMode==='custom')&&<div className="designer-quantity"><label>Cantidad{f.quantityMode?' solicitada':' · Opcional'}{f.unit&&' ('+f.unit+')'}<input type="number" min="1" max="9999" step="1" inputMode="numeric" value={f.quantity} onChange={e=>updateFlower(f.id,{quantity:e.target.value})} placeholder="A elección de Anthalis" required={f.quantityMode==='custom'}/></label><small>{f.quantityMode?'Puedes aumentar o reducir la cantidad original.':'Déjala vacía para que Anthalis recomiende la cantidad.'} Las unidades se confirman durante la cotización.</small></div>}
      </section>
    })}
  </>
}

export function DedicationFields({dedication,onChange,error}) {
  const id=useId(),count=wordCount(dedication.text),limit=dedicationLimit({dedication})
  const update=values=>onChange({...dedication,...values})
  return <>
    <fieldset><legend>¿Deseas acompañar tu ramo con un mensaje especial?</legend><div className="designer-radio-list">
      {[true,false].map(enabled=><label key={String(enabled)}><input type="radio" name={id} checked={dedication.enabled===enabled} onChange={()=>update({enabled})}/>{enabled?'Sí':'No'}</label>)}
    </div></fieldset>
    {dedication.enabled&&<>
      <PhotoChoices title="Presentación del mensaje" value={dedication.type} onChange={type=>update({type})} options={[
        {value:'card',label:'Tarjeta de dedicatoria',help:'A7 · Máximo 45 palabras · Incluida en el pedido'},
        {value:'letter',label:'Carta personalizada',help:'A4 · Máximo 250 palabras · Adicional S/ 1.00'},
      ]}/>
      <label>Tu mensaje especial<textarea rows="5" maxLength={6000} value={dedication.text} onChange={e=>update({text:e.target.value})} aria-describedby={id+'-count'} aria-invalid={Boolean(error)} required/></label>
      <p id={id+'-count'} role="status" className={count>limit?'designer-error':''}>{count} / {limit} palabras</p>
      {dedication.type==='card'&&count>45&&<button type="button" className="btn designer-switch-letter" onClick={()=>update({type:'letter'})}>Cambiar a carta · + S/ 1.00</button>}
    </>}
  </>
}

export function useReferenceImage() {
  const [image,setImage]=useState(null),[preview,setPreview]=useState(''),[fileError,setFileError]=useState('')
  useEffect(()=>{
    if(!image){setPreview('');return}
    const url=URL.createObjectURL(image);setPreview(url)
    return ()=>URL.revokeObjectURL(url)
  },[image])
  function selectImage(event) {
    const file=event.target.files?.[0]
    if(!file)return
    const error=referenceImageError(file);setFileError(error)
    if(!error)setImage(file)
    event.target.value=''
  }
  return {image,preview,fileError,selectImage,clearError:()=>setFileError(''),removeImage:()=>{setImage(null);setFileError('')}}
}

export function ReferenceFields({reference}) {
  const {image,preview,fileError,selectImage,clearError,removeImage}=reference
  return <>
    <label className="designer-upload">Imagen de referencia · Opcional<span>{image?'Cambiar imagen':'Elegir imagen'}</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectImage}/></label>
    <small>JPG, PNG o WebP · Hasta 10 MB. La imagen no se sube a ningún servidor. Al continuar, deberás adjuntarla directamente en WhatsApp.</small>
    {fileError&&<p role="alert" className="designer-error">{fileError} <button type="button" className="text-link" onClick={clearError}>Continuar sin esta imagen</button></p>}
    {image&&<div className="designer-image-reference"><img className="designer-image-preview" src={preview} alt="Tu imagen de referencia"/><p>{image.name}</p><button type="button" className="text-link" onClick={removeImage}>Quitar imagen</button></div>}
  </>
}
