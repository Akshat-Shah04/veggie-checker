import csv, gzip, json, sys, urllib.request, heapq, io
csv.field_size_limit(10**9)
URL='https://openfoodfacts-ds.s3.eu-west-3.amazonaws.com/en.openfoodfacts.org.products.csv.gz'
C={'en:india':'in','en:united-kingdom':'gb','en:united-states':'us','en:germany':'de','en:france':'fr','en:italy':'it','en:spain':'es','en:netherlands':'nl'}
CAP={'in':3000,'gb':3000,'us':3000,'de':2500,'fr':2500,'it':2000,'es':2000,'nl':1500}
heaps={k:[] for k in CAP}
resp=urllib.request.urlopen(URL)
f=io.TextIOWrapper(gzip.GzipFile(fileobj=resp),encoding='utf-8',errors='replace',newline='')
r=csv.reader(f,delimiter='\t')
h=next(r); ix={k:i for i,k in enumerate(h)}
need=['code','product_name','brands','countries_tags','ingredients_text','ingredients_analysis_tags','labels_tags','unique_scans_n']
print([k for k in need if k not in ix], file=sys.stderr)
n=0
for row in r:
    n+=1
    if n%500000==0: print(n, {k:len(v) for k,v in heaps.items()}, file=sys.stderr, flush=True)
    try:
        ing=row[ix['ingredients_text']]; name=row[ix['product_name']]
    except IndexError: continue
    if len(ing)<15 or not name: continue
    cs=[C[c] for c in row[ix['countries_tags']].split(',') if c in C]
    if not cs: continue
    try: sc=int(float(row[ix['unique_scans_n']] or 0))
    except: sc=0
    if sc<2: continue
    labels=[l for l in row[ix['labels_tags']].split(',') if any(w in l for w in ('vegan','vegetarian','veg-'))]
    an=[a.replace('en:','') for a in row[ix['ingredients_analysis_tags']].split(',') if 'veg' in a]
    rec={'c':row[ix['code']],'n':name[:90],'b':row[ix['brands']].split(',')[0][:40],'k':cs,'i':ing[:1500],'a':an,'l':[l.replace('en:','') for l in labels][:4],'s':sc}
    for k in cs:
        hp=heaps[k]
        item=(sc,n,rec)
        if len(hp)<CAP[k]: heapq.heappush(hp,item)
        elif sc>hp[0][0]: heapq.heapreplace(hp,item)
out={k:[x[2] for x in sorted(v,key=lambda t:-t[0])] for k,v in heaps.items()}
json.dump(out,open('tools/cat.json','w'),ensure_ascii=False)
print('done',n,{k:len(v) for k,v in out.items()}, file=sys.stderr)
