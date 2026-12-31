"""Filter the PNOA normalized building heights per municipal footprint."""
import json,base64
import numpy as np
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import map_coordinates
import shapely as sh

def generate(folder):
    data=json.loads((folder/'tile.json').read_text())
    ground=np.frombuffer(base64.b64decode(data['heights']),'<i2').reshape(751,1001)*.1
    im=Image.open(folder/'Porta-MDSnE025.tif')
    assert im.size==(360,320) and im.tag_v2[33922][3:5]==(27100,4692500)
    grid=np.array(im)
    j,i=np.nonzero((grid>=3)&(grid<65))
    e,n=Transformer.from_crs(25830,25829,always_xy=True).transform(27100+(i+.5)*2.5,4692500-(j+.5)*2.5)
    x,z=e-522800,4676350-n
    alt=grid[j,i]+map_coordinates(ground,[z/2+375,x/2+500],order=1)
    out={}
    for k,(h,y,rings) in enumerate(data['buildings']):
        a=np.concatenate(rings)
        if np.linalg.norm(a.mean(0)-[-115,130])>145 or a[:,1].max()>249:continue
        region=sh.Polygon()
        for r in rings:
            if len(r)>=3:region=region.symmetric_difference(sh.Polygon(r).buffer(0))
        ok=sh.contains_xy(region.buffer(-.55),x,z)&(abs(alt-y-h)<9)
        if ok.sum()<5:continue
        points=np.stack((x[ok],z[ok]),axis=1)
        vals=alt[ok]
        med=np.median(vals)
        vals=np.clip(vals,med-3.5,med+4.5)
        out[k]=np.column_stack((points,vals)).round(2).tolist()
    (folder/'roofs.json').write_text(json.dumps(out,separators=(',',':')))
    print('LiDAR:',len(out),'footprints,',sum(map(len,out.values())),'samples')
    for k in out:
        if [-106.8,154.21] in data['buildings'][k][2][0]:print('Simeon',k,np.percentile(np.array(out[k])[:,2],[0,50,100]))

if __name__=='__main__':
    from pathlib import Path
    generate(Path(__file__).parent/'cache')
