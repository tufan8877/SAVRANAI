const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const target=path.join(__dirname,'core-runtime');
function npm(args,cwd,env=process.env){
 execFileSync(process.execPath,[process.env.npm_execpath,...args],{cwd,env,stdio:'inherit'});
}
if(!process.env.npm_execpath)throw new Error('Run via npm run prepare:runtime');
const env={...process.env,VITE_SUPABASE_URL:'',VITE_SUPABASE_ANON_KEY:''};
npm(['run','build'],root,env);
fs.rmSync(target,{recursive:true,force:true});
fs.mkdirSync(target,{recursive:true});
for(const name of ['build','dist','package.json','package-lock.json']){
 fs.cpSync(path.join(root,name),path.join(target,name),{recursive:true});
}
npm(['ci','--omit=dev','--ignore-scripts'],target);
for(const name of ['build/index.js','dist/index.html','node_modules/express/package.json']){
 if(!fs.existsSync(path.join(target,name)))throw new Error('Missing runtime resource: '+name);
}
console.log('Local runtime staged successfully');
