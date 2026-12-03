from playwright.sync_api import sync_playwright
import subprocess,time,os
from pathlib import Path
html=Path("CHƠI-THỬ.html").read_text(encoding="utf-8")
shim="<script>const store=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}});</script>"
html=html.replace('<head>','<head>'+shim)

with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--no-sandbox'])
  page=b.new_page(viewport={'width':1280,'height':800}); errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
  page.set_content(html)
  page.locator('#hero1').select_option('jade')
  assert page.locator('.hero-art .left canvas').get_attribute('data-model')=='jade'
  assert page.locator('.hero-art .left canvas').evaluate("(c)=>c.getContext('2d').getImageData(175,130,1,1).data[3]")>0
  page.evaluate("() => { window.heard=[]; ArenaSpeech.speak=async (...args)=>heard.push(args); }")
  page.locator('#dictionary').click()
  page.locator('#lookup').fill('cau vong')
  page.locator('.dict-entry').first.wait_for()
  rainbow=page.locator('.dict-entry').filter(has=page.get_by_role('button',name='Nghe rainbow',exact=True)).first
  rainbow.locator('[lang=en]').click();rainbow.get_by_role('button',name='Nghe cầu vồng',exact=True).first.click()
  assert page.evaluate("heard.map(h=>h.slice(0,2))")==[['rainbow','en-US'],['cầu vồng','vi-VN']]
  page.locator('#back').click()
  page.locator('[data-mode=duel]').click();page.locator('#start').click()
  assert page.locator('#fighter0 canvas').get_attribute('data-model')=='jade'
  page.locator('#q0 .answer-row .voice').first.click()
  assert page.locator('#hptext1').inner_text()=='1000'
  def pick(side,correct=True):
   return page.evaluate('''([i,correct])=>{const el=document.querySelector('#q'+i);const word=el.querySelector('.word button').dataset.voice;const dir=el.querySelector('.word').lang;const pair=Object.values(WORD_BANK).flat().find(w=>w[dir]===word);const answer=pair[dir==='en'?'vi':'en'];const buttons=[...el.querySelectorAll('[data-answer]')];const btn=buttons.find(b=>(b.textContent.slice(1)===answer)===correct);btn.click();return answer}''',[side,correct])
  pick(0);assert page.locator('#hptext1').inner_text()=='900';page.wait_for_timeout(540);pick(0);page.wait_for_timeout(540);pick(0);assert page.locator('#hptext1').inner_text()=='580';page.wait_for_timeout(540);pick(1,False);assert page.locator('#hptext1').inner_text()=='530';page.wait_for_timeout(1000)
  page.locator('#pause').click();clock=page.locator('#clock').inner_text();page.wait_for_timeout(1200);assert page.locator('#clock').inner_text()==clock;page.locator('#resume').click();
  for i in range(8):
   if page.locator('#q0').count()==0:break
   pick(0);page.wait_for_timeout(520)
  assert page.locator('.result').count()==1;assert 'VICTORY' in page.locator('.result').inner_text();page.locator('#resultmenu').click();page.locator('#history').click();assert page.locator('.historyrow').count()==1;page.locator('#back').click();page.locator('#custom').click();page.locator('#sample').click();page.locator('#savecustom').click();assert page.locator('#category').input_value()=='Từ của tôi';assert page.evaluate("JSON.parse(localStorage.getItem('wa-custom')).length")==6;page.locator('[data-mode=solo]').click();page.locator('#category').select_option('Đời sống');page.locator('#start').click();page.wait_for_timeout(3800);assert int(page.locator('#hptext0').inner_text())<1000 or int(page.locator('#hptext1').inner_text())<1000
  page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');page.locator('#quit').click();page.locator('#exitmatch').click();page.locator('[data-mode=duel]').click();page.locator('#start').click();page.set_viewport_size({'width':844,'height':390});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not errors,errors;print('PASS: 2-player, combo damage, wrong answer, pause/resume, result, history, custom bank write (mock storage), AI response, mobile layout; no uncaught errors')
  b.close()

