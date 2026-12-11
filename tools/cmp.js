const fs=require('fs');const R=require('../rules.js');
const cat=JSON.parse(fs.readFileSync('./cat.json','utf8'));
let miss=[],fp=[],n=0;
for (const [cc,list] of Object.entries(cat)) for (const p of list) {
  const r=R.evaluate({text:p.i,mark:'unclear',diet:'veg',otherMarks:(p.l||[]).map(x=>x.replace(/-/g,' '))});
  const offNon=p.a.includes('non-vegetarian'), offVeg=p.a.includes('vegetarian');
  n++;
  if (offNon && r.verdict==='ok') miss.push([cc,p.n,p.i.slice(0,160)]);
  if (offVeg && r.verdict==='no') fp.push([cc,p.n,r.items.filter(i=>i.status==='no').map(i=>i.label+':'+i.seen.join('/')).join(';'),p.i.slice(0,120)]);
}
console.log('total',n,'missed',miss.length,'falsepos',fp.length);
console.log('--- missed sample'); miss.slice(0,25).forEach(x=>console.log(x.join(' | ')));
console.log('--- fp sample'); const c={}; fp.forEach(x=>x[2].split(';').forEach(k=>{const kk=k.split(':')[1];c[kk]=(c[kk]||0)+1})); console.log(Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,40));
