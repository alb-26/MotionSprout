// One shared tile texture and a fixed instance budget, even after changing presets.
function createEnvironment(T,scene){
  const tile=document.createElement('canvas')
  tile.width=tile.height=256
  const g=tile.getContext('2d')
  let state=83
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  g.fillStyle='#605975';g.fillRect(0,0,256,256)
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const v=174+Math.floor(50*rand())
    g.fillStyle='rgb('+[v,v,v]+')'
    g.fillRect(i*64+1,j*64+1,62,62)
    g.fillStyle='#ffffff70';g.fillRect(i*64+1,j*64+1,62,1)
  }
  for(let i=0;i<12000;i++){
    g.fillStyle=rand()<.5?'#ffffff21':'#10082926'
    g.fillRect(rand()*256,rand()*256,1+rand()*4,1)
  }
  const map=new T.CanvasTexture(tile)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(4,4)
  const surface=new T.MeshStandardMaterial({map,bumpMap:map})
  const floor=new T.Mesh(new T.CircleGeometry(400,96),surface)
  floor.rotation.x=-Math.PI/2
  floor.position.y=-6;floor.receiveShadow=true
  scene.add(floor)
  const dummy=new T.Object3D(),color=new T.Color()
  function instances(geometry,material,count){
    const mesh=new T.InstancedMesh(geometry,material,count)
    mesh.frustumCulled=false
    scene.add(mesh)
    return mesh
  }
  const wood=instances(new T.CylinderGeometry(.64,1,1,7),new T.MeshStandardMaterial({color:0x573342,roughness:.93}),30)
  // Bake small clusters into a reusable canopy map instead of drawing each bloom.
  const canopy=document.createElement('canvas')
  canopy.width=canopy.height=128
  const buds=canopy.getContext('2d')
  buds.fillStyle='#bc829c';buds.fillRect(0,0,128,128)
  for(let j=0;j<420;j++){
    const x=rand()*128,y=rand()*128,r=1+rand()*5
    buds.fillStyle=['#fff8ed','#ffd8e4','#edb2cf','#ac7596'][j%4]
    for(let k=0;k<5;k++){
      buds.beginPath()
      buds.arc(x+r*Math.sin(k*1.257),y+r*Math.cos(k*1.257),r*.87,0,Math.PI*2)
      buds.fill()
    }
  }
  const blooms=new T.CanvasTexture(canopy)
  blooms.colorSpace=T.SRGBColorSpace
  const flowers=instances(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({map:blooms}),180)
  const lightCanopy=new T.IcosahedronGeometry(1,0)
  const fullCanopy=flowers.geometry
  const petals=instances(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffbcd8}),128)
  const up=new T.Vector3(0,1,0)
  for(let i=0;i<5;i++){
    const a=i*Math.PI/5, x=490*Math.sin(a),z=490*Math.cos(a)
    const root=new T.Vector3(x,-20,z)
    const top=new T.Vector3(x+rand()*60-30,106+rand()*63,z)
    for(let j=0;j<6;j++){
      const angle=j*2.4+i
      const start=j?top:root
      const end=j?top.clone().add(new T.Vector3(88*Math.cos(angle),30+rand()*100,88*Math.sin(angle))):top
      dummy.position.lerpVectors(start,end,.5)
      dummy.quaternion.setFromUnitVectors(up,end.clone().sub(start).normalize())
      dummy.scale.set(j?8:17,end.distanceTo(start)+9,j?8:17)
      dummy.updateMatrix();wood.setMatrixAt(i*6+j,dummy.matrix)
      for(let k=0;k<6;k++){
        dummy.position.copy(end).add(new T.Vector3(rand()*94-47,rand()*45-13,rand()*94-47))
        dummy.rotation.set(.1,rand()*6,.15)
        dummy.scale.set(42+rand()*29,21+rand()*19,48)
        dummy.updateMatrix()
        const n=i*36+j*6+k
        flowers.setMatrixAt(n,dummy.matrix)
        flowers.setColorAt(n,color.setHex([0xe27299,0xffabc0,0xffcad8,0xb54d79][n%4]))
      }
    }
  }
  return {
    layout(world,lite,yaw){
      const snow=world.snow,wet=world.rain&&!snow
      surface.color.setHex(snow?0xc2e2ff:wet?0x454977:world.blossom?0xaa7587:0x794e60)
      surface.roughness=snow?.97:wet?.23:.78
      surface.metalness=wet?.32:.04
      surface.bumpScale=snow?.17:.55
      if(Boolean(surface.bumpMap)!==!lite){
        surface.bumpMap=lite?null:map
        surface.needsUpdate=true
      }
      // Keep the camera-facing half of the grove clear, including wide jump shots.
      const step=Math.PI/5
      const start=Math.round((Math.PI-yaw)/step)-2
      wood.rotation.y=flowers.rotation.y=start*step
      flowers.visible=wood.visible=petals.visible=world.blossom
      // Keep all trees in the lighter mode, reduce the moving particles.
      flowers.geometry=lite?lightCanopy:fullCanopy
      petals.count=lite?36:128
    },
    animate(t){
      if(!petals.visible)return
      for(let i=0;i<petals.count;i++){
        const p=t*2+i
        dummy.position.set((i*137+t*38)%820-410+18*Math.sin(p),310-(i*43+t*57)%315,(i*79)%660-390)
        dummy.rotation.set(p,p*.7,p*.4)
        dummy.scale.set(2.7,1.35,.39)
        dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix)
      }
      petals.instanceMatrix.needsUpdate=true
    }
  }
}
