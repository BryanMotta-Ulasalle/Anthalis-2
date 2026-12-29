import { useState } from 'react'
import Icon from '../../components/Icon.jsx'
import { bouquetSearchUrl, navigate } from '../../utils/navigation.js'
import { bouquetOptions, colorForFlower, filterLabel, hasBouquetFilters, indexBouquets, preferenceColors, wrappingColors } from './flowerFilters.js'
import './bouquet-search.css'

const emptyFilters = { flowers: [], color: '', flowerColors: {} }

function ColorField({ label, value, shades, onChange }) {
  const choices = [...new Set([...preferenceColors,...shades])]
  return <label className="bouquet-filter-color">
    {label}
    <select value={value} onChange={event => onChange(event.target.value)}>
      <option value="">Cualquier color</option>
      {value && !choices.includes(value) && <option value={value}>{filterLabel(value)}</option>}
      {choices.map(shade => <option key={shade} value={shade}>{filterLabel(shade)}</option>)}
    </select>
  </label>
}

export function BouquetFilterForm({ options, initial = emptyFilters, onSubmit }) {
  const [selected, setSelected] = useState(initial)
  const { flowers, color } = selected

  function toggleFlower(flower) {
    setSelected(current => {
      const remove = current.flowers.includes(flower)
      const nextFlowers = remove ? current.flowers.filter(item => item !== flower) : [...current.flowers, flower]
      const flowerColors = { ...current.flowerColors }
      if (remove) delete flowerColors[flower]
      let sharedColor = current.color
      if (nextFlowers.length === 1 && sharedColor) {
        const [onlyFlower] = nextFlowers
        if (!colorForFlower({flowerColors}, onlyFlower)) flowerColors[onlyFlower] = sharedColor
        sharedColor = ''
      }
      return { ...current, flowers: nextFlowers, flowerColors, color: sharedColor }
    })
  }

  function setFlowerColor(flower, shade) {
    setSelected(current => ({
      ...current,
      color: shade ? '' : current.color,
      flowerColors: { ...current.flowerColors, [flower]: shade },
    }))
  }

  const flowerChoices = [...options.flowers, ...flowers.filter(flower => !options.flowers.includes(flower))]
  return <form className="bouquet-filter" onSubmit={event => {
    event.preventDefault()
    if (hasBouquetFilters(selected)) onSubmit(selected)
  }}>
    <p className="bouquet-preference-note">Mostramos primero los ramos con más flores de tu elección. Los colores de flores y envoltorio son preferencias por coordinar, según disponibilidad.</p>
    <fieldset className="bouquet-filter-flowers">
      <legend>Tipo de flor</legend>
      <div className="bouquet-filter-chips">
        {flowerChoices.map(flower => <label key={flower} className="bouquet-filter-chip">
          <input type="checkbox" className="sr-only" checked={flowers.includes(flower)} onChange={() => toggleFlower(flower)}/>
          <span className="bouquet-chip-mark" aria-hidden="true">{flowers.includes(flower) ? '✓' : '+'}</span>
          <span>{filterLabel(flower)}</span>
        </label>)}
      </div>
    </fieldset>
    {flowers.length > 0 && <div className="bouquet-flower-colors" role="group" aria-label="Color de cada flor elegida">
      {flowers.map(flower => <ColorField key={flower} label={'Color preferido de ' + filterLabel(flower).toLowerCase()}
        value={colorForFlower(selected, flower)} shades={options.colorsByFlower.get(flower) || []}
        onChange={shade => setFlowerColor(flower, shade)}/>)}
    </div>}
    <fieldset className="bouquet-filter-flowers">
      <legend>Color del envoltorio · Opcional</legend>
      <div className="bouquet-wrapping-options">
        {Object.entries(wrappingColors).map(([shade,hex]) => <label key={shade} className="bouquet-wrapping-choice">
          <input type="radio" className="sr-only" name="envoltorio" value={shade} checked={selected.wrapping===shade} onChange={()=>setSelected(current=>({...current,wrapping:shade}))}/>
          <span className="bouquet-wrapping-swatch" style={{'--wrapping-color':hex}} aria-hidden="true"/>
          {filterLabel(shade)}
        </label>)}
      </div>
      <div className="bouquet-wrapping-any">
        <label><input type="radio" name="envoltorio" checked={!selected.wrapping} onChange={()=>setSelected(current=>({...current,wrapping:''}))}/> Cualquier color</label>
        <label><input type="radio" name="envoltorio" checked={selected.wrapping==='anthalis'} onChange={()=>setSelected(current=>({...current,wrapping:'anthalis'}))}/> A elección de Anthalis</label>
      </div>
    </fieldset>
    <div className="bouquet-filter-actions">
      {(!flowers.length || color) && <ColorField label={flowers.length ? 'Color de alguna flor' : 'Color de la flor'}
        value={color} shades={options.colors} onChange={shade => setSelected(current => ({ ...current, color: shade }))}/>}
      <button type="submit" className="btn bouquet-filter-submit" disabled={!hasBouquetFilters(selected)}>
        Buscar ramos <Icon name="arrow" size={18}/>
      </button>
    </div>
  </form>
}

export default function BouquetSearch({ products, hero }) {
  const options = bouquetOptions(indexBouquets(products))
  return <section className="bouquet-search" id="busca-tu-ramo" aria-labelledby="bouquet-search-title">
    <div className="wrap bouquet-search-panel">
      <div className="bouquet-search-intro">
        <h2 id="bouquet-search-title">{hero.buscador_titulo} <em>{hero.buscador_acento}</em></h2>
        {options.flowers.length > 0 && <p>{hero.buscador_descripcion}</p>}
      </div>
      {options.flowers.length > 0
        ? <BouquetFilterForm options={options} onSubmit={filters => navigate(bouquetSearchUrl(filters))}/>
        : <a href="/colecciones" className="btn bouquet-filter-submit">Explorar arreglos <Icon name="arrow" size={18}/></a>}
    </div>
  </section>
}
