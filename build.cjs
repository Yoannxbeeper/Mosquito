const fs=require('node:fs');
process.chdir(__dirname);
const read=f=>fs.readFileSync('src/'+f,'utf8');
const js=['render','audio','game','ui','main'].map(n=>read(n+'.js')).join('\n');
const html=read('index.tpl').replace('{{JS}}',()=>js).replace(/\{\{([\w.]+)\}\}/g,(_,file)=>fs.readFileSync('assets/'+file).toString('base64'));
fs.writeFileSync('index.html',html);
