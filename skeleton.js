// Local-space bones, inverse bind matrices and normalized four-way skin weights.
function createHumanRig(T,scene,data){
  const v=p=>new T.Vector3(...p)
  const bind=data.bones.map(row=>v(row[2]))
  const bones=data.bones.map(([name])=>Object.assign(new T.Bone(),{name}))
  data.bones.forEach(([,parent],i)=>{
    bones[i].position.copy(bind[i])
    if(parent>=0){
      bones[parent].add(bones[i])
      bones[i].position.sub(bind[parent])
    }
  })
  const geo=new T.BufferGeometry()
  geo.setIndex(data.triangles)
  geo.setAttribute('position',new T.Float32BufferAttribute(data.positions,3))
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(data.indices,4))
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(data.weights,4))
  const colors=new T.Float32BufferAttribute(new Float32Array(data.zones.length*3),3)
  geo.setAttribute('color',colors)
  geo.computeVertexNormals()
  // Ease the trousers and boot silhouettes away from the original skin.
  const {position:pos,normal}=geo.attributes
  data.zones.forEach((zone,i)=>{
    const y=pos.getY(i)
    if(zone===0||zone===4){
      const amount=zone===0?1.75+.6*Math.sin(.7*y+pos.getX(i)*.2):.92
      pos.setXYZ(i,pos.getX(i)+normal.getX(i)*amount,y,pos.getZ(i)+normal.getZ(i)*amount)
    }
  })
  geo.computeVertexNormals()
  const mesh=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({
    vertexColors:true,roughness:.84,side:T.DoubleSide
  }))
  mesh.castShadow=mesh.receiveShadow=true
  mesh.frustumCulled=false
  mesh.add(bones[0])
  scene.add(mesh)
  mesh.updateMatrixWorld(true)
  mesh.bind(new T.Skeleton(bones))
  mesh.normalizeSkinWeights()
  const portrait=buildCharacter(T,mesh,bones)
  const helper=new T.SkeletonHelper(mesh)
  helper.material.depthTest=false
  helper.renderOrder=100
  scene.add(helper)
  let last=''
  function style(name){
    if(name===last)return
    last=name
    const palette=(name==='Ember 3D'?
      [0x20223d,0x922538,0xffbb88,0x28223b,0x151326,0xf7ac44]:
      [0x14253d,0x167d81,0xffc292,0x293045,0x161930,0xd6f7ef]).map(hex=>new T.Color(hex))
    data.zones.forEach((zone,i)=>{
      const color=palette[zone]
      colors.setXYZ(i,color.r,color.g,color.b)
    })
    colors.needsUpdate=true
  }
  const identity=new T.Quaternion()
  function apply(i,rotation){
    const b=bones[i]
    b.parent.getWorldQuaternion(b.quaternion).invert().multiply(rotation)
    b.updateWorldMatrix(false,false)
  }
  function aim(i,start,end){
    const axis=bind[i+1].clone().sub(bind[i]).normalize()
    const target=v(end).sub(v(start)).normalize()
    apply(i,new T.Quaternion().setFromUnitVectors(axis,target))
  }
  function position(i){return bones[i].getWorldPosition(new T.Vector3())}
  // Solve the knee on the intersection of two spheres, with a forward bend.
  const chains=[4,10].map(i=>({
    i, offset:bind[i].clone().sub(bind[0]),
    thigh:bind[i].distanceTo(bind[i+1]),shin:bind[i+1].distanceTo(bind[i+2])
  }))
  function plant(plan){
    const root=bones[0].position
    root.fromArray(plan.root)
    const goals=plan.feet.map(v)
    chains.forEach(({offset,thigh,shin},j)=>{
      const delta=goals[j].clone().sub(root).sub(offset)
      const rise=Math.sqrt(Math.max(0,(thigh+shin-.12)**2-delta.x**2-delta.z**2))
      root.y=Math.min(root.y,goals[j].y+rise-offset.y)
    })
    bones[0].updateWorldMatrix(true,false)
    chains.forEach(({i,offset,thigh,shin},j)=>{
      const hip=root.clone().add(offset), foot=goals[j]
      const dir=foot.clone().sub(hip)
      const distance=Math.max(.001,dir.length())
      dir.normalize()
      const pole=new T.Vector3(0,dir.z,-dir.y).normalize()
      const along=(thigh**2-shin**2+distance**2)/(2*distance)
      const bend=Math.sqrt(Math.max(0,thigh**2-along**2))
      const knee=hip.clone().addScaledVector(dir,along).addScaledVector(pole,bend)
      aim(i,hip.toArray(),knee.toArray())
      aim(i+1,knee.toArray(),foot.toArray())
      const pitch=-.45*Math.min(1,(foot.y-1)/22)*(1-plan.air)
      apply(i+2,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pitch))
    })
  }
  function pose(name,H,S,arms,legs,airborne,grip,plan,t,yaw){
    portrait(name==='Jade 3D',t,-yaw*.24,plan?.action)
    style(name)
    mesh.visible=true
    helper.visible=document.querySelector('#bones').checked
    bones[0].position.copy(v(H))
    bones[0].updateWorldMatrix(true,false)
    const up=new T.Vector3(0,1,0)
    const direction=plan?new T.Vector3(0,52,plan.lean):v(S).sub(v(H))
    const lean=new T.Quaternion().setFromUnitVectors(up,direction.normalize())
    if(plan){
      plant(plan)
      grip=plan.grip
      apply(1,identity.clone().slerp(lean,.65))
      apply(2,lean.multiply(new T.Quaternion().setFromAxisAngle(up,plan.twist)))
    }else{
      apply(1,lean);apply(2,lean)
    }
    apply(3,identity)
    for(let j=0;j<2;j++){
      const i=4+6*j
      const [h,k,f]=legs[j], [a,b,d]=arms[j]
      if(!plan){
        aim(i,h,k);aim(i+1,k,f)
        apply(i+2,identity)
      }
      aim(i+3,a,b);aim(i+4,b,d)
      const palm=bind[j?37:22].clone().sub(bind[i+5]).normalize()
      const wrist=v(d).sub(v(b)).normalize()
      apply(i+5,new T.Quaternion().setFromUnitVectors(palm,wrist))
    }
    // Flexion axes are mirrored across the two palms in bind space.
    for(let i=16;i<bones.length;i++){
      const left=i>=31, thumb=(i-16)%15<3
      const axis=new T.Vector3(thumb?.95:.22,left?-.62:.62,left?-.78:.78).normalize()
      const angle=(thumb?[.66,.82,.65]:[1.47,1.58,1.06])[(i-16)%3]
      bones[i].quaternion.setFromAxisAngle(axis,angle*grip)
    }
    // Ground the lower ankle while retaining intentional jump height.
    if(!plan){
      const floor=Math.min(position(6).y,position(12).y)
      bones[0].position.y+=1+airborne-floor
    }
    bones[0].updateWorldMatrix(true,true)
    const head=position(3)
    head.y-=7
    return {neck:head.toArray(),waist:position(1).toArray(),hand:position(15).toArray(),foot:position(12).toArray()}
  }
  function hide(){mesh.visible=false;helper.visible=false}
  hide()
  return {mesh,helper,pose,hide}
}
