'use client'

import { SplineScene } from "./ui/splite";
import { Card } from "./ui/card"
import { Spotlight } from "./ui/spotlight"
 
export function SplineSceneBasic() {
  return (
    <Card className="w-full h-[500px] bg-black/[0.96] relative overflow-hidden border-none rounded-none">
      <Spotlight
        className="-top-40 left-0 md:left-60 md:-top-20"
        fill="white"
      />
      
      <div className="flex h-full flex-col md:flex-row">
        {/* Left content */}
        <div className="flex-1 p-8 relative z-10 flex flex-col justify-center">
          <h1 className="text-4xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 tracking-tighter">
            INTEGRATED <span className="text-primary">AI</span>
          </h1>
          <p className="mt-4 text-neutral-300 max-w-lg text-lg">
            Bring your AI learning to life with beautiful 3D scenes. Create immersive experiences 
            that capture attention and enhance your technical skills.
          </p>
          <div className="mt-8 flex gap-4">
            <button className="px-8 py-3 bg-primary text-background font-black rounded-full hover:shadow-[0_0_20px_rgba(0,242,255,0.6)] transition-all active:scale-95">
              GET STARTED
            </button>
          </div>
        </div>

        {/* Right content */}
        <div className="flex-1 relative h-[300px] md:h-full">
          <SplineScene 
            scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
            className="w-full h-full"
          />
        </div>
      </div>
    </Card>
  )
}
