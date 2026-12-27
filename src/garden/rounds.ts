export type Activity = 'count' | 'add' | 'subtract'
export type Range = 3 | 6
export const rounds = 5

export function makeRounds(mode: Activity, limit: Range) {
  const targets = mode === 'count'
    ? limit === 3 ? [2, 1, 3, 2, 3] : [3, 2, 4, 5, 6]
    : mode === 'add'
      ? limit === 3 ? [2, 3, 2, 3, 3] : [3, 4, 2, 5, 6]
      : limit === 3 ? [1, 2, 1, 2, 1] : [2, 1, 3, 5, 4]

  return targets.map((target, i) => {
    const addend = 1 + Math.floor(Math.random() * (target - 1))
    const difference = 1 + Math.floor(Math.random() * (limit - target))
    const expression = mode === 'add' ? `${addend} + ${target-addend}`
      : mode === 'subtract' ? `${target+difference} − ${difference}` : String(target)
    return { target, expression, id: i }
  })
}

export const labels = {
  en: {
    title:'Bunny Garden', count:'Counting', add:'Addition', subtract:'Subtraction', games:'Choose a game',
    original:'More camera games', settings:'Settings', close:'Close', sound:'Sound', calm:'Reduce motion',
    contrast:'High contrast', range:'Number range', language:'Language', start:'Start over',
    tap:'Tap the carrots to pick them', point:'Hold your finger over a carrot', more:'Pick a few more', less:'Put some back',
    next:'Next round', again:'Play again', check:'Check', undo:'Undo', hand:'Hand tracking', listen:'Hear the question',
    carrot:'carrot', picked:'picked', stars:'stars', right:'Great work!', finish:'All five stars!',
    camera:'Play with your hand', cameraInfo:'Allow the camera, then point at a carrot and hold still to pick it. Video stays on this device.',
    enable:'Start camera', wait:'Starting camera…', error:'Camera unavailable. You can still tap to play.', stop:'Stop camera',
    prefix:'Pick ',one:' carrot!',many:' carrots!',voice:'Count aloud',empty:'Empty basket',
  },
  zh: {
    title:'小兔菜園', count:'數一數', add:'加法', subtract:'減法', games:'選擇遊戲',
    original:'更多鏡頭遊戲', settings:'設定', close:'關閉', sound:'音效', calm:'減少動態效果',
    contrast:'高對比', range:'數字範圍', language:'語言', start:'重新開始',
    tap:'點一下就可以拔蘿蔔', point:'用手指指著蘿蔔，停一停', more:'再拔多一點', less:'放回一些蘿蔔',
    next:'下一題', again:'再玩一次', check:'檢查', undo:'放回', hand:'手勢追蹤', listen:'聆聽題目',
    carrot:'蘿蔔', picked:'已拔', stars:'星星', right:'做得好！', finish:'集齊五顆星！',
    camera:'用手指來玩', cameraInfo:'允許使用鏡頭後，用手指指著蘿蔔，停一停就可以拔起來。影像只在這部裝置處理。',
    enable:'開啟鏡頭', wait:'鏡頭啟動中…', error:'未能使用鏡頭，可以繼續點按遊玩。', stop:'關閉鏡頭',
    prefix:'拔 ',one:' 條蘿蔔！',many:' 條蘿蔔！',voice:'讀出數字',empty:'空籃子',
  },
}

export type Language = keyof typeof labels
export type Preferences = {lang: Language, limit: Range, sound: boolean, voice: boolean, calm: boolean, contrast: boolean, simple: boolean}
export const storageKey = 'math-buddy-garden-v1'
export function preferences(): Preferences {
  const defaults: Preferences = {lang:'en', limit:6, sound:true, voice:false, calm:false, contrast:false, simple:false}
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    // Keep the original camera catalogue's mute setting on the first visit.
    if (typeof value.sound !== 'boolean') {
      const classic = JSON.parse(localStorage.getItem('sen-apple-catcher-storage') ?? '{}')
      if (classic?.state?.quietMode === true) defaults.sound = false
    }
    if (value.lang === 'zh') defaults.lang = 'zh'
    if (value.limit === 3) defaults.limit = 3
    for (const key of ['sound','voice','calm','contrast','simple'] as const) {
      if (typeof value[key] === 'boolean') defaults[key] = value[key]
    }
  } catch { /* A private browser may block storage. */ }
  return defaults
}
