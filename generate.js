// Sample one whole trajectory per move. Replay and scrubbing reuse the same sample.
function generateClip(action,seed){
  let state=seed>>>0
  const random=()=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0
    return (state+.5)/4294967296
  }
  const [mean,...basis]=motionModels[action]
  const clip=Float32Array.from(mean)
  for(const axis of basis){
    const z=Math.sqrt(-2*Math.log(random()))*Math.cos(2*Math.PI*random())
    const weight=Math.max(-1.6,Math.min(1.6,z))
    for(let i=0;i<clip.length;i++)clip[i]+=weight*axis[i]
  }
  return clip
}

function generatedPose(clip,u,x){
  const f=Math.max(0,Math.min(32,u*32)), i=Math.min(31,Math.floor(f))
  const value=k=>clip[i*11+k]*(1-f+i)+clip[(i+1)*11+k]*(f-i)
  const hip=[x,244+value(0)], shoulder=[x+value(1),hip[1]-52+value(2)]
  const legs=[],arms=[]
  for(const j of [3,7]){
    const knee=bone(hip,value(j),39), elbow=bone(shoulder,value(j+2),30)
    legs.push([hip,knee,bone(knee,value(j+1),39)])
    arms.push([shoulder,elbow,bone(elbow,value(j+3),27)])
  }
  // Rigid vertical correction preserves limb lengths after PCA reconstruction.
  const sink=Math.max(0,legs[0][2][1]-320,legs[1][2][1]-320)
  if(sink){
    hip[1]-=sink
    shoulder[1]-=sink
    for(const limb of [...legs,...arms]){
      limb[1][1]-=sink
      limb[2][1]-=sink
    }
  }
  return {hip,shoulder,legs,arms}
}
