import type { Hands, NormalizedLandmarkList } from '@mediapipe/hands'

const modelRoot = import.meta.env.BASE_URL + 'hand-model/'
type HandWindow = Window & { Hands?: typeof Hands }

async function loadHands() {
  if (!(window as HandWindow).Hands) {
    await new Promise<void>((resolve,reject) => {
      const script = document.createElement('script')
      script.src = modelRoot + 'hands.js'
      script.onload = () => resolve()
      script.onerror = reject
      document.head.appendChild(script)
    })
  }
  const Tracker = (window as HandWindow).Hands
  if (!Tracker) throw new Error('Model unavailable')
  return new Tracker({ locateFile: path => modelRoot + path })
}

// Only one inference runs at once. Release pending camera requests even if
// the student leaves before the permission prompt or model download finishes.
export function trackHand(
  view: HTMLVideoElement,
  report: (points: NormalizedLandmarkList) => void,
  onError: () => void,
  onCameraReady?: () => void,
) {
  let stream: MediaStream | undefined
  let tracker: Hands | undefined
  let timer = 0, stopped = false
  const deadline = window.setTimeout(fail, 25000)

  function release() {
    if (stopped) return
    stopped = true
    clearTimeout(timer)
    clearTimeout(deadline)
    stream?.getTracks().forEach(track => track.stop())
    view.srcObject = null
    void tracker?.close().catch(() => {})
  }
  function fail() {
    if (stopped) return
    release()
    onError()
  }
  async function frame() {
    if (stopped || !tracker) return
    const start = performance.now()
    try {
      await tracker.send({image:view})
      if (!stopped) timer = window.setTimeout(frame,Math.max(12,70-(performance.now()-start)))
    } catch { fail() }
  }
  async function start() {
    const feed = await navigator.mediaDevices.getUserMedia({
      video:{ facingMode:'user', width:{ideal:480}, height:{ideal:360}, frameRate:{ideal:20} },
      audio:false,
    })
    if (stopped) return feed.getTracks().forEach(track => track.stop())
    stream = feed
    feed.getVideoTracks()[0].onended = fail
    view.srcObject = feed
    await view.play()
    if (stopped) return
    onCameraReady?.()
    const model = await loadHands()
    if (stopped) return model.close()
    tracker = model
    model.setOptions({modelComplexity:0, maxNumHands:1, minTrackingConfidence:.55, minDetectionConfidence:.55})
    model.onResults(result => {
      if (stopped) return
      clearTimeout(deadline)
      report(result.multiHandLandmarks?.[0] ?? [])
    })
    await frame()
  }
  void start().catch(fail)
  return release
}
