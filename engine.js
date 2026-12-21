// Local Three.js backend. No network loaders or animation loop of its own.
function createStage(T, onLoss) {
  const renderer = new T.WebGLRenderer({antialias:true, powerPreference:'low-power'})
  renderer.setSize(800,400,false)
  renderer.domElement.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    onLoss()
  })
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(29,2,5,3400)
  const environment=createEnvironment(T,scene)
  let lite=false
  const key=new T.DirectionalLight(0xffe5c0,2.05)
  key.position.set(-195,335,180)
  key.target.position.set(0,75,0)
  Object.assign(key.shadow.camera,{left:-210,right:210,top:210,bottom:-210,near:10,far:900})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(512,512)
  key.shadow.normalBias=.6
  key.shadow.bias=-.00025
  key.castShadow=true
  const fill=new T.HemisphereLight(0xe3edff,0xdca2b2,1.55)
  const rim=new T.DirectionalLight(0xff9c54,2.2)
  rim.position.set(150,120,-250)
  scene.add(key,key.target,fill,rim)
  const background=new T.CanvasTexture(dusk)
  background.colorSpace=T.SRGBColorSpace
  background.generateMipmaps=false
  background.minFilter=T.LinearFilter
  scene.background=background
  // Soft halos use a single generated radial texture. Depth testing hides them behind objects.
  const spriteCanvas=document.createElement('canvas')
  spriteCanvas.width=spriteCanvas.height=128
  const ctx=spriteCanvas.getContext('2d')
  glow(ctx,64,64,64,'#ffffff75')
  glow(ctx,64,64,27,'#ffffffda')
  const halo=new T.SpriteMaterial({map:new T.CanvasTexture(spriteCanvas),color:0xff9638,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})
  const lanterns=Array.from({length:12},()=>{
    const sprite=new T.Sprite(halo)
    sprite.scale.set(146,146,1)
    scene.add(sprite)
    return sprite
  })
  let lamps=0
  const shade=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({
    color:0x0e0c1a,transparent:true,opacity:.42,depthWrite:false}))
  shade.rotation.x=-Math.PI/2
  shade.position.y=-4.8
  shade.scale.set(46,34,1)
  scene.add(shade)
  const color=new T.Color()
  // Static geometry is uploaded once per layout. Reuse actor buffers across poses.
  function batch(lit,capacity){
    const geom=new T.BufferGeometry()
    const attrs={}
    for(const name of ['position','normal','color']){
      attrs[name]=new T.BufferAttribute(new Float32Array(capacity*3),3)
      attrs[name].setUsage(T.DynamicDrawUsage)
      geom.setAttribute(name,attrs[name])
    }
    const Material=lit?T.MeshLambertMaterial:T.MeshBasicMaterial
    const mesh=new T.Mesh(geom,new Material({side:T.DoubleSide,vertexColors:true}))
    mesh.frustumCulled=false
    mesh.castShadow=mesh.receiveShadow=lit
    scene.add(mesh)
    let n=0
    return {
      reset(){n=0},
      push(points,hex){
        color.setHex(hex)
        for(let j=2;j<points.length;j++){
          const a=points[0],b=points[j-1],d=points[j]
          const normal=unit(cross(diff(b,a),diff(d,a)))
          if(n+3>capacity)throw Error('Scene exceeds the WebGL geometry budget')
          for(const p of [a,b,d]){
            attrs.position.setXYZ(n,...p)
            attrs.normal.setXYZ(n,...normal)
            attrs.color.setXYZ(n++,color.r,color.g,color.b)
          }
        }
      },
      flush(){
        geom.setDrawRange(0,n)
        for(const attr of Object.values(attrs)){
          attr.clearUpdateRanges()
          if(n)attr.addUpdateRange(0,n*3)
          attr.needsUpdate=true
        }
      }
    }
  }
  const stage=[batch(false,18000),batch(true,65000)]
  const actor=[batch(false,12000),batch(true,30000)]
  let target=stage,layout='',previousSky=''
  let rig=null
  const vec=new T.Vector3()
  return {
    renderer,
    get rig(){return rig},
    pose(...args){
      rig??=createHumanRig(T,scene,humanData)
      return rig.pose(...args)
    },
    begin(id,yaw){
      rig?.hide()
      const skyKey=world.light+yaw
      if(previousSky!==skyKey){
        sky(yaw);background.needsUpdate=true;previousSky=skyKey
      }
      const night=world.light==='Night',day=world.light==='Day'
      if(!scene.fog)scene.fog=new T.Fog(0x454277)
      scene.fog.color.setHex(night?0x454277:day?0xa5d9e8:0xe78770)
      key.color.setHex(night?0xb0cdff:day?0xfff5ec:0xffddb6)
      rim.color.setHex(night?0x54eaff:0xff9c54)
      actor.forEach(b=>b.reset())
      target=actor
      if(layout===id)return false
      lamps=0
      for(const lamp of lanterns)lamp.visible=false
      const low=$('#quality').value==='lite'
      if(low!==lite){
        lite=low
        renderer.setSize(lite?560:800,lite?280:400,false)
        renderer.shadowMap.enabled=!lite
        key.castShadow=!lite
      }
      environment.layout(world,lite,yaw)
      layout=id;target=stage
      stage.forEach(b=>b.reset())
      return true
    },
    lamp(position){
      const sprite=lanterns[lamps++]
      sprite.visible=true
      sprite.position.fromArray(position)
    },
    finishStage(){
      stage.forEach(b=>b.flush())
      target=actor
    },
    face(points,hex,lit){target[Number(lit)].push(points,hex)},
    render(yaw,focus,wide,captured,lens,t,plan){
      actor.forEach(b=>b.flush())
      const travel=plan?.travel??0
      shade.position.z=travel
      const origin=focus||[0,captured?125:wide?133:87,travel]
      const distance=focus?(lens==='Portrait'?139:249):captured?637:wide?616:479
      scene.fog.near=distance+30
      scene.fog.far=distance+1250
      const angle=yaw+(lens==='Cinema'?.045*Math.sin(t*2):0)
      camera.position.set(origin[0]-distance*Math.sin(angle),origin[1]+(focus?2:45),origin[2]+distance*Math.cos(angle))
      camera.lookAt(...origin)
      shade.material.opacity=.48*Math.max(0,1-(t>=0&&!captured&&sequence[Math.floor(t)]==='jump'?Math.sin(t*Math.PI)**2*.86:0))
      environment.animate(t)
      renderer.render(scene,camera)
      c.drawImage(renderer.domElement,0,0,800,400)
      const vignette=c.createRadialGradient(400,182,110,400,200,465)
      vignette.addColorStop(0,'#100b2400')
      vignette.addColorStop(1,'#080821aa')
      c.fillStyle=vignette;c.fillRect(0,0,800,400)
    },
    project(p){
      vec.set(...p).project(camera)
      return [(vec.x+1)*400,(1-vec.y)*200]
    }
  }
}
