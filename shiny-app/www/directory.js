(function(scope){
  'use strict';
  const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
  const contains=(text,query)=>norm(query).split(' ').filter(Boolean).every(word=>norm(text).includes(word));
  function matches(service,query,place){
    if(place?.kind==='province')return norm(service.province)===norm(place.province);
    if(place?.kind==='city')return norm(service.city)===norm(place.name)&&norm(service.province)===norm(place.province);
    if(place?.kind==='service')return service.id===place.id;
    return contains(`${service.name} ${service.city} ${service.province}`,query);
  }
  function suggestions(query,localities,services,limit=8){
    const q=norm(query);if(q.length<2)return [];
    const provinces=[...new Set(localities.map(city=>city.province))];
    const exactProvince=provinces.find(province=>norm(province)===q);
    const ranked=[];
    for(const province of provinces){if(contains(province,q))ranked.push({kind:'province',name:province,province,rank:norm(province)===q?0:3,count:services.filter(s=>norm(s.province)===norm(province)).length});}
    const counts=new Map();for(const service of services){const key=norm(service.city)+'|'+norm(service.province);counts.set(key,(counts.get(key)||0)+1);}
    for(const city of localities){
      if(exactProvince&&norm(city.province)!==q&&!norm(city.name).includes(q))continue;
      if(!contains(city.name+' '+city.province,q))continue;
      const name=norm(city.name),count=counts.get(name+'|'+norm(city.province))||0;
      ranked.push({...city,kind:'city',count,rank:name===q?1:name.startsWith(q)?2:contains(city.name,q)?4:5});
    }
    ranked.sort((a,b)=>a.rank-b.rank||b.count-a.count||a.name.localeCompare(b.name,'es')||a.province.localeCompare(b.province,'es'));
    const places=ranked.slice(0,limit);
    const serviceMatches=services.filter(service=>contains(service.name,q)).slice(0,2).map(service=>({...service,kind:'service'}));
    return [...places.slice(0,limit-serviceMatches.length),...serviceMatches];
  }
  const api={norm,contains,matches,suggestions};
  if(typeof module==='object'&&module.exports)module.exports=api;else scope.TB_DIRECTORY=api;
})(typeof window==='object'?window:globalThis);
