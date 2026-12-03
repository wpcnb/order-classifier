// Run: node shitu-handong/tests/historical-start.cjs
// Pending execution; no release approval.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const script=html.split('<script>')[1].split('</script>')[0];
// Extract only the engine declaration, excluding browser UI.
const marker=script.indexOf('function fresh(seed=E.randomSeed()');
assert(marker>0,'UI boundary missing');
const context=vm.createContext({});
// Find the end of the engine initializer by trying statement boundaries.
let E;
for(let i=script.indexOf('return {fresh,step');i>=0&&i<marker;){
 i=script.indexOf(';',i+1);if(i<0||i>=marker)break;
 try{E=vm.runInContext(script.slice(0,i+1)+'\nE',context);break}catch(e){if(!(e.name==='SyntaxError'))throw e;}
}
assert(E,'engine not loaded');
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
