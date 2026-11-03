(function(scope){
  'use strict';
  // Adaptación de las pautas nacionales 2026, apartado 3.8. Sin score de probabilidad.
  const questions=[
    {id:'complication',step:1,title:'¿Presenta una complicación grave?',text:'Falla respiratoria aguda, hemoptisis masiva o neumotórax/derrame pleural que requiere intervención.'},
    {id:'severe',step:1,title:'¿Tiene una forma grave de tuberculosis?',text:'Compromiso pulmonar grave con deterioro clínico, o TB extrapulmonar con compromiso sistémico importante.'},
    {id:'comorbidity',step:1,title:'¿Hay una comorbilidad de alto riesgo?',text:'Enfermedad hepática o renal grave, diabetes descompensada o inmunosupresión severa.'},
    {id:'adverse',step:1,title:'¿Hay una reacción grave al tratamiento?',text:'Toxicidad con riesgo vital o que no puede manejarse de forma ambulatoria.'},
    {id:'support',step:2,title:'¿Hay dificultades para asegurar una atención ambulatoria segura?',text:'Barreras de acceso, condiciones de vivienda o dificultades de seguimiento que requieren intervención del equipo.'}
  ];
  function evaluate(scopeValue,answers){
    if(scopeValue==='pediatric')return {level:'out-of-scope',title:'Evaluación pediátrica específica',text:'Este recorrido utiliza criterios para adultos. En niños y adolescentes, consultá el capítulo específico y coordiná con el equipo de referencia.',answered:0,total:5};
    if(scopeValue!=='adult')return {level:'pending',title:'Seleccioná el grupo de atención',text:'La orientación se actualiza con tus respuestas.',answered:0,total:5};
    const answered=questions.filter(q=>['yes','no','unknown'].includes(answers[q.id])).length;
    const clinical=questions.filter(q=>q.id!=='support'&&answers[q.id]==='yes');
    if(clinical.length)return {level:'hospital',title:'Priorizar la evaluación hospitalaria',text:'Hay criterios clínicos de hospitalización. Resolvé la prioridad y el traslado mediante evaluación clínica y el circuito local; ante una emergencia, no esperes a completar este recorrido.',answered,total:5};
    if(answers.support==='yes')return {level:'support',title:'Coordinar el nivel de atención',text:'El equipo y el referente deben evaluar cómo asegurar la atención y si corresponde considerar hospitalización. Esta respuesta no indica internación automática.',answered,total:5};
    if(answered<5||questions.some(q=>answers[q.id]==='unknown'))return {level:'pending',title:answered<5?'Evaluación en curso':'Quedan condiciones por evaluar',text:'La falta de evaluación no equivale a ausencia de riesgo. Completá la valoración clínica antes de decidir la derivación.',answered,total:5};
    return {level:'reviewed',title:'Sin criterios identificados en estas respuestas',text:'Este resultado no descarta tuberculosis ni confirma un manejo ambulatorio seguro. Integralo a la evaluación clínica completa.',answered,total:5};
  }
  const api={questions,evaluate};
  if(typeof module==='object'&&module.exports)module.exports=api;else scope.TB_CLINICAL=api;
})(typeof window==='object'?window:globalThis);
