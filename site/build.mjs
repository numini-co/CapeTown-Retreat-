// Static rendering only. No network access or client-side rendering required.
import { readFile, writeFile, mkdir, copyFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { render, routes, pages, images } from './render.mjs';
const {VERCEL_ENV,SITE_URL}=process.env;
const live=VERCEL_ENV==='production';
const domain=SITE_URL||'www.retreatpartners.co.za';
if(live && !/^((https:\/\/)?www\.retreatpartners\.co\.za\/?)$/.test(domain)) throw Error('Review the production domain');
const host=(domain||'localhost').replace(/^https:\/\//,'').replace(/\/$/,'').toLowerCase();
if(!/^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/.test(host))throw Error('Invalid public host');
const base='https://'+host;
const folder='dist';
const versions={};
await mkdir(folder+'/assets',{recursive:true});
for(const name of ['style.css','site.js','mark.svg','dm-sans.woff2','newsreader.woff2','italic.woff2','dm-sans-OFL.txt','newsreader-OFL.txt']){
 const data=await readFile('web/assets/'+name);
 await writeFile(folder+'/assets/'+name,data);
 versions[name]=createHash('sha256').update(data).digest('hex').slice(0,10);
}
if(pages.length!==7||new Set(routes).size!==7||images.flat().length!==22)throw Error('Unexpected site structure');
for(const [i,shots] of images.entries()){
 for (const [j,shot] of shots.entries()){
  for (const file of [shot.file,shot.mobile].filter(Boolean)){
   const source='web/assets/'+file;
   if((await stat(source)).size>(j===0?180000:95000))throw Error('Oversize '+file);
   await copyFile(source,folder+'/assets/'+file);
  }
 }
 const html=render(i,base,versions,live);
 if(html.includes('undefined')||html.includes('INSERT VERIFIED')||html.match(/<h1[ >]/g)?.length!==1)throw Error(routes[i]);
 await mkdir(folder+routes[i],{recursive:true});
 await writeFile(folder+routes[i]+'index.html',html);
}
await writeFile(folder+'/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n');
await writeFile(folder+'/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(path=>'<url><loc>'+base+path+'</loc></url>').join('')+'</urlset>');
const errorPage=await readFile('web/404.html','utf8');
await writeFile(folder+'/404.html',errorPage.replace('style.css','style.css?v='+versions['style.css']));
console.log('Built 7 static pages for',base,live?'(production)':'(noindex)');
