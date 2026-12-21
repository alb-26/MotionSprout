// Original sculpt and costume, built once in bind space. Y up, front +Z.
function buildCharacter(T,body,bones){
  const pi=Math.PI
  const vector=(...a)=>new T.Vector3(...a)
  const head=new T.Group()
  bones[3].add(head)
  head.position.set(0,3.5,2.8)
  function part(parent,geometry,material){
    const mesh=new T.Mesh(geometry,material)
    parent.add(mesh)
    return mesh
  }
  function paint(draw){
    const c=document.createElement('canvas')
    c.width=c.height=512
    const g=c.getContext('2d')
    draw(g)
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=2
    return map
  }
  function gradient(g,y,h,colors){
    const fill=g.createLinearGradient(0,y,0,y+h)
    colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c))
    return fill
  }
  function complexion(jade,blink,mood){
    return paint(g=>{
      const ink='#271a26'
      g.scale(512/26,512/26)
      g.translate(13,0)
      function shape(color,path){
        g.fillStyle=color
        g.fill(new Path2D(path))
      }
      function dot(x,y,r,c,h=r){
        g.beginPath();g.ellipse(x,y,r,h,0,0,2*pi)
        g.fillStyle=c;g.fill()
      }
      function blush(x,y,r,c){
        const shade=g.createRadialGradient(x,y,0,x,y,r)
        shade.addColorStop(0,c);shade.addColorStop(1,'rgba(222,97,63,0)')
        dot(x,y,r,shade)
      }
      g.fillStyle=gradient(g,5,21,['#ce735a','#ffd3b1','#ffdebe','#ffc9a3','#ef9b79'])
      g.fillRect(-13,0,26,26)
      for(const sign of [-1,1]){
        g.save();g.scale(sign,1)
        blush(7.2,16.7,4,'#ec775e6e')
        blush(4,13,4,'#9f402564')
        shape('#ad56445c','M1.4 13 Q4.5 10.4 8.6 11.9 L7.6 14.8 Q5 14.4 1.4 13')
        g.save()
        g.translate(4.5,11.5)
        g.rotate(mood===1?-.126:mood===2?.15:.065)
        g.translate(-4.5,-11.5+(mood===1?.19:-.28))
        shape(jade?'#433442':ink,'M1.22 12.22 Q3 10.9 6.3 10.04 Q7.7 9.8 8.6 10.6 Q7.4 10.33 6.8 10.52 L2.18 12.35 Z')
        g.restore()
        shape('#ac5743','M2 13 Q4 11.58 7.6 12 Q4.8 11.93 2 13.12Z')
        if(blink){
          shape(ink,'M1.6 14.15 Q5 15.14 8.28 13.32 Q5.23 15.7 1.6 14.15')
        }else{
          const eye=new Path2D('M1.6 14.02 Q3.85 12.34 7.62 12.89 Q6.68 15.92 2.31 14.88 Z')
          g.save();g.clip(eye)
          g.fillStyle=gradient(g,12.8,2.5,['#a097aa','#fff9f0','#fffefd'])
          g.fillRect(1,12,8,4)
          dot(4.37,13.62,1.53,ink)
          dot(4.37,13.65,1.33,gradient(g,12.5,2.6,jade?['#14223a','#146c79','#84ffde']:['#291527','#984118','#ffca52']))
          dot(4.37,13.5,.7,'#160f20',.95)
          dot(3.79,13.28,.31,'#ffffff')
          dot(4.94,14.39,.14,'#fff5cf')
          g.restore()
          shape(ink,'M1.48 14.18 Q3 12.15 6.48 12.54 L8.31 12.31 L7.4 13.23 Q4.45 12.35 1.48 14.18')
          shape('#603032','M7.3 13.69 Q6.4 15.4 3.56 15.14 Q6.74 15.66 7.3 13.69')
        }
        shape('#9e503f','M.48 18.42 Q1.15 18.14 1.43 18.36 L1.04 18.64Z')
        g.restore()
      }
      blush(0,18,1.6,'#f59c7177')
      dot(-.22,17.59,.38,'#fff0ce',.16)
      if(mood===1){
        shape('#692933','M-3.38 20.64 Q-.4 19.73 3.1 20.42 L2.54 21.17 Q-.28 20.91 -2.91 21.27Z')
        shape('#fff1df','M-2.96 20.76 Q-.24 20.04 2.98 20.56 L2.53 20.8 Q0 20.55 -2.69 20.93Z')
      }else if(mood===2){
        shape('#672730','M-3.4 20.14 Q-.63 21.22 3.55 19.97 Q.7 22.03 -3.4 20.14')
        shape('#f69980','M-1.77 21.06 Q.51 21.51 2.04 20.91 Q.58 21.95 -1.77 21.06')
      }else{
      shape('#c17360','M-2.85 20.65 Q-.35 20.04 0 20.42 Q1 20.19 2.85 20.55 Q.38 21.5-2.85 20.65')
      shape('#622f30','M-3.16 20.5 Q-1.72 20.64 -.1 20.46 L3.04 20.43 Q1.8 20.81 0 20.71 Q-2.4 20.92-3.16 20.5')
      }
      dot(-.04,21.14,1.09,'#ffe0be',.12)
      shape('#cc8368','M-1.54 21.94 Q0 22.1 1.43 21.86 Q-.03 22.46-1.54 21.94')
    })
  }
  function grid(cols,rows,point){
    const p=[],uv=[],idx=[]
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const [x,y,z,u,v]=point(i/cols,j/rows)
      p.push(x,y,z);uv.push(u,v)
      const a=j*(cols+1)+i
      if(i&&j)idx.push(a-cols-2,a-cols-1,a,a-cols-2,a,a-1)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(idx);geo.computeVertexNormals()
    return geo
  }
  const profile=[[0,.35,.4,6.4],[1.3,3.7,3,4.7],[3.5,6.4,5.4,2.8],[6,8.1,7.6,1.1],[10,9.5,9.3,.15],[14,9.8,10.4,-.53],[18,9.6,10.8,-.66],[22,8.7,10,-.84],[25,5.4,6.7,-1],[26,.05,.06,-1]]
  const ridge=(x,w)=>Math.exp(-((x/w)**2))
  const sculpt=(u,v)=>{
    const a=(u-.5)*2*pi,y=v*26
    const i=Math.max(1,profile.findIndex(row=>row[0]>=y))
    const h=(y-profile[i-1][0])/(profile[i][0]-profile[i-1][0])
    const at=k=>profile[i-1][k]*(1-h)+profile[i][k]*h
    const x=at(1)*Math.sin(a),c=Math.cos(a)
    const nose=ridge(x,1.16)*(1.76*ridge(y-8.5,1.27)+1.22*ridge(y-10.1,3.36))
    const eyes=ridge(Math.abs(x)-4.5,3)*(.44*ridge(y-15,1.12)-.62*ridge(y-12.75,1.48))
    const lips=ridge(x,2.7)*(.62*ridge(y-5.67,.67)+.44*ridge(y-4.82,.5))
    const z=at(3)+at(2)*c+(c>0?nose+eyes+lips+.43*ridge(Math.abs(x)-5.2,2.5)*ridge(y-10,1.6):0)
    return [x,y,z,c>0?.5+x/26:.01,v]
  }
  const skull=grid(96,72,sculpt), lightSkull=grid(48,32,sculpt)
  const skin=new T.MeshLambertMaterial({emissive:0xffc199,emissiveIntensity:.025})
  const face=part(head,skull,skin)
  const maps=new Map()
  const sphere=new T.SphereGeometry(1,16,12)
  const skinTone=new T.MeshLambertMaterial({color:0xffbb92})
  const brass=new T.MeshStandardMaterial({color:0xffc064,roughness:.28,metalness:.42})
  function oval(parent,material,pos,size){
    const mesh=part(parent,sphere,material)
    mesh.position.set(...pos);mesh.scale.set(...size)
    return mesh
  }
  for(const s of [-1,1]){
    oval(head,skinTone,[s*9.38,10.3,-.35],[1.53,3.17,1.21])
    oval(head,new T.MeshLambertMaterial({color:0xb85645}),[s*9.9,10.6,.25],[.8,1.93,.76])
    oval(head,brass,[s*9.92,8,.69],[.56,.56,.54])
  }
  const hair=new T.Group()
  head.add(hair)
  const locks=[],indices=[],tones=[]
  // Sweep elliptical, tapered sections along curved guides.
  function lock(points,width,depth,shade){
    const curve=new T.CatmullRomCurve3(points.map(p=>vector(...p)))
    const base=locks.length/3
    let wide=vector(1,0,0)
    for(let i=0;i<=9;i++){
      const t=i/9,center=curve.getPoint(t),axis=curve.getTangent(t)
      wide.addScaledVector(axis,-wide.dot(axis)).normalize()
      const normal=axis.clone().cross(wide)
      const weight=Math.pow(1-t,.72)*(.69+.75*Math.sin(pi*t))+.008
      for(let j=0;j<8;j++){
        const a=j*pi/4
        locks.push(...center.clone().addScaledVector(wide,Math.cos(a)*weight*width)
          .addScaledVector(normal,Math.sin(a)*weight*depth).toArray())
        tones.push(shade*(j===2?1.44:j===6?.61:1)*(1-.36*t))
        const k=base+i*8+j,next=base+i*8+(j+1)%8
        if(i)indices.push(k-8,next-8,next,k-8,next,k)
      }
    }
  }
  for(let i=0;i<26;i++){
    const a=.91+i*(2*pi-1.82)/25, x=Math.sin(a),z=Math.cos(a)
    lock([[3*x,25,3*z],[9*x,21,10*z-1],[11*x,13,11*z-1],[x*(11+i%3),2+i%6,z*12-2]],3,2.05,.67+.11*(i%4))
  }
  for(const s of [-1,1]){
    lock([[2,26,2],[s*7,22,7],[s*9.7,16,6],[s*9.14,7.7,4]],2.8,1.85,.93)
    lock([[2,26,2],[s*8,23,4],[s*11,18,2],[s*11.9,12,-2]],2.88,2.25,1.1)
    lock([[2,26,2],[s*7.4,21.5,8],[s*8.64,16,7],[s*8.51,10.9,6.55]],1.29,.88,1.2)
  }
  for(let i=0;i<9;i++){
    const x=-9+2.2*i, z=11.1-.048*x*x
    lock([[2.4,25.6,3],[x*.42+1,24.1,z-.4],[x,19.5,z+.6],
      [x+(i<5?-1.8:1.53),[14,16.1,15.7,14.9,11.9,15.3,16.4,14,12][i],z+.28]],2.24,1.23,.9+.16*(i%3))
  }
  for(const sign of [-1,1]){
    for(let i=0;i<5;i++){
      lock([[1,25,1],[sign*6,26-i*1.44,4-i],[sign*10,23-i*1.91,3-i*2],
        [sign*(12.8+i*.42),24.2-i*2.85,-4-i*1.35]],2.15,1.36,1.35)
    }
    lock([[2,24,6],[sign*6,22,9],[sign*9.4,17,7.7],[sign*8.5,10,6.7]],.48,.43,1.49)
  }
  lock([[2,25,2],[-1,28,1],[-5,28.35,-1],[-10,26,-5]],2,1.32,1.3)
  lock([[2,23,2],[4,26.3,4],[8,27.64,3],[12,27,-1]],1.5,1.2,1.51)
  const strands=new T.BufferGeometry()
  strands.setAttribute('position',new T.Float32BufferAttribute(locks,3))
  strands.setIndex(indices);strands.computeVertexNormals()
  const hues=new T.Float32BufferAttribute(new Float32Array(tones.length*3),3)
  strands.setAttribute('color',hues)
  const cap=new T.MeshStandardMaterial({roughness:.55})
  oval(hair,cap,[0,18.5,-1.6],[10.57,8.65,11.14])
  oval(hair,cap,[0,12,-5.6],[10.25,10.87,7.23])
  const hairMesh=part(hair,strands,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.59}))
  const coarse=new T.BufferGeometry(),coarseIndex=[]
  for(const attr of ['position','normal','color'])coarse.setAttribute(attr,strands.attributes[attr])
  for(let start=0;start<tones.length;start+=80){
    for(let row=0;row<9;row+=2)for(let j=0;j<8;j+=2){
      const a=start+row*8+j,b=start+row*8+(j+2)%8
      const delta=row===8?8:16
      coarseIndex.push(a,b,b+delta,a,b+delta,a+delta)
    }
  }
  coarse.setIndex(coarseIndex)
  const knot=oval(hair,cap,[0,24,-9],[5.5,4.66,5.3])
  // The crossed coat uses the same bind matrices as the person underneath.
  function brocade(jade){
    return paint(g=>{
      g.fillStyle=gradient(g,0,512,jade?['#113248','#1b787a','#163653']:['#421735','#b02942','#5a142d'])
      g.fillRect(0,0,512,512)
      const gold=jade?'#bde9da':'#efba64'
      function band(path,width,color){
        g.lineWidth=width;g.strokeStyle=color;g.stroke(new Path2D(path))
      }
      for(let j=0;j<14;j++)for(let i=0;i<16;i++){
        g.strokeStyle='#ffffff14';g.lineWidth=1
        for(let k=0;k<3;k++){
          g.beginPath();g.arc(i*34+(j%2)*17,j*34+18,17-k*4,pi,2*pi);g.stroke()
        }
      }
      g.fillStyle='#131624'
      g.fill(new Path2D('M175 0 L335 0 L263 229 Z'))
      for(const path of ['M183 -5 Q243 170 305 338','M323 -5 Q269 220 175 434']){
        band(path,41,'#211b2f')
        band(path,34,gold)
        band(path,30,'#16172e')
        band(path,20,'#30304d')
        band(path,17,'#1b1c35')
      }
      for(let i=0;i<7;i++)band('M0 '+(385+i*16)+' q170 35 512 -10',i===0?7:3,i===0?gold:'#080a1d75')
      for(let i=0;i<6;i++){
        g.save();g.translate(314,154);g.rotate(i*pi/3)
        g.fillStyle=gold;g.fill(new Path2D('M0 -2 Q-9 -9 0 -22 Q9 -9 0 -2'))
        g.restore()
      }
    })
  }
  const fabrics=[brocade(false),brocade(true)]
  const layers=new Map()
  function clothe(geometry,material,weights){
    const attr=geometry.attributes.position,ids=[],ws=[]
    for(let i=0;i<attr.count;i++){
      const [a,b,w]=weights(attr.getY(i),i)
      ids.push(a,b,0,0);ws.push(1-w,w,0,0)
    }
    geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
    geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(ws,4))
    if(!layers.has(material))layers.set(material,[])
    layers.get(material).push(geometry)
  }
  const coat=new T.MeshLambertMaterial({map:fabrics[0],side:T.DoubleSide})
  const cloth=new T.MeshLambertMaterial({side:T.DoubleSide})
  const trim=new T.MeshLambertMaterial({color:0x222337,side:T.DoubleSide})
  const rows=[[6,18.6,14.5,2.8],[11,18.4,14.4,2.9],[14,17.6,13.1,3.4],
    [18,17.3,12.7,4.2],[20,16.9,12.6,4.4],[21,17.5,12.95,4.6],[23,17,12.47,4.8],
    [25,17.9,12.7,5],[30,17.66,12.8,5],[37,18.6,13,4.6],[44,20,12.7,3.9],
    [50,21,11.7,2.5],[53,20.5,10.45,2.2],[56,16.4,8.6,2],[58,9,7,1.8]]
  const spineWeights=y=>y<21?[0,1,Math.max(0,(y-8)/13)]:[1,2,Math.min(1,(y-21)/14)]
  clothe(grid(64,rows.length-1,(u,v)=>{
    const [y,r,d,z]=rows[Math.round(v*(rows.length-1))]
    const a=2*pi*(u-.5)
    const fold=.51*Math.sin(13*a+.05*y)+.29*Math.sin(18*a-.06*y)
    return [(r+fold)*Math.sin(a),y+Math.sin(a*2)*.69,z+(d+fold)*Math.cos(a),u,(y-6)/52]
  }),coat,spineWeights)
  // Radial profiles follow each arm's own rest axis.
  function sleeve(i,profile,material){
    const a=vector(...humanData.bones[i][2]),b=vector(...humanData.bones[i+1][2])
    const dir=b.clone().sub(a).normalize()
    const across=vector(0,0,1).cross(dir).normalize(),front=dir.clone().cross(across)
    clothe(grid(24,profile.length-1,(u,v)=>{
      const [f,r]=profile[Math.round(v*(profile.length-1))],theta=u*pi*2
      const radius=r*(1+.039*Math.cos(theta*7+v))
      return [...a.clone().lerp(b,f).addScaledVector(across,radius*Math.cos(theta))
        .addScaledVector(front,radius*Math.sin(theta)).toArray(),u,v]
    }),material,()=>[i,i,0])
  }
  for(const i of [7,13]){
    sleeve(i,[[-.28,1],[-.2,6],[0,9.1],[.23,9.8],[.4,9.3],[.51,9.6],[.64,8.8],[.76,9.1],[.8,6.3]],cloth)
    sleeve(i,[[.62,9.2],[.75,9.45],[.79,8.6]],trim)
    sleeve(i,[[.645,9.45],[.68,9.49]],brass)
    sleeve(i+1,[[.15,5.6],[.28,5.9],[.71,4.95],[.92,4.7],[1,3.8]],trim)
    for(const f of [.22,.32,.8])sleeve(i+1,[[f,6.65-2*f],[f+.041,6.6-2*f]],brass)
  }
  for(const i of [5,11]){
    sleeve(i,[[.41,6.8],[.48,7.4],[.68,6.7],[.91,5.45],[1,5.32]],trim)
    sleeve(i,[[.45,7.6],[.48,7.6]],brass)
  }
  // Scarf and obi wrap all the way around the animated torso.
  const scarf=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.8})
  function wrap(profile,mat,bone){
    clothe(grid(48,profile.length-1,(u,v)=>{
      const a=2*pi*u,[y,r,d]=profile[Math.round(v*(profile.length-1))]
      return [r*Math.sin(a),y+Math.sin(a*2+v)*.81,2.65+d*Math.cos(a),u,v]
    }),mat,()=>[bone,bone,0])
  }
  wrap([[53,10,10],[55,12,11],[56,11,10],[57,11.6,10.4],[58,10.7,10],[60,10.9,10],[61,9,8],[61,6,5.8]],scarf,3)
  wrap([[9,19.6,15.3],[12,19.4,15.1],[16,18.9,14.8],[18,18.8,14.7]],trim,0)
  wrap([[12,19.7,15.6],[13,19.7,15.6]],brass,0)
  oval(bones[0],brass,[0,5.5,17],[2.6,2.6,1])
  // Share one draw per fabric across sleeves, cuffs and trim.
  for(const [material,pieces] of layers){
    const geo=new T.BufferGeometry(),indices=[]
    let offset=0
    for(const piece of pieces){
      for(const id of piece.index.array)indices.push(id+offset)
      offset+=piece.attributes.position.count
    }
    for(const [name,attr] of Object.entries(pieces[0].attributes)){
      const data=new attr.array.constructor(offset*attr.itemSize)
      let base=0
      for(const piece of pieces){
        const values=piece.attributes[name].array
        data.set(values,base);base+=values.length
      }
      geo.setAttribute(name,new T.BufferAttribute(data,attr.itemSize))
    }
    geo.setIndex(indices)
    const garment=new T.SkinnedMesh(geo,material)
    garment.frustumCulled=false
    garment.castShadow=true
    body.add(garment)
    garment.bind(body.skeleton,body.bindMatrix)
  }
  let variant=-1
  function update(jade,t,turn,action){
    const lite=document.querySelector('#quality').value==='lite'
    face.geometry=lite?lightSkull:skull
    hairMesh.geometry=lite?coarse:strands
    if(variant!==jade){
      variant=jade
      coat.map=fabrics[+jade]
      cloth.color.setHex(jade?0x207478:0x99243f)
      scarf.color.setHex(jade?0x1ca697:0xc72a36)
      cap.color.setHex(jade?0x91a4bf:0x16162a)
      knot.visible=!jade
      tones.forEach((f,i)=>hues.setXYZ(i,cap.color.r*f,cap.color.g*f,cap.color.b*f))
      hues.needsUpdate=true
    }
    const energy=Math.sin(pi*t)**2
    const mood=energy<.2?0:action==='wave'?2:['kick','punch','run'].includes(action)?1:0
    const blink=Math.cos((t-.78)*3.7)>.992
    const key=Number(jade)*6+Number(blink)*3+mood
    if(!maps.has(key))maps.set(key,complexion(jade,blink,mood))
    skin.map=maps.get(key)
    head.rotation.set(.046*Math.sin(t*4)+(mood===1?.105:0)*energy,turn+.045*Math.sin(t*3),.025*Math.sin(t*2.9),'YXZ')
  }
  return update
}
