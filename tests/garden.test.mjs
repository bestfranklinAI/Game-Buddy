import assert from 'node:assert/strict'
import test from 'node:test'
import { makeRounds, rounds, preferences, labels } from '../src/garden/rounds.ts'

for (const limit of [3, 6]) {
  for (const activity of ['count', 'add', 'subtract']) {
    test(`${activity} within ${limit} — every question is solvable`, () => {
      for (let run = 0; run < 100; run++) {
        const questions = makeRounds(activity, limit)
        assert.equal(questions.length, rounds)
        for (const { expression, target } of questions) {
          assert.ok(Number.isInteger(target) && target >= 1 && target <= limit)
          if (activity === 'count') {
            assert.equal(expression, String(target))
            continue
          }
          const [a, b] = expression.split(activity === 'add' ? ' + ' : ' − ').map(Number)
          assert.ok(a > 0 && b > 0 && a <= limit && b <= limit)
          assert.equal(activity === 'add' ? a+b : a-b, target)
        }
      }
    })
  }
}

test('the first counting prompt is predictable', () => {
  assert.equal(makeRounds('count', 6)[0].target, 3)
})

test('a browser without storage can play', () => {
  assert.equal(preferences().limit, 6)
})

test('both garden languages have all the same cues', () => {
  assert.deepEqual(Object.keys(labels.zh).sort(), Object.keys(labels.en).sort())
})

import { puzzles, words, describe, timeLabel } from '../src/garden/activities.ts'

for (const limit of [3,6]) {
  for (const game of ['shapes','patterns','compare','fractions','time']) {
    test(`${game} at level ${limit} has one valid solution per round`, () => {
      for (let run=0;run<75;run++) {
        const qs=puzzles(game,limit)
        assert.equal(qs.length,rounds)
        for (const q of qs) {
          const {answer,options,sequence,period,parts}=q
          assert.equal(options.length,new Set(options).size)
          for (const language of ['en','zh']) {
            const {prompt,clue,fact}=describe(game,q,language)
            for (const text of [prompt,clue,fact]) assert.ok(text && !text.includes('undefined'))
          }
          if(game==='fractions'){
            assert.ok(answer>0 && answer<parts)
            assert.equal(options.length,parts)
            continue
          }
          assert.ok(options.includes(answer))
          if(game==='compare') {
            assert.ok(options.every(n=>n>=1 && n<=limit))
            assert.equal(answer,q.less?Math.min(...options):Math.max(...options))
          } else if(game==='time') {
            const h=Math.floor(answer/60)||12
            assert.equal(timeLabel(answer),h+':'+String(answer%60).padStart(2,'0'))
            assert.equal(options.length,new Set(options.map(timeLabel)).size)
            if(limit===3)assert.ok(options.every(n=>n%60===0))
          } else {
            assert.ok(options.every(n=>words.en.shapesList[n]))
            if(game==='patterns') {
              assert.ok(sequence.every(shape => options.includes(shape)))
              for(const lang of ['en','zh']) {
                assert.ok(describe(game,q,lang).fact.includes(words[lang].shapesList[answer]))
              }
              assert.deepEqual(sequence.slice(0,period),[...sequence.slice(period),answer])
            }
          }
        }
      }
    })
  }
}
test('English and Chinese include the same activity labels',()=>{
  assert.deepEqual(Object.keys(words.zh).sort(),Object.keys(words.en).sort())
  assert.equal(words.zh.clue.length,words.en.shapesList.length)
})

test('simple home and comfort settings persist, including the original mute preference', t => {
  const saved = new Map()
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: {getItem: key => saved.get(key) ?? null},
  })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  saved.set('sen-apple-catcher-storage', JSON.stringify({state:{quietMode:true}}))
  assert.equal(preferences().sound, false)
  const prefs = {difficulty:'gentle',autoNext:false,lang:'zh',limit:3,sound:true,voice:false,calm:true,contrast:true,simple:true}
  saved.set('math-buddy-garden-v1', JSON.stringify(prefs))
  assert.deepEqual(preferences(), prefs)
})
