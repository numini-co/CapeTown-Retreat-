"""Cape Town | run from the directory with the four source files listed in the evidence sheet. Python, pandas, numpy, matplotlib."""
import json,hashlib,re,numpy as np,pandas as pd
from matplotlib.path import Path
from pathlib import Path as File
for f,s in zip(['ct.csv','areas.json','new.csv.gz','reviews.csv.gz'],['71f35758d1aed8188ea2ce0a0ec9c19c17fcf39ea0832f7b45c28041b5630379','e25eb10404cc14abf44b648265282c56cf23ef63e130022966587d9ace8d649c','d8d05c7453e3a08aa40727a519cac87cdd793e74fcf20adae45c70a6fb2bce37','a355ed5a85e7a42bfc1b77440fc93edac2b42bd43d28abf0204113cef4417a3d']):
 assert hashlib.sha256(File(f).read_bytes()).hexdigest()==s,f
def spatial(b):
 pt=b[['longitude','latitude']].to_numpy()
 labels=np.repeat('Unknown',len(b)).astype(object)
 for feature in json.load(open('areas.json'))['features']:
  g=feature['geometry'];p=g['coordinates']
  for ring,*holes in (p if g['type']=='MultiPolygon' else [p]):
   arr=np.asarray(ring)[:,:2]
   xy=np.flatnonzero(np.all((pt>=arr.min(0))&(pt<=arr.max(0)),axis=1))
   if not len(xy):continue
   valid=Path(arr).contains_points(pt[xy])
   for hole in holes:valid&=~Path(np.asarray(hole)[:,:2]).contains_points(pt[xy])
   labels[xy[valid]]=feature['properties']['OFC_SBRB_NAME'].title()
 return labels
def analyse(f):
 a=pd.read_csv(f,low_memory=False)
 assert a.id.nunique()==len(a)
 z=a[a.property_type.isin(['Entire home','Entire villa'])&(a.room_type=='Entire home/apt')]
 b=z[(z.bedrooms>=3)&(z.accommodates>=6)].copy()
 b['suburb']=spatial(b)
 b['villas']=b.property_type=='Entire villa'
 b['signal']=b.number_of_reviews_ltm.ge(1)
 b['port']=b.groupby('host_id').id.transform('size')>=3
 b['intersection']=b.signal & b.port
 b['large']=b.accommodates.ge(10)&b.bedrooms.ge(5)&b.signal
 b['notes']=b.name.fillna('')+' '+b.description.fillna('')
 b['rules']=b.notes.str.contains(r'no (?:parties|events|functions)|(?:parties|events) (?:are )?(?:strictly )?not (?:allowed|permitted)',case=False)
 b['concierge']=b.notes.str.contains('concierge',case=False)
 b['activity']=b.notes.str.contains(r'\b(?:yoga|pilates|personal trainer|private chef)\b',case=False)
 fields=['villas','signal','port','intersection','large','rules','concierge','activity']
 data=[len(a),len(z),len(b),b.host_id.nunique(),b[b.port].host_id.nunique(),b[b.intersection].host_id.nunique()]+list(b[fields].sum())
 print(f,data)
 t=b.groupby('suburb').agg(**dict(listings=('id','size'),accounts=('host_id','nunique'),multi_accounts=('host_id',lambda s:s[b.loc[s.index,'intersection']].nunique()),**{k:(k,'sum') for k in fields})).sort_values('intersection',ascending=False)
 t.to_csv(f[:2]+'areas.csv')
 print(t.iloc[:14,:7].to_string())
 return b,data
a=pd.read_csv("new.csv.gz",low_memory=False)
z=a[a.property_type.isin(['Entire home','Entire villa'])&(a.room_type=='Entire home/apt')]
for c in [z[(z.accommodates.isin([4,5]))&(z.bedrooms>=2)],z[(z.accommodates>=6)&(z.bedrooms>=3)]]:
 c=c.copy();c['suburb']=spatial(c)
 a=c[c.number_of_reviews_ltm.ge(1)&(c.groupby('host_id').id.transform('size')>=3)]
 print(len(c),c.number_of_reviews_ltm.ge(1).sum(),len(a),a.host_id.nunique(),a.suburb.value_counts().head(6))
