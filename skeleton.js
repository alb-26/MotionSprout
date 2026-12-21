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
  function pose(name,H,S,arms,legs,airborne,grip){
    style(name)
    mesh.visible=true
    helper.visible=document.querySelector('#bones').checked
    bones[0].position.copy(v(H))
    bones[0].updateWorldMatrix(true,false)
    const lean=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v(S).sub(v(H)).normalize())
    apply(1,lean);apply(2,lean);apply(3,identity)
    for(let j=0;j<2;j++){
      const i=4+6*j
      const [h,k,f]=legs[j], [a,b,d]=arms[j]
      aim(i,h,k);aim(i+1,k,f)
      apply(i+2,identity)
      aim(i+3,a,b);aim(i+4,b,d)
      apply(i+5,bones[i+4].getWorldQuaternion(new T.Quaternion()))
    }
    // Flexion axes are mirrored across the two palms in bind space.
    for(let i=16;i<bones.length;i++){
      const left=i>=31, thumb=(i-16)%15<3
      const axis=new T.Vector3(thumb?.35:0,left?-.62:.62,left?-.78:.78).normalize()
      const angle=thumb?.4:[1.17,1.39,.83][(i-16)%3]
      bones[i].quaternion.setFromAxisAngle(axis,angle*grip)
    }
    // Ground the lower ankle while retaining intentional jump height.
    const floor=Math.min(position(6).y,position(12).y)
    bones[0].position.y+=1+airborne-floor
    bones[0].updateWorldMatrix(true,true)
    const head=position(3)
    head.y-=7
    return {neck:head.toArray(),waist:position(1).toArray(),hand:position(15).toArray(),foot:position(12).toArray()}
  }
  function hide(){mesh.visible=false;helper.visible=false}
  hide()
  return {mesh,helper,pose,hide}
}
