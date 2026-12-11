(function(root){
  'use strict';
  function distance(a,b){const r=x=>x*Math.PI/180,la=r(a.lat),lb=r(b.lat),dl=r(b.lat-a.lat),dn=r(b.lng-a.lng);const h=Math.sin(dl/2)**2+Math.cos(la)*Math.cos(lb)*Math.sin(dn/2)**2;return 6371*2*Math.asin(Math.min(1,Math.sqrt(h)));}
  function validPoint(p){return p&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180;}
  const COVERAGE_RADIUS_KM=5;
  function ranked(items,p){return items.map(x=>({...x,distance:distance(p,x)})).sort((a,b)=>a.distance-b.distance||String(a.id??'').localeCompare(String(b.id??'')));}
  function analyze(data,p,{sampleId=null}={}){
    if(!validPoint(p))throw new Error('Invalid coordinates');
    const hubs=ranked(data.branches,p),nearest=hubs[0]||null;
    const samples=ranked(data.samples.filter(s=>typeof s.served==='boolean'),p);
    // Address observations outrank proximity heuristics. The 5 km guide is not
    // an Amazon delivery boundary and can never establish non-serviceability.
    const selectedSample=sampleId===null?null:samples.find(s=>s.id===sampleId&&s.distance<0.001)||null;
    const insideRadius=!!nearest&&nearest.distance<=COVERAGE_RADIUS_KM+1e-9;
    const closestSample=samples[0]||null;
    let source='none',status='unknown';
    if(selectedSample){source='dataset';status=selectedSample.served?'serviceable':'not_serviceable';}
    else if(closestSample&&closestSample.distance<=1){source='nearby_sample';status=closestSample.served?'estimated_serviceable':'unknown';}
    else if(insideRadius){source='distance';status='estimated_serviceable';}
    return {status,source,estimated:source!=='dataset',radiusKm:COVERAGE_RADIUS_KM,insideRadius,nearest,hubs,closestSample,
      selectedSample,samples:samples.filter(s=>s.distance<=5&&s.id!==selectedSample?.id).slice(0,3)};
  }
  const api={COVERAGE_RADIUS_KM,distance,validPoint,ranked,analyze};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CoverageLogic=api;
})(typeof window!=='undefined'?window:globalThis);
