(() => {
  const normalize = lang => lang.replaceAll('_','-').toLowerCase();
  let request = 0;
  const synth = window.speechSynthesis;
  synth?.getVoices();

  async function speak(text, language, rate) {
    const id = ++request;
    const locale = normalize(language);
    const base = locale.split('-')[0];
    synth?.cancel();

    function localVoice(voices) {
      const matches = voices.filter(voice => voice.localService === true);
      return matches.find(voice => normalize(voice.lang) === locale)
        || matches.find(voice => normalize(voice.lang).split('-')[0] === base);
    }

    const native = window.Capacitor?.isNativePlatform?.()
      ? window.Capacitor.Plugins?.TextToSpeech : null;
    if (native) {
      try {
        const { voices } = await native.getSupportedVoices();
        if (id !== request) return;
        const voice = localVoice(voices);
        if (voice) {
          await native.speak({ text, lang: voice.lang, rate, voice: voices.indexOf(voice), queueStrategy: 0 });
          return;
        }
      } catch {
        if (id !== request) return;
      }
    }

    const voice = localVoice(synth?.getVoices() || []);
    if (!voice || !window.SpeechSynthesisUtterance) {
      throw Error('Chưa có giọng '+(base==='vi'?'tiếng Việt':'tiếng Anh')+' ngoại tuyến. Hãy tải giọng trong cài đặt thiết bị.');
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = rate;
    return new Promise((resolve,reject) => {
      utterance.onend = resolve;
      utterance.onerror = () => {
        if (id === request) reject(Error('Không phát được giọng. Hãy kiểm tra cài đặt giọng đọc.'));
        else resolve();
      };
      synth.speak(utterance);
    });
  }
  window.ArenaSpeech = { speak };
})();
