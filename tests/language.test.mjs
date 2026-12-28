import test from 'node:test'
import assert from 'node:assert/strict'
import { labels, preferences } from '../src/garden/rounds.ts'
import { languages, locale } from '../src/garden/language.ts'
import { words, puzzles, describe } from '../src/garden/activities.ts'
import { selectVoice, spokenMath, speechText } from '../src/garden/audio.ts'
import { copy, games, title, task } from '../src/camera/tasks.ts'
import { lesson } from '../src/camera/maths.ts'

test('language and selected practice level survive reloads',t=>{
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  t.after(()=>{if(original)Object.defineProperty(globalThis,'localStorage',original)
    else delete globalThis.localStorage})
  for(const lang of languages){
    for(const difficulty of ['grow','gentle','standard','challenge']){
      const prefs={lang,difficulty,voice:true,sound:true}
      Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>JSON.stringify(prefs)}})
      assert.equal(preferences().lang,lang)
      assert.equal(preferences().difficulty,difficulty)
    }
  }
})
test('Cantonese never substitutes Mandarin, even when it is the system default',()=>{
  const voice=(lang,name=lang)=>({lang,name})
  const other=[voice('zh-CN'),voice('zh-TW'),voice('zh-HK','Mandarin'),voice('zh'),voice('en-US')]
  const hk=voice('zh_HK'),yue=voice('yue-Hant-HK')
  assert.equal(selectVoice(other,'zh'),undefined)
  assert.equal(selectVoice([...other,hk],'zh'),hk)
  assert.equal(selectVoice([...other,hk,yue],'zh'),yue)
  assert.equal(selectVoice([voice('zh-Hant-HK')],'zh').lang,'zh-Hant-HK')
  assert.equal(selectVoice([voice('zh-HK','普通話')],'zh'),undefined)
  assert.equal(selectVoice([voice('yue-CN')],'zh').lang,'yue-CN')
})
test('Urdu selects a matching voice with a preference for Pakistan',()=>{
  const voices=['en-US','hi-IN','ur-IN','ur-PK'].map(lang=>({lang,name:lang}))
  assert.equal(selectVoice(voices,'ur').lang,'ur-PK')
  assert.equal(selectVoice(voices.slice(0,3),'ur').lang,'ur-IN')
  assert.equal(selectVoice(voices.slice(0,2),'ur'),undefined)
})
test('spoken questions use local terms and skip directional formatting marks',()=>{
  assert.equal(speechText('8 ÷ 2 = ?','zh'),'8 除以 2 等於 幾多')
  assert.equal(speechText('3:30','zh'),'3點半')
  assert.equal(speechText('付款 $5','zh'),'付款 5蚊')
  assert.equal(speechText('\u20662x + 3 = 9\u2069','ur'),'2 ضرب ایکس جمع 3 برابر ہے 9')
  assert.equal(spokenMath('2/5 = 40%','ur'),'5 میں سے 2 برابر ہے 40 فیصد')
  assert.equal(spokenMath('? < 3','ur'),'کون سا عدد 3 سے چھوٹا ہے؟')
})
for(const lang of languages){
  test('complete interface, puzzles, instructions and feedback in '+lang,()=>{
    const local=message=>{
      assert.ok(message&&!message.includes('undefined'))
      if(lang!=='en')assert.doesNotMatch(message,/[a-zA-Z]{2,}/)
    }
    assert.equal(locale[lang].dir,lang==='ur'?'rtl':'ltr')
    for(const dict of [words,labels]){
      assert.deepEqual(Object.keys(dict.en).sort(),Object.keys(dict[lang]).sort())
      for(const [key,value] of Object.entries(dict[lang])){
        // Urdu puts the instruction after the number in carrot prompts.
        if(key==='prefix'&&lang==='ur')assert.equal(value,'')
        else [value].flat().forEach(local)
      }
    }
    for(const [range,hard] of [[3,false],[6,false],[6,true]]){
      for(const game of ['shapes','patterns','compare','time','fractions']){
        for(const q of puzzles(game,range,hard))Object.values(describe(game,q,lang)).forEach(local)
      }
      for(const [game] of games){
        local(title(game,lang))
        for(let i=0;i<10;i++){
          const q=task(game,range,i,hard)
          Object.values(copy(game,q,lang,i%2===0)).flat().forEach(local)
          if(q.model){
            const m=q.model
            Object.values(lesson(m,lang,m.kind==='mirror'?m.spots:[],0)).forEach(local)
          }
        }
      }
    }
  })
}

