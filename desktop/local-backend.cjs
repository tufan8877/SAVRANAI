const {app}=require('electron');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {load}=require('./local-settings.cjs');
let server,starting;
async function start(){
 if(server)return 'http://127.0.0.1:'+server.address().port;
 if(starting)return starting;
 starting=(async()=>{
 const settings=await load();
 for(const key of ['GEMINI_API_KEY','GROQ_API_KEY','ELEVENLABS_API_KEY','ELEVENLABS_VOICE_ID','TAVILY_API_KEY','CORE_ASSISTANT_NAME','CORE_PERSONALITY','CORE_GREETING']){delete process.env[key];if(settings[key])process.env[key]=settings[key]}
 process.env.AUTH_ENABLED='false';
 process.env.NODE_ENV='production';
 process.env.CORE_LOCAL='true';
 const root=path.join(process.resourcesPath,'core');
 process.chdir(root);
 const {app:backend}=await import(pathToFileURL(path.join(root,'build','index.js')).href);
 server=await new Promise((resolve,reject)=>{
 const listener=backend.listen(0,'127.0.0.1',()=>resolve(listener));
 listener.once('error',reject);
 });
 return 'http://127.0.0.1:'+server.address().port;
 })();
 try{return await starting}finally{starting=undefined}
}
function stop(){if(server){server.closeAllConnections();server.close();server=undefined}}
app.on('before-quit',stop);
module.exports={start,stop};
