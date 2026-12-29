"""Digitized D08 outlines on normalized 850 x 1000 frames, x right, y down.
Run python -B roadmap/gis/plan.py STUDY WORK before phase_index.py.
Modern crossings constrain placement only. One ring can cover several tenants.
"""
from network import *
from coverage import make_grid

# x, y, longitudinal street, transverse street. Last two (six on 24) per sheet held out.
C='COMMERCE ST'
M='MAIN ST'
T='TAYLOR ST'
A='CANTON ST'
H='HENRY ST'
R='S CROWDUS ST'
D='S MALCOLM X BLVD'
W='S WALTON ST'
L='ST LOUIS ST'
P='PRYOR ST'
ties={
 19:[(625,718,M,P),(802,938,C,R),(442,938,C,H),(810,506,'ELM ST','N CROWDUS ST'),
     (804,719,M,R),(624,937,C,P)],
 23:[(342,88,C,H),(695,84,C,R),(347,364,A,H),(702,646,T,R),
     (699,363,A,R),(702,504,'VIRGIL ST',R)],
 24:[(85,88,C,R),(777,85,C,W),(395,644,T,D),(781,643,T,W),(88,643,T,R),(396,923,L,D),
     (394,88,C,D),(87,365,A,R),(394,364,A,D),(781,365,A,W),(395,505,'VIRGIL ST',D),(88,505,'VIRGIL ST',R)]
}
def fit(t,roads):
    pts=[]
    for x,y,a,b in t:
        p=sh.union_all(roads[a]).intersection(sh.union_all(roads[b]))
        assert p.geom_type=='Point' and not p.is_empty,(a,b,p)
        pts.append([p.x,p.y])
    src=np.array([[x,y,1] for x,y,*_ in t])
    cut=6 if len(t)>6 else 4
    fit=np.linalg.lstsq(src[:cut],pts[:cut],rcond=None)[0]
    err=np.linalg.norm(src@fit-pts,axis=1)
    print(t[0],np.round(err,1),np.round([0,0,1]@fit))
    return fit,dict(checkRmsFt=round(float(np.mean(err[cut:]**2)**.5),1),controls=cut,checks=len(t)-cut)

# Each row is a printed mass or section, not a count of independent buildings.
# Four numbers indicate opposite corners. Longer sequences are perimeter vertices.
frames={
19:{
'485':"""563 167 585 164 632 164 632 271 563 271
668 158 777 155 779 264 669 268|The Spool Cotton Co.""",
'286':"""111 454 134 436 145 459 145 484 130 484
135 435 180 407 183 439 180 484 146 484 146 458
184 438 244 483
247 432 211 373 241 357 287 429 288 481 248 482
291 325 405 255 473 356 473 395 459 395 459 482 323 482 323 408 335 403|Outside Venetian Blind Co. complex
465 404 518 479""",
'488':"""531 435 549 479
554 405 588 479
591 403 624 479
627 432 663 478
667 431 686 431 686 408 704 408 704 477 667 477
708 432 745 477
748 438 762 438 762 427 781 427 781 477 748 477""",
'182':"""116 535 152 591
155 535 171 600
174 535 207 569
210 535 246 600
249 535 266 591
307 534 323 607""",
'480':"""342 534 378 578
380 534 419 590
422 534 457 601
459 534 496 575
499 534 550 601
552 534 569 601
571 534 590 585
593 534 627 586
630 534 685 574
688 534 705 584
707 534 743 576
746 534 786 569
753 590 786 612
540 618 573 694
599 618 632 694
634 618 671 694
674 618 708 694
711 625 786 694""",
'183':"""104 752 128 752 128 826 152 826 152 897 104 897
130 752 185 825
188 752 224 818
227 751 261 825
264 751 301 825
304 751 337 823
247 829 282 902
456 751 488 823
492 751 529 902
532 751 569 902
572 751 609 828""",
'184':"""712 751 747 819
750 751 788 786
750 859 774 859 774 868 787 868 787 905 750 905"""},
23:{
'184':"""103 127 143 222
146 126 205 204
208 124 243 203
247 181 323 220
135 272 151 272 151 239 184 239 184 335 135 335
248 239 323 280""",
'185':"""362 120 419 177
422 119 478 189
363 181 408 215
577 115 614 195
656 114 674 211
366 249 403 334
406 249 441 334
444 235 565 235 565 249 612 249 612 266 566 266 566 328 444 328|Welding and machine shop
568 268 615 326
618 240 675 328""",
'186':"""155 398 207 398 207 498 196 498
212 409 250 481
254 419 311 484""",
'187':"""366 398 513 494|Peaslee-Gaulbert Corp.
516 400 525 479
370 515 390 534
368 560 402 611
406 530 440 611
649 523 680 609""",
'188':"""368 679 381 708
384 679 395 708
399 679 408 706
369 715 398 722
369 727 398 735
369 739 398 747
369 752 398 760
369 763 398 772
416 679 448 725
416 730 448 771
453 680 482 771
495 678 524 757
526 678 558 759
562 678 600 764
602 678 639 764
642 678 680 764
391 800 423 808
401 814 424 835
408 841 444 851
422 861 435 882
448 864 463 883
475 855 485 882
489 796 497 826
508 852 526 880
538 861 548 883
554 861 567 883
578 862 585 883
594 861 601 883
609 858 616 883
622 858 629 883
635 858 642 883
646 824 673 824 673 831 685 831 685 883 646 883|Mt. Rose Baptist Church"""},
24:{
'191':"""105 121 179 121 179 218 105 201|Warehouse
182 122 218 218
258 120 296 217
299 120 373 120 373 216 328 216 328 186 324 186 324 216 299 216
165 274 179 317
184 250 218 336
220 250 254 336
257 238 313 280
257 285 310 295
257 299 310 314
257 318 312 336
316 244 372 336|Battery works""",
'196':"""553 122 594 217
626 140 654 157
634 167 655 200
665 122 715 217
719 122 758 216
423 262 445 274
458 306 471 323
492 241 527 328
549 250 565 329
568 241 603 330
607 241 645 331
649 242 680 242 680 252 758 252 758 330 649 330|Machine and grinding shop""",
'192':"""106 400 145 495
148 459 183 496
186 400 221 496
225 400 258 487
262 400 335 487
338 400 372 487
104 521 256 612
261 536 308 536 308 554 321 554 321 612 261 612
324 555 371 612""",
'197':"""427 400 485 490
488 400 510 490
513 400 545 490
548 400 603 490
606 398 753 489|American Seating Co.
427 522 513 609
516 522 571 609
576 518 601 518 601 538 588 538 588 586 576 586
594 566 606 593
621 565 643 597
684 514 718 523
688 565 710 591
736 555 752 586""",
'193':"""108 678 169 678 169 706 199 706 199 764 108 764|Fuller Brush Co.
171 678 231 678 231 764 201 764 201 703 171 703
234 678 266 764
269 678 371 764|Wholesale drugs
109 795 133 801
109 807 136 815
110 846 123 877
146 834 158 877
167 797 175 827
182 797 189 827
210 796 216 826
233 848 241 870
274 840 288 868
295 849 311 870
316 842 331 886
336 861 355 886
358 826 371 886""",
'198':"""421 678 466 765
469 678 528 765|Wholesale auto parts
531 678 567 765
570 678 605 765
609 690 637 753|Freeman Primitive Baptist Church
644 682 658 714
665 682 675 715
684 685 699 715
715 682 731 708
736 682 747 712
768 682 782 715
678 735 688 764
696 735 705 764
715 735 723 768
728 735 735 768
739 735 749 768
753 735 763 768
767 735 775 767
492 846 501 874
514 846 521 874
552 847 564 864
586 840 602 838 605 861 587 865
619 823 629 817 638 832 628 838
635 805 649 797 660 821 647 829"""}}

def revisions():
    old={r['id']:r for r in get('trace-recovery')}
    updates={}
    def replace(key,name,pts,loc):
        k='trace-'+key
        assert k in old
        updates[k]=dict(name=name,points=pts,location=loc,refs=['D08','D301','D290'],
          detail='D08 volume 1, sheets 19, 23 and 24 refine the Deep Ellum grid. Plans corrected through May 1950 distinguish Clover from Canton and Virgil from Taylor. '+loc+'.')
    replace('south-65','Pryor',old['trace-south-65']['points'],'Main to Commerce')
    replace('henry','Henry',[[4648,-1932],[4687,-1759],[4725,-1585],[4750,-1409],[4798,-1239]],'Commerce to Taylor')
    replace('south-17','Crowdus',[[5096,-2042],[5126,-1863],[5167,-1692],[5206,-1520],[5244,-1345],[5282,-1180],[5332,-999]],'Commerce to St. Louis')
    replace('south-16','Duncan',[[5481,-2132],[5523,-1955],[5563,-1785],[5603,-1614],[5644,-1438],[5686,-1270]],'Commerce to Taylor Alley')
    replace('south-15','Walton',[[6007,-2068],[6048,-1896],[6089,-1719],[6131,-1548]],'Clover to Taylor')
    replace('st-louis','St. Louis',[[4936,-907],[5332,-999],[5731,-1095],[5962,-1149]],'Southern frontage on sheets 23 and 24')
    replace('taylor','Taylor',[[4798,-1239],[4942,-1266]],'Henry to the fitted Taylor corridor')
    replace('eureka','Eureka',[[4606,-1371],[4750,-1409]],'West of Henry, sheet 23 only. Diagonal connection under review')
    replace('canton-east','Clover Alley',[[4412,-1693],[4687,-1759],[5126,-1863],[5523,-1955],[6007,-2068]],'Between Commerce and Canton. Continuations beyond the study remain unresolved')
    return updates

# Shorter connectors. Points agree with fitted street crossings where available.
extras=[
 ['Virgil',[[4750,-1409],[5206,-1520]],'23, from Henry to Crowdus'],
 ['Virgil',[[5603,-1614],[6089,-1719]],'24, from Duncan to Walton'],
 ['Taylor Alley',[[4882,-1075],[5282,-1180],[5686,-1270],[6154,-1371]],'23 and 24, south of Taylor'],
 ['Unnamed approach',[[6007,-2068],[6552,-2202],[6866,-2279],[7170,-2344]],'D301/8 east of Walton. Original trace retained. Name unresolved'],
 ['Unnamed approach',[[3620,-1480],[3760,-1550],[3930,-1590],[4140,-1610],[4330,-1640],[4412,-1693]],'D301/8 west of Clover. Original trace retained. Name unresolved']]
def main(src,out):
    grid,tree=make_grid(src)
    ids=list(grid)
    city=sh.union_all(tree.geometries)
    roads=defaultdict(list)
    for r in get('phase0')['roads']+get('road-review')['extra']:
        roads[r[2]].append(line(r))
    patch=revisions()
    plan=dict(holds={'R14-015':'D08/24 shows buildings across the earlier diagonal estimate. Eakins follows the southeastern edge.'},updates=patch,extras=extras,additional=[],registration={},cells=defaultdict(list))
    net=json.loads((out/'network.json').read_bytes())
    remove=[r for r in net if r[5][0] in [[5244,-1345],[6089,-1719]] and r[0] in ('S CROWDUS ST','S WALTON ST')]
    print('Subsumed estimates',len(remove))
    net=[r for r in net if r not in remove]
    hist,buildings,water=sources(plan)
    for pts in [v['points'] for v in patch.values()]+[r[1] for r in extras]:
        assert not sh.STRtree(buildings).query(sh.LineString(pts),predicate='intersects').size,pts
    checks=[sh.STRtree(g) for g in [hist,[sh.LineString(r[5]) for r in net],buildings,water]]
    held={};added=[];risk=[]
    def ll(x,y):
        return [round(x*.3048/93684-96.7998,8),round(32.7776-y*.3048/110906,8)]
    for sheet,t in ties.items():
        matrix,info=fit(t,roads)
        assert info['checkRmsFt']<10
        plan['registration'][sheet]=info
        for block,rows in frames[sheet].items():
            for j,row in enumerate(rows.splitlines(),1):
                key=f'd08-{sheet}-{block}-{j:02}'
                coords,_,name=row.partition('|')
                p=list(map(int,coords.split()))
                if len(p)==4:
                    l,u,r,b=p
                    p=[l,u,r,u,r,b,l,b]
                ring=[ll(*([x,y,1]@matrix)) for x,y in zip(p[::2],p[1::2])]
                g=sh.Polygon(list(map(exact,ring)))
                assert g.is_valid and city.covers(g),key
                conflicts=[label for label,idx in zip(['trace','estimate','prior','water'],checks) if idx.query(g,predicate='intersects').size]
                if any(g.intersects(a) for a in added):conflicts.append('plan')
                if conflicts:
                    held[key]=conflicts
                    continue
                dist=min(g.distance(h) for h in hist)
                if dist<16:risk.append(key)
                added.append(g)
                plan['additional'].append(dict(id=key,name=name or 'Plan outline '+str(block)+' / '+str(j),sheet=sheet,block=block,rings=[ring],tight=dist<16))
                for i in sorted(tree.query(g,predicate='intersects')):
                    plan['cells'][ids[i]].append(key)
    print(len(added),len(held),len(risk),list(plan['cells']),Counter(b['sheet'] for b in plan['additional']))
    dump(ROOT/'plan-buildings.json',plan)
    dump(out/'plan-review.json',dict(held=held,tight=risk,removed=remove))
    dump(out/'plan-network.json',net)
if __name__=='__main__':
    main(*map(Path,sys.argv[1:]))
