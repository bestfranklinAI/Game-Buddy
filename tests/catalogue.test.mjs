import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogue,isPlayId} from '../src/garden/catalogue.ts'
import {languages} from '../src/garden/language.ts'
import {levelAt,makeRounds} from '../src/garden/rounds.ts'
import {puzzles,worlds,timeLabel} from '../src/garden/activities.ts'
import {counters,puzzleStep} from '../src/garden/coaching.ts'
import {games,task,beeMove,solved,total} from '../src/camera/tasks.ts'
import {beeStep,guide,nextCoin} from '../src/camera/guidance.ts'
import {inBasket} from '../src/camera/basket.ts'

test('one list contains each game exactly once in every language',()=>{
  for(const lang of languages){
    const cards=catalogue(lang).flatMap(section=>section.ids)
    assert.deepEqual(cards.sort(),[...worlds,...games.map(([key])=>key)].sort())
    assert.ok(cards.filter(id=>id!=='garden').every(isPlayId))
  }
  assert.ok(['count','subtract','add'].every(isPlayId))
  assert.ok(['camera','more','classic',null].every(id=>!isPlayId(id)))
})

test('basket hit region includes the rim and excludes a missed drop',()=>{
  const rect={left:120,right:248,top:440,bottom:525}
  assert.ok(inBasket(rect,184,484))
  assert.ok(inBasket(rect,180,426))
  assert.ok(inBasket(rect,119,480))
  assert.ok(!inBasket(rect,87,483))
  assert.ok(!inBasket(rect,179,396))
  assert.ok(!inBasket(undefined,170,480))
})

for(const difficulty of ['gentle','standard','challenge','grow']){
  test(difficulty+' has solvable garden rounds and visual hints for every topic',()=>{
    for(let i=0;i<5;i++){
      const level=levelAt(difficulty,i,5)
      const range=level===1?3:6, hard=level===3
      for(const mode of ['count','add','subtract']){
        const {expression,target}=makeRounds(mode,range,hard)[i]
        const dots=counters(expression)
        assert.equal(dots.filter(d=>!d.removed).length,target)
        assert.ok(target>0&&dots.length<=level*3)
      }
      for(const id of worlds.slice(1)){
        const q=puzzles(id,range,hard)[i]
        for(const lang of languages)assert.doesNotMatch(puzzleStep(id,q,0,lang),/undefined|NaN/)
        if(id==='time'){
          assert.equal(new Set(q.options.map(timeLabel)).size,q.options.length)
          assert.equal(q.answer%5,0)
          assert.equal(q.answer%60===0,level===1)
          assert.equal(q.answer%15!==0,hard)
        }
        if(id==='patterns')assert.equal(q.period,level+1)
        if(id==='fractions')assert.ok(q.answer>0&&q.answer<q.parts)
        else assert.ok(q.options.includes(q.answer))
      }
    }
  })
  test(difficulty+' adapts the twelve camera-compatible games and gives reachable hints',()=>{
    for(let i=0;i<10;i++){
      const level=levelAt(difficulty,i,10)
      for(const [game] of games){
        const q=task(game,level===1?3:6,i,level===3)
        for(const lang of languages){
          const message=guide(game,q,[],lang,null)
          assert.ok(message&&!/undefined|NaN/.test(message))
        }
        if(game==='bee-pilot'||game==='moon-shop'){
          const path=[]
          for(let k=0;k<15&&!solved(game,q,path);k++){
            if(game==='bee-pilot'){
              const {direction}=beeStep(q,path)
              path.push(beeMove(path.at(-1)??q.values[0],q.group,direction))
            }else {
              const coin=nextCoin(q,path)
              assert.ok(q.values.includes(coin))
              path.push(coin)
              assert.ok(total(path)<=q.answer)
            }
          }
          assert.ok(solved(game,q,path))
        }
        if(['apple-catcher','counting-basket'].includes(game)){
          assert.ok(q.target<=q.values.length)
          assert.equal(q.sum==='',level===1)
          if(q.sum)assert.equal(counters(q.sum).filter(c=>!c.removed).length,q.target)
        }
        if(game==='arithmetic-rain'){
          assert.equal(q.sum.split(' + ').map(Number).reduce((a,b)=>a+b),q.answer)
          assert.equal(q.values.length,level+1)
        }
        if(game==='bubble-popper')assert.equal(q.values.length,[0,2,4,5][level])
        if(game==='star-trails'){
          const seq=q.values.slice().sort((a,b)=>a-b)
          assert.ok(seq[1]-seq[0]>=[0,1,2,4][level])
        }
        if(game==='air-tracer')assert.ok(q.path.length>=[0,4,5,7][level])
        if(q.model?.kind==='mirror')assert.equal(q.model.slots,2*level)
        if(q.model?.kind==='balance')assert.equal(q.model.boxes>1,level===3)
        if(q.model?.kind==='tiles')assert.equal(q.model.operation,['','+','×','÷'][level])
        if(q.model?.kind==='dive')assert.equal(q.model.choices[0]<0,level===3)
      }
    }
  })
}
