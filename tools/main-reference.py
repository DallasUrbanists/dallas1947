"""Rebuild the independent modern reference layers. Run from the project root.
Default to Main. Use --street elm to write a candidate under reports/elm-review.
Pass a cache directory for offline reuse.
Review changes in IDs, dates, units and coverage before accepting a new edition.
"""
import http.client, time
import argparse, json, re, urllib.parse, urllib.request
from pathlib import Path
from datetime import datetime, timezone

parser=argparse.ArgumentParser()
parser.add_argument('--street', default='main', choices=['main','elm','commerce','jackson','wood','young','pacific','record','harwood','akard','austin','ervay','stpaul','lamar','houston','poydras','pearl','martin','market','murphy','browder','kendall','lane','bryan','matilda','colorado','colonial','lindsley','myrtle','seventh','corinth','liveoak','bishop','columbia','brooklyn','burlington','eighth','hillcrest','marlborough','tremont','tyler','brandon','cantegral','tate','waverly','lancaster','paulus','prescott','exline','forney','fairview','marsalis','viaduct','gaston','beckley','abrams','hawkins','preston','sixth','ross','maple','peak','henderson','skillman','griffin','saner','lemmon','douglas','field','latimer','mcmillan','swiss','good','prestonrd','university','oakland','canton','capitol','kenwell','throckmorton','state','cedarsprings','cole','beacon','edgefield','second','forest','bowen','haskell','mckinney','jeffersonblvd','exposition','parry','stone','prather','parkavenue','olive'])
parser.add_argument('cache', nargs='?')
parser.add_argument('--reuse',action='store_true', help='Reuse cached responses except the road query')
args=parser.parse_args()
slug=args.street
name='MALCOLM X' if slug=='oakland' else 'PRESTON' if slug=='prestonrd' else '6TH' if slug=='sixth' else 'HOUSTON' if slug=='viaduct' else '8TH' if slug=='eighth' else 'LIVE OAK' if slug=='liveoak' else '7TH' if slug=='seventh' else 'CEDAR SPRINGS' if slug=='cedarsprings' else 'MARTIN LUTHER KING JR' if slug=='forest' else 'JEFFERSON' if slug=='jeffersonblvd' else 'PARK' if slug=='parkavenue' else 'ST PAUL' if slug=='stpaul' else slug.upper()
cache=Path(args.cache or f'reports/{slug}-raw')
out=Path('atlas' if slug=='main' else f'reports/{slug}-review')
out.mkdir(exist_ok=True, parents=True)
cache.mkdir(exist_ok=True, parents=True)
arc = 'https://services2.arcgis.com/rwnOSbfKSwyTBcwN/ArcGIS/rest/services/'
plan = 'Dallas_Thoroughfare_and_CBD_Plan'
walk = 'Dallas_Sidewalk_Master_Plan_June2021'
roads = 'https://gis.dallascityhall.com/arcgis/rest/services/Basemap/DallasAreaRoads/MapServer/2'
axis = [[-96.810846,32.777999],[-96.80965,32.778455],[-96.792454,32.782084],
        [-96.786350,32.783357],[-96.774957,32.785659],[-96.773565,32.785762],[-96.767631,32.791106]]
if slug=='elm':
    axis=[[-96.81084,32.778],[-96.8096,32.77857],[-96.80887,32.7787],[-96.80808,32.77958],
          [-96.79237,32.78288],[-96.78666,32.78405],[-96.77557,32.78627],[-96.76253,32.79707]]
if slug=='commerce':
    # Follow both bends at the postal complex, then the southern plaza portal.
    axis=[[-96.8738,32.77113],[-96.87244,32.77183],[-96.87124,32.77242],
          [-96.8711,32.7745],[-96.87042,32.77546],[-96.86961,32.77562],
          [-96.8667,32.77518],[-96.86526,32.77485],[-96.8631,32.77298],
          [-96.85668,32.77280],[-96.848,32.77267],[-96.84145,32.77269],
          [-96.83935,32.77293],[-96.8316,32.77302],[-96.8236,32.77471],
          [-96.813,32.777],[-96.81108,32.77775],[-96.8095,32.77836],
          [-96.8076,32.77808],[-96.79225,32.78135],[-96.78615,32.7826],
          [-96.7763,32.78455],[-96.7738,32.78488],[-96.7660,32.78285]]
if slug=='wood':
    axis=[[-96.80718,32.77660],[-96.80365,32.77735],[-96.80284,32.77752],
          [-96.80227,32.77765],[-96.80164,32.77793],[-96.80034,32.77820],
          [-96.79811,32.77867],[-96.79502,32.77934],[-96.79345,32.77965],
          [-96.79273,32.77987],[-96.79184,32.78045],[-96.79065,32.78125]]
suffix=' AVE' if slug=='paulus' else ' RD' if slug=='lancaster' else ' AVE' if slug=='prescott' else ' ST' if slug=='exline' else ' RD' if slug=='forney' else ' AVE' if slug=='fairview' else ' AVE' if slug=='marsalis' else ' ST VIADUCT' if slug=='viaduct' else ' AVE' if slug=='gaston' else ' AVE' if slug=='beckley' else ' RD' if slug=='abrams' else ' ST' if slug=='hawkins' else ' ST' if slug=='preston' else ' ST' if slug=='sixth' else ' AVE' if slug=='ross' else ' AVE' if slug=='maple' else ' ST' if slug=='peak' else ' AVE' if slug=='henderson' else ' ST' if slug=='skillman' else ' ST' if slug=='griffin' else ' AVE' if slug=='saner' else ' AVE' if slug=='lemmon' else ' AVE' if slug=='douglas' else ' ST' if slug=='field' else ' ST' if slug=='latimer' else ' AVE' if slug=='mcmillan' else ' AVE' if slug=='swiss' else ' ST' if slug=='good' else ' RD' if slug=='prestonrd' else ' BLVD' if slug=='university' else ' BLVD' if slug=='oakland' else ' ST' if slug=='canton' else ' AVE' if slug=='capitol' else ' ST' if slug=='kenwell' else ' DR' if slug=='waverly' else ' ST' if slug=='tate' else ' ST' if slug=='tremont' else ' AVE' if slug=='marlborough' else ' RD' if slug=='hillcrest' else ' AVE' if slug=='brooklyn' else ' AVE' if slug=='columbia' else ' AVE' if slug=='bishop' else ' AVE' if slug=='lindsley' else ' RD' if slug=='cedarsprings' else ' BLVD' if slug in ('burlington','colorado','forest','jeffersonblvd') else ' AVE' if slug in ('colonial','pacific','cole','second','edgefield','haskell','mckinney','exposition','parry','parkavenue') else ' ST'
if slug=='young':
    axis=[[-96.806955,32.775855],[-96.802608,32.776778],[-96.800493,32.777029],[-96.793737,32.77855],[-96.791583,32.780076],[-96.79055,32.78082]]
if slug=='pacific':
    axis=[[-96.808308,32.780327],[-96.79260,32.783644],[-96.78948,32.78458],[-96.78775,32.78544],[-96.7839,32.78635],[-96.7796,32.7873],[-96.7761,32.7869],[-96.7745,32.78575]]
if slug=='record':
    axis=[[-96.8060978,32.7760285],[-96.8067353,32.7782682],[-96.8074246,32.7805031],[-96.8082772,32.7834053]]
# Northbound terrain guides are confined to the mapped approach controls.
if slug=='lamar':
    axis=[[-96.80242,32.77304],[-96.80343,32.77660],[-96.80473,32.78106],[-96.80813,32.78463]]
if slug=='houston':
    axis=[[-96.80695,32.77585],[-96.80831,32.78033],[-96.80896,32.78324]]
if slug=='poydras':
    axis=[[-96.80258,32.77320],[-96.80261,32.77678],[-96.80389,32.78124]]
if slug=='austin':
    axis=[[-96.80323,32.77285],[-96.8043,32.77642],[-96.80566,32.7809]]
if slug=='ervay':
    axis=[[-96.77727,32.76152],[-96.79118,32.77275],[-96.795,32.77603],[-96.79628,32.77796],[-96.79756,32.78257],[-96.80098,32.78548]]
if slug=='stpaul':
    axis=[[-96.78247,32.76804],[-96.7898,32.77207],[-96.79244,32.7756],[-96.79466,32.77833],[-96.79613,32.78288],[-96.804,32.78933]]
if slug=='pearl':
    axis=[[-96.785,32.773],[-96.79158,32.78008],[-96.7926,32.78364],[-96.799,32.79],[-96.804,32.794]]
if slug=='martin':
    axis=[[-96.8023372,32.7791969],[-96.802557,32.7799356]]
if slug=='market':
    axis=[[-96.8048,32.7749],[-96.80517,32.77623],[-96.80654,32.78068],[-96.80725,32.7832]]
if slug=='olive':
    axis=[[-96.7929,32.782],[-96.794,32.785],[-96.8,32.79],[-96.81,32.792]]
if slug=='browder':
    axis=[[-96.785,32.766],[-96.794,32.774],[-96.7975,32.77768],[-96.79854,32.78]]
if slug=='murphy':
    axis=[[-96.80133,32.7786],[-96.80155,32.77936],[-96.802,32.78085],[-96.8022,32.7816]]
if slug=='kendall':
    axis=[[-96.8008526,32.7787564],[-96.8010635,32.7794653]]
if slug=='lane':
    axis=[[-96.7974797,32.7794778],[-96.7976871,32.7801749]]
if slug=='parkavenue':
    axis=[[-96.784,32.769],[-96.792,32.777],[-96.7937373,32.7785499],[-96.7940304,32.7795356]]
if slug=='prather':
    axis=[[-96.7959077,32.7798163],[-96.7961142,32.7805104]]
if slug=='stone':
    axis=[[-96.7983636,32.7808215],[-96.7985861,32.7815693]]
if slug=='mckinney':
    axis=[[-96.80897,32.78325],[-96.80489,32.78618],[-96.80289,32.79283],[-96.80084,32.8],[-96.801,32.8018],[-96.79576,32.80883],[-96.791,32.81619],[-96.78517,32.82724],[-96.78266,32.83116]]
if slug=='jeffersonblvd':
    axis=[[-96.812,32.758],[-96.811,32.754],[-96.812,32.7504],[-96.8245,32.7432],[-96.8394,32.7431],[-96.8528,32.7469],[-96.8603,32.7482],[-96.8696,32.7442],[-96.8781,32.7407]]
if slug=='exposition':
    axis=[[-96.7756,32.7863],[-96.77496,32.78566],[-96.77284,32.78393],[-96.7663,32.78216]]
if slug=='parry':
    axis=[[-96.767,32.78285],[-96.763,32.787],[-96.754,32.794],[-96.748,32.799]]
if slug=='forest': axis=[[-96.799,32.752],[-96.78,32.76],[-96.759,32.779]]
if slug=='bowen': axis=[[-96.814,32.802],[-96.807,32.803],[-96.798,32.804],[-96.793,32.805]]
if slug=='haskell': axis=[[-96.802,32.813],[-96.794,32.81],[-96.785,32.802],[-96.773,32.792],[-96.765,32.785],[-96.742,32.787],[-96.725,32.785]]
if slug=='second': axis=[[-96.77,32.783],[-96.76,32.774],[-96.743,32.757],[-96.718,32.737]]
if slug=='edgefield': axis=[[-96.844,32.78],[-96.844,32.76],[-96.844,32.74],[-96.844,32.715],[-96.844,32.695]]
if slug=='beacon': axis=[[-96.766,32.81],[-96.7564,32.8011],[-96.7464,32.793]]
if slug=='bryan': axis=[[-96.798, 32.784], [-96.784, 32.791], [-96.77, 32.802], [-96.758, 32.812]]
if slug=='matilda': axis=[[-96.769, 32.804], [-96.769, 32.821], [-96.769, 32.837], [-96.769, 32.851]]
if slug=='cole': axis=[[-96.805, 32.797], [-96.802, 32.808], [-96.795, 32.82], [-96.79, 32.83]]
if slug=='cedarsprings': axis=[[-96.8, 32.789], [-96.81, 32.803], [-96.823, 32.81], [-96.842, 32.83], [-96.85, 32.846]]
if slug=='colorado': axis=[[-96.874, 32.755], [-96.843, 32.758], [-96.82, 32.759], [-96.803, 32.752]]
if slug=='colonial': axis=[[-96.78, 32.766], [-96.77, 32.754], [-96.76, 32.74], [-96.75, 32.728]]
if slug=='lindsley': axis=[[-96.773, 32.785], [-96.754, 32.795], [-96.731, 32.805]]
if slug=='myrtle': axis=[[-96.776, 32.767], [-96.763, 32.756], [-96.746, 32.741]]
if slug=='seventh': axis=[[-96.856, 32.749], [-96.83, 32.748], [-96.803, 32.747]]
if slug=='corinth': axis=[[-96.797,32.754],[-96.781,32.767]] # Central comparison only
if slug=='liveoak': axis=[[-96.797, 32.783], [-96.778, 32.794]]
if slug=='state': axis=[[-96.797, 32.795], [-96.792, 32.804]]
if slug=='bishop': axis=[[-96.827, 32.726], [-96.828, 32.76]]
if slug=='columbia': axis=[[-96.771, 32.789], [-96.746, 32.803]]
if slug=='throckmorton': axis=[[-96.819, 32.806], [-96.802, 32.823]]
if slug=='brooklyn': axis=[[-96.882, 32.736], [-96.818, 32.737]]
if slug=='burlington': axis=[[-96.882, 32.734], [-96.832, 32.734]]
if slug=='eighth': axis=[[-96.857, 32.747], [-96.796, 32.745]]
if slug=='hillcrest': axis=[[-96.797, 32.823], [-96.786, 32.899]]
if slug=='marlborough': axis=[[-96.855, 32.714], [-96.847, 32.752]]
if slug=='tremont': axis=[[-96.775, 32.792], [-96.736, 32.81]]
if slug=='tyler': axis=[[-96.839, 32.703], [-96.836, 32.762]]
if slug=='brandon': axis=[[-96.899, 32.7328], [-96.8824, 32.7312], [-96.86, 32.732], [-96.846, 32.7316]]
if slug=='cantegral': axis=[[-96.792, 32.783], [-96.788, 32.792]]
if slug=='tate': axis=[[-96.856, 32.7316], [-96.8469, 32.7316]]
if slug=='waverly': axis=[[-96.851, 32.717], [-96.849, 32.76]]
if slug=='lancaster': axis=[[-96.80456,32.719],[-96.80454,32.715],[-96.80277,32.70978],[-96.799,32.703],[-96.79383,32.69546],[-96.78959,32.68623]]
if slug=='paulus': axis=[[-96.751, 32.799], [-96.754, 32.814]]
if slug=='prescott': axis=[[-96.81729,32.81585],[-96.81047,32.8217],[-96.80237,32.8216]]
if slug=='exline': axis=[[-96.763, 32.752], [-96.752, 32.762]]
if slug=='forney': axis=[[-96.738, 32.785], [-96.65, 32.78]]
if slug=='fairview': axis=[[-96.7561,32.7976],[-96.7465,32.7891],[-96.733,32.7894]]
if slug=='marsalis': axis=[[-96.816, 32.757], [-96.814, 32.66]]
if slug=='viaduct': axis=[[-96.807, 32.776], [-96.816, 32.757]]
if slug=='gaston': axis=[[-96.79, 32.785], [-96.727, 32.813]]
if slug=='beckley': axis=[[-96.825, 32.78], [-96.823, 32.66]]
if slug=='abrams': axis=[[-96.752, 32.81], [-96.752, 32.852]]
if slug=='hawkins': axis=[[-96.79, 32.78], [-96.789, 32.789]]
if slug=='preston': axis=[[-96.791, 32.78], [-96.79, 32.789]]
if slug=='sixth': axis=[[-96.853, 32.75], [-96.804, 32.747]]
if slug=='ross': axis=[[-96.807, 32.782], [-96.763, 32.817]]
if slug=='maple': axis=[[-96.801, 32.795], [-96.853, 32.836]]
if slug=='peak': axis=[[-96.762, 32.78], [-96.799, 32.817]]
if slug=='henderson': axis=[[-96.745, 32.789], [-96.79, 32.837]]
if slug=='skillman': axis=[[-96.756, 32.806], [-96.73, 32.9]]
if slug=='griffin': axis=[[-96.804, 32.77], [-96.803, 32.788]]
if slug=='saner': axis=[[-96.878, 32.717], [-96.79, 32.717]]
if slug=='lemmon': axis=[[-96.79, 32.8], [-96.86, 32.86]]
if slug=='douglas': axis=[[-96.812, 32.8], [-96.81, 32.91]]
if slug=='field': axis=[[-96.802, 32.776], [-96.807, 32.795]]
if slug=='latimer': axis=[[-96.78, 32.78], [-96.77, 32.746]]
if slug=='mcmillan': axis=[[-96.766, 32.805], [-96.771, 32.832]]
if slug=='swiss': axis=[[-96.79, 32.78], [-96.746, 32.817]]
if slug=='good': axis=[[-96.79, 32.775], [-96.79, 32.793]]
if slug=='prestonrd': axis=[[-96.801,32.822],[-96.804,32.837],[-96.804,32.865],[-96.804,32.89],[-96.804,32.92],[-96.804,32.95],[-96.804,32.98],[-96.795,33.01]]
if slug=='university': axis=[[-96.85, 32.845], [-96.74, 32.845]]
if slug=='oakland': axis=[[-96.78, 32.785], [-96.76, 32.735]]
if slug=='canton': axis=[[-96.8, 32.775], [-96.77, 32.786]]
if slug=='capitol': axis=[[-96.79, 32.8], [-96.77, 32.82]]
if slug=='kenwell': axis=[[-96.835, 32.84], [-96.835, 32.853]]
corridors={'kenwell':'-96.86,32.83,-96.81,32.87','capitol':'-96.81,32.79,-96.75,32.84','canton':'-96.81,32.76,-96.76,32.8','oakland':'-96.8,32.72,-96.74,32.8','university':'-96.87,32.83,-96.72,32.86','prestonrd':'-96.84,32.8,-96.77,33.02','good':'-96.8,32.77,-96.777,32.805','swiss':'-96.8,32.77,-96.73,32.83','mcmillan':'-96.783,32.79,-96.75,32.843','latimer':'-96.795,32.73,-96.75,32.79','field':'-96.82,32.76,-96.79,32.81','douglas':'-96.84,32.79,-96.79,32.94','lemmon':'-96.88,32.789,-96.78,32.88','saner':'-96.91,32.7,-96.77,32.74','griffin':'-96.82,32.75,-96.78,32.80','skillman':'-96.772,32.79,-96.7,32.94','henderson':'-96.8,32.778,-96.735,32.845','peak':'-96.81,32.767,-96.751,32.831','maple':'-96.875,32.783,-96.787,32.854','ross':'-96.82,32.77,-96.744,32.83','sixth':'-96.872,32.736,-96.79,32.765','preston':'-96.8010,32.7750,-96.7780,32.7970','hawkins':'-96.8000,32.7750,-96.7770,32.7970','abrams':'-96.771,32.795,-96.723,32.89','beckley':'-96.86,32.59,-96.79,32.81','gaston':'-96.811,32.77,-96.7,32.84','viaduct':'-96.828,32.749,-96.798,32.782','marsalis':'-96.83,32.59,-96.79,32.77','fairview':'-96.7600,32.7840,-96.7370,32.8060','forney':'-96.748,32.747,-96.63,32.815','exline':'-96.7730,32.7470,-96.7500,32.7690','prescott':'-96.8240,32.8100,-96.8010,32.8320','paulus':'-96.7610,32.7940,-96.7380,32.8160','lancaster':'-96.8190,32.6440,-96.7960,32.6660','waverly':'-96.8650,32.7110,-96.8420,32.7330','tate':'-96.8700,32.7256,-96.8470,32.7476','cantegral':'-96.8020,32.7730,-96.7800,32.7950','brandon':'-96.9050,32.7210,-96.8830,32.7430','tyler':'-96.8490,32.6930,-96.8270,32.7150','tremont':'-96.7850,32.7820,-96.7630,32.8040','marlborough':'-96.8650,32.7040,-96.8430,32.7260','hillcrest':'-96.8070,32.8130,-96.7850,32.8350','eighth':'-96.87,32.736,-96.848,32.758','burlington':'-96.891,32.721,-96.869,32.743','brooklyn':'-96.893,32.725,-96.871,32.747','throckmorton':'-96.831,32.793,-96.809,32.815','columbia':'-96.782,32.778,-96.760,32.800','bishop':'-96.839,32.714,-96.817,32.736','state':'-96.808,32.789,-96.786,32.811','liveoak':'-96.806,32.774,-96.784,32.796','corinth':'-96.824,32.721,-96.802,32.743','seventh':'-96.87,32.737,-96.848,32.759','myrtle':'-96.787,32.753,-96.765,32.775','lindsley':'-96.78,32.775,-96.758,32.797','colonial':'-96.795,32.75,-96.772,32.771','colorado':'-96.89,32.743,-96.867,32.766','cedarsprings':'-96.815,32.782,-96.795,32.803','cole':'-96.816,32.789,-96.79,32.81','matilda':'-96.778,32.798,-96.759,32.82','bryan':'-96.803,32.78,-96.782,32.798','beacon':'-96.776,32.805,-96.753,32.827','edgefield':'-96.857,32.759,-96.834,32.78','second':'-96.778,32.768,-96.757,32.79','haskell':'-96.81,32.803,-96.791,32.82','bowen':'-96.82,32.795,-96.804,32.813','forest':'-96.805,32.746,-96.785,32.765','jeffersonblvd':'-96.807,32.739,-96.790,32.760','mckinney':'-96.815,32.781,-96.799,32.796','exposition':'-96.779,32.778,-96.761,32.792','parry':'-96.77,32.778,-96.743,32.805','stone':'-96.8,32.78,-96.797,32.782','prather':'-96.797,32.779,-96.795,32.781','parkavenue':'-96.796,32.767,-96.781,32.781','lane':'-96.799,32.779,-96.796,32.781','kendall':'-96.802,32.778,-96.8,32.78','murphy':'-96.804,32.778,-96.8,32.782','browder':'-96.8,32.765,-96.782,32.781','olive':'-96.813,32.78,-96.79,32.796','market':'-96.81,32.771,-96.801,32.787','martin':'-96.804,32.778,-96.801,32.781','pearl':'-96.807,32.768,-96.779,32.798','stpaul':'-96.806,32.766,-96.78,32.792','ervay':'-96.803,32.757,-96.773,32.788','austin':'-96.807,32.762,-96.791,32.784','lamar':'-96.810,32.772,-96.801,32.786','houston':'-96.811,32.771,-96.805,32.785','poydras':'-96.805,32.772,-96.801,32.783','akard':'-96.802,32.774,-96.794,32.783','harwood':'-96.806,32.785,-96.792,32.797','record':'-96.810,32.771,-96.803,32.786'}
queries={}
def get(name,url,params):
    path=cache/(name+'.json')
    queries[name]=url+'?'+urllib.parse.urlencode(params)
    if not args.cache and not (args.reuse and path.exists() and name not in ('roadelm','roadabrams','majorabrams')):
        req=urllib.request.Request(url+'?'+urllib.parse.urlencode(params), headers={'User-Agent':'Dallas1947-Atlas/1.0'})
        for attempt in range(3):
            try:
                with urllib.request.urlopen(req,timeout=120) as res:
                    payload=res.read()
                break
            except (http.client.RemoteDisconnected, http.client.IncompleteRead, TimeoutError):
                if attempt==2: raise
                time.sleep(2**attempt)
        path.write_bytes(payload)
    data=json.loads(path.read_bytes())
    if data.get('exceededTransferLimit') or 'error' in data or 'remark' in data:
        raise ValueError(name+' incomplete response')
    return data

def point(p):
    return [round(v,7) for v in p]
def records(key,service,layer,field,value,columns):
    url=roads[:-1]+str(layer) if service is None else arc+service+'/FeatureServer/'+str(layer)
    params=dict(where="UPPER("+field+")='"+value+"'",outSR=4326,outFields='*',f='json')
    if slug=='elm' and service is None:
        params.update(where="UPPER(FULLSTREETNAME) LIKE '%ELM%'",geometry='-96.812,32.777,-96.76,32.799',geometryType='esriGeometryEnvelope',inSR=4326)
    if slug in ('commerce','jackson'):
        params.update(where=f"UPPER({field}) LIKE '%{name}%'")
        if service is None:
            params.update(geometry='-96.92,32.74,-96.74,32.82',geometryType='esriGeometryEnvelope',inSR=4326)
    if slug in ('wood','young','pacific','record','harwood','akard','austin','ervay','stpaul','lamar','houston','poydras','pearl','martin','market','murphy','browder','kendall','lane','bryan','matilda','colorado','colonial','lindsley','myrtle','seventh','corinth','liveoak','bishop','columbia','brooklyn','burlington','eighth','hillcrest','marlborough','tremont','tyler','brandon','cantegral','tate','waverly','lancaster','paulus','prescott','exline','forney','fairview','marsalis','viaduct','gaston','beckley','abrams','hawkins','preston','sixth','ross','maple','peak','henderson','skillman','griffin','saner','lemmon','douglas','field','latimer','mcmillan','swiss','good','prestonrd','university','oakland','canton','capitol','kenwell','throckmorton','state','cedarsprings','cole','beacon','edgefield','second','forest','bowen','haskell','mckinney','jeffersonblvd','exposition','parry','stone','prather','parkavenue','olive'):
        # Avoid matching Harwood, Woodall Rodgers and every Woodcrest.
        values=','.join("'"+prefix+value+"'" for prefix in ("","W ","E ","WEST ","EAST ","N ","S "))
        if slug=='tate': values+=",'BRANDON ST'" if value.endswith(' ST') else ",'BRANDON'"
        if slug=='waverly' and value=='WAVERLY DR':
            values+=",'WAVERLY AVE','S WAVERLY AVE','N WAVERLY AVE','RUGGED DR'"
        if slug=='lancaster' and value=='LANCASTER RD':
            values+=",'LANCASTER AVE','S LANCASTER AVE','N LANCASTER AVE'"
        if slug=='paulus' and value=='PAULUS AVE':
            values+=",'PAULUS ST','S PAULUS ST','N PAULUS ST'"
        if slug=='prescott' and value=='PRESCOTT AVE':
            values+=",'PRESCOTT ST','S PRESCOTT ST','N PRESCOTT ST'"
        if slug=='exline' and value=='EXLINE ST':
            values+=",'EXLINE AVE','S EXLINE AVE','N EXLINE AVE'"
        if slug=='forney' and value=='FORNEY RD':
            values+=",'FORNEY AVE','S FORNEY AVE','N FORNEY AVE'"
        if slug=='fairview' and value=='FAIRVIEW AVE':
            values+=",'FAIRVIEW ST','S FAIRVIEW ST','N FAIRVIEW ST'"
        if slug=='marsalis' and value=='MARSALIS AVE':
            values+=",'MARSALIS ST','S MARSALIS ST','N MARSALIS ST'"
        if slug=='viaduct' and value=='HOUSTON ST VIADUCT':
            values+=",'HOUSTON VIA','S HOUSTON VIA','N HOUSTON VIA'"
        if slug=='gaston' and value=='GASTON AVE':
            values+=",'GASTON ST','S GASTON ST','N GASTON ST'"
        if slug=='beckley' and value=='BECKLEY AVE':
            values+=",'BECKLEY RD','S BECKLEY RD','N BECKLEY RD','BECKLEY ST','S BECKLEY ST','N BECKLEY ST'"
        if slug=='abrams' and value=='ABRAMS RD':
            values+=",'ABRAMS ST','S ABRAMS ST','N ABRAMS ST','ABRAMS PKWY'"
        if slug=='hawkins' and value=='HAWKINS ST':
            values+=",'HAWKINS AVE','S HAWKINS AVE','N HAWKINS AVE'"
        if slug=='preston' and value=='PRESTON ST':
            values+=",'PRESTON AVE','S PRESTON AVE','N PRESTON AVE','S CESAR CHAVEZ BLVD','N CESAR CHAVEZ BLVD'"
        if slug=='sixth' and value=='6TH ST':
            values+=",'SIXTH ST','S SIXTH ST','N SIXTH ST'"
        if slug=='ross' and value=='ROSS AVE':
            values+=",'ROSS ST','S ROSS ST','N ROSS ST'"
        if slug=='maple' and value=='MAPLE AVE':
            values+=",'MAPLE ST','S MAPLE ST','N MAPLE ST'"
        if slug=='peak' and value=='PEAK ST':
            values+=",'PEAK AVE','S PEAK AVE','N PEAK AVE'"
        if slug=='henderson' and value=='HENDERSON AVE':
            values+=",'HENDERSON ST','S HENDERSON ST','N HENDERSON ST'"
        if slug=='skillman' and value=='SKILLMAN ST':
            values+=",'SKILLMAN AVE','S SKILLMAN AVE','N SKILLMAN AVE'"
        if slug=='griffin' and value=='GRIFFIN ST':
            values+=",'GRIFFIN AVE','S GRIFFIN AVE','N GRIFFIN AVE'"
        if slug=='saner' and value=='SANER AVE':
            values+=",'SANER ST','S SANER ST','N SANER ST'"
        if slug=='lemmon' and value=='LEMMON AVE':
            values+=",'LEMMON ST','LEMMON AVE E','WEBB CHAPEL RD'"
        if slug=='douglas' and value=='DOUGLAS AVE':
            values+=",'DOUGLAS ST','S DOUGLAS ST','N DOUGLAS ST'"
        if slug=='field' and value=='FIELD ST':
            values+=",'FIELD AVE','S FIELD AVE','N FIELD AVE'"
        if slug=='latimer' and value=='LATIMER ST':
            values+=",'LATIMER AVE','S LATIMER AVE','N LATIMER AVE','S GOOD LATIMER EXPY','N GOOD LATIMER EXPY','GOOD LATIMER EXPY'"
        if slug=='mcmillan' and value=='MCMILLAN AVE':
            values+=",'MCMILLAN ST','S MCMILLAN ST','N MCMILLAN ST','MC MILLAN AVE','MC MILLAN ST'"
        if slug=='swiss' and value=='SWISS AVE':
            values+=",'SWISS ST','S SWISS ST','N SWISS ST'"
        if slug=='good' and value=='GOOD ST':
            values+=",'GOOD AVE','S GOOD AVE','N GOOD AVE','ROUTH ST','BURFORD ST','S GOOD LATIMER EXPY','N GOOD LATIMER EXPY','GOOD LATIMER EXPY'"
        if slug=='prestonrd' and value=='PRESTON RD':
            values+=",'OLD PRESTON RD','S OLD PRESTON RD','N OLD PRESTON RD'"
        if slug=='university' and value=='UNIVERSITY BLVD':
            values+=",'UNIVERSITY AVE','S UNIVERSITY AVE','N UNIVERSITY AVE'"
        if slug=='oakland' and value=='MALCOLM X BLVD':
            values+=",'OAKLAND AVE','S OAKLAND AVE','N OAKLAND AVE'"
        if slug=='canton' and value=='CANTON ST':
            values+=",'CANTON AVE','S CANTON AVE','N CANTON AVE'"
        if slug=='capitol' and value=='CAPITOL AVE':
            values+=",'CAPITOL ST','S CAPITOL ST','N CAPITOL ST'"
        if slug=='kenwell' and value=='KENWELL ST':
            values+=",'KENWELL AVE','S KENWELL AVE','N KENWELL AVE'"
        if slug=='hillcrest' and value=='HILLCREST RD':
            values+=",'HILLCREST AVE'"
        if slug=='corinth' and value.endswith(' ST'):
            values+=",'S CORINTH ST RD','N CORINTH ST RD','CORINTH ST RD','CORINTH ST VIADUCT'"
        if slug=='eighth':
            values+=",'EIGHTH ST','E EIGHTH ST','W EIGHTH ST'" if value.endswith(' ST') else ",'EIGHTH'"
        if slug=='seventh':
            values+=",'SEVENTH ST','E SEVENTH ST','W SEVENTH ST'" if value.endswith(' ST') else ",'SEVENTH'"
        if slug=='second':
            values+=",'2ND AVE','S 2ND AVE','N 2ND AVE'" if value.endswith(' AVE') else ",'2ND'"
        if slug=='forest':
            values+=",'FOREST AVE'" if value.endswith(' BLVD') else ",'FOREST'"
        if slug=='matilda' and service is None:
            values+=",'MATILDA BRG'"
        if slug=='bryan' and value=='BRYAN ST':
            values+=",'BRYAN PKWY'"
        if slug=='stone' and value=='STONE ST':
            values+=",'STONE PL','N STONE PL','S STONE PL'"
        params.update(where=f"UPPER({field}) IN ({values})")
        if service is None:
            params.update(geometry='-96.771,32.795,-96.70,32.999' if slug=='abrams' else corridors[slug] if slug in ('forney','marsalis','douglas','prestonrd') else '-96.86,32.55,-96.74,32.80' if slug=='lancaster' else '-96.82,32.81,-96.76,33.04' if slug=='hillcrest' else '-96.96,32.68,-96.7,32.91' if slug in ('colonial','lindsley','myrtle','seventh','corinth','liveoak','bishop','columbia','brooklyn','burlington','eighth','hillcrest','marlborough','tremont','tyler','brandon','cantegral','tate','waverly','lancaster','paulus','prescott','exline','forney','fairview','marsalis','viaduct','gaston','beckley','abrams','hawkins','preston','sixth','ross','maple','peak','henderson','skillman','griffin','saner','lemmon','douglas','field','latimer','mcmillan','swiss','good','prestonrd','university','oakland','canton','capitol','kenwell','throckmorton','state','colorado','cedarsprings') else '-96.84,32.76,-96.72,32.88' if slug in ('bryan','matilda','cole') else '-96.88,32.65,-96.815,32.80' if slug=='edgefield' else '-96.79,32.68,-96.65,32.80' if slug=='second' else '-96.82,32.75,-96.70,32.84' if slug=='haskell' else '-97.04,32.714,-96.78,32.78' if slug=='jeffersonblvd' else '-96.82,32.78,-96.77,32.84' if slug=='mckinney' else "-96.92,32.74,-96.72,32.82" if slug=="pacific" else "-96.92,32.74,-96.74,32.82",geometryType="esriGeometryEnvelope",inSR=4326)
    result=[]
    if slug!='main':
        if service is None:
            layers=get('layers',roads.rsplit('/',1)[0],dict(f='json'))['layers']
            print([(layer['id'],layer['name']) for layer in layers])
        meta=get('meta-'+key,url,dict(f='json'))
        fields={f['name'] for f in meta['fields']}
        if not set(columns.split()+[field])<=fields: raise ValueError((key,fields))
        print(key, meta['maxRecordCount'],meta['geometryType'],flush=True)
    for row in get(key+slug+('-forks' if slug=='lemmon' and value=='LEMMON AVE' else '')+('-both' if slug=='forest' else '')+('-full' if slug in ('mckinney','matilda') and service is None else ''),url+'/query',params)['features']:
        a,g=row['attributes'],row['geometry']
        boundary=service is None and slug=='jeffersonblvd' and a['CITY_R']=='DALLAS' and a['CITY_L']=='COCKRELL HILL'
        if service is None and a['CITY_L']!='DALLAS' and not boundary and slug not in ('hillcrest','douglas','prestonrd'): continue
        if slug in ('commerce','jackson','wood','young','pacific','record','harwood','akard','austin','ervay','stpaul','lamar','houston','poydras','pearl','martin','market','murphy','browder','kendall','lane','bryan','matilda','colorado','colonial','lindsley','myrtle','seventh','corinth','liveoak','bishop','columbia','brooklyn','burlington','eighth','hillcrest','marlborough','tremont','tyler','brandon','cantegral','tate','waverly','lancaster','paulus','prescott','exline','forney','fairview','marsalis','viaduct','gaston','beckley','abrams','hawkins','preston','sixth','ross','maple','peak','henderson','skillman','griffin','saner','lemmon','douglas','field','latimer','mcmillan','swiss','good','prestonrd','university','oakland','canton','capitol','kenwell','throckmorton','state','cedarsprings','cole','beacon','edgefield','second','forest','bowen','haskell','mckinney','jeffersonblvd','exposition','parry','stone','prather','parkavenue','olive'):
            aliases=('MATILDA BRG',) if slug=='matilda' and service is None else ('BRYAN PKWY',) if slug=='bryan' and value=='BRYAN ST' else (('2ND AVE','S 2ND AVE','N 2ND AVE') if value.endswith(' AVE') else ('2ND',)) if slug=='second' else (('FOREST AVE',) if value.endswith(' BLVD') else ('FOREST',)) if slug=='forest' else ('STONE PL','N STONE PL','S STONE PL') if slug=='stone' and value=='STONE ST' else ()
            if slug=='tate': aliases=('BRANDON ST',) if value.endswith(' ST') else ('BRANDON',)
            if slug=='paulus': aliases=('PAULUS ST','S PAULUS ST','N PAULUS ST')
            if slug=='prescott': aliases=('PRESCOTT ST','S PRESCOTT ST','N PRESCOTT ST')
            if slug=='exline': aliases=('EXLINE AVE','S EXLINE AVE','N EXLINE AVE')
            if slug=='forney': aliases=('FORNEY AVE','S FORNEY AVE','N FORNEY AVE')
            if slug=='fairview': aliases=('FAIRVIEW ST','S FAIRVIEW ST','N FAIRVIEW ST')
            if slug=='marsalis': aliases=('MARSALIS ST','S MARSALIS ST','N MARSALIS ST')
            if slug=='viaduct': aliases=('HOUSTON VIA','S HOUSTON VIA','N HOUSTON VIA')
            if slug=='gaston': aliases=('GASTON ST','S GASTON ST','N GASTON ST')
            if slug=='beckley': aliases=('BECKLEY RD','S BECKLEY RD','N BECKLEY RD','BECKLEY ST','S BECKLEY ST','N BECKLEY ST')
            if slug=='abrams': aliases=('ABRAMS ST','S ABRAMS ST','N ABRAMS ST','ABRAMS PKWY')
            if slug=='hawkins': aliases=('HAWKINS AVE','S HAWKINS AVE','N HAWKINS AVE')
            if slug=='preston': aliases=('PRESTON AVE','S PRESTON AVE','N PRESTON AVE','S CESAR CHAVEZ BLVD','N CESAR CHAVEZ BLVD')
            if slug=='sixth': aliases=('SIXTH ST','S SIXTH ST','N SIXTH ST')
            if slug=='ross': aliases=('ROSS ST','S ROSS ST','N ROSS ST')
            if slug=='maple': aliases=('MAPLE ST','S MAPLE ST','N MAPLE ST')
            if slug=='peak': aliases=('PEAK AVE','S PEAK AVE','N PEAK AVE')
            if slug=='henderson': aliases=('HENDERSON ST','S HENDERSON ST','N HENDERSON ST')
            if slug=='skillman': aliases=('SKILLMAN AVE','S SKILLMAN AVE','N SKILLMAN AVE')
            if slug=='griffin': aliases=('GRIFFIN AVE','S GRIFFIN AVE','N GRIFFIN AVE')
            if slug=='saner': aliases=('SANER ST','S SANER ST','N SANER ST')
            if slug=='lemmon': aliases=('LEMMON ST','LEMMON AVE E','WEBB CHAPEL RD')
            if slug=='douglas': aliases=('DOUGLAS ST','S DOUGLAS ST','N DOUGLAS ST')
            if slug=='field': aliases=('FIELD AVE','S FIELD AVE','N FIELD AVE')
            if slug=='latimer': aliases=('LATIMER AVE','S LATIMER AVE','N LATIMER AVE','S GOOD LATIMER EXPY','N GOOD LATIMER EXPY','GOOD LATIMER EXPY')
            if slug=='mcmillan': aliases=('MCMILLAN ST','S MCMILLAN ST','N MCMILLAN ST','MC MILLAN AVE','MC MILLAN ST')
            if slug=='swiss': aliases=('SWISS ST','S SWISS ST','N SWISS ST')
            if slug=='good': aliases=('GOOD AVE','S GOOD AVE','N GOOD AVE','ROUTH ST','BURFORD ST','S GOOD LATIMER EXPY','N GOOD LATIMER EXPY','GOOD LATIMER EXPY')
            if slug=='prestonrd': aliases=('OLD PRESTON RD','S OLD PRESTON RD','N OLD PRESTON RD')
            if slug=='university': aliases=('UNIVERSITY AVE','S UNIVERSITY AVE','N UNIVERSITY AVE')
            if slug=='oakland': aliases=('OAKLAND AVE','S OAKLAND AVE','N OAKLAND AVE')
            if slug=='canton': aliases=('CANTON AVE','S CANTON AVE','N CANTON AVE')
            if slug=='capitol': aliases=('CAPITOL ST','S CAPITOL ST','N CAPITOL ST')
            if slug=='kenwell': aliases=('KENWELL AVE','S KENWELL AVE','N KENWELL AVE')
            if slug=='waverly': aliases=('WAVERLY AVE','S WAVERLY AVE','N WAVERLY AVE','RUGGED DR')
            if slug=='lancaster': aliases=('LANCASTER AVE','S LANCASTER AVE','N LANCASTER AVE')
            if slug=='hillcrest': aliases=('HILLCREST AVE',)
            if slug=='corinth': aliases=('S CORINTH ST RD','N CORINTH ST RD','CORINTH ST RD','CORINTH ST VIADUCT')
            if slug=='eighth':
                aliases=('EIGHTH ST','E EIGHTH ST','W EIGHTH ST') if value.endswith(' ST') else ('EIGHTH',)
            if slug=='seventh':
                aliases=('SEVENTH ST','E SEVENTH ST','W SEVENTH ST') if value.endswith(' ST') else ('SEVENTH',)
            if a[field].upper() not in (*aliases,value,'W '+value,'WEST '+value,'E '+value,'EAST '+value,'N '+value,'S '+value): continue
        elif a[field].upper()!=value and not (service is None and slug=='elm' and a['NAME']=='ELM' and a['TYPE']=='ST'): continue
        if 'paths' in g:
            # Preserve the detached sub-foot Lemmon fragment without bridging it.
            if slug=='beacon' and key=='plan' and a['UNIQUEID']==22.01:
                # Opposing paths start together near the middle of the plan.
                assert list(map(len,g['paths']))==[15,7]
                a['otherPaths']=[list(map(point,g['paths'][1]))]
            elif slug=='haskell' and key=='plan' and a['UNIQUEID']==135.01:
                assert list(map(len,g['paths'][1:]))==[2]
                a['otherPaths']=[list(map(point,g['paths'][1]))]
            else:
                assert len(g['paths'])==1
            geom=list(map(point,g['paths'][0]))
        else:
            geom=point([g['x'],g['y']])
        result.append({**({'otherPaths':a['otherPaths']} if 'otherPaths' in a else {}),**({'CITY_L':a['CITY_L'],'CITY_R':a['CITY_R']} if boundary else {}),**({'name':a[field]} if slug in ('commerce','jackson','wood','young','pacific','record','harwood','akard','austin','ervay','stpaul','lamar','houston','poydras','pearl','martin','market','murphy','browder','kendall','lane','bryan','matilda','colorado','colonial','lindsley','myrtle','seventh','corinth','liveoak','bishop','columbia','brooklyn','burlington','eighth','hillcrest','marlborough','tremont','tyler','brandon','cantegral','tate','waverly','lancaster','paulus','prescott','exline','forney','fairview','marsalis','viaduct','gaston','beckley','abrams','hawkins','preston','sixth','ross','maple','peak','henderson','skillman','griffin','saner','lemmon','douglas','field','latimer','mcmillan','swiss','good','prestonrd','university','oakland','canton','capitol','kenwell','throckmorton','state','cedarsprings','cole','beacon','edgefield','second','forest','bowen','haskell','mckinney','jeffersonblvd','exposition','parry','stone','prather','parkavenue','olive') or (service is None and slug=='elm') else {}),**{k:a[k] for k in columns.split()},'geometry':geom})
    return result

data={'city':records('road',None,2,'FULLSTREETNAME',name+suffix,'SEGMENT_ID L_F_ADD L_T_ADD R_F_ADD R_T_ADD ONE_WAY SPEED F_ZLEV T_ZLEV'),
      'pavement':records('p','PavementCondition',1,'Name',name+suffix,'sb_id Dalroads_ID Block FromName ToName travel_dir length_ft width_ft pave_type insp_year cons_year rehab_year rehab_type blend_pci blend_cond curb_nw_pct curb_se_pct swlk_nw_pct swlk_se_pct'),
      'cbd':records('cbd',plan,0,'STREETNAME',name,'CBD_ID FROMNAME TONAME EX_ROW EX_PAV PR_ROW PR_PAV OPERAT DIRECTION ORDNC_NO'),
      'plan':records('plan',plan,1,'STREETNAME',name,'UNIQUEID FROMNAME TONAME DESCRIPTION ORDNCNO'),
      'lights':records('l','StreetLights',0,'Street',name+suffix,'OBJECTID PoleType LightType PoleLength'),
      'signs':records('sg','StreetNameBlades',3,'SIGN_TEXT',name+suffix,'OBJECTID SIGN_TEXT')}
if slug!='main':
    data['city']+=records('major',None,1,'FULLSTREETNAME',name+suffix,'SEGMENT_ID L_F_ADD L_T_ADD R_F_ADD R_T_ADD ONE_WAY SPEED F_ZLEV T_ZLEV')
for key,i in [('r',0),('w',1),('m',2)]:
    fields='MISSING DAMAGED MIDBLOCK SHARED' if i==0 else 'WIDTH LENGTH_FT OBSTRUCTIO DEFICIENCY'
    data[['ramps','walks','missing'][i]]=records(key,walk,i,'STREETNAME',name+suffix,'ID SB_ID COLLECTION SIDE_OF_RD '+fields)
signals=get('s'+slug,arc+'TRN_SignalCabinetsCD_Public/FeatureServer/0/query',
            dict(where=f"UPPER(INTERSNAME) LIKE '%{name}%'",outSR=4326,outFields='OBJECTID,INTERSNAME' if slug=='cole' else '*',f='json'))
data['signals']=[dict(**({'id':r['attributes']['OBJECTID']} if slug!='main' else {}),name=r['attributes']['INTERSNAME'],geometry=point([r['geometry']['x'],r['geometry']['y']])) for r in signals['features']
                 if slug!='wood' or re.search(r'\bWood\b', r['attributes']['INTERSNAME'], re.I)]

if slug=='jackson':
    # Use the continuous Dallas path. Keep the second Pearl approach in the
    # inventory, outside the single terrain profile.
    through=sorted((p for p in data['pavement'] if p['sb_id']!=82508),key=lambda p:p['geometry'][0][0])
    axis=[through[0]['geometry'][0]]
    for p in through:
        if axis[-1]!=p['geometry'][0]: raise ValueError('Review Jackson contour path')
        axis+=p['geometry'][1:]

# Intersections with the query axis are terrain context only. Avoid treating a
# two-foot contour across a bridge or trench as a roadway spot elevation.
if slug=='akard':
    axis=[[-96.78966,32.76739],[-96.79332,32.77108],[-96.79688,32.77448],
          [-96.79873,32.7774],[-96.79951,32.77979],[-96.79930,32.77983],
          [-96.79995,32.78206],[-96.80051,32.784],[-96.80422,32.78866]]
if slug=='harwood':
    # Approximate terrain guide along the registered spine, including the bend at Young.
    axis=[[-96.7688,32.758],[-96.77715,32.76522],[-96.78701,32.77434],
          [-96.7928762,32.7791696],[-96.7934489,32.7796523],[-96.7945929,32.7832023],
          [-96.796,32.787],[-96.80356,32.79073]]
if slug in ('lancaster','prestonrd'):
    contours={'features':[]}
    for i,(a,b) in enumerate(zip(axis,axis[1:])):
        part=get('contour-'+slug+'-leg-'+str(i),arc+'Contours/FeatureServer/0/query',
                 dict(geometry=json.dumps({'paths':[[a,b]]}),geometryType='esriGeometryPolyline',
                      inSR=4326,outSR=4326,geometryPrecision=7,outFields='OBJECTID,Elevation',f='json'))
        contours['features'].extend(part['features'])
else:
    contours=get('contour-beckley-8' if slug=='beckley' else 'contour-east' if slug=='fairview' else 'contour-hillcrest-south' if slug=='hillcrest' else 'contour-edgefield-8' if slug=='edgefield' else 'contour-axis' if slug in ('mckinney','exposition','jeffersonblvd') else 'contour-'+slug if slug in ('commerce','jackson','wood','young','pacific','record','harwood','akard','austin','ervay','stpaul','lamar','houston','poydras','pearl','martin','market','murphy','browder','kendall','lane','bryan','matilda','colorado','colonial','lindsley','myrtle','seventh','corinth','liveoak','bishop','columbia','brooklyn','burlington','eighth','hillcrest','marlborough','tremont','tyler','brandon','cantegral','tate','waverly','lancaster','paulus','prescott','exline','forney','fairview','marsalis','viaduct','gaston','beckley','abrams','hawkins','preston','sixth','ross','maple','peak','henderson','skillman','griffin','saner','lemmon','douglas','field','latimer','mcmillan','swiss','good','prestonrd','university','oakland','canton','capitol','kenwell','throckmorton','state','cedarsprings','cole','beacon','edgefield','second','forest','bowen','haskell','mckinney','jeffersonblvd','exposition','parry','stone','prather','parkavenue','olive') else 'contour',arc+'Contours/FeatureServer/0/query',dict(geometry=json.dumps({'paths':[axis]}),
    geometryType='esriGeometryPolyline',inSR=4326,outSR=4326,geometryPrecision=8 if slug in ('beckley','hillcrest','edgefield') else 7,outFields='OBJECTID,Elevation',f='json'))
def crossings():
    west,east=min(p[0] for p in axis),max(p[0] for p in axis)
    for f in contours['features']:
        for path in f['geometry']['paths']:
            if any(len(p)!=2 for p in path): raise ValueError(f"Incomplete contour {f['attributes']['OBJECTID']}. Refresh or subdivide the query.")
            for (x,y),(u,v) in zip(path,path[1:]):
                if max(x,u)<west or min(x,u)>east: continue
                for (a,b),(c,d) in zip(axis,axis[1:]):
                    det=(c-a)*(v-y)-(d-b)*(u-x)
                    if not det: continue
                    t=((x-a)*(v-y)-(y-b)*(u-x))/det
                    s=((x-a)*(d-b)-(y-b)*(c-a))/det
                    if 0<=t<1 and 0<=s<1:
                        xy=[a+t*(c-a),b+t*(d-b)]
                        # Beacon 572152 crosses twice within one seven-place rounding cell.
                        yield dict(**f['attributes'],geometry=[round(v,10) for v in xy] if slug in ('bryan','matilda','colorado','colonial','lindsley','myrtle','seventh','corinth','liveoak','bishop','columbia','brooklyn','burlington','eighth','hillcrest','marlborough','tremont','tyler','brandon','cantegral','tate','waverly','lancaster','paulus','prescott','exline','forney','fairview','marsalis','viaduct','gaston','beckley','abrams','hawkins','preston','sixth','ross','maple','peak','henderson','skillman','griffin','saner','lemmon','douglas','field','latimer','mcmillan','swiss','good','prestonrd','university','oakland','canton','capitol','kenwell','throckmorton','state','cedarsprings','cole','beacon') else point(xy))
# At a shared contour vertex roundoff can place both chords inside [0,1).
# Collapse only identical observations, retaining nearby distinct crossings.
data['terrain']=list({(r['OBJECTID'],tuple(r['geometry'])):r for r in crossings()}.values())
osm_query='[out:json][timeout:60];way["name"~"^(West |East )?Commerce Street$"]["highway"](32.74,-96.92,32.82,-96.74);out geom;' if slug=='commerce' else f'[out:json][timeout:60];way["name"="{slug.title()} Street"]["highway"](32.77,-96.84,32.83,-96.71);out geom;'
if slug=='jackson':
    osm_query='[out:json][timeout:60];way["name"~"^(West |East )?Jackson Street$"]["highway"](32.74,-96.92,32.82,-96.74);out geom;'
if slug=='wood':
    osm_query='[out:json][timeout:60];way["name"~"^(West |East |North |South )?Wood Street$"]["highway"](32.74,-96.92,32.82,-96.74);out geom;'
if slug in ('young','pacific','record','harwood','akard','austin','ervay','stpaul','lamar','houston','poydras','pearl','martin','market','murphy','browder','kendall','lane','bryan','matilda','colorado','colonial','lindsley','myrtle','seventh','corinth','liveoak','bishop','columbia','brooklyn','burlington','eighth','hillcrest','marlborough','tremont','tyler','brandon','cantegral','tate','waverly','lancaster','paulus','prescott','exline','forney','fairview','marsalis','viaduct','gaston','beckley','abrams','hawkins','preston','sixth','ross','maple','peak','henderson','skillman','griffin','saner','lemmon','douglas','field','latimer','mcmillan','swiss','good','prestonrd','university','oakland','canton','capitol','kenwell','throckmorton','state','cedarsprings','cole','beacon','edgefield','second','forest','bowen','haskell','mckinney','jeffersonblvd','exposition','parry','stone','prather','parkavenue','olive'):
    street='Marsalis (Street|Avenue)' if slug=='marsalis' else 'Fairview (Street|Avenue)' if slug=='fairview' else 'Forney (Street|Avenue|Road)' if slug=='forney' else 'Exline (Street|Avenue)' if slug=='exline' else 'Prescott (Street|Avenue)' if slug=='prescott' else 'Paulus (Street|Avenue)' if slug=='paulus' else 'Lancaster (Road|Avenue)' if slug=='lancaster' else '(Waverly (Drive|Avenue)|Rugged Drive)' if slug=='waverly' else '(Brandon|Tate) Street' if slug=='tate' else 'Tremont Street' if slug=='tremont' else 'Marlborough Avenue' if slug=='marlborough' else 'Hillcrest (Road|Avenue)' if slug=='hillcrest' else 'Burlington Boulevard' if slug=='burlington' else 'Brooklyn Avenue' if slug=='brooklyn' else 'Columbia Avenue' if slug=='columbia' else 'Bishop Avenue' if slug=='bishop' else 'Live Oak Street' if slug=='liveoak' else 'Corinth Street( Road| Viaduct)?' if slug=='corinth' else '(Eighth|8th) Street' if slug=='eighth' else '(Seventh|7th) Street' if slug=='seventh' else 'Lindsley Avenue' if slug=='lindsley' else 'Colonial Avenue' if slug=='colonial' else 'Colorado Boulevard' if slug=='colorado' else 'Cedar Springs Road' if slug=='cedarsprings' else 'Cole Avenue' if slug=='cole' else 'Bryan (Street|Parkway)' if slug=='bryan' else 'Edgefield Avenue' if slug=='edgefield' else '(Second|2nd) Avenue' if slug=='second' else 'Haskell Avenue' if slug=='haskell' else '(Forest Avenue|Martin Luther King (Junior|Jr[.]?) Boulevard)' if slug=='forest' else 'Jefferson Boulevard' if slug=='jeffersonblvd' else 'McKinney Avenue' if slug=='mckinney' else 'Exposition Avenue' if slug=='exposition' else 'Stone (Place|Street)' if slug=='stone' else 'Park Avenue' if slug=='parkavenue' else 'Murphy (Street|Drive)' if slug=='murphy' else 'Pacific Avenue' if slug=='pacific' else '(St[.]?|Saint) Paul Street' if slug=='stpaul' else 'Parry Avenue' if slug=='parry' else slug.title()+' Street'
    osm_query=f'[out:json][timeout:60];way["name"~"^(West |East |North |South )?{street}$"]["highway"](32.74,-96.92,32.82,-96.72);out geom;'
if slug=='bryan': osm_query=osm_query.replace('32.74,-96.92,32.82,-96.72','32.76,-96.84,32.88,-96.72')
if slug=='matilda': osm_query=osm_query.replace('32.74,-96.92,32.82,-96.72','32.76,-96.84,32.88,-96.72')
if slug in ('colonial','lindsley','myrtle','seventh','corinth','liveoak','bishop','columbia','brooklyn','burlington','eighth','hillcrest','marlborough','tremont','tyler','brandon','cantegral','tate','waverly','lancaster','paulus','prescott','exline','forney','fairview','marsalis','viaduct','gaston','beckley','abrams','hawkins','preston','sixth','ross','maple','peak','henderson','skillman','griffin','saner','lemmon','douglas','field','latimer','mcmillan','swiss','good','prestonrd','university','oakland','canton','capitol','kenwell','throckmorton','state','colorado','cedarsprings'): osm_query=osm_query.replace('32.74,-96.92,32.82,-96.72','32.68,-96.96,32.91,-96.7')
if slug=='forney': osm_query=osm_query.replace('32.68,-96.96,32.91,-96.7','32.747,-96.748,32.815,-96.63')
if slug=='marsalis': osm_query=osm_query.replace('32.68,-96.96,32.91,-96.7','32.59,-96.83,32.77,-96.79')
if slug=='lancaster': osm_query=osm_query.replace('32.68,-96.96,32.91,-96.7','32.55,-96.86,32.80,-96.74')
if slug=='hillcrest': osm_query=osm_query.replace('32.68,-96.96,32.91,-96.7','32.81,-96.82,33.04,-96.76')
if slug=='cole': osm_query=osm_query.replace('32.74,-96.92,32.82,-96.72','32.76,-96.84,32.88,-96.72')
if slug=='edgefield': osm_query=osm_query.replace('32.74,-96.92,32.82,-96.72','32.65,-96.88,32.80,-96.815')
if slug=='beacon': osm_query=osm_query.replace('32.74,-96.92,32.82,-96.72','32.77,-96.8,32.845,-96.715')
if slug=='second': osm_query=osm_query.replace('32.74,-96.92,32.82,-96.72','32.68,-96.79,32.80,-96.65')
if slug=='haskell': osm_query=osm_query.replace('32.74,-96.92,32.82,-96.72','32.75,-96.82,32.84,-96.70')
if slug=='mckinney': osm_query=osm_query.replace('32.74,-96.92,32.82,-96.72','32.78,-96.82,32.84,-96.77')
if slug=='jeffersonblvd': osm_query=osm_query.replace('32.74,-96.92,32.82,-96.72','32.714,-97.04,32.78,-96.78')
if slug=='gaston': osm_query='[out:json][timeout:60];way["name"~"^(North |South |East |West )?Gaston (Avenue|Street|Road)$"]["highway"](32.77,-96.811,32.84,-96.7);out geom;'
if slug=='abrams': osm_query='[out:json][timeout:60];way["name"~"^(North |South |East |West )?Abrams (Road|Street|Parkway)$"]["highway"](32.795,-96.771,32.999,-96.70);out geom;'
if slug=='hawkins': osm_query='[out:json][timeout:60];way["name"~"^(North |South |East |West )?Hawkins (Street|Avenue)$"]["highway"](32.74,-96.84,32.81,-96.74);out geom;'
if slug=='preston': osm_query='[out:json][timeout:60];way["name"~"^(North |South |East |West )?(Preston (Street|Avenue)|C.sar Ch.vez Boulevard)$"]["highway"](32.74,-96.84,32.81,-96.74);out geom;'
if slug=='sixth': osm_query='[out:json][timeout:60];way["name"~"^(East |West )?(6th|Sixth) Street$"]["highway"](32.737,-96.87,32.759,-96.782);out geom;'
if slug=='ross': osm_query='[out:json][timeout:60];way["name"~"^(North |South |East |West )?Ross (Avenue|Street|Road)$"]["highway"](32.77,-96.82,32.83,-96.736);out geom;'
if slug=='beckley': osm_query='[out:json][timeout:60];way["name"~"^(North |South |East |West )?Beckley (Avenue|Street|Road)$"]["highway"](32.59,-96.86,32.81,-96.79);out geom;'
if slug=='viaduct': osm_query='[out:json][timeout:60];way["name"~"Houston.*Viaduct"]["highway"](32.749,-96.828,32.782,-96.798);out geom;'
if slug=='lemmon': osm_query=osm_query.replace('Lemmon Street','Lemmon (Avenue|Street)( East| West)?').replace('32.68,-96.96,32.91,-96.7','32.78,-96.89,32.95,-96.77')
if slug=='douglas': osm_query=osm_query.replace('Douglas Street','Douglas (Avenue|Street)( East| West)?').replace('32.68,-96.96,32.91,-96.7','32.78,-96.89,32.95,-96.77')
if slug=='field': osm_query=osm_query.replace('Field Street','Field (Avenue|Street)')
if slug=='latimer': osm_query=osm_query.replace('Latimer Street','(Latimer (Avenue|Street)|Good[ -]Latimer Expressway)').replace('32.68,-96.96,32.91,-96.7','32.71,-96.82,32.88,-96.73')
if slug=='mcmillan': osm_query=osm_query.replace('Mcmillan Street','(McMillan|Mcmillan|Mc Millan) (Avenue|Street)( East| West)?').replace('32.68,-96.96,32.91,-96.7','32.71,-96.82,32.88,-96.73')
if slug=='swiss': osm_query=osm_query.replace('Swiss Street','Swiss (Avenue|Street)( East| West)?').replace('32.68,-96.96,32.91,-96.7','32.71,-96.82,32.88,-96.73')
if slug=='good': osm_query=osm_query.replace('Good Street','(Good (Avenue|Street)|Good[ -]Latimer Expressway|Routh Street|Burford Street)').replace('32.68,-96.96,32.91,-96.7','32.71,-96.82,32.88,-96.73')
if slug=='prestonrd': osm_query='[out:json][timeout:60];way["name"~"^(North |South |Old )?Preston Road$"]["highway"](32.8,-96.84,33.02,-96.77);out geom;'
if slug=='university': osm_query=osm_query.replace('University Street','University (Boulevard|Avenue|Street)( East| West)?').replace('32.68,-96.96,32.91,-96.7','32.71,-96.87,32.88,-96.71')
if slug=='oakland': osm_query=osm_query.replace('Oakland Street','Oakland (Avenue|Street)( East| West)?').replace('32.68,-96.96,32.91,-96.7','32.71,-96.87,32.88,-96.71')
if slug=='canton': osm_query=osm_query.replace('Canton Street','Canton (Avenue|Street)( East| West)?').replace('32.68,-96.96,32.91,-96.7','32.71,-96.87,32.88,-96.71')
if slug=='capitol': osm_query=osm_query.replace('Capitol Street','Capitol (Avenue|Street)( East| West)?').replace('32.68,-96.96,32.91,-96.7','32.71,-96.87,32.88,-96.71')
if slug=='kenwell': osm_query=osm_query.replace('Kenwell Street','Kenwell (Avenue|Street)( East| West)?').replace('32.68,-96.96,32.91,-96.7','32.71,-96.87,32.88,-96.71')
if slug=='peak': osm_query=osm_query.replace('Peak Street','Peak (Street|Avenue)')
if slug=='henderson': osm_query=osm_query.replace('Henderson Street','Henderson (Street|Avenue)')
if slug=='maple': osm_query=osm_query.replace('Maple Street','Maple (Avenue|Street)')
if slug=='saner':
    osm_query='[out:json][timeout:60];way["name"~"^(East |West )?Saner (Avenue|Street)$"]["highway"](32.70,-96.91,32.74,-96.76);out geom;'
if slug=='oakland': osm_query='[out:json][timeout:60];way["name"~"^(North |South )?(Malcolm X Boulevard|Oakland Avenue)$"]["highway"](32.70,-96.82,32.81,-96.72);out geom;'
osm=get('osm-university' if slug=='university' else 'osm-saner' if slug=='saner' else 'osm-both' if slug=='maple' else 'osm-deck' if slug=='viaduct' else 'osm-south' if slug=='marsalis' else 'osm-avenue' if slug=='fairview' else 'osm-east' if slug=='forney' else 'osm-both' if slug=='prescott' else 'osm-corridor' if slug=='corinth' else 'osm-boulevard' if slug=='colorado' else 'osm-avenue' if slug in ('cole','columbia') else 'osm-full' if slug=='mckinney' else 'osm-street-drive' if slug=='murphy' else 'osm','https://overpass-api.de/api/interpreter',
        {'data':osm_query})
ways=[dict(way=w['id'],geometry=[[p['lon'],p['lat']] for p in w['geometry']],
           tags={k:v for k,v in w['tags'].items() if not k.startswith('tiger:')}) for w in osm['elements']]
if slug=='commerce':
    extra=get('exposition','https://overpass-api.de/api/interpreter',
        {'data':'[out:json][timeout:60];way["highway"](32.78451,-96.77440,32.78504,-96.77336);out geom;'})
    # The city includes this short link in Commerce. OSM leaves it unnamed.
    row=next(w for w in extra['elements'] if w['id']==9941600)
    if not any(w['way']==row['id'] for w in ways):
        ways.append(dict(way=row['id'],role='junction link',snapshot=extra['osm3s']['timestamp_osm_base'],
                         tags=row['tags'],geometry=[[p['lon'],p['lat']] for p in row['geometry']]))
if slug=='wood':
    # Look for alternate designations, station drives and park paths. Keep
    # other streets in the local raw cache only.
    for area,box in [('terminal', '32.7762,-96.8100,32.7771,-96.8071'),
                     ('griffin', '32.7767,-96.8039,32.7781,-96.8018'),
                     ('park', '32.77945,-96.7936,32.78065,-96.7917')]:
        get('context-'+area,'https://overpass-api.de/api/interpreter',
            {'data':f'[out:json][timeout:60];way["highway"]({box});out geom;'})
if slug in corridors:
    boxes=[corridors[slug]]
    if slug=='cedarsprings': boxes=['-96.815,32.782,-96.795,32.803', '-96.83,32.8,-96.807,32.82', '-96.847,32.818,-96.824,32.838', '-96.86,32.836,-96.836,32.856']
    if slug=='colorado': boxes=['-96.89,32.743,-96.867,32.766', '-96.867,32.743,-96.844,32.766', '-96.844,32.743,-96.821,32.766', '-96.821,32.743,-96.798,32.766']
    if slug=='colonial': boxes=['-96.795,32.75,-96.772,32.771', '-96.778,32.734,-96.755,32.756', '-96.765,32.715,-96.742,32.736']
    if slug=='lindsley': boxes=['-96.78,32.775,-96.758,32.797', '-96.758,32.783,-96.736,32.805', '-96.736,32.79,-96.714,32.812']
    if slug=='myrtle': boxes=['-96.787,32.753,-96.765,32.775', '-96.766,32.741,-96.744,32.763', '-96.752,32.726,-96.73,32.748']
    if slug in ('sixth','seventh'): boxes=['-96.87,32.737,-96.848,32.759', '-96.848,32.737,-96.826,32.759', '-96.826,32.737,-96.804,32.759', '-96.804,32.737,-96.782,32.759']
    if slug=='corinth': boxes=['-96.824,32.721,-96.802,32.743', '-96.812,32.741,-96.79,32.763', '-96.794,32.755,-96.772,32.777','-96.815,32.71,-96.793,32.732','-96.803,32.73,-96.781,32.752','-96.775,32.763,-96.753,32.785']
    if slug=='liveoak': boxes=['-96.806,32.774,-96.784,32.796', '-96.784,32.784,-96.762,32.806', '-96.762,32.795,-96.74,32.817', '-96.75,32.804,-96.728,32.826']
    if slug=='bishop': boxes=['-96.839,32.714,-96.817,32.736', '-96.839,32.735,-96.817,32.757', '-96.839,32.755,-96.817,32.777']
    if slug=='columbia': boxes=['-96.782,32.778,-96.760,32.800', '-96.761,32.790,-96.739,32.812']
    if slug=='throckmorton': boxes=['-96.831,32.793,-96.809,32.815', '-96.815,32.809,-96.793,32.831']
    if slug=='brooklyn': boxes=['-96.893,32.725,-96.871,32.747', '-96.871,32.725,-96.849,32.747', '-96.849,32.725,-96.827,32.747', '-96.827,32.725,-96.805,32.747']
    if slug=='burlington': boxes=['-96.891,32.721,-96.869,32.743','-96.869,32.721,-96.847,32.743','-96.847,32.721,-96.825,32.743']
    if slug=='eighth': boxes=['-96.87,32.736,-96.848,32.758', '-96.848,32.736,-96.826,32.758', '-96.826,32.736,-96.804,32.758', '-96.804,32.733,-96.782,32.755','-96.892,32.736,-96.870,32.758']
    if slug=='hillcrest': boxes=['-96.8070,32.8130,-96.7850,32.8350', '-96.8070,32.8350,-96.7850,32.8570', '-96.8070,32.8570,-96.7850,32.8790', '-96.8070,32.8790,-96.7850,32.9010', '-96.8070,32.9010,-96.7850,32.9230', '-96.8070,32.9230,-96.7850,32.9450', '-96.8070,32.9450,-96.7850,32.9670', '-96.8070,32.9670,-96.7850,32.9890', '-96.8070,32.9890,-96.7850,33.0110']
    if slug=='marlborough': boxes=['-96.8650,32.7040,-96.8430,32.7260', '-96.8650,32.7260,-96.8430,32.7480', '-96.8650,32.7480,-96.8430,32.7700']
    if slug=='tremont': boxes=['-96.7850,32.7820,-96.7630,32.8040', '-96.7850,32.8040,-96.7630,32.8260', '-96.7630,32.7820,-96.7410,32.8040', '-96.7630,32.8040,-96.7410,32.8260', '-96.7410,32.7820,-96.7190,32.8040', '-96.7410,32.8040,-96.7190,32.8260']
    if slug=='tyler': boxes=['-96.8490,32.6930,-96.8270,32.7150', '-96.8490,32.7150,-96.8270,32.7370', '-96.8490,32.7370,-96.8270,32.7590', '-96.8490,32.7590,-96.8270,32.7810']
    if slug=='brandon': boxes=['-96.9050,32.7210,-96.8830,32.7430', '-96.8830,32.7210,-96.8610,32.7430', '-96.8610,32.7210,-96.8390,32.7430']
    if slug=='cantegral': boxes=['-96.8020,32.7730,-96.7800,32.7950', '-96.8020,32.7950,-96.7800,32.8170']
    if slug=='tate': boxes=['-96.8700,32.7256,-96.8470,32.7476']
    if slug=='waverly': boxes=['-96.8650,32.7110,-96.8420,32.7330', '-96.8650,32.7330,-96.8420,32.7550', '-96.8650,32.7550,-96.8420,32.7770']
    if slug=='lancaster': boxes=['-96.806,32.660,-96.783,32.682','-96.807,32.682,-96.784,32.704','-96.818,32.704,-96.795,32.726','-96.826,32.726,-96.803,32.748','-96.826,32.748,-96.803,32.770']
    if slug=='paulus': boxes=['-96.7610,32.7940,-96.7380,32.8160']
    if slug=='prescott': boxes=['-96.8240,32.8100,-96.8010,32.8320']
    if slug=='exline': boxes=['-96.7730,32.7470,-96.7500,32.7690']
    if slug=='forney': boxes=['-96.743,32.772,-96.725,32.791', '-96.725,32.772,-96.707,32.791', '-96.707,32.772,-96.689,32.791', '-96.689,32.772,-96.671,32.791', '-96.671,32.772,-96.653,32.791']
    if slug=='fairview': boxes=['-96.7600,32.7840,-96.7370,32.8060','-96.737,32.784,-96.729,32.795']
    if slug=='marsalis': boxes=['-96.827,32.648,-96.805,32.666', '-96.827,32.666,-96.805,32.684', '-96.827,32.684,-96.805,32.702', '-96.827,32.702,-96.805,32.72', '-96.827,32.72,-96.805,32.738', '-96.827,32.738,-96.805,32.756', '-96.827,32.756,-96.805,32.774']
    if slug=='viaduct': boxes=['-96.828,32.749,-96.798,32.782']
    if slug=='gaston': boxes=["-96.8,32.775,-96.78,32.795","-96.78,32.781,-96.76,32.805","-96.76,32.791,-96.74,32.815","-96.74,32.8,-96.72,32.825","-96.72,32.8,-96.7,32.825"]
    if slug=='beckley': boxes=["-96.839,32.60,-96.814,32.62","-96.839,32.62,-96.814,32.64","-96.839,32.64,-96.814,32.66","-96.839,32.66,-96.814,32.68","-96.839,32.68,-96.814,32.70","-96.839,32.70,-96.814,32.72","-96.839,32.72,-96.814,32.74","-96.839,32.74,-96.814,32.76","-96.839,32.76,-96.814,32.78","-96.839,32.78,-96.814,32.80"]
    if slug=='abrams': boxes=[f'-96.763,{y/1000},-96.737,{(y+16)/1000}' for y in range(32795,32890,16)]
    if slug=='hawkins': boxes=['-96.802,32.768,-96.786,32.781','-96.802,32.781,-96.786,32.794']
    if slug=='preston': boxes=['-96.802,32.768,-96.786,32.781','-96.802,32.781,-96.786,32.794']
    if slug=='ross': boxes=['-96.816,32.776,-96.8,32.791','-96.8,32.779,-96.784,32.795','-96.784,32.788,-96.768,32.807','-96.768,32.797,-96.752,32.817','-96.752,32.804,-96.736,32.824']
    if slug=='maple': boxes=['-96.81,32.786,-96.794,32.802','-96.826,32.794,-96.81,32.814','-96.842,32.805,-96.826,32.825','-96.858,32.813,-96.842,32.833','-96.874,32.818,-96.858,32.839']
    if slug=='peak': boxes=['-96.774,32.769,-96.757,32.785','-96.783,32.782,-96.765,32.799','-96.793,32.795,-96.774,32.813','-96.805,32.806,-96.786,32.824']
    if slug=='henderson': boxes=['-96.759,32.779,-96.741,32.797','-96.769,32.792,-96.751,32.81','-96.777,32.804,-96.759,32.822','-96.789,32.812,-96.771,32.83']
    if slug=='skillman': boxes=['-96.769,32.8,-96.75,32.825', '-96.769,32.825,-96.75,32.85', '-96.769,32.85,-96.739,32.87', '-96.75,32.87,-96.726,32.89', '-96.74,32.89,-96.712,32.906', '-96.72,32.901,-96.69,32.93']
    if slug=='griffin': boxes=['-96.811,32.76,-96.792,32.779', '-96.811,32.779,-96.792,32.796']
    if slug=='saner': boxes=['-96.910,32.704,-96.885,32.73', '-96.885,32.704,-96.860,32.73', '-96.860,32.704,-96.835,32.73', '-96.835,32.704,-96.810,32.73', '-96.810,32.704,-96.785,32.73', '-96.785,32.704,-96.760,32.73']
    if slug=='lemmon': boxes=['-96.81,32.79,-96.784,32.812', '-96.827,32.802,-96.81,32.824', '-96.846,32.812,-96.827,32.84', '-96.864,32.829,-96.842,32.857', '-96.876,32.857,-96.84,32.875']
    if slug=='douglas': boxes=['-96.828,32.795,-96.798,32.820', '-96.828,32.820,-96.798,32.845', '-96.828,32.845,-96.798,32.870', '-96.828,32.870,-96.798,32.895', '-96.828,32.895,-96.798,32.920', '-96.828,32.920,-96.798,32.945']
    if slug=='field': boxes=['-96.82,32.76,-96.79,32.78','-96.82,32.78,-96.79,32.795','-96.82,32.795,-96.79,32.81']
    if slug=='latimer': boxes=['-96.795,32.775,-96.775,32.798','-96.79,32.756,-96.76,32.775','-96.78,32.73,-96.75,32.756']
    if slug=='mcmillan': boxes=['-96.783,32.79,-96.75,32.816', '-96.783,32.816,-96.75,32.843']
    if slug=='swiss': boxes=['-96.8,32.77,-96.778,32.796', '-96.778,32.78,-96.765,32.81', '-96.765,32.79,-96.744,32.82', '-96.744,32.79,-96.73,32.83']
    if slug=='good': boxes=['-96.8,32.77,-96.777,32.792','-96.8,32.792,-96.777,32.805']
    if slug=='prestonrd': boxes=['-96.82,32.800,-96.78,32.825', '-96.82,32.825,-96.78,32.850', '-96.82,32.850,-96.78,32.875', '-96.82,32.875,-96.78,32.900', '-96.82,32.900,-96.78,32.925', '-96.82,32.925,-96.78,32.950', '-96.82,32.950,-96.78,32.975']
    if slug=='university': boxes=['-96.8700,32.8300,-96.8486,32.8600', '-96.8486,32.8300,-96.8271,32.8600', '-96.8271,32.8300,-96.8057,32.8600', '-96.8057,32.8300,-96.7843,32.8600', '-96.7843,32.8300,-96.7629,32.8600', '-96.7629,32.8300,-96.7414,32.8600', '-96.7414,32.8300,-96.7200,32.8600']
    if slug=='oakland': boxes=['-96.79,32.772,-96.773,32.795', '-96.783,32.753,-96.765,32.772', '-96.773,32.733,-96.75,32.753', '-96.76,32.716,-96.74,32.733']
    if slug=='canton': boxes=['-96.81,32.766,-96.79,32.783', '-96.79,32.77,-96.775,32.79', '-96.775,32.77,-96.76,32.79']
    if slug=='capitol': boxes=['-96.8,32.79,-96.78,32.81', '-96.79,32.81,-96.77,32.83', '-96.78,32.81,-96.76,32.835']
    if slug=='kenwell': boxes=['-96.838,32.833,-96.815,32.855', '-96.838,32.855,-96.815,32.87']
    if slug=='state': boxes=['-96.808,32.789,-96.786,32.811']
    if slug=='cole': boxes=['-96.816,32.789,-96.79,32.81', '-96.808,32.81,-96.782,32.832', '-96.804,32.832,-96.779,32.85']
    if slug=='matilda': boxes=['-96.778,32.798,-96.759,32.82', '-96.778,32.82,-96.759,32.841', '-96.778,32.841,-96.759,32.86']
    if slug=='bryan': boxes=['-96.803,32.78,-96.782,32.798', '-96.782,32.79,-96.761,32.81', '-96.77,32.80,-96.749,32.82']
    if slug=='edgefield': boxes=['-96.857,32.759,-96.834,32.78','-96.855,32.743,-96.833,32.76','-96.855,32.726,-96.833,32.744','-96.855,32.707,-96.833,32.727','-96.855,32.688,-96.833,32.708']
    if slug=='beacon': boxes=['-96.776,32.805,-96.753,32.827','-96.765,32.789,-96.741,32.807']
    if slug=='second': boxes=[boxes[0],'-96.76,32.75,-96.739,32.772','-96.742,32.734,-96.717,32.756']
    if slug=='haskell': boxes=['-96.81,32.803,-96.791,32.82','-96.794,32.795,-96.778,32.811','-96.779,32.781,-96.762,32.798','-96.762,32.775,-96.744,32.795','-96.744,32.775,-96.724,32.795']
    if slug=='bowen': boxes=['-96.82,32.795,-96.804,32.813','-96.804,32.795,-96.788,32.813']
    if slug=='forest': boxes=['-96.805,32.746,-96.785,32.765','-96.785,32.749,-96.768,32.772','-96.768,32.76,-96.75,32.785']
    if slug=='mckinney':
        boxes=['-96.815,32.781,-96.799,32.796','-96.806,32.795,-96.793,32.809','-96.799,32.807,-96.785,32.82','-96.792,32.819,-96.778,32.838']
    if slug=='jeffersonblvd':
        boxes=['-96.807,32.739,-96.790,32.760','-96.824,32.739,-96.807,32.760','-96.841,32.734,-96.824,32.751','-96.858,32.734,-96.841,32.751','-96.875,32.734,-96.858,32.751','-96.892,32.734,-96.875,32.751','-96.909,32.734,-96.892,32.751','-96.926,32.734,-96.909,32.751','-96.943,32.734,-96.926,32.751','-96.960,32.734,-96.943,32.751','-96.977,32.734,-96.960,32.751','-96.994,32.734,-96.977,32.751','-97.011,32.734,-96.994,32.751']
    if slug=='pearl':
        boxes=['-96.797,32.768,-96.779,32.782','-96.801,32.782,-96.787,32.789','-96.807,32.789,-96.79,32.798']
    for i,envelope in enumerate(boxes):
      for layer in (1,2):
        key=('oakland-' if slug=='oakland' else 'oak-' if slug=='marsalis' else 'full-' if slug=='mckinney' else '')+f'spatial-{layer}' + (f'-{i}' if len(boxes)>1 else '')
        get(key,roads[:-1]+str(layer)+'/query',
            dict(where='1=1',geometry=envelope,geometryType='esriGeometryEnvelope',inSR=4326,
                 outSR=4326,outFields='FULLSTREETNAME,SEGMENT_ID,F_ZLEV,T_ZLEV',f='json'))
if slug=='mckinney' or slug in ('forest','haskell','bowen','bryan','matilda','colorado','colonial','lindsley','myrtle','seventh','corinth','liveoak','bishop','columbia','brooklyn','burlington','eighth','hillcrest','marlborough','tremont','tyler','brandon','cantegral','tate','waverly','lancaster','paulus','prescott','exline','forney','fairview','marsalis','viaduct','gaston','beckley','abrams','hawkins','preston','sixth','ross','maple','peak','henderson','skillman','griffin','saner','lemmon','douglas','field','latimer','mcmillan','swiss','good','prestonrd','university','oakland','canton','capitol','kenwell','throckmorton','state','cedarsprings','cole','beacon','edgefield','second',):
    omissions={}
    for i,envelope in enumerate(boxes):
        w,south,e,n=envelope.split(',')
        context=get(f'context-oak-{i}' if slug=='marsalis' else f'context-full-{i}','https://overpass-api.de/api/interpreter',{'data':f'[out:json][timeout:60];way["highway"]({south},{w},{n},{e});out geom;'})
        if slug in ('prescott','exline','forney','fairview','marsalis','beckley','gaston','saner'):
            named={way['way'] for way in ways}
            missed={way['id'] for way in context['elements']
                    if name in way.get('tags',{}).get('name','').upper().split()
                    and way.get('tags',{}).get('name')!='Forney Branch Court'
                    and not (slug=='beckley' and way['tags']['name'] in ('Beckley View Avenue','Beckley Hills Drive'))
                    and not (slug=='gaston' and way['id']==10000855 and way['tags']['name']=='Gaston Parkway')
                    and not (slug=='marsalis' and way['id'] in (202357899,673228627,358945064)
                             and way['tags']['name']=='Marsalis Parkway'
                             and way['tags']['highway'] in ('service','pedestrian'))}-named
            omissions.update({w['id']:w['tags']['name'] for w in context['elements'] if w['id'] in missed})
    if omissions:
        raise ValueError(f'Review OSM suffix and search bounds for {slug}: {sorted(omissions.items())}')
if slug=='jeffersonblvd':
    # Spatial OSM context through Cockrell Hill and the adjacent west approach.
    for i,envelope in enumerate(boxes[:7]):
        w,south,e,n=envelope.split(',')
        get(f'context-{i}','https://overpass-api.de/api/interpreter',{'data':f'[out:json][timeout:60];way["highway"]({south},{w},{n},{e});out geom;'})
if slug in ('young','pacific'):
    # Search for renamed or unnamed connections beyond the named lines.
    envelope='-96.808,32.775,-96.788,32.7825' if slug=='young' else '-96.813,32.779,-96.774,32.7882'
    for layer in (1,2):
        get('spatial-'+str(layer),roads[:-1]+str(layer)+'/query',
            dict(where='1=1',geometry=envelope,geometryType='esriGeometryEnvelope',inSR=4326,
                 outSR=4326,outFields='FULLSTREETNAME,SEGMENT_ID,F_ZLEV,T_ZLEV',f='json'))
    if slug=='young':
        get('context-factory','https://overpass-api.de/api/interpreter',
            {'data':'[out:json][timeout:60];way["highway"](32.7804,-96.7908,32.7826,-96.7883);out geom;'})
    box='32.7796,-96.7919,32.7812,-96.7900' if slug=='young' else '32.7844,-96.7900,32.7861,-96.7869'
    get('context-east','https://overpass-api.de/api/interpreter',
        {'data':f'[out:json][timeout:60];way["highway"]({box});out geom;'})
if slug=='pacific':
    for area,box in [('rail','32.7850,-96.7879,32.7882,-96.7740'),('west','32.7795,-96.8130,32.7811,-96.8080')]:
        get('context-'+area,'https://overpass-api.de/api/interpreter',
            {'data':f'[out:json][timeout:60];way["highway"]({box});out geom;'})
if slug in ('poydras','martin','kendall','lane','exposition','parry','stone','prather','parkavenue','murphy','browder'):
    box='32.778,-96.804,32.781,-96.801' if slug=='martin' else '32.772,-96.805,32.783,-96.801'
    if slug=='browder': box='32.765,-96.8,32.781,-96.782'
    if slug=='kendall': box='32.778,-96.802,32.78,-96.8'
    if slug=='prather': box='32.779,-96.797,32.781,-96.795'
    if slug=='stone': box='32.78,-96.8,32.782,-96.797'
    if slug=='exposition': box='32.778,-96.779,32.792,-96.761'
    if slug=='parry': box='32.778,-96.77,32.805,-96.743'
    if slug=='lane': box='32.779,-96.799,32.781,-96.796'
    if slug=='parkavenue': box='32.767,-96.796,32.781,-96.781'
    if slug=='murphy': box='32.778,-96.804,32.782,-96.8'
    # Preserve spatial evidence separately. Nearby streets are not named matches.
    area=get('area-osm','https://overpass-api.de/api/interpreter',
             {'data':f'[out:json][timeout:60];way["highway"]({box});out geom;'})
    data['context']=[dict(SEGMENT_ID=f['attributes']['SEGMENT_ID'],name=f['attributes']['FULLSTREETNAME'],
                         geometry=[point(p) for p in path])
        for layer in (1,2) for f in json.loads((cache/f'spatial-{layer}.json').read_bytes())['features']
        for path in f['geometry']['paths']]
    data['contextWays']=[dict(way=w['id'],name=w.get('tags',{}).get('name'),geometry=[point([p['lon'],p['lat']]) for p in w['geometry']]) for w in area['elements']]
def write(name,meta,layers):
    parts=[json.dumps(meta,ensure_ascii=False)[:-1]]
    for k,rows in layers.items():
        print(k,len(rows))
        if not rows: print('No matches',k)
        parts.append('"'+k+'":[\n'+',\n'.join(json.dumps(r,separators=(',',':'),ensure_ascii=False)
            for r in sorted(rows,key=lambda r:str(r['geometry'])))+'\n]')
    (out/(slug+'-'+name+'.json')).write_text(',\n'.join(parts)+'\n}\n',encoding='utf8')
contextWays=data.pop('contextWays',[])
write('dallas',dict(source='City of Dallas',retrieved=datetime.fromtimestamp((cache/('p'+slug+'.json')).stat().st_mtime,timezone.utc).date().isoformat(),axis=axis),data)
write('osm',dict(**osm['osm3s'],license='https://www.openstreetmap.org/copyright'),dict(ways=ways,**({'contextWays':contextWays} if contextWays else {})))

if slug!='main':
    (out/'queries.json').write_text(json.dumps(queries,indent=2),encoding='utf8')
