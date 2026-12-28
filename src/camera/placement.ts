// A round keeps its seed across catches and screen rotations. Every target
// has its own movement envelope, including slots reserved for later apples.
export function scatter(width:number,height:number,count:number,requested:number,seed:number,moving:boolean) {
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  if(!width||!height||!count) return []
  let cols=1, capacity=0
  for(let n=1;n<=count;n++){
    const room=Math.min(width/n,height/Math.ceil(count/n))
    if(room>capacity){capacity=room;cols=n}
  }
  const rows=Math.ceil(count/cols)
  const diameter=Math.floor(Math.min(requested,Math.max(44,capacity*.78),capacity-4))
  const gap=Math.min(16,Math.max(4,capacity-diameter))
  const slots=[]
  for(let row=0;row<rows;row++){
    const across=Math.floor(count/rows)+Number(row<count%rows)
    const w=width/across, h=height/rows
    for(let col=0;col<across;col++){
      const freeX=Math.max(0,(w-diameter-gap)/2)
      const freeY=Math.max(0,(h-diameter-gap)/2)
      const dx=moving?Math.min(freeX*.4,diameter*.16):0
      const dy=moving?Math.min(freeY*.75,diameter*1.2):0
      const x=w*(col+.5)+(random()*2-1)*(freeX-dx)
      const y=h*(row+.5)+(random()*2-1)*(freeY-dy)
      slots.push({x,y,dx,dy,diameter,phase:random()})
    }
  }
  for(let i=count-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[slots[i],slots[j]]=[slots[j],slots[i]]
  }
  // Apple Catcher reveals three at a time. Keep the random starting point
  // and spread the first group across the field, leaving later slots random.
  if(moving&&count>3){
    for(let i=1;i<3;i++){
      let best=i, separation=0
      for(let j=i;j<count;j++){
        let nearest=Infinity
        for(let k=0;k<i;k++){
          nearest=Math.min(nearest,Math.hypot(slots[j].x-slots[k].x,slots[j].y-slots[k].y))
        }
        if(nearest>separation){best=j;separation=nearest}
      }
      ;[slots[i],slots[best]]=[slots[best],slots[i]]
    }
  }
  return slots
}
