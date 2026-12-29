// Run with Node.js after changing the app, homepage previews, or built-in catalogue.
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const {gzipSync} = require('node:zlib');
process.chdir(__dirname);
const read = path => fs.readFileSync(path,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const image = name => 'data:image/webp;base64,'+fs.readFileSync('preview/'+name+'.webp').toString('base64');
const homeMedia = {hero:image('hero')};
const cards = {};
for (const id of [102,2800,2700,1600]) cards[id]=image('card-'+id);
const data = read('data/studio.js');
const app = read('app.js');
const styles = read('studio.css');
if (/<\/script/i.test(app+data) || /<\/style/i.test(styles)) throw Error('Unexpected inline closing tag');
const script = text => '<script>\n'+text+'\n</script>';
// Place all material needed by daily practice, lessons and diagrams BEFORE the long
// gallery index. Each inline script can execute as soon as its bytes arrive.
const catalog = JSON.parse(data.slice(data.indexOf('=')+1).trim().slice(0,-1));
const refs = new Set(['400','402','102','2800','2700','1600']);
for(const name of ['lessons','layouts']){
  const line=app.split('\n').find(s=>s.startsWith('const '+name+'='));
  for(const row of JSON.parse(line.slice(line.indexOf('=')+1,line.lastIndexOf(']]')+2))){
    refs.add(row[2]);refs.add(row[3]);
  }
}
const essential = w=>w.h || w.k.startsWith('m') || refs.has(w.k);
const first=catalog.W.filter(essential);
const later=catalog.W.filter(w=>!essential(w));
const colors=rows=>Object.fromEntries(rows.map(w=>[w.k,catalog.pals[w.k]]));
const json=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const initial = data.slice(0,data.indexOf('=')+1)+json({...catalog,W:first,pals:colors(first)})+';';
homeMedia.count=catalog.W.length;
const tail = 'finishLibrary('+json(later)+','+json(colors(later))+');';
const intro=script('const homeMedia='+json(homeMedia)+';\n'+read('intro.js'));
const html = read('template.html')
  .replace('<link rel="stylesheet" href="studio.css">',()=>'<style>'+styles+'</style>')
  .replace('<script src="data/studio.js"></script>',()=>intro+script(initial))
  .replace('<script src="app.js"></script>',()=>script(app)+script('showCards('+json(cards)+');')+script(tail));
console.log('first image / interactive gzip',gzipSync(html.split(intro)[0]+intro).length,gzipSync(html.split(app)[0]+app).length,first.length,'core records');
if (html.includes('src="app.js"') || !html.includes(app)) throw Error('Template changed');
const rev = createHash('sha256').update(html).digest('hex').slice(0,14);
const page = html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-rev="'+rev+'">');
for (const entry of ['index.html','quick.html']) fs.writeFileSync(entry,page);
const worker = read('sw.js').replace(/const revision = '[0-9a-f]+';/,"const revision = '"+rev+"';");
if(!worker.includes(rev))throw Error('Missing service worker revision');
fs.writeFileSync('sw.js',worker);
console.log(rev,'HTML bytes',Buffer.byteLength(page),'gzip',gzipSync(page).length);
