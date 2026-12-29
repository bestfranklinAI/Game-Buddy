import type p5 from 'p5'
import type { NormalizedLandmarkList } from '@mediapipe/hands'
import { useStore } from '../../store/useStore'
import { trackHand } from '../../utils/handTracker'
import type { HandData } from './types'

/** Draw the mirrored camera and map the landmarks using the same crop. */
export class VisionEngine {
  private video = document.createElement('video')
  private points: NormalizedLandmarkList = []
  private smooth?: { x: number, y: number }
  private release?: () => void

  start(ready: () => void) {
    const { setLoadingStage, setLoadingProgress, setLoadingError } = useStore.getState()
    setLoadingStage('camera')
    setLoadingProgress(10)
    this.video.muted = true
    this.video.playsInline = true
    let started = false
    this.release = trackHand(this.video, points => {
      this.points = points
      if (!started) {
        started = true
        ready()
      }
    }, () => {
      this.points = []
      setLoadingError('Camera unavailable. Check permissions or return to Game Buddy.')
    }, () => {
      setLoadingStage('model')
      setLoadingProgress(50)
    })
  }

  stop() {
    this.release?.()
    this.points = []
  }

  draw(p: p5, pinch: boolean): HandData {
    const inactive = { x: 0, y: 0, active: false }
    const { videoWidth, videoHeight } = this.video
    if (!videoWidth || !videoHeight || this.video.readyState < 2) return inactive
    const fit = useStore.getState().displayConfig.videoFit
    const scale = (fit === 'cover' ? Math.max : Math.min)(p.width/videoWidth, p.height/videoHeight)
    const w = videoWidth*scale, h = videoHeight*scale
    const left = (p.width-w)/2, top = (p.height-h)/2
    const ctx = p.drawingContext as CanvasRenderingContext2D
    ctx.save()
    ctx.translate(p.width,0)
    ctx.scale(-1,1)
    ctx.drawImage(this.video,left,top,w,h)
    ctx.restore()
    const tip = this.points[8], thumb = this.points[4]
    if (!tip || !thumb) {
      this.smooth = undefined
      return inactive
    }
    const x = left + (1-tip.x)*w
    const y = top + tip.y*h
    this.smooth = this.smooth ? {x:p.lerp(this.smooth.x,x,.45), y:p.lerp(this.smooth.y,y,.45)} : {x,y}
    const hand: HandData = { ...this.smooth, active:true }
    if (pinch) {
      hand.thumbX = left + (1-thumb.x)*w
      hand.thumbY = top + thumb.y*h
      // Preserve the existing sensitivity scale, calibrated at 640 by 480.
      hand.distance = Math.hypot((tip.x-thumb.x)*640,(tip.y-thumb.y)*480)
    }
    return hand
  }
}
