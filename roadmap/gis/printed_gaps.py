"""Look for unrepresented D301 print, including streets absent from D444.
Output is a private queue of observation windows, never historical geometry.
Run after print_study.py. A black band can also be a rail, fold, label or boundary.
"""
import sys,csv,math
from pathlib import Path
from collections import Counter
import cv2 as cv
import numpy as np
import shapely as sh
from surface import get,line
from print_study import X,Y,STEP

def candidate_windows(src,out):
    cv.setNumThreads(1)
    ink=np.load(src/'ink.npy',mmap_mode='r')
    sheet=np.load(src/'sheet.npy',mmap_mode='r')
    prev=get('road-review')
    later=get('surface')['later']
    roads=[line(r) for r in get('phase0')['roads']+prev['extra'] if str(r[0]) not in prev['removed'] and str(r[0]) not in later]
    index=sh.STRtree(roads)
    hull=sh.Polygon()
    for a in prev['hull']:
        hull=hull.symmetric_difference(sh.Polygon(list(zip(a[::2],a[1::2]))))
    sh.prepare(hull)
    grid=get('coverage')['cells']
    # One detection belongs to the cell containing the pair's midpoint.
    detector=cv.createLineSegmentDetector(cv.LSD_REFINE_STD,.8)
    results=[];seen=set()
    for c in grid:
        xmin=(c['x']*2640-X)//STEP;ymin=(c['y']*2640-Y)//STEP
        x=max(0,xmin-70);y=max(0,ymin-70)
        tile=ink[y:ymin+510,x:xmin+510]
        if not tile.size or not c['plates']:continue
        lines=detector.detect(tile)[0]
        if lines is None:continue
        a=lines.reshape(-1,2,2)
        w=a[:,1]-a[:,0];length=np.linalg.norm(w,axis=1)
        keep=length>=40
        w=w[keep]/length[keep,None]
        a=a[keep];length=length[keep];center=a.mean(axis=1)
        for i in range(len(a)):
            v=w[i];normal=np.array([-v[1],v[0]])
            delta=center-center[i]
            along=delta@v;across=delta@normal
            overlap=np.minimum(length[i]/2,along+length/2)-np.maximum(-length[i]/2,along-length/2)
            tests=(w@v<-.997)&(abs(across)>=8)&(abs(across)<=21)&(overlap>=38)
            for j in np.flatnonzero(tests):
                if j<=i:continue
                offset=max(-length[i]/2,along[j]-length[j]/2)
                p=center[i]+normal*across[j]/2+v*(offset+overlap[j]/2)+[x,y]
                if not (xmin<=p[0]<xmin+440 and ymin<=p[1]<ymin+440):continue
                picks=p+v*np.linspace(-.45,.45,13)[:,None]*overlap[j]
                samples=np.rint(picks[:,None,:]+normal*np.linspace(-1,1,9)[:,None]*across[j]/2).astype(int)
                u,b=samples.transpose(2,0,1)
                if u.min()<0 or b.min()<0 or u.max()>=ink.shape[1] or b.max()>=ink.shape[0]:continue
                ids=sheet[b,u];px=ink[b,u]
                if ids.min()==0 or ids.min()!=ids.max():continue
                if np.mean(px[:,3:6]>170)<.68 or np.mean(np.min(px[:,:2],axis=1)<154)<.69 or np.mean(np.min(px[:,-2:],axis=1)<154)<.69:continue
                world=picks*STEP+[X,Y]
                sample=sh.points(world)
                if len(np.unique(index.query(sample,predicate='dwithin',distance=65)[0]))>4:continue
                e,s=np.rint(p*STEP+[X,Y]).astype(int)
                key=(round(e/100),round(s/100))
                if key in seen:continue
                seen.add(key)
                results.append((c['id'],int(ids[0,0]),e,s,round(overlap[j]*STEP),bool(sh.intersects_xy(hull,e,s))))
    with (out/'print-windows.csv').open('w',newline='') as f:
        w=csv.writer(f);w.writerow(['cell','plate','east_ft','south_ft','run_ft','freeway_mask'])
        w.writerows(results)
    print('Review windows',len(results),'inside freeway masks',sum(q[-1] for q in results),Counter(q[1] for q in results))

if __name__=='__main__':candidate_windows(*map(Path,sys.argv[1:]))

