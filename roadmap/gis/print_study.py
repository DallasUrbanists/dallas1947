"""Reproject the existing D301 WebP tiles using the atlas control mesh.
Run from repo root. Derived rasters stay in the private working directory.
"""
from pathlib import Path
import json, sys
import numpy as np
import cv2 as cv

ROOT=Path(__file__).resolve().parents[1]
X,Y,STEP=-36000,-48000,6
W,H=12000,15000

def mosaic(folder):
    out=np.full((H,W),255,np.uint8)
    plate=np.zeros_like(out)
    for p in json.loads((ROOT/'registration.json').read_text())['plates']:
        x,y,w,h=p['extent']
        a,b,c,d,e,f=p['matrix']
        i=p['id']
        grid=[]
        for n,(dx,dy) in enumerate(p['warp']):
            u,v=x+n%5*w/4,y+n//5*h/4
            grid.append([(a*u+c*v+e+dx-X)/STEP,(b*u+d*v+f+dy-Y)/STEP])
        for j,(l,t,r,s) in enumerate(p['tiles']):
            tile=cv.imread(str(ROOT/'tiles'/f'p{i}-{j}.webp'),0)
            assert tile is not None
            mask=np.zeros_like(tile)
            cv.fillPoly(mask,[np.int32(q) for q in p['cut']],255,offset=(-l,-t))
            for row in range(4):
                for col in range(4):
                    x0,y0=x+col*w/4-l,y+row*h/4-t
                    x1,y1=x0+w/4,y0+h/4
                    if x1<=0 or y1<=0 or x0>=r or y0>=s: continue
                    n=row*5+col
                    for low in [0,1]:
                        src=np.float32([[x0,y0],[x0 if low else x1,y1 if low else y0],[x1,y1]])
                        dst=np.float32([grid[n],grid[n+1+low*4],grid[n+6]])
                        L,T,R,B=cv.boundingRect(dst)
                        R,B=min(W,L+R),min(H,T+B)
                        L,T=max(0,L),max(0,T)
                        if R<=L or B<=T: continue
                        dst-=[L,T]
                        m=cv.getAffineTransform(src,dst)
                        zone=np.zeros((B-T,R-L),np.uint8)
                        cv.fillConvexPoly(zone,np.int32(np.round(dst)),255)
                        size=(R-L,B-T)
                        ink=cv.warpAffine(tile,m,size,borderValue=255)
                        hit=(cv.warpAffine(mask,m,size,flags=cv.INTER_NEAREST)&zone)>0
                        out[T:B,L:R][hit]=ink[hit]
                        plate[T:B,L:R][hit]=i
        print(i,flush=True)
    np.save(folder/'ink.npy',out)
    np.save(folder/'sheet.npy',plate)

if __name__=='__main__':
    mosaic(Path(sys.argv[1]))
