"""Offline rig and video-retargeting checks, using synthetic landmarks."""
import json
import os
from pathlib import Path
from tempfile import NamedTemporaryFile

from playwright.sync_api import sync_playwright

from motion import filter_capture


def sample():
    frames = []
    for i in range(9):
        joints = [[140+40*(n%2), 80+30*(n//2), 0, 1] for n in range(12)]
        joints[5][2] = i*8
        if i == 3:
            joints[5] = [10000, 10000, 10000, .1]
        frames.append(None if i == 5 else joints)
    clip = filter_capture(frames, 12)
    assert len(clip['poses']) == 9
    assert 0 < clip['poses'][3][5][2] < clip['poses'][5][5][2] < 135
    assert clip['poses'][3][5][0] == clip['poses'][0][5][0]
    return clip


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_BIN'),
        args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page = browser.new_page(offline=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(Path('index.html').resolve().as_uri()+'#v2')
    assert page.evaluate('backend!==null')
    # Exercise the real solver without rasterizing hundreds of intermediate frames.
    page.evaluate("""()=>{
      backend.render=()=>{}
      backend.face=()=>{}
      const bones=backend.rig.mesh.skeleton.bones
      const at=j=>new THREE.Vector3().setFromMatrixPosition(bones[j].matrixWorld)
      for(const mode of ['classic','sample']){
        document.querySelector('#motion').value=mode
        for(const move of ['walk','run','idle','duck','wave','kick','punch']){
          sequence=[move]
          const n=move==='walk'?4:move==='run'?6:0
          for(let i=0;i<=48;i++){
            show(i/48)
            const step=n?Math.min(n-1,Math.floor(i/48*n)):0
            const sign=step%2?1:-1
            const z=(n?(step-(n-1)/2)*(move==='walk'?36:42):0)+sign*6
            const actual=at(sign===1?12:6)
            if(!(actual.distanceTo(new THREE.Vector3(sign*15,1,z))<.001))
              throw Error(mode+' '+move+' support ankle drift at '+i)
          }
        }
        sequence=['walk','run','jump','duck','wave','idle','kick','punch']
        for(let i=1;i<sequence.length;i++){
          show(i-.00001)
          const before=bones.map((_,j)=>at(j))
          show(i)
          if(!before.every((p,j)=>p.distanceTo(at(j))<.1))throw Error('Pose discontinuity '+i)
        }
        show(1.43)
        const original=bones.map((_,j)=>at(j))
        show(6.4);show(1.43)
        if(!original.every((p,j)=>p.distanceTo(at(j))<.001))throw Error('Scrub mismatch')
      }
    }""")
    clip = sample()
    for dims in [3,2]:
        for frame in clip['poses']:
            for joint in frame:
                del joint[dims:]
        html = Path('index.html').read_text(encoding='utf8').replace('/*MODEL_DATA*/null',json.dumps(clip))
        with NamedTemporaryFile(dir='.',suffix='.html',delete=False) as file:
            file.write(html.encode())
        path = Path(file.name)
        try:
            page.goto(path.as_uri()+'#v2')
            assert page.is_disabled('#motion')
            shift=page.evaluate("""()=>{
                const wrist=()=>backend.rig.mesh.skeleton.bones[15].matrixWorld.elements[14]
                show(0);const start=wrist();show(.85);return wrist()-start
            }""")
            assert abs(shift)>1 if dims==3 else abs(shift)<.01
            for name in ['Courier','Explorer','Ronin 3D','Jade 3D']:
                page.select_option('#skin',name)
                page.evaluate('show(.42)')
        finally:
            path.unlink()
    assert not errors, errors
    browser.close()
    print('Planted feet, clip boundaries, scrubbing and tracked depth passed.')
