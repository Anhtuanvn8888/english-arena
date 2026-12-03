const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const ctx={window:{}};vm.runInNewContext(fs.readFileSync('www/words.js','utf8'),ctx);const bank=ctx.window.WORD_BANK;assert.equal(Object.values(bank).flat().length,180);for(const [name,words] of Object.entries(bank)){assert.equal(new Set(words.map(w=>w.en)).size,words.length,name);assert.equal(new Set(words.map(w=>w.vi)).size,words.length,name);assert.ok(words.every(w=>w.en&&w.vi))}console.log('PASS: 180 curated pairs, all 6 groups valid.');

async function testSpeech() {
  const local = { lang: 'vi-VN', localService: true };
  const remote = { lang: 'vi-VN', localService: false };
  let nativeOptions, utterance, nativeError = false;
  const speechSynthesis = {
    getVoices: () => [remote,local],
    cancel() {},
    speak(value) { utterance = value; value.onend(); }
  };
  class SpeechSynthesisUtterance { constructor(text) { this.text = text; } }
  const window = {
    speechSynthesis, SpeechSynthesisUtterance,
    Capacitor: { isNativePlatform: () => true, Plugins: { TextToSpeech: {
      getSupportedVoices: async () => ({ voices: [remote, local] }),
      async speak(options) {
        if (nativeError) throw Error('Native engine failure');
        nativeOptions = options;
      }
    } } }
  };
  vm.runInNewContext(fs.readFileSync('www/speech.js','utf8'),{window,SpeechSynthesisUtterance});
  await window.ArenaSpeech.speak('sấm','vi-VN',.8);
  assert.equal(nativeOptions.voice,1);
  assert.equal(nativeOptions.lang,'vi-VN');
  assert.equal(nativeOptions.rate,.8);
  assert.equal(utterance,undefined);
  nativeError = true;
  await window.ArenaSpeech.speak('sét','vi-VN',1);
  assert.equal(utterance.text,'sét');
  assert.equal(utterance.voice,local);
  await assert.rejects(window.ArenaSpeech.speak('thunder','en-US',1),/ngoại tuyến/);
  console.log('PASS: local native priority, browser fallback, and missing offline voice.');
}
testSpeech().catch(error => { console.error(error); process.exitCode=1; });
