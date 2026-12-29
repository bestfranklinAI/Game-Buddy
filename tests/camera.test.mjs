import assert from 'node:assert/strict'
import test from 'node:test'
import { task,copy,games,project,traceProgress } from '../src/camera/tasks.ts'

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
        if(q.model){
          assert.ok(q.values.includes(q.answer))
        }else if(game==='air-tracer'){
          assert.deepEqual(q.path[0],q.path.at(-1))
          assert.ok(q.path.every(([x,y])=>x>0&&x<100&&y>0&&y<100))
          assert.equal(q.path.length,q.target)
        }else if(game==='arithmetic-rain'){
          const [a,b]=q.sum.split(' + ').map(Number)
          assert.equal(a+b,q.answer)
          assert.ok(a>0&&b>0&&a<=(limit===3?2:9)&&b<=(limit===3?2:8))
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
      const step=level===3?1:[2,3,2,4,5][i]
      for(let j=1;j<values.length;j++)assert.equal(values[j]-values[j-1],step)
      assert.equal(copy('star-trails',q,'zh',false).fact,values.join(' → '))
    }
  }
})

test('moving target envelopes stay apart and inside phone and tablet fields',()=>{
  for(const [width,height] of [[296,163],[320,398],[451,165],[220,180],[560,552],[925,430],[1150,590]]){
    for(let count=1;count<=8;count++)for(let seed=0;seed<100;seed++){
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

import { PinchLatch,reachY } from '../src/camera/pinch.ts'
import { beeMove,solved,total } from '../src/camera/tasks.ts'
import { levelAt } from '../src/garden/rounds.ts'

test('no action on a long hover, no release on noise or a dropped frame',()=>{
  const latch=new PinchLatch()
  for(let i=0;i<60;i++)assert.equal(latch.sample(70*i,false),undefined)
  assert.equal(latch.sample(4200,true),undefined)
  assert.equal(latch.sample(4270,true),'grab')
  assert.equal(latch.sample(4340,false),undefined)
  assert.equal(latch.sample(4410,false),undefined)
  assert.equal(latch.sample(4480,true),undefined)
  latch.interrupt()
  assert.ok(latch.closed)
  assert.equal(latch.sample(4700,false),undefined)
  assert.equal(latch.sample(4760,false),undefined)
  assert.equal(latch.sample(4840,false),'release')
  assert.equal(latch.sample(4910,false),undefined)
  latch.reset()
  assert.ok(!latch.closed)
})

test('phone reach stays continuous and uses the configured calibration',()=>{
  for(const height of [320,568,844,1024]){
    assert.equal(reachY(height*.5,height,0,480),height*.5)
    assert.ok(reachY(height*.83,height,0,480)>height*.94)
    assert.equal(reachY(160,height,100,220),height/2)
    for(let y=1;y<=height;y++){
      const delta=reachY(y,height,0,480)-reachY(y-1,height,0,480)
      assert.ok(delta>=0&&delta<1.46)
    }
  }
})

test('progressive practice reaches challenge, fixed levels remain stable',()=>{
  assert.deepEqual([0,1,2,3,4].map(i=>levelAt('grow',i,5)),[1,1,2,2,3])
  for(let i=0;i<5;i++)assert.deepEqual(['gentle','standard','challenge'].map(d=>levelAt(d,i,5)),[1,2,3])
})

test('a bee can reach every flower, coins can pay each price and mirror choices have a match',()=>{
  for(let i=0;i<20;i++)for(const level of [1,2,3]){
    const gen=game=>task(game,level===1?3:6,i,level===3)
    const q=gen('bee-pilot')
    let cell=q.values[0]
    assert.notEqual(cell,q.answer)
    for(let move=0;move<7&&cell!==q.answer;move++){
      const dx=q.answer%q.group-cell%q.group
      cell=beeMove(cell,q.group,dx>0?1:dx<0?3:q.answer>cell?2:0)
    }
    assert.ok(solved('bee-pilot',q,[cell]))
    const market=gen('moon-shop')
    const coins=[]
    while(total(coins)<market.answer){
      const coin=Math.max(...market.values.filter(n=>n<=market.answer-total(coins)))
      assert.ok(coin>0)
      coins.push(coin)
    }
    assert.ok(solved('moon-shop',market,coins))
    const mirror=gen('mirror-wings')
    assert.ok(mirror.values.includes(mirror.answer))
    assert.ok(mirror.model.spots.every(v=>v>=0&&v<mirror.model.slots))
  }
})

test('keeping fingers together through lost tracking cannot grab a second item',()=>{
  const latch=new PinchLatch()
  latch.sample(0,true)
  assert.equal(latch.sample(70,true),'grab')
  latch.reset()
  latch.reset()
  for(let t=700;t<1300;t+=70)assert.equal(latch.sample(t,true),undefined)
  for(let t=1300;t<1600;t+=70)assert.equal(latch.sample(t,false),undefined)
  latch.sample(1600,true)
  assert.equal(latch.sample(1670,true),'grab')
})

test('cropped wrists and slow inference still allow a deliberate pinch',()=>{
  const points=[]
  points[4]={x:.46,y:.82}
  points[8]={x:.50,y:.82}
  points[5]={x:.40,y:.91}
  points[17]={x:.60,y:.91}
  points[9]=points[0]={x:.5,y:1}
  assert.ok(pinchState(points,480,360,40,false).closed)
  const latch=new PinchLatch()
  latch.sample(0,true)
  assert.equal(latch.sample(240,true),'grab')
  latch.sample(480,false)
  latch.sample(720,false)
  assert.equal(latch.sample(960,false),'release')
})

test('the first apples use both halves of a long play field',()=>{
  for(let i=0;i<100;i++){
    for(const [w,h,axis] of [[840,310,'x'],[330,710,'y']]){
      const first=scatter(w,h,8,100,i,true).slice(0,3)
      const mid=Math.max(w,h)/2
      assert.ok(first.some(p=>p[axis]<mid)&&first.some(p=>p[axis]>mid))
    }
  }
})

test('Air Tracer counts completed edges and returns to the start without another number',()=>{
  for(const [level,round,sides] of [[3,0,3],[3,1,4],[3,2,4],[6,0,5],[6,1,6],[6,2,0]]){
    const q=task('air-tracer',level,round)
    for(const lang of ['en','zh','ur']){
      const states=Array.from({length:q.target+1},(_,n)=>traceProgress(q,n,lang))
      assert.ok(states[0].starting)
      assert.equal(states[1].drawn,0)
      assert.ok(states.at(-2).closing)
      assert.doesNotMatch(states.at(-2).label,/\d/)
      assert.equal(states.at(-1).drawn,sides)
      assert.deepEqual(states.map(s=>s.drawn),states.map((_,i)=>sides?Math.max(0,i-1):0))
      if(!sides)assert.ok(states.every(s=>s.curve&&!/\d/.test(s.instruction)))
    }
    assert.match(copy('air-tracer',q,'en',false).fact,new RegExp(' '+sides+' '))
  }
})
