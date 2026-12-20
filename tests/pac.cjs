require('./jogo.cjs')(`
state=fresh();state.stage=4;respawn();play();state.fiber=4;state.alloy=3;state.flasks=2;inventory();
assert.ok(pacSession);assert.equal(pacSession.selected,'bag');
assert.deepEqual(Array.from(pacSession.groups.keys()).join(','),'bag,craft,build,explore,records');
assert.ok(pacSession.resourceNode.innerHTML.includes('<b>4</b><span>Fibra'));
state.fiber=5;refreshPACResources();assert.ok(pacSession.resourceNode.innerHTML.includes('<b>5</b><span>Fibra'));
const groups=pacSession.groups;groups.get('build').tab.onclick();
assert.equal(pacSession.selected,'build');assert.equal(groups.get('bag').section.hidden,true);
assert.equal(groups.get('build').section.hidden,false);assert.ok(!selectPAC('bad'));
const b=buttons.findLast(b=>b.textContent.startsWith('Abrigo •'));assert.ok(b&&!b.disabled);
const before=state.fiber;b.onclick();assert.equal(mode,'game');assert.ok(draft);assert.equal(state.fiber,before);
finishSite(false);assert.ok(!pacSession);assert.ok(!draft);inventory();
window.onkeydown({code:'Escape',preventDefault(){}});assert.equal(mode,'game');assert.ok(!pacSession);
state.stage=2;inventory();assert.equal(pacSession.selected,'craft');play();
`);
console.log('PAC: inventário real, atualização, navegação, fabricação e rascunho sem débito OK');
