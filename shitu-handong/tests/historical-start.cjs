// Run: node shitu-handong/tests/historical-start.cjs
// Engine-only regression; not release approval.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const script=html.split('<script>')[1].split('</script>')[0];
// Extract the engine initializer at the explicit UI boundary.
const marker=script.indexOf(';(function ui(E)');
assert(marker>0,'UI boundary missing');
const E=vm.runInNewContext(script.slice(0,marker)+';E');
let count=0;
for(const year of [2022,2024,2026]){
 for(const sector of ['党政机关',...E.sectors]){
  const q=E.fresh('101','山西','测试',null,'普通公务员','男','自由仕途','地方主政',sector,null,'未设置','中共党员','无','open','open',null,'军事指挥','军队院校毕业学员',year);
  assert.equal(q.startYear,year);assert.equal(q.year,year-1);assert.equal(q.birthYear,year-q.age);
  const id=q.post.id;E.step(q);
  const copy=E.sameStart19(q,'102','对照');
  assert.equal(copy.startYear,year);assert.equal(copy.post.id,id);
  count++;
 }
}
assert(!E.institutionChoices('军队',2022).some(x=>x.id==='pla-information'));
assert(E.institutionChoices('军队',2024).some(x=>x.id==='pla-information'));
console.log(JSON.stringify({openingCases:count,completeCareers:0}));

 // Full active-career matrix; stop at first exit from active service.
let attempted=0, completed=0;
const failures=[], outcomes={}, peaks={};
for(const province of E.provinces) for(const sector of ['党政机关',...E.sectors]){
 const seed=String(10001+attempted++);
 try {
  const q=E.fresh(seed,province,'回归',null,'普通公务员','男','自由仕途','地方主政',sector,null,'未设置','中共党员','无','open','open',null,'军事指挥','军队院校毕业学员',2026);
  for(let i=0;i<100&&q.status==='在职';i++) E.step(q);
  if(q.status!=='在职') completed++;
  outcomes[q.status]=(outcomes[q.status]||0)+1;
  peaks[q.peak]=(peaks[q.peak]||0)+1;
  const bad=E.verify(q);
  if(q.status==='在职') bad.push('100年仍在职');
  if(bad.length) failures.push({province,sector,seed,bad:[...new Set(bad)]});
 } catch(e){failures.push({province,sector,seed,error:String(e)});}
}
console.log(JSON.stringify({attempted,completed,outcomes,peaks,failures}));
assert.equal(attempted,248);
assert.equal(completed,attempted);
assert.equal(failures.length,0);
