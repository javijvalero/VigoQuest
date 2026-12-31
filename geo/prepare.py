"""Download public datasets and convert them to a metric tile for the game."""
from pathlib import Path
import sys, json,base64,requests, time
from PIL import Image
from pyproj import Transformer
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
P=Path(__file__).parent
C=P/'cache'
C.mkdir(exist_ok=True)
refresh='--refresh' in sys.argv
extent='521800,4675600,523800,4677100'
def fetch(name,url,params=None):
    f=C/name
    if refresh or not f.exists():
        r=requests.get(url,params=params,timeout=85)
        r.raise_for_status()
        if params:
            data=r.json()
            if 'features' not in data: raise ValueError(data.get('error'))
        elif r.content[:2] not in (b'II',b'MM',b'\xff\xd8'):
            raise ValueError(r.content[:200])
        f.write_bytes(r.content)
        time.sleep(.35)
    return f
def municipal(service,fields,name,**extra):
    url='https://services9.arcgis.com/ss3qikvq575kYKRJ/arcgis/rest/services/'+service+'/FeatureServer/0/query'
    q=dict(geometry=extent,geometryType='esriGeometryEnvelope',inSR=25829,outSR=25829,
           spatialRel='esriSpatialRelIntersects',outFields=fields,f='json',**extra)
    return json.loads(fetch(name,url,q).read_bytes())
def ortho(name,region):
    url='https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&CRS=EPSG:25829&BBOX='+region+'&WIDTH=4000&HEIGHT=3000&FORMAT=image/jpeg'
    img=fetch(name,url)
    assert Image.open(img).size==(4000,3000)
    return 'data:image/jpeg;base64,'+base64.b64encode(img.read_bytes()).decode()
base=ortho('mapa',extent)
bay=ortho('fondo','514800,4670350,530800,4682350')
detail=ortho('detalle','522400,4676100,523000,4676550')
dem=Image.open(fetch('dtm','https://servicios.idee.es/wcs-inspire/mdt?service=WCS&version=2.0.1&request=GetCoverage&CoverageId=Elevacion4258_2&subset=Lat(42.231,42.247)&subset=Long(-8.737,-8.710)&format=image/tiff'))
sx,sy,_=dem.tag_v2[33550]
x0,y0=dem.tag_v2[33922][3:5]
t=Transformer.from_crs(25829,4258,always_xy=True)
xx,yy=np.meshgrid(np.arange(521800,523801,2),np.arange(4677100,4675599,-2))
lon,lat=t.transform(xx,yy)
ij=[(y0-lat)/sy-.5,(lon-x0)/sx-.5]
assert all(a.min()>=0 and a.max()<n-1 for a,n in zip(ij,dem.size[::-1]))
h=map_coordinates(np.asarray(dem,dtype=float),ij,order=1)
assert h.min()>=-10 and h.max()<200
terrain=gaussian_filter(h,1.05)
heights=base64.b64encode(np.rint(terrain*10).astype('<i2').tobytes()).decode()
wide=Image.open(fetch('relieve','https://servicios.idee.es/wcs-inspire/mdt?service=WCS&version=2.0.1&request=GetCoverage&CoverageId=Elevacion4258_25&subset=Lat(42.17,42.31)&subset=Long(-8.84,-8.60)&format=image/tiff'))
wx,wy,_=wide.tag_v2[33550]
west,north=wide.tag_v2[33922][3:5]
lon,lat=t.transform(*np.meshgrid(np.arange(514800,530801,25),np.arange(4682350,4670349,-25)))
bg=map_coordinates(np.asarray(wide,dtype=float),[(north-lat)/wy-.5,(lon-west)/wx-.5],order=1)
assert 0<=bg.max()<1500
relief=base64.b64encode(np.rint(np.maximum(0,bg)).astype('<i2').tobytes()).decode()
def local(pts):
    return [[round(x-522800,2),round(4676350-y,2)] for x,y,*_ in pts]
buildings=[]
ids=set()
for page in range(100):
    data=municipal('Edificios_3D_de_Vigo_en_vectorial','OBJECTID,altura,z','ed'+str(page),
                   resultRecordCount=1000,resultOffset=page*1000,orderByFields='OBJECTID ASC',multipatchOption='xyFootprint')
    for f in data['features']:
        a=f['attributes']
        assert a['OBJECTID'] not in ids
        ids.add(a['OBJECTID'])
        if not a['altura'] or a['altura']<=0 or a['z'] is None:continue
        rings=[local(r[:-1]) for r in f['geometry']['rings'] if len(r)>=4]
        if rings:buildings.append([round(a['altura'],2),round(a['z'],2),rings])
    if not data.get('exceededTransferLimit'):break
roads=municipal('Viais_de_Vigo','FID,nombre_com','eje')
assert not roads.get('exceededTransferLimit')
streets=[]
for f in roads['features']:
    n=f['attributes']['nombre_com']
    if n:streets.append([n,[local(line) for line in f['geometry']['paths']]])
print(len(ids),len(buildings),len(streets),h.min(),h.max(),len(heights))
inventory=municipal('Inventario_Viales_Definitivo','n_via,pavi,ancho_medi','via')
assert not inventory.get('exceededTransferLimit')
roads=[[f['attributes']['n_via'],[local(r) for r in f['geometry']['rings']]] for f in inventory['features'] if f.get('geometry')]
print('UTM height check',[(x,z,round(terrain[round((z+750)/2),round((x+1000)/2)],1)) for x,z in [(-140,116),(-96,125),(-78,72),(-91,-15),(-107,-153)]])
(C/'tile.json').write_text(json.dumps(dict(base=base,bay=bay,relief=relief,detail=detail,buildings=buildings,streets=streets,roads=roads,heights=heights),separators=(',',':')),encoding='utf8')
from cubiertas import generate
fetch('Porta-MDSnE025.tif','https://wcs-mds.idee.es/mds?service=WCS&version=2.0.1&CoverageId=mdsn_e025&request=GetCoverage&subset=x(27100,28000)&subset=y(4691700,4692500)&format=image/tiff')
generate(C)
