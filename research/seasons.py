import pandas as pd
a=pd.read_csv('new.csv.gz',usecols=['id','accommodates','bedrooms','room_type','property_type','host_id','name','description','number_of_reviews_ltm','host_name'])
b=a[a.property_type.isin(['Entire home','Entire villa'])&(a.room_type=='Entire home/apt')&(a.bedrooms>=3)&(a.accommodates>=6)]
r=pd.read_csv('reviews.csv.gz',usecols=['listing_id','date'])
r=r[r.listing_id.isin(b.id)&r.date.between('2024-09-01','2026-08-31')]
print('multi',b.groupby('host_id').size().nlargest(10).values)
out=r.groupby(r.date.str[:7]).listing_id.agg(['count','nunique'])
print(out);out.to_csv('season.csv')
print('descriptions',b.description.count(),b.description.str.len().median())
print('names',[b.name.str.contains(x,case=False,na=False).sum() for x in ['retreat','wellness','villa','yoga','offsite']])
print(b[b.host_name.str.contains('Nox|Turnkey365',case=False,na=False)].groupby('host_name').id.count().head(5))
