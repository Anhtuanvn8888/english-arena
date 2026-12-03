const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const context={window:{}, Blob, Response, DecompressionStream, atob, setTimeout};
for (const file of ['dictionary.js','dictionary-data.js']) {
  vm.runInNewContext(fs.readFileSync('www/'+file,'utf8'),context);
}
async function verify() {
  const api=context.window.ArenaDictionary;
  const index=await api.load();
  assert.equal(index.length,155139);
  assert.equal(new Set(index.map(row=>row.en)).size,147192);
  assert.ok(index.every(row=>row.senses.length&&row.senses.every(s=>typeof s==='string'&&s.length)));
  assert.ok(index.filter(row=>row.ipa).length>90000);
  assert.equal(api.search(index,'rainbow').entries[0].en,'rainbow');
  assert.ok(api.search(index,'cau vong').entries.some(row=>row.english==='rainbow'));
  assert.ok(api.search(index,'geese').entries.some(row=>row.en==='goose'&&row.variants.includes('geese')));
  assert.equal(api.search(index,'xqz-no-such-word').total,0);
  assert.equal(api.search(index,'run',3).entries.length,3);
  console.log('PASS: 155139 entries, pronunciation metadata, offline decompression, English and accentless Vietnamese search, inflections and result limits.');
}
verify().catch(error=>{console.error(error);process.exitCode=1;});
