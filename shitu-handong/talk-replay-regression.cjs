// Run: node shitu-handong/talk-replay-regression.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const source=html.slice(html.indexOf('let talkReplay1='),html.indexOf('$("talk-mode").onchange='));
const ctx=vm.createContext({calls:[],card:{},s:{talkMode1:true},view:'home',save(){},render(){},drawTalk1(){},$(){return this.card}});
vm.runInContext('const E={talkNext1(s,choices){calls.push(choices.map(x=>x.id));return choices.length<2?{offer:{},decisions:choices}:{state:{talkMode1:true}}}};'+source+';advanceTalk1();advanceTalk1({id:"a"});advanceTalk1();advanceTalk1({id:"b"});advanceTalk1();',ctx);
assert.equal(JSON.stringify(ctx.calls),JSON.stringify([[],['a'],['a'],['a','b'],[]]));
console.log('PASS: repeated next retains prior decisions; settlement clears cache');
