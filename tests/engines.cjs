// The two pure engines can be exercised without a browser or HTML fixtures.
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');
const root=path.join(__dirname,'..');
const engine=vm.createContext({});
for (const name of ['choice-engine','text-engine']) {
  const src=fs.readFileSync(path.join(root,'recall-leaf','assets','js',name+'.js'),'utf8');
  vm.runInContext(src,engine,{filename:name+'.js'});
}
const course = JSON.parse(fs.readFileSync(path.join(root,'demo','deck.json'),'utf8'));
test('53 practice gaps are round-trip checked in the UI; here all medical attempts exercise recovery',()=>{
  for (const q of course.items) {
    const a=engine.createAttempt(q);
    assert.ok(engine.validAttempt(q,a));
    for (const [i,b] of q.blanks.entries()) {
      assert.equal(a.at,i);
      assert.equal(engine.answerSlot(q,a,-1),null);
      if (i%2===0) {
        assert.equal(engine.answerSlot(q,a,a.order[i].indexOf(b.wrong[0])),false);
        assert.equal(a.at,i);
      }
      assert.equal(engine.answerSlot(q,a,a.order[i].indexOf(b.text)),true);
      assert.ok(engine.validAttempt(q,a));
    }
    assert.ok(a.complete);
    const retry=engine.missedOnly(q,a);
    assert.equal(retry.picks.filter(v=>!v).length,Math.ceil(q.blanks.length/2));
    assert.equal(engine.validAttempt(q,{...retry,at:99}),false);
    assert.equal(engine.validAttempt(q,{...retry,order:[]}),false);
  }
});
test('only optional labels, prose punctuation and spaces are ignored by default',()=>{
  for (const q of course.items) {
    assert.ok(engine.gradeText(q,q.answer));
    assert.ok(engine.gradeText(q,q.answer.slice(q.prefix.length).replace(/[、，。；]/g,' ')));
    assert.ok(!engine.gradeText(q,q.answer.replace(q.blanks[0].text,'')));
  }
  assert.ok(engine.gradeText({answer:'甲。'},'甲.'));
  assert.ok(engine.gradeText({answer:'５％'},'5%'));
});
test('numbers, signs, conditions, units and case remain meaningful',()=>{
  for (const [answer,other] of [['0.5','05'],['-3','3'],['x²','x2'],['CO','Co'],['≥3','>3'],['mL','L'],['必要时纠酸','纠酸'],['3:1','31']])
    assert.ok(!engine.gradeText({answer},other),answer);
});
test('strict mode retains indentation and punctuation',()=>{
  for (const answer of ['  n+=1;','x.y','甲，乙','x + y']){
    assert.ok(engine.gradeText({answer,strict:true},answer));
    assert.ok(!engine.gradeText({answer,strict:true},answer.replace(/[\s，.]/g,'')));
  }
});
test('diff reconstructs both inputs including repeated characters; long answers use manual review',()=>{
  const runs=engine.diffRuns('明月明月','明时月月',true);
  assert.equal(runs.filter(r=>r.kind!=='extra').map(r=>r.text).join(''),'明月明月');
  assert.equal(runs.filter(r=>r.kind!=='missing').map(r=>r.text).join(''),'明时月月');
  assert.equal(engine.diffRuns('字'.repeat(1000),'文'.repeat(1000)).length,0);
});
