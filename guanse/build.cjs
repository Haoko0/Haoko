// Run with Node.js after changing the app, homepage previews, or built-in catalogue.
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const {gzipSync} = require('node:zlib');
process.chdir(__dirname);
const read = path => fs.readFileSync(path,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const image = name => 'data:image/webp;base64,'+fs.readFileSync('preview/'+name+'.webp').toString('base64');
const homeMedia = {hero:image('hero')};
for (const id of [102,2800,2700,1600]) homeMedia[id]=image('card-'+id);
const data = read('data/studio.js');
const app = read('app.js');
const styles = read('studio.css');
if (/<\/script/i.test(app+data) || /<\/style/i.test(styles)) throw Error('Unexpected inline closing tag');
const script = text => '<script>\n'+text+'\n</script>';
const html = read('template.html')
  .replace('<link rel="stylesheet" href="studio.css">',()=>'<style>'+styles+'</style>')
  .replace('<script src="data/studio.js"></script>',()=>script('const homeMedia='+JSON.stringify(homeMedia)+';\n'+data))
  .replace('<script src="app.js"></script>',()=>script(app));
if (html.includes('src="app.js"') || !html.includes(app)) throw Error('Template changed');
const rev = createHash('sha256').update(html).digest('hex').slice(0,14);
const page = html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-rev="'+rev+'">');
for (const entry of ['index.html','quick.html']) fs.writeFileSync(entry,page);
const worker = read('sw.js').replace(/const revision = '[0-9a-f]+';/,"const revision = '"+rev+"';");
if(!worker.includes(rev))throw Error('Missing service worker revision');
fs.writeFileSync('sw.js',worker);
console.log(rev,'HTML bytes',Buffer.byteLength(page),'gzip',gzipSync(page).length);
