type Point={x:number,y:number}

// Compare the finger gap to the visible palm. The two thresholds keep a
// small tremor from repeatedly grabbing and dropping the same item.
export function pinchState(points:Point[], width:number,height:number, sensitivity:number, closed:boolean) {
  const gap=(a:number,b:number)=>Math.hypot((points[a].x-points[b].x)*width,(points[a].y-points[b].y)*height)
  if(!points[4]||!points[8]) return {closed:false,amount:0}
  const palm=points[0]&&points[9]?gap(0,9):0
  const scale=palm?Math.max(.085,Math.min(.36,palm/width)):.19
  const threshold=width*scale*sensitivity/120
  const ratio=gap(4,8)/threshold
  return {closed:ratio<(closed?1.45:1),amount:Math.max(0,Math.min(1,(2.5-ratio)/1.5))}
}
