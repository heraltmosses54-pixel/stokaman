import {analyzeProduct,optimizeBudget,answerQuestion,parseCsv} from './engine.js';
const series=(base,amp,phase)=>Array.from({length:42},(_,i)=>Math.max(0,Math.round(base+Math.sin(i/3.4+phase)*amp+(i%7===5?base*.45:0)+(i>30?base*.12:0))));
let products=[
{name:'Instant noodles',category:'Food',stock:38,cost:2800,price:3500,leadDays:2,expiryDays:90,sales:series(24,5,0)},
{name:'Cooking oil 1L',category:'Food',stock:9,cost:15500,price:18000,leadDays:3,expiryDays:120,sales:series(7,2,1)},
{name:'Fresh milk',category:'Dairy',stock:86,cost:14500,price:18000,leadDays:1,expiryDays:5,sales:series(5,2,2)},
{name:'Eggs (10 pack)',category:'Dairy',stock:14,cost:24000,price:29000,leadDays:2,expiryDays:12,sales:series(6,2,3)},
{name:'Coffee sachets',category:'Drink',stock:120,cost:1200,price:2000,leadDays:2,expiryDays:180,sales:series(31,7,4)},
{name:'Mineral water',category:'Drink',stock:22,cost:2500,price:4000,leadDays:1,expiryDays:180,sales:series(18,5,5)},
{name:'Rice 5kg',category:'Food',stock:7,cost:68000,price:76000,leadDays:3,expiryDays:150,sales:series(3,1,6)},
{name:'Soap bars',category:'Household',stock:31,cost:4500,price:6500,leadDays:4,expiryDays:300,sales:series(5,1,7)},
{name:'Shampoo sachets',category:'Household',stock:18,cost:900,price:1500,leadDays:3,expiryDays:240,sales:series(14,4,8)},
{name:'Bread',category:'Bakery',stock:54,cost:8000,price:11000,leadDays:1,expiryDays:3,sales:series(6,2,9)},
{name:'Sugar 1kg',category:'Food',stock:16,cost:14500,price:17000,leadDays:2,expiryDays:200,sales:series(5,1,10)},
{name:'Tea bags',category:'Drink',stock:42,cost:6500,price:9000,leadDays:4,expiryDays:240,sales:series(4,1,11)}];
let selected=0;const $=id=>document.getElementById(id);const rp=v=>'Rp'+Math.round(v).toLocaleString('id-ID');
function analyzed(){return products.map(analyzeProduct).sort((a,b)=>b.score-a.score)}
function render(){
 const items=analyzed(),budget=+$('budget').value,plan=optimizeBudget(items,budget),top=items[0];
 $('priorityName').textContent=`${top.name} · ${top.action}`;$('priorityReason').textContent=top.reason;$('priorityBar').style.width=top.score+'%';
 $('kpiProducts').textContent=items.length;$('kpiReorder').textContent=items.filter(x=>x.action==='Reorder now').length;
 $('kpiExpiry').textContent=items.filter(x=>x.action==='Promote first').length;$('kpiProfit').textContent=rp(items.reduce((a,x)=>a+x.profitAtRisk,0));
 const filter=$('filter').value;
 $('rows').innerHTML=items.filter(x=>filter==='all'||x.action===filter).map(x=>`<tr data-name="${x.name}"><td><strong>${x.name}</strong><br><small>${x.category}</small></td><td>${x.stock}</td><td>${x.avg.toFixed(1)}</td><td>${x.daysLeft.toFixed(1)}</td><td>${Math.round(x.expiryRisk*100)}%</td><td><span class="badge ${x.action.split(' ')[0]}">${x.action}</span></td><td>${x.suggestedOrder}</td><td class="score">${x.score}</td></tr>`).join('');
 document.querySelectorAll('#rows tr').forEach(tr=>tr.onclick=()=>{selected=products.findIndex(p=>p.name===tr.dataset.name);drawChart()});
 $('budgetOut').textContent=rp(budget);
 $('plan').innerHTML=plan.plan.map(x=>`<div><span><strong>${x.planQty}×</strong> ${x.name}</span><strong>${rp(x.planCost)}</strong></div>`).join('')||'<p>No order fits this budget yet.</p>';
 $('planTotal').textContent=`${rp(plan.spent)} · left ${rp(plan.left)}`;
 $('answer').textContent=answerQuestion($('question').value,items,budget);drawChart();
}
function drawChart(){
 const p=analyzeProduct(products[selected]),c=$('chart'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);
 $('chartTitle').textContent=`${p.name}: 42 days history + 14-day forecast (${p.avg.toFixed(1)}/day)`;
 const all=[...p.sales,...p.forecast],max=Math.max(...all)*1.15,pad=34,W=c.width-pad*2,H=c.height-pad*2;
 ctx.strokeStyle='#ddd6c7';ctx.lineWidth=1;for(let i=0;i<5;i++){const y=pad+H*i/4;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(pad+W,y);ctx.stroke()}
 const line=(data,start,color)=>{ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();data.forEach((v,i)=>{const x=pad+W*(start+i)/(all.length-1),y=pad+H-(v/max)*H;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()};
 line(p.sales,0,'#123c2b');line([p.sales.at(-1),...p.forecast],p.sales.length-1,'#e9a23b');
}
$('budget').oninput=render;$('filter').onchange=render;$('askBtn').onclick=render;
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{$('question').value=b.dataset.q;render()});
$('applyPlan').onclick=()=>{const items=analyzed(),plan=optimizeBudget(items,+$('budget').value);plan.plan.forEach(x=>products.find(p=>p.name===x.name).stock+=x.planQty);render()};
$('csv').onchange=async e=>{const f=e.target.files[0];if(!f)return;const parsed=parseCsv(await f.text());if(parsed.length){products=parsed;selected=0;render()}};
$('exportBtn').onclick=()=>{const items=analyzed(),plan=optimizeBudget(items,+$('budget').value);
 const csv='product,action,order_qty,unit_cost,total_cost,score\n'+plan.plan.map(x=>[x.name,x.action,x.planQty,x.cost,x.planCost,x.score].join(',')).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='stokaman-order-plan.csv';a.click();URL.revokeObjectURL(a.href)};
render();
