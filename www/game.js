(() => {
'use strict';
const $=s=>document.querySelector(s), screen=$('#screen');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('wa-'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('wa-'+k,JSON.stringify(v));return true}catch{return false}};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let custom=read('custom',[]),history=read('history',[]),sound=read('sound',true),mode='solo',game=null,interval=null,view='menu',audio=null,toastTimer,settings={name1:'Chiến binh xanh',name2:'Chiến binh đỏ',category:'Đời sống',difficulty:'normal',duration:90,direction:'en',hero1:'thunder',hero2:'ember'};
const levels={easy:{delay:3600,accuracy:.48},normal:{delay:2500,accuracy:.72},hard:{delay:1600,accuracy:.9}};
function tone(kind){if(!sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();let t=audio.currentTime;const notes=kind==='good'?[440,660,880]:kind==='bad'?[210,140]:kind==='win'?[392,523,659,784]:[180,240];notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=kind==='bad'?'triangle':'sine';o.frequency.value=f;g.gain.setValueAtTime(.07,t+i*.07);g.gain.exponentialRampToValueAtTime(.001,t+i*.07+.14);o.connect(g).connect(audio.destination);o.start(t+i*.07);o.stop(t+i*.07+.15)})}catch{}}
function toast(s){const el=$('#toast');el.textContent=s;el.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',2200)}
const {roster, paint} = window.ArenaModels;

let voiceOptions = read('voice',{accent:'en-US',rate:1});

function fighter(side,id='') {
  const model = settings[side==='left'?'hero1':'hero2'];
  return `<div class="fighter ${side}" ${id?`id="${id}"`:''} aria-hidden="true">
    <canvas data-model="${model}" width="350" height="310"></canvas>
    <span class="fighter-name">${roster[model].name}</span>
  </div>`;
}
function paintFighters() {
  screen.querySelectorAll('[data-model]').forEach(canvas=>paint(canvas));
}
function say(text, lang) {
  window.ArenaSpeech.speak(text, lang==='vi'?'vi-VN':voiceOptions.accent, voiceOptions.rate)
    .catch(error=>toast(error.message));
}
function voiceButton(text, lang, iconOnly=false) {
  return `<button type="button" class="voice" data-voice="${esc(text)}" lang="${lang}"
    aria-label="Nghe ${esc(text)}">${iconOnly?'♪':esc(text)+' ♪'}</button>`;
}
screen.addEventListener('click', event=>{
  const button=event.target.closest('[data-voice]');
  if (button) say(button.dataset.voice,button.lang);
});
function dictionary() {
  const {key,load,search}=window.ArenaDictionary;
  const supplemental=[
    ...custom.map(word=>({...word,label:'Từ của tôi'})),
    ...Object.entries(WORD_BANK).flatMap(([label,words])=>words.map(word=>({...word,label})))
  ].map(({en,vi,label})=>({en,senses:[vi],english:key(en),vietnamese:[key(vi)],label}));
  let sourceCount=0;
  panel('Từ điển Anh–Việt',`
    <div class="formrow">
      <label class="field">Tìm từ<input id="lookup" type="search" placeholder="Thử run, geese hoặc cau vong" maxlength="100"></label>
      <label class="field">Giọng tiếng Anh<select id="accent"><option value="en-US">Anh–Mỹ</option><option value="en-GB">Anh–Anh</option></select></label>
      <label class="field">Tốc độ đọc<select id="rate"><option value="0.8">Chậm</option><option value="1">Bình thường</option><option value="1.15">Nhanh</option></select></label>
    </div>
    <p id="dict-count" role="status"></p><div id="entries"></div>
    <details class="dict-source"><summary>Nguồn và giấy phép</summary>
      Dữ liệu từ điển Anh–Việt thichhoc-dict v0.9.0, CC BY-SA 4.0.
      Nguồn gốc gồm WordNet 3.1 (Princeton), CMUdict (CMU) và Wiktionary.
      Word Arena đã chuyển đổi định dạng dữ liệu. Nguồn đang ở bản beta, nghĩa tiếng Việt chưa được người biên tập rà soát.
      <a href="https://github.com/thichhoc-org/thichhoc-dict/tree/v0.9.0">Xem nguồn</a> ·
      <a href="https://creativecommons.org/licenses/by-sa/4.0/">Giấy phép</a>
    </details>`);
  const input=$('#lookup'), accent=$('#accent'), rate=$('#rate');
  const list=$('#entries'), status=$('#dict-count');
  const labels={n:'danh từ',v:'động từ',a:'tính từ',s:'tính từ',r:'trạng từ'};
  let index, timer;
  accent.value=voiceOptions.accent;
  rate.value=String(voiceOptions.rate);
  accent.onchange=rate.onchange=()=>{
    voiceOptions={accent:accent.value,rate:Number(rate.value)};
    save('voice',voiceOptions);
  };
  function render() {
    if (!index || !input.isConnected) return;
    const query=input.value.trim();
    if (!query) {
      status.textContent=sourceCount.toLocaleString('vi-VN')+' mục từ offline · Nhập từ để tra cứu';
      list.innerHTML='';
      return;
    }
    const result=search(index,query);
    status.textContent=result.total
      ? `${result.entries.length} / ${result.total.toLocaleString('vi-VN')} kết quả`
      : 'Không tìm thấy mục từ';
    list.innerHTML=result.entries.map(row=>`<article class="dict-entry">
      <div class="dict-head">${voiceButton(row.en,'en')}<small>
        ${esc(row.label||labels[row.pos]||row.pos||'')} ${esc(row.ipa||'')}
      </small></div>
      <ul>${row.senses.map(sense=>`<li>${voiceButton(sense,'vi')}</li>`).join('')}</ul>
      ${row.glosses?.length?`<details><summary>Định nghĩa tiếng Anh</summary><ul>${row.glosses.map(gloss=>`<li>${esc(gloss)}</li>`).join('')}</ul></details>`:''}
    </article>`).join('');
  }
  input.oninput=()=>{
    clearTimeout(timer);
    timer=setTimeout(render,120);
  };
  status.textContent='Đang mở dữ liệu ngoại tuyến…';
  load().then(records=>{
    sourceCount=records.length;
    index=[...supplemental,...records];
    render();
  }).catch(()=>{
    if (!input.isConnected) return;
    status.textContent='Không mở được dữ liệu từ điển. Hãy mở lại bằng trình duyệt hoặc ứng dụng đã cập nhật.';
  });
}
function stop(){clearInterval(interval);interval=null;game=null;$('.overlay')?.remove()}
function collect(){for(const k of Object.keys(settings)){const el=$('#'+k);if(el)settings[k]=k==='duration'?Number(el.value):el.value}settings.name1=settings.name1.trim().slice(0,24)||'Chiến binh xanh';settings.name2=settings.name2.trim().slice(0,24)||'Chiến binh đỏ'}
function menu(){stop();view='menu';const cats=[...Object.keys(WORD_BANK),'Tất cả',...(custom.length>=4?['Từ của tôi']:[])];if(!cats.includes(settings.category))settings.category='Đời sống';const opts=(arr,v)=>arr.map(([a,b])=>`<option value="${esc(a)}" ${String(v)===String(a)?'selected':''}>${esc(b)}</option>`).join('');screen.innerHTML=`<div class="menu"><section class="hero"><div><div class="eyebrow">LEARN · FIGHT · LEVEL UP</div><h1>HỌC TỪ VỰNG<br><span class="accent">ĐẤU ĐỐI KHÁNG</span></h1><p>Chọn nghĩa đúng để tung đòn. Tích chuỗi chính xác để kích hoạt tuyệt kỹ và giành chiến thắng!</p></div><div class="hero-art">${fighter('left')}${fighter('right')}<div class="vs">VS</div></div></section><div class="setup"><section class="panel"><h2>01 · Chế độ chơi</h2><button class="mode ${mode==='solo'?'active':''}" data-mode="solo"><span class="symbol">⚔</span><span>Đấu với máy<small>1 người · điện thoại hoặc máy tính</small></span></button><button class="mode ${mode==='duel'?'active':''}" data-mode="duel"><span class="symbol">◈</span><span>Đấu 2 người<small>Chung màn hình · phù hợp lớp học</small></span></button><div class="menubar"><button id="custom">＋ Bộ từ riêng</button><button id="dictionary">Từ điển</button><button id="history">▤ Lịch sử</button><button id="help">? Luật chơi</button></div></section><section class="panel"><h2>02 · Thiết lập trận</h2><div class="formrow"><label class="field">Người chơi 1<input maxlength="24" id="name1" value="${esc(settings.name1)}"></label><label class="field">Người chơi 2<input maxlength="24" id="name2" value="${esc(settings.name2)}" ${mode==='solo'?'disabled':''}></label></div><div class="formrow"><label class="field">Chiến binh 1<select id="hero1">${opts(Object.entries(roster).map(([id,m])=>[id,m.name]),settings.hero1)}</select></label><label class="field">Chiến binh 2<select id="hero2">${opts(Object.entries(roster).map(([id,m])=>[id,m.name]),settings.hero2)}</select></label></div><div class="formrow"><label class="field">Chủ đề<select id="category">${opts(cats.map(x=>[x,x]),settings.category)}</select></label><label class="field">Độ khó máy<select id="difficulty" ${mode==='duel'?'disabled':''}>${opts([['easy','Dễ'],['normal','Vừa'],['hard','Khó']],settings.difficulty)}</select></label><label class="field">Thời gian<select id="duration">${opts([[60,'60 giây'],[90,'90 giây'],[120,'120 giây'],[180,'180 giây']],settings.duration)}</select></label><label class="field">Dạng câu hỏi<select id="direction">${opts([['en','Anh → Việt'],['vi','Việt → Anh'],['mix','Trộn hai chiều']],settings.direction)}</select></label></div><button class="primary start" id="start">BẮT ĐẦU TRẬN ĐẤU ▸</button></section></div></div>`;paintFighters();$('#hero1').onchange=$('#hero2').onchange=()=>{collect();menu()};$('#dictionary').onclick=()=>{collect();dictionary()};screen.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{collect();mode=b.dataset.mode;menu()});$('#start').onclick=()=>{collect();tone('start');start()};$('#custom').onclick=()=>{collect();customView()};$('#history').onclick=()=>{collect();historyView()};$('#help').onclick=()=>{collect();help()}}
function panel(title,body){stop();view='panel';screen.innerHTML=`<section class="panel screen-panel"><button id="back">‹ Trang chủ</button><h1>${title}</h1>${body}</section>`;$('#back').onclick=menu}
function help(){panel('Luật đấu trường',`<p>Mỗi người có 1.000 HP. Trả lời đúng gây 100 sát thương; câu đúng thứ ba liên tiếp gây 220 sát thương, sau đó chuỗi bắt đầu lại. Trả lời sai tự mất 50 HP, hiện đáp án đúng và đặt lại chuỗi. Hết máu thì thua; hết thời gian, bên nhiều HP hơn thắng, bằng nhau thì hòa.</p><p>Đấu 2 người: mỗi bên có bộ câu hỏi riêng, cùng chủ đề, độ khó từ vựng và đồng hồ. Chạm trực tiếp hai bên hoặc dùng bàn phím: A/S/D/F cho bên trái, J/K/L/; cho bên phải. Chế độ máy dùng một bảng câu hỏi; đối thủ tự trả lời theo độ khó.</p><p>Bộ từ riêng: nhập mỗi dòng theo mẫu <code>English | Tiếng Việt</code>, tối thiểu 4 từ khác nhau. Dữ liệu lưu trên thiết bị, không yêu cầu tài khoản.</p>`)}
function customView(){panel('Bộ từ của giáo viên',`<p>Nhập hoặc dán danh sách, mỗi dòng một cặp từ. Tối thiểu 4 từ và 4 nghĩa khác nhau, tối đa 1.000 cặp. Không tải dữ liệu lên máy chủ.</p><textarea id="wordinput" placeholder="hello | xin chào&#10;goodbye | tạm biệt&#10;thank you | cảm ơn&#10;sorry | xin lỗi">${esc(custom.map(w=>w.en+' | '+w.vi).join('\n'))}</textarea><div class="menubar"><button id="sample">Ví dụ</button><button id="loadfile">Mở tệp TXT</button><button class="primary" id="savecustom">Lưu bộ từ</button></div><input type="file" id="fileinput" accept=".txt,text/plain" hidden><p id="custommsg" role="status"></p>`);$('#sample').onclick=()=>{$('#wordinput').value='hello | xin chào\ngoodbye | tạm biệt\nthank you | cảm ơn\nsorry | xin lỗi\nwelcome | chào mừng\nplease | làm ơn'};$('#loadfile').onclick=()=>$('#fileinput').click();$('#fileinput').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>250000)return toast('Tệp quá lớn');try{$('#wordinput').value=await f.text()}catch{toast('Không đọc được tệp')}};$('#savecustom').onclick=()=>{const rows=$('#wordinput').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);const out=[],en=new Set(),vi=new Set();if(rows.length>1000)return toast('Tối đa 1.000 cặp');for(let i=0;i<rows.length;i++){const parts=rows[i].split('|').map(s=>s.trim());if(parts.length!==2||parts.some(x=>!x||x.length>100)){return toast('Dòng '+(i+1)+' không hợp lệ')}const [a,b]=parts;if(en.has(a.toLowerCase())||vi.has(b.toLowerCase()))return toast('Dòng '+(i+1)+' trùng từ hoặc nghĩa');en.add(a.toLowerCase());vi.add(b.toLowerCase());out.push({en:a,vi:b})}if(out.length<4)return toast('Cần ít nhất 4 cặp khác nhau');if(!save('custom',out))return toast('Không lưu được trên thiết bị');custom=out;settings.category='Từ của tôi';menu();toast('Đã lưu '+out.length+' từ')}}
function historyView(){panel('Lịch sử đấu',history.length?`<p>20 trận gần nhất trên thiết bị này.</p>${history.map(h=>`<div class="historyrow"><div><b>${esc(h.winner)}</b><br><span class="muted">${esc(h.mode)} · ${esc(h.category)} · ${esc(h.date)}</span></div><b>${h.score[0]} : ${h.score[1]} HP</b></div>`).join('')}<button id="clearhistory" style="margin-top:15px">Xóa lịch sử</button>`:'<p>Chưa có trận nào. Hãy bắt đầu trận đầu tiên!</p>');if($('#clearhistory'))$('#clearhistory').onclick=()=>{if(confirm('Xóa toàn bộ lịch sử?')){if(save('history',[])){history=[];historyView()}else toast('Không xóa được dữ liệu')}}}
function makeQuestion(p,g){if(!p.deck.length)p.deck=shuffle(g.bank);let item=p.deck.pop();if(p.previous===item.en&&p.deck.length){p.deck.unshift(item);item=p.deck.pop()}p.previous=item.en;let dir=g.direction==='mix'?(Math.random()<.5?'en':'vi'):g.direction;let key=dir==='en'?'vi':'en';const distract=shuffle(g.bank.filter(w=>w[key]!==item[key]));let options=[item[key]],seen=new Set(options);for(const w of distract){if(!seen.has(w[key])){options.push(w[key]);seen.add(w[key])}if(options.length===4)break}return {word:item[dir],answer:item[key],options:shuffle(options),dir}}
function start(){stop();view='match';let bank=settings.category==='Từ của tôi'?custom:settings.category==='Tất cả'?Object.values(WORD_BANK).flat():WORD_BANK[settings.category];if(!bank||bank.length<4){menu();return toast('Bộ từ không đủ câu hỏi')}const player=name=>({name,hp:1000,correct:0,wrong:0,streak:0,maxStreak:0,deck:[],previous:null,q:null,locked:0,feedback:'',feedbackType:'',mistakes:[]});let now=performance.now();game={mode,category:settings.category,direction:settings.direction,difficulty:settings.difficulty,duration:settings.duration,end:now+settings.duration*1000,bank,players:[player(settings.name1),player(mode==='solo'?'AI • Đối thủ':settings.name2)],paused:false,aiNext:now+levels[settings.difficulty].delay,done:false};game.players.forEach(p=>p.q=makeQuestion(p,game));screen.innerHTML=`<div class="match ${mode==='solo'?'solo':''}"><div class="hud">${[0,1].map(i=>`${i===1?'<div class="clock"><strong id="clock">'+settings.duration+'</strong><small>THỜI GIAN</small></div>':''}<div class="p${i+1}"><div class="name"><span>${esc(game.players[i].name)}</span><span id="hptext${i}">1000</span></div><div class="hp" role="progressbar" aria-label="Máu ${i+1}" aria-valuemin="0" aria-valuemax="1000" aria-valuenow="1000" id="hpbar${i}"><i id="hp${i}" style="width:100%"></i></div></div>`).join('')}</div><div class="arena" id="arena"><div class="arena-center">⚡ VOCABULARY BATTLE</div>${fighter('left','fighter0')}${fighter('right','fighter1')}</div><div class="cards"><div class="qcard" id="q0"></div><div class="qcard red" id="q1"></div></div><div class="match-bottom"><span id="stats"></span><button id="pause">Ⅱ Tạm dừng</button><button id="quit">Thoát trận</button></div></div>`;paintFighters();renderCard(0);renderCard(1);updateHUD();$('#pause').onclick=pause;$('#quit').onclick=()=>pause(true);interval=setInterval(tick,80)}
function renderCard(i){let g=game,p=g.players[i],q=p.q,el=$('#q'+i);if(!el)return;if(i===1&&g.mode==='solo'){el.innerHTML=`<div class="qhead"><b>ĐỐI THỦ AI</b><span>CHUỖI ${p.streak}/3</span></div><div class="ai-body"><strong>⚡ ${p.correct} đúng</strong><span>${esc(p.feedback||'Đang suy nghĩ…')}</span></div>`;return}el.innerHTML=`<div class="qhead"><b>NGƯỜI CHƠI ${i+1}</b><span>COMBO ${p.streak}/3</span></div><div class="word" lang="${q.dir}">${voiceButton(q.word,q.dir)}</div><div class="answers">${q.options.map((a,j)=>`<div class="answer-row"><button data-answer="${j}"><span>${['A','B','C','D'][j]}</span>${esc(a)}</button>${voiceButton(a,q.dir==='en'?'vi':'en',true)}</div>`).join('')}</div><div class="feedback ${p.feedbackType}" role="status">${esc(p.feedback||'Chọn nghĩa chính xác')}</div>`;el.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answer(i,Number(b.dataset.answer)))}
function updateHUD(){if(!game)return;game.players.forEach((p,i)=>{$('#hp'+i).style.width=(p.hp/10)+'%';$('#hptext'+i).textContent=p.hp;$('#hpbar'+i).setAttribute('aria-valuenow',p.hp)});$('#stats').textContent=`${roster[settings.hero1].name}: ${game.players[0].correct}✓ · ${roster[settings.hero2].name}: ${game.players[1].correct}✓`}
function fx(i,damage,good,combo){let el=$('#fighter'+i),target=$('#fighter'+(good?1-i:i));if(!el||!target)return;let color=good?(roster[settings[i===0?'hero1':'hero2']].trim):'#ff9e9e';if(good){window.ArenaModels.attack(el.querySelector('canvas'),combo);el.classList.remove('attack','cast');void el.offsetWidth;el.classList.add('attack','cast');const bolt=document.createElement('div');bolt.className='bolt '+(i?'right':'left')+(combo?' ultimate':'');bolt.style.color=color;$('#arena').append(bolt);setTimeout(()=>bolt.remove(),450)}target.classList.remove('hit');void target.offsetWidth;target.classList.add('hit');const text=document.createElement('div');text.className='battlefx';text.style.color=color;text.textContent=(combo?'TẤT SÁT! ':good?'':'SAI! ')+'−'+damage;$('#arena').append(text);setTimeout(()=>text.remove(),700)}
function answer(i,j,ai=false){const g=game;if(!g||g.done||g.paused||performance.now()>=g.end)return;const p=g.players[i],other=g.players[1-i];if(p.locked||(!ai&&i===1&&g.mode==='solo')||!Number.isInteger(j)||j<0||j>3)return;const q=p.q,correct=q.options[j]===q.answer;let damage=50,combo=false;if(correct){p.correct++;p.streak++;p.maxStreak=Math.max(p.maxStreak,p.streak);combo=p.streak===3;damage=combo?220:100;if(combo)p.streak=0;other.hp=Math.max(0,other.hp-damage);p.feedback=combo?'Tuyệt kỹ! +220 sát thương':'Chính xác! +100 sát thương';p.feedbackType='good'}else{p.wrong++;p.streak=0;p.hp=Math.max(0,p.hp-damage);p.feedback='Đáp án: '+q.answer;p.feedbackType='bad';p.mistakes.push({word:q.word,answer:q.answer,dir:q.dir})}p.locked=performance.now()+ (correct?240:600);if(!ai){const buttons=[...$('#q'+i).querySelectorAll('[data-answer]')];buttons.forEach((b,k)=>{b.disabled=true;if(q.options[k]===q.answer)b.classList.add('correct');else if(k===j)b.classList.add('wrong')});let f=$('#q'+i+' .feedback');f.textContent=p.feedback;f.className='feedback '+p.feedbackType;tone(correct?'good':'bad')}else renderCard(i);fx(i,damage,correct,combo);updateHUD();if(p.hp===0||other.hp===0)finish()}
function tick(){const g=game;if(!g||g.paused||g.done)return;const now=performance.now();$('#clock').textContent=Math.max(0,Math.ceil((g.end-now)/1000));if(now>=g.end){finish();return}g.players.forEach((p,i)=>{if(p.locked&&now>=p.locked){p.locked=0;p.q=makeQuestion(p,g);p.feedback='';p.feedbackType='';renderCard(i)}});if(g.mode==='solo'&&now>=g.aiNext&&!g.players[1].locked){const p=g.players[1],level=levels[g.difficulty],correct=p.q.options.indexOf(p.q.answer);let j=Math.random()<level.accuracy?correct:shuffle([0,1,2,3].filter(x=>x!==correct))[0];g.aiNext=now+level.delay*(.85+Math.random()*.3);answer(1,j,true)}}
function pause(quit=false){const g=game;if(!g||g.done||g.paused)return;g.paused=true;g.pauseAt=performance.now();const ov=document.createElement('div');ov.className='overlay';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.innerHTML=`<div class="panel"><h2>${quit?'Thoát trận hiện tại?':'Tạm dừng'}</h2><p class="muted">Đồng hồ đã dừng.</p><button class="primary" id="resume">Tiếp tục</button><button id="exitmatch">Về trang chủ</button></div>`;document.body.append(ov);$('#resume').onclick=()=>{if(game!==g)return;const dt=performance.now()-g.pauseAt;g.end+=dt;g.aiNext+=dt;g.players.forEach(p=>{if(p.locked)p.locked+=dt});g.paused=false;ov.remove()};$('#exitmatch').onclick=menu;$('#resume').focus()}
function finish(){const g=game;if(!g||g.done)return;g.done=true;clearInterval(interval);interval=null;view='result';const [a,b]=g.players,w=a.hp===b.hp?'Hòa':a.hp>b.hp?a.name:b.name;history.unshift({winner:w,mode:g.mode==='solo'?'Đấu máy':'2 người',category:g.category,date:new Date().toLocaleString('vi-VN'),score:[a.hp,b.hp]});history=history.slice(0,20);save('history',history);tone('win');const errors=g.players.flatMap((p,i)=>g.mode==='solo'&&i===1?[]:p.mistakes.map(m=>({...m,who:p.name})));screen.innerHTML=`<section class="result panel"><div class="eyebrow">KẾT QUẢ TRẬN ĐẤU</div><h1>${w==='Hòa'?'HÒA':'VICTORY'}</h1><h2>${esc(w)}</h2><div class="results">${g.players.map(p=>`<div><b>${esc(p.name)}</b><div class="stat"><strong>${p.hp}</strong>HP còn lại</div><div class="stat"><strong>${p.correct} / ${p.correct+p.wrong}</strong>Đáp án đúng / tổng</div><div class="stat"><strong>${p.maxStreak}</strong>Chuỗi cao nhất</div></div>`).join('')}</div><div class="review"><h3>Ôn lại từ sai (${errors.length})</h3>${errors.length?errors.map(m=>`<p>${voiceButton(m.word,m.dir)} → ${voiceButton(m.answer,m.dir==='en'?'vi':'en')} <span class="muted">· ${esc(m.who)}</span></p>`).join(''):'<p>Không có từ sai của người chơi trong trận này.</p>'}</div><div class="menubar"><button id="resultmenu">Trang chủ</button><button class="primary" id="rematch">Đấu lại</button></div></section>`;$('#resultmenu').onclick=menu;$('#rematch').onclick=start}
$('#home').onclick=()=>view==='match'?pause(true):menu();function soundLabel(){$('#sound').textContent=sound?'♪':'♩̸';$('#sound').setAttribute('aria-pressed',String(sound))}$('#sound').onclick=()=>{sound=!sound;save('sound',sound);soundLabel();if(sound)tone('good')};$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast('Thiết bị không hỗ trợ toàn màn hình trình duyệt')}catch{toast('Không bật được toàn màn hình')}};document.addEventListener('keydown',e=>{if(view!=='match'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(k==='escape'){pause();return}const l=['a','s','d','f'].indexOf(k),r=['j','k','l',';'].indexOf(k);if(l>=0){e.preventDefault();answer(0,l)}else if(r>=0&&game?.mode==='duel'){e.preventDefault();answer(1,r)}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&view==='match')pause()});soundLabel();menu();if('serviceWorker'in navigator&&location.protocol==='https:'&&!location.hostname.includes('localhost')&&!window.Capacitor)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
