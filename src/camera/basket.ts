type Bounds={left:number,top:number,right:number,bottom:number}

// Test the position of the hand or finger, independent of pointer capture,
// animation and any artwork covering the basket rim.
export function inBasket(bin:Bounds|undefined,x:number,y:number){
  return !!bin && x>=bin.left-16 && x<=bin.right+16 && y>=bin.top-22 && y<=bin.bottom+14
}
