// Convert the timeline into stage-space constraints. No previous-frame state:
// seeking directly to a frame produces the same foot anchors as playback.
function performancePose(moves,t,H,S,arms,legs){
  const index=Math.min(Math.floor(t),moves.length-1), move=moves[index], u=t-index
  const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
  const window=(a,b,c,d)=>smooth((u-a)/(b-a))*smooth((d-u)/(d-c))
  const active=window(0,.2,.8,1)
  const length=m=>m==='walk'?108:m==='run'?210:0
  const total=moves.reduce((n,m)=>n+length(m),0)
  const scale=Math.min(1,280/Math.max(1,total))
  const start=scale*(moves.slice(0,index).reduce((n,m)=>n+length(m),0)-total/2)
  const distance=length(move)*scale, run=move==='run'
  const steps=distance?1+Math.max(1,Math.round(distance/(run?42:36))):0
  const progress=u*steps, step=Math.min(Math.floor(progress),steps-1), f=progress-step
  const side=step%2===0?1:-1, cycle=Math.sin(Math.PI*f)**2
  // Start with both feet at the first mark and close the trailing foot at the last.
  const stride=steps?distance/(steps-1):0
  const advance=step===0?f*f/2:step===steps-1?step-(1-f)**2/2:step-.5+f
  const z=start+stride*advance
  const jump=move==='jump', kick=move==='kick', punch=move==='punch'
  const wind=window(.02,.22,.24,.41), recovery=window(.61,.77,.8,1)
  const hit=window(.26,.49,.53,.81)
  const air=jump?window(.2,.49,.51,.8):0
  const stagger=6
  let height=76.5+1.1*Math.sin(4*t), shift=0
  let lean=S[2]-H[2], twist=0
  const feet=[[-15,1,z-stagger],[15,1,z+stagger]]
  if(steps){
    // Swing one foot between two world anchors. The other stays planted.
    for(let j=0;j<2;j++){
      const sign=j?1:-1
      const from=Math.max(0,step-1), to=Math.min(steps-1,step+1)
      const swing=side===sign
      const anchor=swing?from+(to-from)*smooth(f):step
      const lift=Math.max(0,legs[j][2][1])
      feet[j][2]=start+anchor*stride+sign*stagger
      if(swing)feet[j][1]+=cycle*((run?21:8)+lift*.32)
    }
    shift=-side*cycle*(run?2:4)
    height+=active*((run?-6:-2)+cycle*(run?5:2))
    lean+=active*(run?12:4)
    twist=side*Math.cos(Math.PI*f)*active*.28
  }else if(jump){
    const takeoff=window(0,.15,.16,.35), landing=window(.65,.83,.84,1)
    const lift=air*Math.max(0,Math.min(95,H[1]-76))
    height+=lift-18*(takeoff+landing)-air*5
    lean+=11*(takeoff+landing)
    for(const foot of feet){foot[1]+=lift+air*10;foot[2]-=air*9}
  }else if(move==='duck'){
    height-=Math.max(0,76-H[1])
  }else if(kick){
    const chamber=window(.07,.32,.65,.95)
    shift=-13*active
    height-=5*(wind+recovery)
    feet[1][1]+=chamber*41+hit*(30+.35*(legs[1][2][1]-70))
    feet[1][2]+=chamber*22+hit*41
    twist=.31*hit-.15*wind
  }else if(punch){
    height-=6*wind+4*hit
    twist=.32*wind-.52*hit
    shift=4*hit-3*wind
    lean-=10*wind
  }
  // Keep a natural resting arm at clip boundaries. Blend guard in only for combat.
  for(let j=0;j<2;j++){
    const sign=j?1:-1
    const [a,b,d]=arms[j]
    const mix=(x,y,w)=>x+(y-x)*w
    const guard=punch||kick||move==='duck'
    const prepare=guard?window(0,.24,.75,1):0
    const weight=move==='duck'?0:guard?hit:active
    const swing=steps?sign*side*Math.cos(Math.PI*f):0
    const original=b.slice()
    for(const [target,lower] of [[b,false],[d,true]]){
      const parent=lower?b:a
      const reach=lower?23:26
      const rest=[sign*(lower?1:6),-reach,lower?5:-1]
      const block=lower?[-sign*8,17,17]:[sign*6,-19,13]
      const base=rest.map((v,k)=>mix(v,block[k],prepare))
      const desired=[]
      for(let k=0;k<3;k++){
        let drive=target[k]-(lower?original:a)[k]
        if(steps){
          const angle=(run?.9:.53)*swing+(lower?(run?1.25:.52):-.18)
          const gait=[sign*3,-reach*Math.cos(angle),reach*Math.sin(angle)]
          drive=.8*gait[k]+.2*drive
        }
        desired.push(drive)
      }
      // Interpolate flexion angles so raising a bent arm never collapses the forearm.
      const angle=v=>Math.atan2(v[2],-v[1])
      const baseAngle=mix(angle(rest),angle(block),prepare)
      let goal=angle(desired)
      if(move==='wave'&&sign===1&&goal<-1.5)goal+=2*Math.PI
      const arc=mix(baseAngle,goal,weight)
      const radius=mix(reach,Math.hypot(desired[1],desired[2]),weight)
      target[0]=parent[0]+mix(base[0],desired[0],weight)
      target[1]=parent[1]-radius*Math.cos(arc)
      target[2]=parent[2]+radius*Math.sin(arc)
    }
  }
  return {action:move,root:[shift,height,z],feet,twist,lean,travel:z,air,
    grip: .18+active*(punch||kick?.82:move==='wave'?-.18:run?.54:.12)}
}
