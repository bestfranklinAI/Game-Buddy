import { useEffect, useRef } from 'react'
import p5 from 'p5'
import { speechEngine } from '../../utils/speech'

export function Bridge({ sketch }: { sketch: (p:p5) => () => void }) {
  const container = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let release: (() => void) | undefined
    const instance = new p5(p => { release = sketch(p) },container.current!)
    return () => {
      release?.()
      speechEngine.stop()
      instance.remove()
    }
  },[sketch])

  return <div ref={container} className="w-full h-full flex items-center justify-center overflow-hidden bg-black touch-none" aria-label="Game Canvas" />
}
