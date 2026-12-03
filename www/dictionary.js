(() => {
  const key = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d').trim();
  let loading;

  async function unpack() {
    if (!window.WORD_DICTIONARY_DATA) {
      await new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.src='dictionary-data.js';
        script.onload=resolve;
        script.onerror=()=>{
          script.remove();
          reject(Error('Không mở được tệp từ điển.'));
        };
        document.head.append(script);
      });
    }
    const bytes=Uint8Array.from(atob(window.WORD_DICTIONARY_DATA),char=>char.charCodeAt(0));
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const entries=await new Response(stream).json();
    delete window.WORD_DICTIONARY_DATA;
    const index=[];
    for (let start=0;start<entries.length;start+=5000) {
      for (const row of entries.slice(start,start+5000)) {
        const [en,pos,ipa,senses,forms,glosses]=row;
        index.push({en,pos,ipa,senses,forms,glosses,
          english:key(en), vietnamese:senses.map(key), variants:forms.map(key)});
      }
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    return index;
  }

  function load() {
    return loading ??= unpack().catch(error=>{loading=null;throw error});
  }

  function search(index, query, limit=40) {
    const term=key(query);
    const ranked=[[],[],[],[]];
    let total=0;
    if (!term) return {entries:[],total};
    for (const row of index) {
      let rank;
      if (row.english===term) rank=0;
      else if (row.variants?.includes(term) || row.vietnamese.includes(term)) rank=1;
      else if (row.english.startsWith(term) || row.vietnamese.some(sense=>sense.startsWith(term))) rank=2;
      else if (term.length>1 && (row.english.includes(term) || row.vietnamese.some(sense=>sense.includes(term)))) rank=3;
      else continue;
      total++;
      if (ranked[rank].length<limit) ranked[rank].push(row);
    }
    return {entries:ranked.flat().slice(0,limit),total};
  }

  window.ArenaDictionary={key,load,search};
})();
