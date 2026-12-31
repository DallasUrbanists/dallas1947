"""Blender 5.3 background build. Use only hash-checked CC0 MakeHuman inputs."""
import bpy, hashlib, math
from mathutils import Vector
from pathlib import Path
import numpy as np,json
d=Path('dist')

sources={
 'base.obj':('3dobjs/base.obj','d26635e9326e3cca30778fd7b9c00062b03cce09'),
 'male.target':('targets/macrodetails/caucasian-male-young.target','c3b82f92c5ced85599199cd184b0faf3b3fc6881'),
 'female.target':('targets/macrodetails/caucasian-female-young.target','9d1f0cbeedc9a6a51abe33f1ebb5fa7c5a7edbf1'),
 'default.mhskel':('rigs/default.mhskel','b02cbecae00143856410d7561adf006d83bf9b3e'),
 'default_weights.mhw':('rigs/default_weights.mhw','66185806afacf87749be8e5cf6dbf66496b2a6b0')}
d.mkdir(exist_ok=True)
for name,(path,sha) in sources.items():
 file=d/name
 if not file.exists():
  from urllib.request import urlopen
  url='https://raw.githubusercontent.com/makehumancommunity/makehuman/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/'
  file.write_bytes(urlopen(url+path,timeout=45).read())
 data=file.read_bytes()
 assert hashlib.sha1(b'blob %d\0'%len(data)+data).hexdigest()==sha,name
base=[];groups={}
for l in (d/'base.obj').read_text().splitlines():
 if l.startswith('v '):base.append(list(map(float,l.split()[1:])))
 if l.startswith('g '):faces=groups.setdefault(l[2:],[])
 if l.startswith('f '):faces.append([int(e.split('/')[0])-1 for e in l.split()[1:]])
rig=json.loads((d/'default.mhskel').read_text(encoding='utf8'))
weights=json.loads((d/'default_weights.mhw').read_text())['weights']
def shape(g):
 v=np.array(base)
 for l in (d/(g+'.target')).read_text().splitlines():
  if l and l[0].isdigit():
   i,*a=l.split();v[int(i)]+=np.array(a,float)
 v[:,1]-=v[:13380,1].min()
 v*= (1.743 if g=='male' else 1.626)/v[:13380,1].max()
 return v
def joint(k):return v[rig['joints'][k+'____head']].mean(0)

# Preserve the comparison's common lower garments and adapt the MakeHuman
# torso, shoulder girdle, head and hands to the same hip anchor.
bpy.ops.wm.read_factory_settings(use_empty=True)
out=[]
for gender in ['male','female']:
 female=gender=='female'
 v=shape(gender)
 hips=joint('upperleg01.L')[1]
 v[:,1]-=hips
 v[:,2]-=joint('upperleg01.L')[2]
 if female:v/=.946
 shoulder,elbow,wrist=[joint(k+'.L') for k in ['upperarm01','lowerarm01','wrist']]
 eye=joint('eye.L')
 arm=np.zeros(len(v));fore=np.zeros(len(v));total=np.zeros(len(v))
 for k,pairs in weights.items():
  for i,w in pairs:
   if k.startswith(('upperarm','lowerarm','wrist','metacarpal','finger')):arm[i]+=w
   if k.startswith(('lowerarm','wrist','metacarpal','finger')):fore[i]+=w
   total[i]+=w
 total[total==0]=1
 arm/=total
 fore/=total
 def align(a,b):return np.array(Vector(a).rotation_difference(Vector(b)).to_matrix())
 a=np.array([.055,-.26,-.023]);b=np.array([.017,-.248,.042])
 e=shoulder+a;w=e+b
 sign=np.where(v[:,0:1]<0,-1,1)
 p=v.copy();p[:,0]=abs(p[:,0])
 upper=(p-shoulder)@align(elbow-shoulder,a).T+shoulder
 lower=(p-elbow)@align(wrist-elbow,b).T+e
 q=p+(upper-p)*arm[:,None]+(lower-upper)*fore[:,None]
 q[:,0]*=sign[:,0]
 # Ease around the natural shoulder slope and carry the fabric past the waist.
 jacket=np.arange(len(q))>=15328
 for i in np.where(jacket)[0]:
  x,y,z=q[i];u=arm[i];s=sign[i,0]
  if u>.5:
   center=shoulder+a*np.clip((shoulder[1]-y)/.26,0,1)+b*np.clip((e[1]-y)/.245,0,1)
   q[i,0]+=(x-center[0]*s)*.34*u
   q[i,2]+=(z-center[2])*.34*u
  else:
   q[i,0]*=1.075+(.06 if not female and y<.3 else 0)
   q[i,2]*=1.075
  q[i,1]+=.011*max(0,1-abs(y-shoulder[1]-.045)*13)
 verts=[];polys=[];colors=[];mapping={}
 for part in ['body','helper-tights']:
  for face in groups[part]:
   x,y,z=q[face].mean(0);u=arm[face].mean()
   if part=='body':
    if not (y>shoulder[1]+.056 and abs(x)<.102 or u>.8 and y<w[1]+.03):continue
    color=0
   else:
    if y<-.061 or (u>.62 and y<w[1]-.016) or (y>shoulder[1]+.074 and abs(x)<.072):continue
    color=2 if u>.7 and y<w[1]+.043 else 1
   for j in face:
    if j not in mapping:
     mapping[j]=len(verts);verts.append(q[j])
   polys.append([mapping[j] for j in face]);colors.append(color)
 mesh=bpy.data.meshes.new(gender)
 mesh.from_pydata(verts,[],polys);mesh.update()
 obj=bpy.data.objects.new(gender,mesh);bpy.context.collection.objects.link(obj)
 for name in ['skin','wool','cuff']:mesh.materials.append(bpy.data.materials.new(name))
 for f,k in zip(mesh.polygons,colors):f.material_index=k
 for key,values in [('arm',arm),('forearm',fore)]:
  group=obj.vertex_groups.new(name=key)
  for j,i in mapping.items():
   if values[j]>0:group.add([i],float(values[j]),'REPLACE')
 mod=obj.modifiers.new('Review LOD','DECIMATE');mod.ratio=.39;mod.use_collapse_triangulate=True
 evaluated=obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
 m=evaluated.to_mesh();m.calc_loop_triangles()
 points=[]
 for vert in m.vertices:
  a,b=[0.,0.]
  weights2={x.group:x.weight for x in vert.groups}
  points.append([round(float(x),4) for x in vert.co]+[round(weights2.get(k,0),3) for k in range(2)])
 triangles=[[*tri.vertices,tri.material_index] for tri in m.loop_triangles]
 out.append(dict(points=points,faces=triangles,shoulder=shoulder.tolist(),elbow=e.tolist(),eye=eye.tolist(),crown=float(v[:13380,1].max())))
 print(gender,len(points),len(triangles),shoulder,e,w,eye)
 evaluated.to_mesh_clear()
(d/'mh.json').write_text(json.dumps(out,separators=(',',':')))
