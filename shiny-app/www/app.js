(() => {
  'use strict';
  const root=document.getElementById('tb-app');
  const seed=window.TB_SEED||{services:[],cities:{}};
  const directory=window.TB_DIRECTORY,clinical=window.TB_CLINICAL;
  const localities=window.TB_LOCALITIES||Object.entries(seed.cities).map(([id,city])=>({id,name:city.name,province:city.province,lat:city.coords[1],lon:city.coords[0]}));
  const iconPaths={
    lungs:'<path d="M12 2v7m0 0-3 3m3-3 3 3M9 6C7 4 5 7 3 11c-2 4-2 9 1 10 2 1 5-1 5-3V6Zm6 0c2-2 4 1 6 5 2 4 2 9-1 10-2 1-5-1-5-3V6Z"/>',
    air:'<path d="M3 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M4 16h4a3 3 0 1 1-3 3"/>',
    shield:'<path d="m12 2 8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5l8-3Z"/><path d="m8 12 3 3 5-6"/>',
    capsule:'<path d="m9 4-5 5a6 6 0 0 0 8 8l5-5a6 6 0 0 0-8-8Z" transform="translate(1 1)"/><path d="m8 8 8 8"/>',

    laboratory:'<path d="M10 3h6v8l4 7a2 2 0 0 1-1.7 3H5.7A2 2 0 0 1 4 18l4-7V3h2M8 3h10M7 15h10M10 8h6"/>',
    professional:'<path d="M5 3v5a4 4 0 0 0 8 0V3M3 3h3M12 3h3M9 12v3a5 5 0 0 0 10 0v-2"/><circle cx="19" cy="10" r="3"/>',
    center:'<path d="M4 21V6h16v15M2 21h20M10 21v-5h4v5M9 3h6v6H9zM12 4v4M10 6h4M7 12h2M15 12h2"/>',
    reference:'<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="m10 8-3 7m7-7 3 7M8 18h8"/>',
    network:'<circle cx="12" cy="12" r="4"/><circle cx="4" cy="4" r="2"/><circle cx="20" cy="4" r="2"/><circle cx="4" cy="20" r="2"/><circle cx="20" cy="20" r="2"/><path d="m6 6 3 3m6 0 3-3M6 18l3-3m6 0 3 3"/>',
    map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16M15 5v16"/>',
    activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
    book:'<path d="M12 5C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1Zm0 0v15"/>',
    locate:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    sliders:'<path d="M4 5h16M4 12h16M4 19h16"/><circle cx="8" cy="5" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="9" cy="19" r="2"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
    expand:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>',
    mouse:'<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>',
    pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>'
  };
  const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||iconPaths.pin}</svg>`;
  for(const placeholder of root.querySelectorAll('[data-icon]'))placeholder.innerHTML=icon(placeholder.dataset.icon);
  const sectorNames={public:'Público',private:'Privado',social:'Seguridad social',unknown:'Sin confirmar'};
  const typeNames={laboratory:'Laboratorio',professional:'Profesional',center:'Centro de atención',reference:'Referente regional'};
  const complexityNames={basic:'Básica',intermediate:'Intermedia',reference:'Referencia',unknown:'Sin confirmar'};
  const practiceNames={molecular:'Prueba molecular',culture:'Cultivo',microscopy:'Baciloscopía',consultation:'Consulta especializada',reference:'Coordinación regional'};
  const receptionNames={patients:'Atiende pacientes',samples:'Solo recibe muestras',both:'Pacientes y muestras',unknown:'Recepción por confirmar'};
  const colors={public:'#146b61',private:'#466baf',social:'#a36e17',unknown:'#63747a'};
  const state={verified:[],origin:null,shown:6,connected:false,request:null,selected:null,locationLabel:'',layerWarning:false,place:null,suggestions:[],suggestionIndex:-1};
  const ids=['search','filter-type','filter-sector','filter-complexity','filter-study','filter-reception','filter-origin','include-demo','location-status','service-results','result-count','result-order','map-status','show-more','service-dialog','service-detail','contribution-form','contribution-status','send-contribution','connection-status'];
  const el=Object.fromEntries(ids.map(id=>[id,document.getElementById(id)]));
  const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const safeLink=value=>/^https?:\/\//i.test(value||'')?value:'';
  const cities=Object.entries(seed.cities).sort((a,b)=>a[1].name.localeCompare(b[1].name,'es'));
  for(const[key,city]of cities){const option=new Option(city.name,key);el['filter-origin'].add(option);}
  const provinces=['Buenos Aires','Catamarca','Chaco','Chubut','Ciudad Autónoma de Buenos Aires','Córdoba','Corrientes','Entre Ríos','Formosa','Jujuy','La Pampa','La Rioja','Mendoza','Misiones','Neuquén','Río Negro','Salta','San Juan','San Luis','Santa Cruz','Santa Fe','Santiago del Estero','Tierra del Fuego, Antártida e Islas del Atlántico Sur','Tucumán'];
  const provinceSelect=document.getElementById('contribution-province');provinceSelect.add(new Option('Elegir provincia',''));for(const province of provinces)provinceSelect.add(new Option(province,province));
  const map=L.map('service-map',{scrollWheelZoom:true,wheelPxPerZoomLevel:90,wheelDebounceTime:80,zoomControl:true}).setView([-38.7,-64.5],4);
  const tiles=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'}).addTo(map);
  const markerLayer=(L.markerClusterGroup?L.markerClusterGroup({showCoverageOnHover:false,maxClusterRadius:40,spiderfyOnMaxZoom:true,iconCreateFunction:cluster=>L.divIcon({html:`<span>${cluster.getChildCount()}</span>`,className:'service-cluster',iconSize:[40,40]})}):L.layerGroup()).addTo(map);
  let originLayer=null;
  tiles.on('tileerror',()=>{state.layerWarning=true;el['map-status'].textContent='No se pudo cargar parte del fondo. La lista y los puntos siguen disponibles.';});
  function allServices(){return [...state.verified,...(el['include-demo'].checked?seed.services:[])];}
  function km(service){if(!state.origin)return null;return map.distance(state.origin,[Number(service.lat),Number(service.lon)])/1000;}
  function distanceLabel(service){const distance=km(service);return distance===null?'':distance<1?'Misma zona':`≈ ${Math.round(distance).toLocaleString('es-AR')} km`}
  function matches(service){return directory.matches(service,el.search.value,state.place)&&(!el['filter-type'].value||service.type===el['filter-type'].value)&&(!el['filter-sector'].value||service.sector===el['filter-sector'].value)&&(!el['filter-complexity'].value||service.complexity===el['filter-complexity'].value)&&(!el['filter-study'].value||(service.practices||[]).includes(el['filter-study'].value))&&(!el['filter-reception'].value||service.reception===el['filter-reception'].value||service.reception==='both');}
  function results(){return allServices().filter(matches).sort((a,b)=>state.origin?km(a)-km(b):a.province.localeCompare(b.province,'es')||a.city.localeCompare(b.city,'es'));}
  document.getElementById('type-legend').innerHTML=[['laboratory','Laboratorio'],['professional','Profesional'],['reference','Referente']].map(([type,label])=>`<span>${icon(type)}${label}</span>`).join('');
  const suggestionBox=document.getElementById('search-suggestions');
  let searchTimer;
  function closeSuggestions(){suggestionBox.hidden=true;el.search.setAttribute('aria-expanded','false');el.search.removeAttribute('aria-activedescendant');state.suggestionIndex=-1;}
  function showSuggestions(){
    state.suggestions=directory.suggestions(el.search.value,localities,allServices());state.suggestionIndex=-1;
    const searching=norm(el.search.value).length>=2;
    suggestionBox.innerHTML=state.suggestions.length?state.suggestions.map((item,index)=>`<button type="button" role="option" aria-selected="false" tabindex="-1" id="search-option-${index}" data-suggestion="${index}"><span class="suggestion-icon">${icon(item.kind==='province'?'map':item.kind==='service'?item.type:'pin')}</span><span><strong>${esc(item.name)}</strong><small>${esc(item.kind==='province'?'Provincia · '+item.count+' servicios en el mapa':item.kind==='service'?item.city+' · '+item.province:'Localidad · '+item.province)}</small></span>${item.kind==='city'&&item.count?`<span class="suggestion-count">${item.count}</span>`:''}</button>`).join(''):searching?'<p class="suggestions-empty">No hay localidades ni servicios que coincidan.</p>':'';
    suggestionBox.hidden=!searching;el.search.setAttribute('aria-expanded',String(searching));
  }
  function chooseSuggestion(index){
    const item=state.suggestions[index];if(!item)return;
    cancelPendingLocation();
    clearTimeout(searchTimer);state.place=item;state.shown=6;el.search.value=item.name;closeSuggestions();
    if(item.kind==='city'){
      state.origin=[item.lat,item.lon];state.locationLabel=item.name;
      if(![...el['filter-origin'].options].some(option=>option.value===item.id))el['filter-origin'].add(new Option(item.name+' · '+item.province,item.id));
      el['filter-origin'].value=item.id;el['location-status'].textContent=`Cercanía a ${item.name}. Distancias en línea recta.`;
      if(originLayer){map.removeLayer(originLayer);originLayer=null;}
    }
    render({fit:true});if(item.kind==='city')map.setView([item.lat,item.lon],11);
  }
  el.search.addEventListener('input',()=>{state.place=null;state.shown=6;showSuggestions();render();clearTimeout(searchTimer);searchTimer=setTimeout(()=>render({fit:true}),180);});
  el.search.addEventListener('focus',()=>{if(!state.place)showSuggestions();});
  el.search.addEventListener('blur',()=>setTimeout(closeSuggestions,150));
  suggestionBox.addEventListener('mousedown',event=>event.preventDefault());
  el.search.addEventListener('keydown',event=>{
    if(event.key==='Escape'){closeSuggestions();return;}
    if(event.key==='Enter'){event.preventDefault();if(!suggestionBox.hidden&&state.suggestions.length)chooseSuggestion(Math.max(0,state.suggestionIndex));else{closeSuggestions();render({fit:true});}return;}
    if(!['ArrowDown','ArrowUp'].includes(event.key))return;event.preventDefault();if(suggestionBox.hidden)showSuggestions();
    if(!state.suggestions.length)return;
    state.suggestionIndex=(state.suggestionIndex+(event.key==='ArrowDown'?1:-1)+state.suggestions.length)%state.suggestions.length;
    for(const option of suggestionBox.querySelectorAll('[role=option]'))option.setAttribute('aria-selected',String(option.id===`search-option-${state.suggestionIndex}`));
    el.search.setAttribute('aria-activedescendant',`search-option-${state.suggestionIndex}`);
    document.getElementById(`search-option-${state.suggestionIndex}`).scrollIntoView({block:'nearest'});
  });
  document.getElementById('clear-search').addEventListener('click',()=>{state.place=null;el.search.value='';state.shown=6;closeSuggestions();clearTimeout(searchTimer);render({fit:true});el.search.focus();});
  function card(service){const practices=(service.practices||[]).map(value=>practiceNames[value]||value).join(' · ');return `<article class="service-card" data-service-id="${esc(service.id)}"><div class="card-kicker"><span class="badge ${esc(service.sector)}-badge">${esc(sectorNames[service.sector]||sectorNames.unknown)}</span><span class="badge ${service.demo?'demo-badge':''}">${service.demo?'Ejemplo ficticio':'Revisado'}</span></div><div class="card-title"><span class="card-service-icon">${icon(service.type)}</span><h3>${esc(service.name)}</h3></div><p class="card-location">${esc(service.city)} · ${esc(service.province)}</p><div class="card-meta"><span class="badge unknown-badge">${esc(typeNames[service.type]||'Servicio')}</span><span class="badge unknown-badge">Complejidad ${esc((complexityNames[service.complexity]||'sin confirmar').toLowerCase())}</span></div><p class="card-capabilities">${esc(practices||'Prestaciones por confirmar')}</p><p class="field-note">${esc(receptionNames[service.reception]||receptionNames.unknown)}</p><div class="card-footer"><span class="distance">${esc(distanceLabel(service))}</span><button type="button" class="link-button" data-open="${esc(service.id)}">Ver ficha y derivación →</button></div></article>`;}
  function render({fit=false}={}){
    const services=results();
    const total=allServices();
    const examplesVisible=el['include-demo'].checked;
    const hasVerified=state.verified.length>0;
    document.getElementById('review-banner-copy').textContent=examplesVisible
      ? 'Los servicios de ejemplo son ficticios. No uses esos registros para derivar.'
      : hasVerified ? 'Confirmá con el servicio los requisitos y horarios antes de derivar.'
      : 'Todavía no hay servicios verificados publicados.';
    document.getElementById('directory-summary').innerHTML=[['','map','Todos'],['laboratory','laboratory','Laboratorios'],['professional','professional','Profesionales'],['reference','reference','Referentes'],...(total.some(s=>s.type==='center')?[['center','center','Centros']]:[])].map(([type,symbol,label])=>`<button class="type-shortcut ${el['filter-type'].value===type?'active':''}" data-type-filter="${type}" aria-pressed="${el['filter-type'].value===type}"><span class="shortcut-icon">${icon(symbol)}</span><span>${label}<strong>${type?total.filter(s=>s.type===type).length:total.length}</strong></span></button>`).join('');
    document.getElementById('search-count').textContent=`${services.length} ${services.length===1?'servicio':'servicios'}`;
    document.getElementById('search-context').textContent=state.place?state.place.kind==='city'?`${state.place.name} · ${state.place.province}`:state.place.name:el.search.value?`Resultados para “${el.search.value}”`:'En todo el país';
    document.getElementById('clear-search').hidden=!el.search.value;
    const mapEmpty=document.getElementById('map-empty');mapEmpty.hidden=services.length>0;
    if(!services.length){
      if(!hasVerified&&!examplesVisible){
        mapEmpty.innerHTML=`${icon('map')}<strong>Todavía no hay servicios verificados</strong><p>Podés proponer un servicio para revisión o explorar el mapa con ejemplos ficticios.</p><button type="button" class="button" data-nav="colaborar">Sumar un servicio</button> <button type="button" class="link-button" data-show-examples>Ver ejemplos</button>`;
      }else{
        const action=state.place?.kind==='city'
          ? '<button type="button" class="button secondary" data-nearby>Ver servicios cercanos</button>'
          : '<button type="button" class="button secondary" data-reset-filters>Limpiar filtros</button>';
        mapEmpty.innerHTML=`${icon('search')}<strong>Sin servicios en esta búsqueda</strong><p>Ampliá los filtros o consultá otra ubicación.</p>${action}`;
      }
    }
    el['result-count'].textContent=`${services.length} ${services.length===1?'servicio':'servicios'} en esta búsqueda`;
    el['result-order'].textContent=state.origin?'Ordenados por distancia en línea recta':'Ordenados por provincia y localidad';
    el['service-results'].innerHTML=services.length?services.slice(0,state.shown).map(card).join(''):`<div class="empty-state"><h2>${el['include-demo'].checked?'No hay coincidencias':'No hay servicios verificados publicados'}</h2><p>${el['include-demo'].checked?'Probá ampliar los filtros. La ausencia de registros no indica que no existan servicios.':'Podés consultar los ejemplos de demostración o proponer un servicio para revisión.'}</p>${state.place?.kind==='city'?'<button class="button secondary" data-nearby>Ver servicios cercanos</button>':'<button class="button secondary" data-nav="colaborar">Ayudar a completar el mapa</button>'}</div>`;
    el['show-more'].hidden=state.shown>=services.length;el['show-more'].textContent=`Ver más servicios (${Math.max(0,services.length-state.shown)})`;
    markerLayer.clearLayers();const bounds=[];const coordinates=new Map();
    for(const service of services){
      const lat=Number(service.lat),lon=Number(service.lon);if(!Number.isFinite(lat)||!Number.isFinite(lon))continue;
      const key=lat.toFixed(6)+','+lon.toFixed(6);const offset=coordinates.get(key)||0;coordinates.set(key,offset+1);
      const point=[lat,lon];
      const markerIcon=L.divIcon({className:'service-marker',html:`<span class="service-pin ${esc(service.type)}" style="--pin-color:${colors[service.sector]||colors.unknown}">${icon(service.type)}</span>`,iconSize:[40,44],iconAnchor:[20,40],popupAnchor:[0,-36]});
      const marker=L.marker(point,{icon:markerIcon,title:`${service.name} · ${typeNames[service.type]||'Servicio'} · ${sectorNames[service.sector]||'Sin confirmar'}`,alt:`${typeNames[service.type]||'Servicio'}: ${service.name}`,keyboard:true}).addTo(markerLayer);
      marker.bindPopup(`<strong>${esc(service.name)}</strong><p>${esc(sectorNames[service.sector]||'Sin confirmar')} · ${esc(complexityNames[service.complexity]||'Sin confirmar')}</p><p>${esc(service.city)}${service.demo?' · Ejemplo ficticio':''}</p><button type="button" data-open="${esc(service.id)}">Ver ficha</button>`);bounds.push(point);
    }
    if(!state.layerWarning)el['map-status'].textContent=bounds.length?`${bounds.length} puntos en el mapa · Seleccioná un ícono para ver el servicio`:'Sin coincidencias con estos filtros';
    if(fit&&bounds.length)map.fitBounds(bounds,{padding:[35,35],maxZoom:11});
  }
  function nav(view){
    if(!['mapa','tuberculosis','orientacion','guia','colaborar'].includes(view))view='mapa';
    root.dataset.view=view;
    for(const section of root.querySelectorAll('.app-view'))section.hidden=section.id!==`view-${view}`;
    for(const button of root.querySelectorAll('.main-nav button')){
      if(button.dataset.nav===view)button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    }

    const url=new URL(location.href);
    url.hash=view==='mapa'?'':view;
    if(url.href!==location.href)history.replaceState(history.state,'',url);
    if(view==='mapa')setTimeout(()=>{map.invalidateSize();offerLocation();},0);
    window.scrollTo({top:0,behavior:'instant'});
  }
  function detail(id){
    const service=allServices().find(item=>item.id===id);if(!service)return;state.selected=service;
    const source=safeLink(service.source),coords=Number.isFinite(Number(service.lat))&&Number.isFinite(Number(service.lon));
    el['service-detail'].innerHTML=`<p class="eyebrow">${esc(typeNames[service.type]||'Servicio')}</p><h2 id="dialog-title">${esc(service.name)}</h2><p>${esc(service.city)} · ${esc(service.province)}</p>${service.demo?'<div class="notice warning"><strong>Ejemplo ficticio.</strong> Las prestaciones, sector, complejidad y ubicación son ilustrativos. No usar este registro para una derivación real.</div>':''}<dl class="detail-fields"><div><dt>Sector</dt><dd>${esc(sectorNames[service.sector]||'Sin confirmar')}</dd></div><div><dt>Complejidad declarada</dt><dd>${esc(complexityNames[service.complexity]||'Sin confirmar')}</dd></div><div><dt>Prestaciones</dt><dd>${esc((service.practices||[]).map(value=>practiceNames[value]||value).join(', ')||'Por confirmar')}</dd></div><div><dt>Recepción</dt><dd>${esc(receptionNames[service.reception]||'Por confirmar')}</dd></div><div><dt>Dirección de acceso</dt><dd>${esc(service.address||'Pendiente de confirmar')}</dd></div><div><dt>Contacto institucional</dt><dd>${esc(service.public_contact||'Pendiente de confirmar')}</dd></div></dl><p class="field-note">${esc(service.notes||'Confirmá turnos, horarios, requisitos y circuitos con el servicio antes de derivar.')}</p><p class="source-note">${source?`Fuente: <a href="${esc(source)}" target="_blank" rel="noopener noreferrer">consultar referencia</a>`:'Fuente del registro: base de demostración.'}${service.reviewed_at?` · Revisión: ${esc(service.reviewed_at)}`:''}</p><div class="dialog-actions">${!service.demo&&coords?`<a class="button" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(service.lat+','+service.lon)}" target="_blank" rel="noopener noreferrer">Abrir cómo llegar</a>`:''}<button class="button secondary" data-correct="${esc(service.id)}">Proponer una corrección</button><button class="link-button" data-dialog-guide>Guía y referentes</button></div>`;
    if(service.demo){
      const correction=el['service-detail'].querySelector('[data-correct]');
      correction.removeAttribute('data-correct');
      correction.setAttribute('data-add-real','');
      correction.textContent='Sumar un servicio real';
    }
    el['service-dialog'].showModal();
  }
  root.addEventListener('click',event=>{
    const action=event.target.closest('[data-nav],[data-open],[data-correct],[data-dialog-guide],[data-suggestion],[data-type-filter],[data-nearby],[data-reset-filters],[data-show-examples],[data-add-real]');if(!action)return;
    if(action.hasAttribute('data-suggestion'))chooseSuggestion(Number(action.dataset.suggestion));
    else if(action.hasAttribute('data-type-filter')){el['filter-type'].value=action.dataset.typeFilter;state.shown=6;render({fit:true});}
    else if(action.hasAttribute('data-nearby')){state.place=null;el.search.value='';state.shown=6;render();if(state.origin)map.setView(state.origin,9);}
    else if(action.hasAttribute('data-reset-filters'))document.getElementById('clear-filters').click();
    else if(action.hasAttribute('data-show-examples')){
      el['include-demo'].checked=true;
      el['include-demo'].dispatchEvent(new Event('change'));
      el['include-demo'].focus({preventScroll:true});
    }
    else if(action.hasAttribute('data-add-real')){
      el['service-dialog'].close();
      nav('colaborar');
      const contributionAction=document.getElementById('contribution-action');
      if(contributionAction.value!=='add')el['contribution-form'].reset();
      document.getElementById('contribution-service-id').value='';
      document.getElementById('contribution-heading').scrollIntoView();
      document.getElementById('contribution-name').focus({preventScroll:true});
    }
    else if(action.dataset.nav){
      if(action.tagName==='A'){
        if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
        event.preventDefault();
      }
      nav(action.dataset.nav);
    }
    else if(action.dataset.open)detail(action.dataset.open);
    else if(action.hasAttribute('data-dialog-guide')){el['service-dialog'].close();nav('guia');}
    else if(action.dataset.correct){const service=allServices().find(item=>item.id===action.dataset.correct);el['service-dialog'].close();nav('colaborar');if(service&&!service.demo){el['contribution-form'].reset();document.getElementById('contribution-action').value='correct';document.getElementById('contribution-service-id').value=service.id;document.getElementById('contribution-type').value=service.type;document.getElementById('contribution-name').value=service.name;document.getElementById('contribution-province').value=service.province;document.getElementById('contribution-city').value=service.city;document.getElementById('contribution-address').value=service.address||'';}document.getElementById('contribution-heading').scrollIntoView();}
  });
  root.addEventListener('click',event=>{const topic=event.target.closest('[data-about-topic]');if(topic){const target=document.getElementById(topic.dataset.aboutTopic);if(target){target.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}}});
  document.getElementById('close-dialog').addEventListener('click',()=>el['service-dialog'].close());
  let demoPreference=null;
  el['include-demo'].addEventListener('change',()=>{demoPreference=el['include-demo'].checked;});
  for(const id of ['filter-type','filter-sector','filter-complexity','filter-study','filter-reception','include-demo'])el[id].addEventListener('change',()=>{state.shown=6;render({fit:true});});
  el['filter-origin'].addEventListener('change',()=>{cancelPendingLocation();const city=seed.cities[el['filter-origin'].value]||localities.find(item=>item.id===el['filter-origin'].value);state.origin=city?(city.coords?[city.coords[1],city.coords[0]]:[city.lat,city.lon]):null;state.locationLabel=city?city.name:'';el['location-status'].textContent=city?`Cercanía a ${city.name}. Distancias en línea recta; no son tiempos de viaje.`:'Elegí una localidad o usá tu ubicación.';render();if(city)map.setView(state.origin,9);if(originLayer){map.removeLayer(originLayer);originLayer=null;}});
  document.getElementById('clear-filters').addEventListener('click',()=>{for(const id of ['search','filter-type','filter-sector','filter-complexity','filter-study','filter-reception'])el[id].value='';state.place=null;state.shown=6;clearTimeout(searchTimer);closeSuggestions();render({fit:true});});
  document.getElementById('fit-map').addEventListener('click',()=>render({fit:true}));
  el['show-more'].addEventListener('click',()=>{state.shown+=6;render();});
  const locationPromptKey='red-tb-location-prompted';
  let locationOffered=false;
  let pendingLocation=null;

  function cancelPendingLocation(){
    locationOffered=true;
    if(pendingLocation){
      pendingLocation=null;
      el['location-status'].textContent='Elegí una localidad o usá tu ubicación.';
    }
  }

  function locate({automatic=false}={}){
    locationOffered=true;
    if(pendingLocation)return;
    if(!navigator.geolocation){
      el['location-status'].textContent='No se puede usar la ubicación en este navegador. Elegí una localidad.';
      return;
    }
    try{sessionStorage.setItem(locationPromptKey,'yes');}catch{/* Some browsers block session storage. */}
    const request={};
    pendingLocation=request;
    el['location-status'].textContent='Obteniendo tu ubicación… Si el navegador te pide permiso, podés seguir usando el mapa mientras tanto.';
    navigator.geolocation.getCurrentPosition(position=>{
      if(pendingLocation!==request)return;
      pendingLocation=null;
      state.origin=[position.coords.latitude,position.coords.longitude];
      state.locationLabel='tu ubicación';
      state.shown=6;
      el['filter-origin'].value='';
      el['location-status'].textContent='Servicios ordenados por cercanía. Red TB no guarda tu ubicación.';
      if(originLayer)map.removeLayer(originLayer);
      originLayer=L.circleMarker(state.origin,{radius:8,color:'#173738',fillColor:'#fff',fillOpacity:1}).addTo(map);
      render();
      if(!automatic||!el.search.value.trim())map.setView(state.origin,10);
    },error=>{
      if(pendingLocation!==request)return;
      pendingLocation=null;
      el['location-status'].textContent=error.code===1
        ? 'Ubicación sin permiso. Podés elegir una localidad o habilitar el permiso en el navegador e intentar de nuevo.'
        : 'No pudimos obtener tu ubicación. Podés intentar de nuevo o elegir una localidad.';
    },{enableHighAccuracy:false,timeout:12000,maximumAge:60000});
  }

  async function offerLocation(){
    if(locationOffered||root.dataset.view!=='mapa'||!navigator.geolocation)return;
    let permission;
    try{permission=(await navigator.permissions?.query({name:'geolocation'}))?.state;}catch{/* Permission querying is optional. */}
    if(locationOffered||root.dataset.view!=='mapa')return;
    locationOffered=true;
    if(permission==='denied')return;
    if(permission!=='granted'){
      try{if(sessionStorage.getItem(locationPromptKey)==='yes')return;}catch{/* Continue in this page without session storage. */}
    }
    locate({automatic:true});
  }

  document.getElementById('locate-button').addEventListener('click',()=>locate());
  const guideUrl='https://www.argentina.gob.ar/sites/default/files/pautas_tecnicas_de_tuberculosis_en_la_argentina_2026.pdf';
  const guideTopics=[{title:'Diagnóstico y red de laboratorios',keywords:'diagnostico molecular cultivo baciloscopia red',page:34,text:'Acceso al capítulo de diagnóstico y a la organización de la red. Consultá el algoritmo apropiado y confirmá las prestaciones del centro receptor.'},{title:'Muestras, documentación y transporte',keywords:'muestra formulario documentacion transporte embalaje',page:43,text:'Consultá las condiciones de toma, la solicitud de estudios y el embalaje para coordinar un envío con el laboratorio receptor.'},{title:'Criterios para hospitalización y urgencia',keywords:'urgencia internacion hospitalizacion riesgo',page:67,text:'Revisión de complicaciones, formas graves y otras condiciones que requieren evaluación del manejo hospitalario.'},{title:'Tuberculosis en niños y adolescentes',keywords:'pediatria ninos adolescentes',page:101,text:'Capítulo específico para la evaluación y atención pediátrica y adolescente. La orientación del apartado de adultos no debe extrapolarse automáticamente.'}];
  function guides(){const query=norm(document.getElementById('guide-search').value);const items=guideTopics.filter(topic=>norm(topic.title+' '+topic.keywords).includes(query));document.getElementById('guide-topics').innerHTML=items.map(topic=>`<details class="guide-topic"><summary>${esc(topic.title)}</summary><p>${esc(topic.text)}</p><a href="${guideUrl}#page=${topic.page}" target="_blank" rel="noopener noreferrer">Consultar capítulo en la guía oficial 2026 →</a></details>`).join('')||'<p>No hay temas que coincidan. Probá otro término.</p>';}
  document.getElementById('guide-search').addEventListener('input',guides);
  function connection(ready){state.connected=ready;el['connection-status'].textContent=ready?'':'El envío no está disponible. Reintentá más tarde.';el['send-contribution'].disabled=!ready;}
  if(window.Shiny){
    Shiny.addCustomMessageHandler('tb-services',message=>{
      state.verified=Array.isArray(message.services)?message.services:[];
      el['include-demo'].checked=demoPreference??(state.verified.length===0);
      connection(Boolean(message.storage));
      render();
    });
    Shiny.addCustomMessageHandler('tb-contribution-result',message=>{if(!state.request||message.request_id!==state.request)return;const status=el['contribution-status'];if(message.ok){status.className='notice';status.textContent=`Aporte recibido: ${message.id}. Estado: pendiente de revisión.`;el['contribution-form'].reset();state.request=null;}else{status.className='notice warning';status.textContent=message.message||'No se pudo guardar el aporte.';}el['send-contribution'].disabled=!state.connected;el['send-contribution'].textContent='Enviar aporte para revisión';});
  }
  if(window.jQuery){jQuery(document).on('shiny:disconnected',()=>connection(false));}
  function submitContribution(event){event.preventDefault();if(!el['contribution-form'].reportValidity())return;const status=el['contribution-status'];if(!state.connected||!window.Shiny){status.className='notice warning';status.textContent='El aporte no se envió. Reintentá más tarde.';return;}const data=Object.fromEntries(new FormData(el['contribution-form']).entries());data.consent=document.getElementById('contribution-consent').checked;state.request=state.request||((window.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now().toString(36)+'_'+Math.random().toString(36).slice(2)+'_tb');data.request_id=state.request;status.className='notice';status.textContent='Enviando para revisión…';el['send-contribution'].disabled=true;el['send-contribution'].textContent='Enviando…';Shiny.setInputValue('tb_contribution',data,{priority:'event'});}
  el['contribution-form'].addEventListener('submit',submitContribution);
  el['send-contribution'].addEventListener('click',submitContribution);
  document.getElementById('share-link').addEventListener('click',async()=>{
    const url=new URL(location.pathname,location.origin).href;
    const status=document.getElementById('share-status');
    try{
      await navigator.clipboard.writeText(url);
      status.textContent='Enlace copiado. Podés compartirlo con colegas.';
    }catch{
      status.textContent='Enlace para compartir: '+url;
    }
  });
  window.addEventListener('hashchange',()=>nav(location.hash.slice(1)));
  connection(false);guides();render();nav(location.hash.slice(1)||'mapa');
})();
