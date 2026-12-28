import test from 'node:test'
import assert from 'node:assert/strict'
import { task, coordinates, solved } from '../src/camera/tasks.ts'
import { accepts, building, lesson } from '../src/camera/maths.ts'
import { describe, puzzles } from '../src/garden/activities.ts'

for(const [limit,hard] of [[3,false],[6,false],[6,true]]) {
  const label=hard?'Challenge':limit===3?'Gentle':'Standard'
  for(const game of ['mirror-wings','tile-bloom','panda-scales','reef-rescue']){
    test(label+' '+game+' shows the quantities that solve each problem',()=>{
      for(let i=0;i<20;i++){
        const q=task(game,limit,i,hard)
        const m=q.model
        const {choices,answer}=m
        const picked=[]
        assert.ok(!solved(game,q,picked))
        if(m.kind==='mirror'){
          assert.equal(answer,hard?m.spots.length:2*m.spots.length)
          for(const v of [...m.spots].reverse()){
            assert.equal(building(m,picked),true)
            for(let j=0;j<m.slots;j++)assert.equal(accepts(m,picked,j),m.spots.includes(j)&&!picked.includes(j))
            picked.push(v)
            assert.equal(solved(game,q,picked),false)
          }
        }
        if(m.kind==='balance')assert.equal(m.boxes*answer+m.extra,m.weight)
        if(m.kind==='tiles')assert.equal(m.columns*answer,m.area)
        if(m.kind==='dive'){
          assert.ok(choices.includes(m.start))
          assert.equal(m.start+m.jump,answer)
          assert.ok(choices.every((n,j)=>n===choices[0]+j))
          if(hard)assert.ok(m.start*answer<0)
        }
        assert.equal(building(m,picked),false)
        assert.deepEqual(choices.filter(n=>accepts(m,picked,n)),[answer])
        for(const lang of ['en','zh']){
          const text=lesson(m,lang,picked,choices.find(n=>n!==answer))
          for(const v of Object.values(text))assert.ok(v&&!v.includes('undefined'))
          assert.ok(text.fact.includes('='))
          assert.ok(!text.fact.includes('?'))
        }
        for(const v of choices)assert.equal(solved(game,q,[...picked,v]),v===answer)
      }
    })
  }
}
test('bee coordinates measure from the lower left',()=>{
  assert.equal(coordinates(12,4),'(0, 0)')
  assert.equal(coordinates(3,4),'(3, 3)')
  assert.equal(coordinates(10,4),'(2, 1)')
})
test('percent pizzas and inequalities match the actual food',()=>{
  for(const q of puzzles('fractions',6,true)){
    const p=100*q.answer/q.parts
    assert.equal(p%1,0)
    for(const lang of ['zh','en'])assert.ok(describe('fractions',q,lang).prompt.includes(p+'%'))
  }
  for(const q of puzzles('compare',6,true)){
    const [a,b]=q.options
    assert.equal(describe('compare',q,'en').fact,q.less?Math.min(a,b)+' < '+Math.max(a,b):Math.max(a,b)+' > '+Math.min(a,b))
  }
})


import { spokenMath } from '../src/garden/audio.ts'
test('speech reads operations, comparisons, unknowns and signed numbers',()=>{
  assert.equal(spokenMath('8 ÷ 2 = ?', 'en'),'8 divided by 2 equals what number')
  assert.equal(spokenMath('2x + 3 = 9', 'en'),'2 times x plus 3 equals 9')
  assert.equal(spokenMath('1 − 2 = −1', 'en'),'1 minus 2 equals negative 1')
  assert.equal(spokenMath('1 − 2 = −1', 'zh'),'1 減 2 等於 負 1')
  assert.equal(spokenMath('2/5 = 40%', 'zh'),'5 分之 2 等於 百分之40')
  assert.equal(spokenMath('2 < 3', 'zh'),'2 小於 3')
  assert.equal(spokenMath('Which has more?', 'en'),'Which has more?')
})
