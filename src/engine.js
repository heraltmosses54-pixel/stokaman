export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function forecastDaily(history, horizon=7){
  const clean=history.map(Number).filter(Number.isFinite).map(v=>Math.max(0,v));
  if(!clean.length) return Array(horizon).fill(0);
  let level=clean[0], trend=0; const alpha=.32,beta=.12;
  for(let i=1;i<clean.length;i++){const prev=level;level=alpha*clean[i]+(1-alpha)*(level+trend);trend=beta*(level-prev)+(1-beta)*trend;}
  const weekday=Array(7).fill(0),counts=Array(7).fill(0),mean=clean.reduce((a,b)=>a+b,0)/clean.length||1;
  clean.forEach((v,i)=>{weekday[i%7]+=v;counts[i%7]++});
  const seasonal=weekday.map((v,i)=>counts[i]?clamp((v/counts[i])/mean,.55,1.65):1);
  return Array.from({length:horizon},(_,i)=>Math.max(0,(level+trend*(i+1))*seasonal[(clean.length+i)%7]));
}
export function analyzeProduct(p){
  const forecast=forecastDaily(p.sales,14);
  const demand7=forecast.slice(0,7).reduce((a,b)=>a+b,0);
  const demandLead=forecast.slice(0,p.leadDays).reduce((a,b)=>a+b,0);
  const avg=forecast.slice(0,7).reduce((a,b)=>a+b,0)/7;
  const variance=p.sales.reduce((a,v)=>a+(v-avg)**2,0)/Math.max(1,p.sales.length);
  const safety=Math.ceil(1.28*Math.sqrt(variance)*Math.sqrt(p.leadDays));
  const reorderPoint=Math.ceil(demandLead+safety);
  const target=Math.ceil(demand7+safety);
  const suggestedOrder=Math.max(0,target-p.stock);
  const daysLeft=avg>0?p.stock/avg:999;
  const expiryDemand=forecast.slice(0,Math.max(0,p.expiryDays)).reduce((a,b)=>a+b,0);
  const expiryRisk=p.expiryDays<=14?clamp((p.stock-expiryDemand)/Math.max(1,p.stock),0,1):0;
  const margin=p.price-p.cost;
  const urgency=clamp((reorderPoint-p.stock)/Math.max(1,reorderPoint),0,1);
  const score=Math.round(clamp(urgency*55+expiryRisk*25+clamp(margin/Math.max(1,p.price),0,1)*20,0,100));
  let action='Monitor',reason='Stock covers the next week.';
  if(expiryRisk>.35){action='Promote first';reason=`${Math.round(expiryRisk*100)}% may remain unsold before expiry.`}
  else if(p.stock<=reorderPoint){action='Reorder now';reason=`Stock is at or below the ${reorderPoint}-unit reorder point.`}
  else if(daysLeft<10){action='Plan reorder';reason=`About ${daysLeft.toFixed(1)} days of stock remain.`}
  return {...p,forecast,demand7,avg,safety,reorderPoint,suggestedOrder,daysLeft,expiryRisk,margin,score,action,reason,orderCost:suggestedOrder*p.cost,profitAtRisk:Math.max(0,demand7-p.stock)*margin};
}
export function optimizeBudget(items,budget){
  const ranked=[...items].filter(x=>x.suggestedOrder>0&&x.action!=='Promote first')
    .sort((a,b)=>(b.score/Math.max(1,b.orderCost))-(a.score/Math.max(1,a.orderCost)));
  let left=budget;const plan=[];
  for(const item of ranked){
    const qty=Math.min(item.suggestedOrder,Math.floor(left/Math.max(1,item.cost)));
    if(qty>0){plan.push({...item,planQty:qty,planCost:qty*item.cost});left-=qty*item.cost;}
  }
  return {plan,spent:budget-left,left};
}
export function answerQuestion(q,items,budget){
  const text=q.toLowerCase();const sorted=[...items].sort((a,b)=>b.score-a.score);
  if(/expir|kedaluwarsa|busuk/.test(text)){
    const x=[...items].sort((a,b)=>b.expiryRisk-a.expiryRisk)[0];
    return `${x.name} has the highest expiry risk: ${Math.round(x.expiryRisk*100)}% may remain unsold in ${x.expiryDays} days. Put it at the front and promote it before reordering.`;
  }
  if(/budget|anggaran|modal|rp/.test(text)){
    const o=optimizeBudget(items,budget);
    return `With Rp${budget.toLocaleString('id-ID')}, buy ${o.plan.map(x=>`${x.planQty} ${x.name}`).join(', ')||'nothing yet'}. Total Rp${o.spent.toLocaleString('id-ID')}, leaving Rp${o.left.toLocaleString('id-ID')}.`;
  }
  if(/profit|untung|margin/.test(text)){
    const x=[...items].sort((a,b)=>b.profitAtRisk-a.profitAtRisk)[0];
    return `${x.name} protects the most profit: about Rp${Math.round(x.profitAtRisk).toLocaleString('id-ID')} could be lost this week if it stocks out.`;
  }
  const x=sorted[0];
  return `Start with ${x.name}: ${x.action.toLowerCase()}. ${x.reason} Suggested order: ${x.suggestedOrder} units.`;
}
export function parseCsv(text){
  const lines=text.trim().split(/\r?\n/);const head=lines[0].split(',').map(s=>s.trim());
  return lines.slice(1).filter(Boolean).map(line=>{
    const cells=line.split(',').map(s=>s.trim());const o={};
    head.forEach((h,i)=>o[h]=cells[i]);
    return {name:o.name,category:o.category||'General',stock:+o.stock||0,cost:+o.cost||0,price:+o.price||0,leadDays:+o.leadDays||2,expiryDays:+o.expiryDays||30,sales:(o.sales||'').split('|').map(Number)};
  });
}
