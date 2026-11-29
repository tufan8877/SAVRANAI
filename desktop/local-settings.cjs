const {app,safeStorage}=require('electron');
const fs=require('node:fs/promises');
const path=require('node:path');
const allowed=new Set(['GEMINI_API_KEY','GROQ_API_KEY','ELEVENLABS_API_KEY','ELEVENLABS_VOICE_ID','TAVILY_API_KEY','CORE_ASSISTANT_NAME','CORE_PERSONALITY','CORE_GREETING']);
function filename(){return path.join(app.getPath('userData'),'provider-settings.enc')}
async function load(){
 let data;try{data=await fs.readFile(filename())}catch(e){if(e.code==='ENOENT')return {};throw e}
 if(!safeStorage.isEncryptionAvailable())throw new Error('Secure storage unavailable');
 const parsed=JSON.parse(safeStorage.decryptString(data));
 return Object.fromEntries(Object.entries(parsed).filter(([k,v])=>allowed.has(k)&&typeof v==='string'));
}
let pending=Promise.resolve();
function save(changes){
 const task=pending.then(async()=>{
 if(!safeStorage.isEncryptionAvailable())throw new Error('Secure storage unavailable');
 const current=await load();
 for(const [k,v] of Object.entries(changes)){
 if(!allowed.has(k)||typeof v!=='string'||v.length>4096)throw new Error('Invalid provider setting');
 if(k==='CORE_ASSISTANT_NAME'&&v.trim()&&!/^[\p{L}\p{N}][\p{L}\p{N} -]{0,39}$/u.test(v.trim()))throw new Error('Invalid assistant name');
 if(v.trim())current[k]=v.trim();else delete current[k];
 }
 await fs.mkdir(app.getPath('userData'),{recursive:true});
 const tmp=filename()+'.tmp';
 await fs.writeFile(tmp,safeStorage.encryptString(JSON.stringify(current)),{mode:0o600});
 await fs.rename(tmp,filename());
 });
 pending=task.catch(()=>{});
 return task;
}
module.exports={load,save};
