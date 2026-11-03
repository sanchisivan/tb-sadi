(() => {
  'use strict';
  const model=window.TB_CLINICAL;
  const state={scope:null,step:0,answers:{}};
  const labels={yes:'Sí',no:'No',unknown:'Sin evaluar'};
  const screen=document.getElementById('risk-screen');
  const actions=document.getElementById('risk-actions');
  const steps=['Grupo de atención','Criterios clínicos','Atención y soporte','Resumen'];
  function render(){
    const result=model.evaluate(state.scope,state.answers);
    document.getElementById('risk-steps').innerHTML=steps.map((label,index)=>{const skipped=state.scope==='pediatric'&&index>0&&index<3;return `<li class="${index===state.step?'current':index<state.step&&!skipped?'complete':''}" ${index===state.step?'aria-current="step"':''}><span>${skipped?'—':index<state.step?'✓':index+1}</span>${label}</li>`;}).join('');
    document.getElementById('risk-preview').innerHTML=`<div class="assessment-state ${result.level}"><span class="assessment-indicator"></span><h2>${result.title}</h2><p>${result.text}</p></div>${state.scope==='adult'?`<div class="assessment-progress"><span>${result.answered} de ${result.total} condiciones respondidas</span><progress max="${result.total}" value="${result.answered}"></progress></div>`:''}`;
    if(state.step===0){
      screen.innerHTML=`<p class="eyebrow">Paso 1</p><h2 tabindex="-1">¿A qué grupo pertenece la persona?</h2><p class="field-note">Seleccioná el grupo para consultar el recorrido correspondiente.</p><div class="scope-options"><button type="button" data-risk-scope="adult" aria-pressed="${state.scope==='adult'}"><span class="scope-symbol">18+</span><strong>Persona adulta</strong><small>Criterios de hospitalización en adultos con TB.</small></button><button type="button" data-risk-scope="pediatric" aria-pressed="${state.scope==='pediatric'}"><span class="scope-symbol">&lt;18</span><strong>Niño, niña o adolescente</strong><small>Acceso a la referencia pediátrica específica.</small></button></div>`;
    }else if(state.step<3){
      screen.innerHTML=`<p class="eyebrow">Paso ${state.step+1}</p><h2 tabindex="-1">${state.step===1?'Revisá la situación clínica':'Revisá las condiciones de atención'}</h2><p class="field-note">Respondé según la evaluación profesional. Usá “Sin evaluar” cuando falte información.</p><div class="risk-questions">${model.questions.filter(q=>q.step===state.step).map(q=>`<div class="risk-question"><h3 id="risk-label-${q.id}">${q.title}</h3><p>${q.text}</p><div class="answer-options" role="group" aria-labelledby="risk-label-${q.id}">${Object.entries(labels).map(([value,label])=>`<button type="button" data-risk-answer="${q.id}" data-risk-value="${value}" aria-pressed="${state.answers[q.id]===value}">${label}</button>`).join('')}</div></div>`).join('')}</div>`;
    }else{
      screen.innerHTML=`<p class="eyebrow">Resultado del recorrido</p><h2 tabindex="-1">Resumen de orientación</h2><div class="risk-result ${result.level}"><h3>${result.title}</h3><p>${result.text}</p></div>${state.scope==='adult'?`<dl class="risk-answer-summary">${model.questions.map(q=>`<div><dt>${q.title}</dt><dd>${labels[state.answers[q.id]]||'Sin responder'}</dd></div>`).join('')}</dl><div class="result-links"><button type="button" class="button secondary" data-nav="guia">Guía y referentes →</button><button type="button" class="link-button" data-nav="mapa">Ver mapa de servicios</button></div>`:'<a class="button secondary" href="https://www.argentina.gob.ar/sites/default/files/pautas_tecnicas_de_tuberculosis_en_la_argentina_2026.pdf#page=101" target="_blank" rel="noopener noreferrer">Consultar capítulo pediátrico ↗</a>'}<p class="field-note result-limit">Orientación de apoyo. No reemplaza el juicio clínico ni establece diagnóstico, pronóstico o indicación automática de internación.</p>`;
    }
    const complete=state.step===0?Boolean(state.scope):model.questions.filter(q=>q.step===state.step).every(q=>Boolean(state.answers[q.id]));
    actions.innerHTML=`${state.step>0?'<button type="button" class="button secondary" data-risk-back>← Anterior</button>':'<span></span>'}${state.step<3?`<button type="button" class="button" data-risk-next ${complete?'':'disabled'}>${state.step===2||state.scope==='pediatric'?'Ver orientación':'Continuar'} →</button>`:'<button type="button" class="button secondary" data-risk-reset>Empezar otra consulta</button>'}`;
  }
  document.getElementById('view-orientacion').addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.dataset.riskScope){state.scope=button.dataset.riskScope;render();screen.querySelector(`[data-risk-scope="${state.scope}"]`).focus({preventScroll:true});}
    else if(button.dataset.riskAnswer){state.answers[button.dataset.riskAnswer]=button.dataset.riskValue;render();screen.querySelector(`[data-risk-answer="${button.dataset.riskAnswer}"][data-risk-value="${button.dataset.riskValue}"]`).focus({preventScroll:true});}
    else if(button.hasAttribute('data-risk-next')){state.step=state.scope==='pediatric'?3:Math.min(3,state.step+1);render();screen.querySelector('h2').focus({preventScroll:true});}
    else if(button.hasAttribute('data-risk-back')){state.step=state.scope==='pediatric'?0:Math.max(0,state.step-1);render();screen.querySelector('h2').focus({preventScroll:true});}
    else if(button.hasAttribute('data-risk-reset')){state.scope=null;state.step=0;state.answers={};render();screen.querySelector('h2').focus({preventScroll:true});}
  });
  render();
})();
