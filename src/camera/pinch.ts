type Point={x:number,y:number}

// Compare the finger gap to the visible palm. The two thresholds keep a
// small tremor from repeatedly grabbing and dropping the same item.
export function pinchState(points:Point[], width:number,height:number, sensitivity:number, closed:boolean) {
  const gap=(a:number,b:number)=>Math.hypot((points[a].x-points[b].x)*width,(points[a].y-points[b].y)*height)
  if(!points[4]||!points[8]) return {closed:false,amount:0}
  // Near the lower edge the wrist can be cropped. The knuckles give
  // a second scale reference without drawing any extra markers.
  const length=points[0]&&points[9]?gap(0,9):0
  const breadth=points[5]&&points[17]?gap(5,17):0
  const palm=Math.max(length,breadth)
  const scale=palm?Math.max(.085,Math.min(.36,palm/width)):.19
  const threshold=width*scale*sensitivity/120
  const ratio=gap(4,8)/threshold
  return {closed:ratio<(closed?1.45:1),amount:Math.max(0,Math.min(1,(2.5-ratio)/1.5))}
}

// One down edge per deliberate pinch. Both edges require sustained evidence,
// never a timeout, a missing frame or a single misread thumb.
export class PinchLatch {
  closed=false
  private rearming=false
  private since=-1
  private frames=0
  private last=-1

  interrupt(){
    this.frames=0
    this.since=-1
  }

  reset(){
    // A hand returning from a tracking loss must open before another grab.
    this.rearming ||= this.closed
    this.closed=false
    this.interrupt()
    this.last=-1
  }

  sample(now:number,closed:boolean){
    if(now-this.last>350) this.interrupt()
    this.last=now
    if(closed===(this.closed||this.rearming)){
      this.interrupt()
      return
    }
    if(this.since<0) this.since=now
    this.frames++
    if(this.frames<(closed?2:3)||now-this.since<(closed?40:135)) return
    if(this.rearming){
      this.rearming=false
      this.interrupt()
      return
    }
    this.closed=closed
    this.interrupt()
    return closed?'grab':'release'
  }
}

// A small comfortable movement maps to the last part of the screen. Keep
// central pointing 1:1 and avoid jumps when a finger crosses the boundary.
export function reachY(y:number,h:number,high:number,low:number) {
  const calibrated=(high!==0||low!==480)&&low-high>40
  const ratio=calibrated?(y-high)/(low-high):y/h
  const mapped=!calibrated&&ratio>.5 ? .5+(ratio-.5)*1.45 : ratio
  return Math.max(10,Math.min(h-10,mapped*h))
}
