export const sum=a=>a.reduce((s,v)=>s+v,0);
export const years=(a,b)=>(Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000/365;
export function allocations(funds,amounts){
 const vals=funds.map(f=>Number(amounts[f.id]??0));if(vals.some(x=>!Number.isFinite(x)||x<0))throw Error('Enter non-negative, finite investment values.');
 const total=sum(vals);if(!Number.isFinite(total)||vals.some(v=>v>1e12))throw Error('Investment values must be at most ₹1 trillion per fund.');if(total<=0)throw Error('Add a positive investment amount to at least one fund.');
 return {total,weights:Object.fromEntries(funds.map((f,i)=>[f.id,vals[i]/total]))};
}
export function lookThrough(funds,amounts){
 const {total,weights}=allocations(funds,amounts), securities=new Map(),sectors={},caps={},assets={},amcs={};
 for(const f of funds){const fw=weights[f.id];if(!fw)continue;amcs[f.amc]=(amcs[f.amc]||0)+fw*100;
  for(const h of f.holdings){const weight=h.weight*fw;assets[h.asset]=(assets[h.asset]||0)+weight;caps[h.cap]=(caps[h.cap]||0)+weight;
   if(!/equity$/.test(h.asset)||h.weight<=0)continue;
   sectors[h.industry]=(sectors[h.industry]||0)+weight;
   if(!securities.has(h.isin))securities.set(h.isin,{isin:h.isin,name:h.name,industry:h.industry,cap:h.cap,asset:h.asset,weight:0,amount:0,contributors:[]});
   const s=securities.get(h.isin);s.weight+=weight;s.amount+=total*weight/100;s.contributors.push({fundId:f.id,fund:f.name,fundWeight:h.weight,portfolioWeight:weight,amount:total*weight/100,source:f.source,row:h.row,sheet:h.sheet,arbitrage:h.arbitrage});
  }
 }
 const stocks=[...securities.values()].sort((a,b)=>b.weight-a.weight);const equity=sum(stocks.map(s=>s.weight));
 const hhi=sum(stocks.map(s=>(s.weight/equity)**2));
 return {total,weights,stocks,sectors,caps,assets,amcs,equity,top10:sum(stocks.slice(0,10).map(s=>s.weight)),effectiveStocks:hhi?1/hhi:0,derivativeGross:sum(funds.map(f=>weights[f.id]*sum(f.derivatives.map(d=>Math.abs(d.weight))))),reconciled:sum(Object.values(assets))};
}
export function overlap(a,b){
 const m=new Map();for(const h of a.holdings.filter(h=>/equity$/.test(h.asset)))m.set(h.isin,(m.get(h.isin)||0)+h.weight);
 const n=new Map();for(const h of b.holdings.filter(h=>/equity$/.test(h.asset)))n.set(h.isin,(n.get(h.isin)||0)+h.weight);
 return sum([...m].map(([id,w])=>Math.min(w,n.get(id)||0)));
}
export function rankedPairs(funds,amounts){return funds.flatMap((a,i)=>funds.slice(i+1).filter(b=>amounts[a.id]>0&&amounts[b.id]>0).map(b=>({a:a.name,b:b.name,aId:a.id,bId:b.id,overlap:overlap(a,b)}))).sort((a,b)=>b.overlap-a.overlap);}
export function stats(series){
 if(series.length<2)throw Error('At least two common dates are required.');
 const values=series.map(r=>r[1]),ret=values.slice(1).map((v,i)=>v/values[i]-1);const mean=sum(ret)/ret.length;const variance=ret.length>1?sum(ret.map(r=>(r-mean)**2))/(ret.length-1):0;
 let peak=values[0],maxDrawdown=0;const drawdown=values.map(v=>{peak=Math.max(peak,v);const d=v/peak-1;maxDrawdown=Math.min(maxDrawdown,d);return d});
 const y=years(series[0][0],series.at(-1)[0]);
 return {totalReturn:values.at(-1)/values[0]-1,cagr:(values.at(-1)/values[0])**(1/y)-1,volatility:Math.sqrt(variance*252),maxDrawdown,drawdown,returns:ret};
}
export function performance(funds,benchmark,amounts,startDate,endDate){
 const {weights}=allocations(funds,amounts);const active=funds.filter(f=>weights[f.id]>0);const maps=active.map(f=>new Map(f.nav));
 const dates=benchmark.nav.filter(([d])=>d>=startDate&&d<=endDate&&maps.every(m=>m.has(d)));
 if(dates.length<3)throw Error('Not enough shared NAV and benchmark dates in this period.');
 const start=dates[0][0],b0=dates[0][1];const series=dates.map(([d,b])=>[d,sum(active.map((f,i)=>weights[f.id]*maps[i].get(d)/maps[i].get(start)))*100,b/b0*100]);
 const portfolio=stats(series.map(r=>[r[0],r[1]])),bench=stats(series.map(r=>[r[0],r[2]]));
 const pr=portfolio.returns,br=bench.returns,pm=sum(pr)/pr.length,bm=sum(br)/br.length;
 const beta=sum(pr.map((v,i)=>(v-pm)*(br[i]-bm)))/sum(br.map(v=>(v-bm)**2));
 return {series,portfolio,benchmark:bench,beta,start,end:series.at(-1)[0],observations:series.length,excludedBenchmarkSessions:benchmark.nav.filter(([d])=>d>=start&&d<=series.at(-1)[0]).length-series.length};
}
export function xirr(flows){
 const grouped=new Map();for(const [d,a] of flows){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(a))throw Error('Invalid cash flow.');grouped.set(d,(grouped.get(d)||0)+a);}
 const list=[...grouped].filter(([,v])=>Math.abs(v)>1e-9).sort((a,b)=>a[0].localeCompare(b[0]));
 if(list.length<2||!list.some(([,a])=>a<0)||!list.some(([,a])=>a>0))throw Error('XIRR requires positive and negative cash flows on different dates.');
 let changes=0;for(let i=1;i<list.length;i++)if(Math.sign(list[i][1])!==Math.sign(list[i-1][1]))changes++;
 if(changes>1)throw Error('Multiple cash-flow sign changes: XIRR may have multiple roots. Review this history.');
 const start=list[0][0];const npv=log=>sum(list.map(([d,a])=>a*Math.exp(-log*years(start,d))));
 let lo=-13.8,hi=13.8,fl=npv(lo),fh=npv(hi);if(!Number.isFinite(fl)||!Number.isFinite(fh)||fl*fh>0)throw Error('No reliable XIRR root in the supported range.');
 for(let i=0;i<200;i++){const mid=(lo+hi)/2,fm=npv(mid);if(fl*fm<=0){hi=mid;fh=fm;}else{lo=mid;fl=fm;}}
 return Math.expm1((lo+hi)/2);
}
export function parseTransactions(csv,funds){
 const lines=csv.trim().replace(/^\uFEFF/,'').split(/\r?\n/);if(lines.shift()?.trim()!=='date,fund_id,amount')throw Error('CSV header must be date,fund_id,amount.');
 if(!lines.length||lines.length>10000)throw Error('Supply between 1 and 10,000 transaction rows.');
 const ids=new Set(funds.map(f=>f.id));return lines.map((l,i)=>{const cells=l.trim().split(',');if(cells.length!==3)throw Error(`Row ${i+2}: expected three fields.`);const [date,fundId,value]=cells,amount=Number(value);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!ids.has(fundId)||!value.trim()||!Number.isFinite(amount)||amount===0)throw Error(`Row ${i+2}: invalid date, fund ID or amount.`);if(new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)throw Error(`Row ${i+2}: invalid calendar date.`);return {date,fundId,amount};}).sort((a,b)=>a.date.localeCompare(b.date));
}
export function transactionPerformance(funds,benchmark,transactions){
 if(!transactions.length)throw Error('Add transactions first.');
 const maps=Object.fromEntries(funds.map(f=>[f.id,new Map(f.nav)]));const bm=new Map(benchmark.nav);
 const active=[...new Set(transactions.map(t=>t.fundId))];const end=benchmark.nav.map(r=>r[0]).filter(d=>active.every(id=>maps[id]?.has(d))).at(-1);const units={},flows=[];let benchmarkUnits=0;
 for(const t of transactions){const nav=maps[t.fundId]?.get(t.date),b=bm.get(t.date);if(t.date>end||!nav||!b)throw Error(`No common fund NAV and benchmark value on ${t.date} for fund ${t.fundId}. Use the actual transaction NAV date.`);
  units[t.fundId]=(units[t.fundId]||0)+t.amount/nav;if(units[t.fundId]<-1e-7)throw Error(`Redemption exceeds units held for fund ${t.fundId} on ${t.date}.`);
  benchmarkUnits+=t.amount/b;if(benchmarkUnits<-1e-7)throw Error('Equivalent benchmark account cannot fund this redemption.');flows.push([t.date,-t.amount]);
 }
 const value=sum(active.map(id=>units[id]*maps[id].get(end))),benchmarkValue=benchmarkUnits*bm.get(end);let rate=null,benchmarkRate=null,warning=null;
 try{rate=xirr([...flows,[end,value]]);benchmarkRate=xirr([...flows,[end,benchmarkValue]]);}catch(e){warning=e.message;}
 return {value,benchmarkValue,xirr:rate,benchmarkXirr:benchmarkRate,end,warning,netContributions:sum(transactions.map(t=>t.amount)),rows:transactions.length,units};
}
export function sampleTransactions(funds,benchmark){
 const maps=funds.map(f=>new Map(f.nav));const dates=benchmark.nav.map(r=>r[0]).filter(d=>d>='2023-12-01'&&d<='2026-11-30'&&maps.every(m=>m.has(d)));const months=new Set();const selected=dates.filter(d=>{const m=d.slice(0,7);if(months.has(m))return false;months.add(m);return true});
 return selected.flatMap(date=>funds.map(f=>({date,fundId:f.id,amount:1000})));
}
export function evidencePack(data,amounts){const e=lookThrough(data.funds,amounts);const pairs=rankedPairs(data.funds,amounts);return {holdingsDate:data.holdingsDate,navDate:data.funds[0].nav.at(-1)[0],total:e.total,stockCount:e.stocks.length,top10Percent:e.top10,equityPercent:e.equity,assets:e.assets,caps:e.caps,sectors:e.sectors,amcs:e.amcs,derivativeGrossPercent:e.derivativeGross,topStocks:e.stocks.slice(0,10),highestOverlap:pairs.slice(0,3),sources:data.funds.map(f=>({id:f.id,name:f.name,url:f.source})),limitations:['Physical stock ownership includes hedged arbitrage longs; derivative overlay is separate, not a delta-adjusted risk measure.','Eight HDFC and two PPFAS funds form a deliberate bounded sample; not a market-wide recommendation.','Holdings are monthly snapshots, not live positions.','Cash, debt, REITs and fund units are retained; fund units are not recursively expanded.']};}
