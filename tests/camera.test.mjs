import assert from 'node:assert/strict'
import test from 'node:test'
import { task,copy,games,project } from '../src/camera/tasks.ts'

for(const limit of [3,6]) {
  for(const [game] of games) {
    test(game+' has reachable targets, level '+limit,()=>{
      for(let i=0;i<100;i++){
        const q=task(game,limit,i)
        for(const lang of ['en','zh']){
          const {goal,fact,hint}=copy(game,q,lang,false)
          for(const text of [goal,fact,hint])assert.ok(text&&!text.includes('undefined'))
        }
        assert.equal(q.values.length,new Set(q.values).size)
        if(game==='air-tracer'){
          assert.deepEqual(q.path[0],q.path.at(-1))
          assert.ok(q.path.every(([x,y])=>x>0&&x<100&&y>0&&y<100))
          assert.equal(q.path.length,q.target)
        }else if(game==='arithmetic-rain'){
          const [a,b]=q.sum.split(' + ').map(Number)
          assert.equal(a+b,q.answer)
          assert.ok(a>0&&b>0&&a<=5&&b<=5)
          assert.ok(q.values.includes(q.answer))
        }else if(game==='bubble-popper'){
          assert.deepEqual(q.values.filter(v=>(v<5?0:v<7?1:2)===q.group),[q.answer])
        }else{
          assert.ok(q.target>0&&q.values.length>=q.target&&q.target<=limit)
        }
      }
    })
  }
}
test('mirroring and centre crop match the video in both orientations',()=>{
  for(const [w,h] of [[320,568],[1024,768],[844,390]]){
    const scale=Math.max(w/480,h/360)
    for(const [x,y] of [[0,0],[w/2,h/2],[w,h]]){
      const p=project({x:.5-(x-w/2)/(scale*480),y:.5+(y-h/2)/(scale*360)},w,h,480,360)
      assert.ok(Math.abs(p.x-x)<.001&&Math.abs(p.y-y)<.001)
    }
  }
})

import { scatter } from '../src/camera/placement.ts'
import { pinchState } from '../src/camera/pinch.ts'

test('star paths practise consecutive numbers, twos and fives in order',()=>{
  for (let i=0;i<5;i++){
    for(const level of [3,6]){
      const q=task('star-trails',level,i)
      const values=[...q.values].sort((a,b)=>a-b)
      assert.equal(q.target,values.length)
      const step=level===3?1:[1,1,2,2,5][i]
      for(let j=1;j<values.length;j++)assert.equal(values[j]-values[j-1],step)
      assert.equal(copy('star-trails',q,'zh',false).fact,values.join(' → '))
    }
  }
})

test('moving target envelopes stay apart and inside phone and tablet fields',()=>{
  for(const [width,height] of [[296,163],[320,398],[451,165],[220,180],[560,552],[925,430],[1150,590]]){
    for(let count=1;count<=6;count++)for(let seed=0;seed<100;seed++){
      const slots=scatter(width,height,count,seed%2?180:60,seed,true)
      assert.equal(slots.length,count)
      for(const [i,a] of slots.entries()){
        const radius=a.diameter/2
        assert.ok(radius>=22)
        assert.ok(a.x-a.dx>=radius&&a.x+a.dx<=width-radius)
        assert.ok(a.y-a.dy>=radius&&a.y+a.dy<=height-radius)
        for(const b of slots.slice(0,i)) {
          assert.ok(Math.abs(a.x-b.x)>=a.diameter+a.dx+b.dx+3.99||
            Math.abs(a.y-b.y)>=a.diameter+a.dy+b.dy+3.99)
        }
      }
    }
  }
})

test('positions are stable within a round and change with the seed',()=>{
  const round=seed=>scatter(900,480,4,120,seed,true)
  assert.deepEqual(round(85),round(85))
  assert.notDeepEqual(round(85),round(91))
})

test('pinch scales with palm size and resists small opening movements',()=>{
  for(const scale of [.1,.18,.32]){
    const points=[]
    points[0]={x:.5,y:.8}
    points[9]={x:.5,y:.8-scale*4/3}
    points[8]={x:.4,y:.4}
    const closed=(gap,holding)=>{
      points[4]={x:.4+scale*gap,y:.4}
      return pinchState(points,480,360,40,holding).closed
    }
    assert.equal(closed(.22,false),true)
    assert.equal(closed(.40,false),false)
    assert.equal(closed(.40,true),true)
    assert.equal(closed(.57,true),false)
  }
  assert.equal(pinchState([],480,360,40,true).closed,false)
})
