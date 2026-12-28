"""Phase 0 west Deep Ellum plans and additional period roofs.
Run after plan.py and before phase_index.py, with the same STUDY and WORK.
Only the derived outlines and fit summaries ship. Source frames stay private.
"""
from network import *
from coverage import make_grid


# 850 x 1000 source frames as in plan.py. Rectangles use opposite corners.
# Printed sections may be parts of one structure. Retain ordering for IDs.
plates={
17:{
'148':"""177 210 214 207 226 298 177 298
223 206 296 201 299 230 224 237
256 236 304 232 316 260 266 261
269 264 317 263 325 287 279 287
288 290 327 290 334 313 297 313
177 319 251 382|Home Furniture Co.
255 319 284 319 300 367 300 396 255 396
299 316 335 316 344 341 308 341
307 343 345 343 358 384 352 395 309 395""",
'272':"""395 280 454 315
457 280 484 315
487 279 550 313
555 233 665 232 666 310 555 311
478 318 509 393
512 317 527 393
530 325 568 393
571 316 587 393
590 316 616 393
626 334 666 393""",
'149':"""183 448 204 520
207 447 244 513
247 447 263 501
267 447 284 516
287 447 302 516
305 447 320 498
323 447 342 498
345 447 374 498
377 446 403 446 419 483 377 483
183 524 226 546
183 549 226 601
229 517 244 601
286 524 322 597
326 524 361 550
326 554 361 597
365 524 382 597
385 523 401 594
439 558 449 558 463 594 439 594""",
'161':"""433 447 452 447 474 496 455 496
454 447 489 447 485 498 477 498
493 447 510 480
515 447 551 512
555 447 572 512
460 500 484 500 513 594 491 594
517 539 551 594
556 521 591 594
594 448 608 485
611 447 629 515
632 447 664 515
594 537 665 594""",
'150':"""188 666 224 707
189 711 224 732
229 665 264 731
267 665 282 731
285 665 321 731
324 665 359 730
362 665 383 665 406 730 362 730
189 772 230 810
240 751 276 816
279 751 314 816
317 751 354 816
357 750 391 815
394 752 415 752 439 815 394 815""",
'62':"""394 671 481 671 481 662 589 662 589 736 578 736 578 814 446 814|Auto sales and service
594 664 672 737|Wholesale grocery warehouse
651 742 672 811"""},
18:{
'170':"""90 73 124 149
127 73 162 142
166 73 194 119
197 73 202 119
206 74 224 129
227 74 259 109
262 75 279 145
305 77 329 116
332 77 351 132
354 77 393 133
90 155 141 230
146 169 179 230
182 170 199 229
242 159 276 229
279 159 314 229
319 154 354 167
358 154 391 169|Auto repair
395 155 449 232|Auto painting
453 155 509 232|Truck parts
513 155 542 232
545 155 580 232
583 155 616 232|Auto repair""",
'171':"""94 297 113 336
136 296 170 363
174 295 196 348
97 371 168 393
154 421 169 448
174 378 207 449
210 378 245 449
248 378 286 449
289 379 350 449
353 379 365 449""",
'172':"""401 295 454 372|Cookie bakery
457 295 473 366
476 295 491 366
529 295 545 361
548 295 568 361
611 296 645 362
648 296 682 372
402 383 414 451
417 383 428 451
431 383 441 451
444 383 454 451
457 383 468 451
471 405 503 451
484 375 565 401
507 411 566 450
569 377 611 450
616 377 643 450""",
'173':"""370 517 405 646
408 517 464 646
470 517 530 543
533 517 596 543
625 517 647 581
471 547 483 621
486 568 600 595|Higginbotham-Bartlett lumber
506 625 646 645"""}}

# The same crossing row on sheet 18 starts 620 right, 370 down in the mosaic.
# No change to the D301 atlas. Good at Main uses the divided crossing midpoint.
seam=[(155,420,2557,-1980),(160,850,2697,-1450),(1340,427,4039,-2349),(1322,855,4189,-1818),
      (160,628,2622,-1718),(1325,634,4112,-2089)]

def register(rows):
    p=np.array(rows)
    a=np.c_[p[:,:2],np.ones(len(p))]
    fit=np.linalg.lstsq(a[:4],p[:4,2:],rcond=None)[0]
    residual=np.linalg.norm(a@fit-p[:,2:],axis=1)
    def rms(r):return round(float(np.mean(r*r)**.5),1)
    return fit,rms(residual[:4]),rms(residual[4:])

controls={'cole': ('D104', 'oak-lawn', 'Cole Park', (1160, 1310), 3, [(480, 285, 1534, -13626), (718, 397, 2357, -13255), (391, 521, 1186, -12849), (632, 634, 2008, -12474)], [(600, 343, 1936, -13443), (506, 578, 1593, -12666)]), 'seventh': ('D01', 'cliff', 'Seventh and Bishop', (210, 1090), 2.5, [(137, 322, -9931, 10744), (555, 240, -8208, 10435), (137, 469, -9934, 11355), (555, 471, -8205, 11362)], [(275, 322, -9354, 10745), (418, 325, -8768, 10746), (273, 396, -9352, 11052), (554, 397, -8205, 11056)]), 'illinois': ('D01', 'cliff', 'Beckley and Illinois', (405, 2050), 2.5, [(66, 215, -8192, 20444), (336, 207, -7086, 20411), (63, 544, -8209, 21831), (327, 468, -7098, 21489)], [(62, 382, -8203, 21143), (196, 462, -7654, 21485), (329, 294, -7092, 20799), (195, 545, -7660, 21834)]), 'lakewood': ('D104', 'east', 'Goliad and Lakewood', (2430, 1220), 2.5, [(141, 70, 13470, -15459), (381, 156, 14424, -15102), (132, 414, 13476, -14038), (373, 421, 14404, -14035)], [(139, 242, 13473, -14759), (381, 242, 14412, -14754), (129, 327, 13473, -14409), (373, 335, 14411, -14405)]), 'carroll': ('D104', 'east', 'Carroll and Kirby', (1620, 1590), 2.5, [(65, 35, 5173, -11999), (391, 252, 6563, -11089), (97, 513, 5081, -10059), (285, 365, 5938, -10627)], [(190, 272, 5543, -11012), (154, 370, 5385, -10609), (425, 112, 6639, -11647), (100, 205, 5288, -11267)]), 'trunk': ('D01', 'south', 'Grand and Trunk', (2050, 150), 2.5, [(204, 103, 9514, 125), (431, 146, 10424, 255), (158, 439, 9328, 1455), (408, 484, 10340, 1601)], [(338, 236, 10038, 665), (228, 367, 9582, 1180), (346, 414, 10063, 1320), (87, 519, 9020, 1784)])}
# Pixel picks on private D01 and D104 derivatives. Only strong roof shapes.
# Carroll is retained as a failed control trial. Do not infer missing houses.
roofs={
'cole':"""632 389 644 395 639 406 626 400
674 397 696 407 688 426 668 415
777 161 791 167 781 187 769 182
752 157 764 162 759 176 749 172
694 345 712 354 705 367 688 358
547 410 566 417 559 433 540 426
715 548 727 553 717 576 704 570
674 592 706 607 700 619 668 605
566 680 586 689 578 706 556 697
610 712 640 724 636 737 606 725
602 741 632 755 628 764 598 751
592 774 624 788 619 797 589 784
454 759 521 787 517 798 451 770""",
'seventh':"""92 26 160 33
38 77 103 89
114 77 165 88
34 121 82 130
92 120 152 129
45 159 75 169
92 161 117 171
61 199 79 217
193 65 221 101
222 153 239 163
249 94 262 105
296 128 316 136
295 151 314 159
296 174 314 182
294 208 314 218
387 99 405 109
387 132 405 142
426 205 445 217
429 269 458 283
474 256 490 271
477 302 488 313
335 268 350 280
261 300 271 312
293 308 305 317
156 411 176 421
154 425 165 453
284 408 298 421
443 414 457 424
521 447 539 457""",
'illinois':"""303 84 326 95
305 98 327 117
277 89 289 105
309 140 323 152
308 159 321 175
355 162 379 170
358 183 376 194
356 263 372 273
379 358 398 374
290 323 320 333
101 508 131 535
147 525 159 538
230 482 245 493
285 433 308 446
69 442 87 452""",
'lakewood':"""320 218 372 226 368 239 332 238 332 231 320 231
334 248 355 246 361 262 343 266
344 281 364 281 364 315 353 315 353 298 344 298
342 373 355 402
331 437 345 449
329 478 353 491
340 524 356 537
341 550 357 569
312 567 329 585
111 257 126 269
194 258 205 270
252 217 267 226
210 100 222 111
147 88 160 100
171 88 184 104
287 186 299 198
281 279 294 292
426 125 444 143""",
'trunk':"""92 16 123 40 93 63 77 50
140 110 175 82 193 101 156 135
137 193 201 115 333 232 256 322 246 312 235 323 127 231 143 216 131 206
89 268 115 237 233 342 208 372
413 55 453 19 473 42 433 78
498 91 538 51 558 72 521 105
559 152 595 111 598 137 576 169
342 268 357 254 382 277 368 292"""}

def points(row):
    a=list(map(int,row.split()))
    if len(a)==4:
        x,y,u,v=a
        a=[x,y,u,y,u,v,x,v]
    return np.array(a).reshape(-1,2)

def main(src,out):
    grid,tree=make_grid(src)
    ids=list(grid)
    city=sh.union_all(tree.geometries)
    plan=get('plan-buildings')
    m,err,check=register(seam)
    assert check<10
    # Follow the intersection of the printed cross street and each retained
    # longitudinal line. Do not move any surveyed building or the atlas.
    patch={}
    ties=[[3223,-2143],[3296,-1887],[3383,-1619]]
    for r in get('recovery'):
        if r['id'] in ('return-elm','return-main','return-commerce'):
            i=['return-elm','return-main','return-commerce'].index(r['id'])
            pts=r['points']
            x=ties[i][0]
            y=round(pts[2][1]+(pts[4][1]-pts[2][1])*(x-pts[2][0])/(pts[4][0]-pts[2][0]))
            ties[i]=[x,y]
            patch[r['id']]=dict(points=pts[:3]+[ties[i]]+pts[4:])
    assert len(patch)==3
    patch['trace-hawkins-south']=dict(name='Hawkins',points=[[3245,-2530]]+ties,
        detail='D08 sheets 17 and 18 locate Hawkins between Preston and Good. The approach north to Pacific remains approximate.')
    plan['updates'].update(patch)
    hist,buildings,water=sources(plan)
    net=json.loads((out/'plan-network.json').read_bytes())
    fitted=[sh.LineString(r[5]) for r in net]
    for row in patch.values():
        assert not sh.STRtree(buildings).query(sh.LineString(row['points']),predicate='intersects').size
    obstacles=[sh.STRtree(g) for g in (hist,fitted,buildings,water)]
    data=dict(updates=patch,registration={},additional=[],plans=[],cells=defaultdict(list),fits={})
    holds={};added=[];review={}
    def place(key,xy,name,block=None,sheet=None,area=None):
        ring=[[round(x*.3048/93684-96.7998,8),round(32.7776-y*.3048/110906,8)] for x,y in xy]
        g=sh.Polygon(list(map(exact,ring)))
        reasons=[title for title,ix in zip(['trace','estimate','prior','water'],obstacles) if ix.query(g,predicate='intersects').size]
        if not g.is_valid or g.area<(450 if area else 90):reasons.append('shape or size')
        if not city.covers(g):reasons.append('limits')
        if any(g.intersects(a) for a in added):reasons.append('overlap')
        if reasons:
            holds[key]=reasons
            return
        added.append(g)
        close=obstacles[0].query(g,predicate='dwithin',distance=16).size>0
        record=dict(id=key,name=name,rings=[ring],tight=bool(close))
        if area:
            source,district,label,*_=controls[area]
            note='1945 roof estimate. Shadow, tree cover and overhangs limit placement. Survival to March 2, 1947 remains unverified.'
            if key=='air-D104-cole-01':
                note='Small building near Elizabeth on the 1945 sheet and in Squire Haskins’ July 1947 view (Dallas Municipal Archives, Cole-1947-07). Presence in March is probable. Outline and use remain estimates.'
            if close:note+=' Check street clearance.'
            record.update(source=source,district=district,registration=area,address=label+' vicinity',note=note,
                          confidence='inferred',sheet='11a' if source=='D01' else '07a',block=None,shelter=False)
            data['additional'].append(record)
        else:
            record.update(sheet=sheet,block=block)
            data['plans'].append(record)
            for i in sorted(tree.query(g,predicate='intersects')):data['cells'][ids[i]].append(key)
    for n,blocks in plates.items():
        data['fits'][n]=dict(controls=4,checks=2,checkRmsFt=check)
        for b,lines in blocks.items():
            for j,row in enumerate(lines.splitlines(),1):
                shape,_,label=row.partition('|')
                pts=points(shape)+([620,370] if n==18 else [0,0])
                place(f'd08-{n}-{b}-{j:02}',np.c_[pts,np.ones(len(pts))]@m,label or f'Plan outline {b} / {j}',b,n)
    for area,(source,district,label,origin,scale,fit,checks) in controls.items():
        matrix,e,v=register(fit+checks)
        review[area]=[e,v]
        if area not in roofs:continue
        assert v<=(35 if area=='trunk' else 25),area
        data['registration'][area]=dict(source=source,originPx=origin,scale=scale,controls=fit,checks=checks,fitRmsFt=e,checkRmsFt=v,affine=matrix.round(8).tolist())
        for j,row in enumerate(roofs[area].splitlines(),1):
            pts=points(row)
            xy=np.c_[pts,np.ones(len(pts))]@matrix
            title=f'{label} · roof {j:02}'
            if area=='cole' and j==1:
                # Ground-plane estimate via July 1947 UNT medium image, 700 x 885.
                a=cv.getPerspectiveTransform(np.float32([[105,92],[545,83],[644,793],[34,808]]),np.float32([[1936,-13443],[2357,-13255],[2008,-12474],[1593,-12666]]))
                july=cv.perspectiveTransform(np.float32([[[265,131],[316,131],[316,154],[265,154]]]),a)[0]
                delta=float(np.linalg.norm(xy.mean(axis=0)-july.mean(axis=0)))
                review['coleCentreDifferenceFt']=round(delta,1)
                if delta<40:
                    xy=july.astype(float)
                    title='Cole Park building'
                else:raise ValueError(delta)
            place(f'air-{source}-{area}-{j:02}',xy,title,area=area)
    print(review,Counter(b['sheet'] for b in data['plans']),Counter(b['registration'] for b in data['additional']),Counter(s for row in holds.values() for s in row))
    data['park']=['Cole Park','park',[[1954,-13398],[2313,-13238],[1990,-12521],[1639,-12683]],
       'D300 and D301 sheet 4. D104 and Dallas Municipal Archives Cole-1947-07 show the courts toward Cambrick and a building toward Elizabeth. Estimated inner block, not a property line.']
    dump(out/'infill-review.json',dict(checks=review,held=holds))
    dump(ROOT/'infill.json',data)
if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
