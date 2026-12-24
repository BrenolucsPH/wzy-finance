import assert from 'node:assert/strict';
import {randomUUID,createHmac} from 'node:crypto';
import sharp from 'sharp';
if(!/^wzy_qa_[a-f0-9]{32}$/.test(process.env.WZY_TEST_SCHEMA||''))throw new Error('Account verification requires an isolated temporary QA schema.');
const base='http://127.0.0.1:5173',origin=process.env.WZY_TEST_ORIGIN||base,checks=[];
const test=name=>{checks.push(name);console.log('PASS',name)};
async function call(path,body,cookie='',expected=200,method){const r=await fetch(base+'/api/'+path,{method:method||(body?'POST':'GET'),headers:{Origin:origin,...(cookie?{Cookie:cookie}:{}),...(body?{'Content-Type':'application/json'}:{}),'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0 Safari/537.36','x-vercel-ip-city':'Spoofed%20City','x-forwarded-for':'1.2.3.4'},body:body?JSON.stringify(body):undefined});const raw=await r.text();let data;try{data=JSON.parse(raw)}catch{data=raw}assert.equal(r.status,expected,path+': '+raw);return{data,cookie:r.headers.get('set-cookie')?.split(';')[0]};}
const password='QA-'+randomUUID(),email='devices-'+randomUUID()+'@example.test';
let r=await call('auth/register',{name:'Pessoa Dispositivos QA',email,password},'',201),first=r.cookie,userId=r.data.user.id;
r=await call('auth/login',{email,password});let second=r.cookie;
const other=await call('auth/register',{name:'Outra pessoa QA',email:'other-'+randomUUID()+'@example.test',password},'',201);
await call('account/sessions',undefined,'',401);await call('admin/users',undefined,first,403);test('Account endpoints require login and ordinary users cannot access administration');
r=await call('account/sessions',undefined,first);assert.equal(r.data.sessions.length,2);const current=r.data.sessions.find(s=>s.current),remote=r.data.sessions.find(s=>!s.current);assert.equal(current.browser,'Chrome');assert.equal(current.os,'Windows');assert.equal(current.city,'');assert.equal(current.ip,'');assert.equal(JSON.stringify(r.data).includes('session_hash'),false);test('Sessions expose devices and public IDs without tokens; untrusted geolocation is ignored');
await call('account/sessions/label',{id:remote.id,label:'Meu notebook'},first);await call('account/sessions/label',{id:remote.id,label:'Outro'},other.cookie,404);
r=await call('account/sessions',undefined,first);assert.equal(r.data.sessions.find(s=>s.id===remote.id).label,'Meu notebook');test('Device names persist and remain isolated by account');
await call('account/profile',{name:'Breno de teste',timezone:'America/Manaus',isAdmin:true,disabled:false},first);
r=await call('auth/me',undefined,first);assert.equal(r.data.user.name,'Breno de teste');assert.equal(r.data.user.timezone,'America/Manaus');assert.equal(r.data.user.isAdmin,false);await call('account/profile',{name:'',timezone:'UTC'},first,400);await call('account/profile',{name:'Nome',timezone:'Invalid/Zone'},first,400);test('Profile updates validate names and timezones and cannot grant administrator privileges');
const csrf=await fetch(base+'/api/account/profile',{method:'POST',headers:{Cookie:first,'Content-Type':'application/json'},body:JSON.stringify({name:'CSRF',timezone:'UTC'})});assert.equal(csrf.status,403);await call('account/profile',undefined,first,404);test('Profile writes require same-origin POST');
const image=await sharp({create:{width:500,height:400,channels:3,background:'#69ded0'}}).png().toBuffer();
async function upload(bytes,type,name,expected){const form=new FormData();form.set('file',new File([bytes],name,{type}));const resp=await fetch(base+'/api/account/avatar',{method:'POST',headers:{Origin:origin,Cookie:first},body:form});assert.equal(resp.status,expected,await resp.clone().text());return resp.json()}
await upload(image,'image/png','perfil.png',200);const photo=await fetch(base+'/api/account/avatar',{headers:{Cookie:first}});assert.equal(photo.status,200);assert.equal(photo.headers.get('content-type'),'image/webp');assert.ok(photo.headers.get('cache-control').includes('no-store'));const metadata=await sharp(Buffer.from(await photo.arrayBuffer())).metadata();assert.equal(metadata.width,384);assert.equal(metadata.height,384);assert.equal(metadata.exif,undefined);await call('account/avatar',undefined,other.cookie,404);await call('account/avatar',undefined,'',401);test('Profile photos are resized, stripped of metadata and served only to their owner');
await upload('<svg><script>alert(1)</script></svg>','image/svg+xml','attack.svg',400);await upload('not an image','image/png','fake.png',400);await upload(Buffer.alloc(2097153),'image/png','large.png',400);test('Avatar upload rejects active content, malformed images and oversized files');
await call('account/sessions/revoke',{id:remote.id},other.cookie,404);await call('account/sessions/revoke',{id:remote.id},first);await call('records',undefined,second,401);await call('records',undefined,first);test('Remote session revocation takes effect immediately and preserves the current device');
r=await call('account/events',undefined,first);assert.ok(r.data.events.some(e=>e.kind==='profile_changed'));assert.ok(r.data.events.some(e=>e.kind==='session_revoked'));const isolated=await call('account/events',undefined,other.cookie);assert.ok(!isolated.data.events.some(e=>e.kind==='profile_changed'));test('Security activity records real changes and remains isolated by account');
r=await call('auth/login',{email:process.env.WZY_QA_ADMIN_EMAIL,password:process.env.WZY_QA_ADMIN_PASSWORD});const admin=r.cookie;assert.equal(r.data.user.isAdmin,true);await call('admin/users',undefined,admin,403);test('Administrator directory requires two-factor authentication');
const setup=await call('auth/mfa/setup',{},admin),secret=setup.data.secret;
function code(from=secret,step=0){let bits='';for(const c of from)bits+='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c).toString(2).padStart(5,'0');const key=Buffer.from(bits.match(/.{8}/g).map(b=>parseInt(b,2)));const b=Buffer.alloc(8);b.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)+step));const h=createHmac('sha1',key).update(b).digest(),o=h[19]&15;return String((h.readUInt32BE(o)&0x7fffffff)%1000000).padStart(6,'0');}
await call('auth/mfa/enable',{mode:'totp',code:code()},admin);
r=await call('admin/users?q='+encodeURIComponent(email),undefined,admin);assert.equal(r.data.users.length,1);assert.equal(r.data.users[0].id,userId);assert.equal('password' in r.data.users[0],false);assert.equal('entries' in r.data.users[0],false);const d=await call('admin/sessions?userId='+userId,undefined,admin);assert.equal(d.data.sessions.length,1);test('Administrator can search users and inspect sessions without financial data or password hashes');
await call('admin/status',{userId,disabled:true,password:'incorrect'},admin,403);const me=await call('auth/me',undefined,admin);await call('admin/status',{userId:me.data.user.id,disabled:true,password:process.env.WZY_QA_ADMIN_PASSWORD},admin,403);test('Administrator actions require password confirmation and cannot lock out the administrator');
await call('records',{id:randomUUID(),kind:'goal',name:'Meta preservada',amount:12000,saved:1000},first);
await call('admin/status',{userId,disabled:true,password:process.env.WZY_QA_ADMIN_PASSWORD},admin);await call('records',undefined,first,401);await call('auth/login',{email,password},'',401);test('Suspension revokes all sessions and blocks further logins');
await call('admin/status',{userId,disabled:false,password:process.env.WZY_QA_ADMIN_PASSWORD},admin);await call('records',undefined,first,401);r=await call('auth/login',{email,password});first=r.cookie;r=await call('records',undefined,first);assert.ok(r.data.entries.some(e=>e.name==='Meta preservada'));test('Reactivation requires a fresh login and preserves financial records');
await call('admin/sessions/revoke',{userId,password:process.env.WZY_QA_ADMIN_PASSWORD},admin);await call('account/sessions',undefined,first,401);r=await call('account/events',undefined,admin);assert.ok(r.data.events.some(e=>e.kind==='admin_suspended'));assert.ok(r.data.events.some(e=>e.kind==='admin_reactivated'));test('Administrator can disconnect all devices and actions are recorded in the security history');
// O limite de códigos vale para a conta, mesmo quando cada tentativa vem de outro endereço.
{
 const target={email:'limit-'+randomUUID()+'@example.test',password};const made=await call('auth/register',{name:'Limite QA',...target},'',201),key=(await call('auth/mfa/setup',{},made.cookie)).data.secret;
 await call('auth/mfa/enable',{mode:'totp',code:code(key)},made.cookie);const pending=(await call('auth/login',target)).cookie;let refused=0;
 for(let i=0;i<24;i++){const response=await fetch(base+'/api/auth/mfa/verify',{method:'POST',headers:{Origin:origin,Cookie:pending,'Content-Type':'application/json','x-forwarded-for':'10.0.0.'+i,'x-vercel-forwarded-for':'10.0.0.'+i},body:JSON.stringify({code:'000000'})});if(response.status===429)refused++;else assert.equal(response.status,400)}
 assert.ok(refused>=3,'Changing the address must not grant more code attempts');test('Second-factor attempts are limited by account even when the network address changes');
}
{
 const leaving={email:'leaving-'+randomUUID()+'@example.test',password},made=await call('auth/register',{name:'Pessoa de saída QA',...leaving},'',201),session=made.cookie,id=made.data.user.id;
 const save=async e=>(await call('records',{id:randomUUID(),amount:0,...e},session)).data.entry;
 const bank=await save({kind:'account',name:'Banco QA',initial:500000}),card=await save({kind:'card',name:'Cartão QA',closing:10,day:20,limit:100000});
 const form=new FormData();form.set('file',new File(['%PDF-1.4\n%%EOF'],'saida.pdf',{type:'application/pdf'}));const sent=await fetch(base+'/api/files',{method:'POST',headers:{Origin:origin,Cookie:session},body:form});assert.equal(sent.status,201);const file=(await sent.json()).file;
 await save({kind:'transaction',name:'Compra QA',amount:9000,date:'2026-10-08',type:'expense',status:'paid',accountId:card.id,attachmentId:file.id});
 await call('workspace/invoice/close',{cardId:card.id,cycle:'2026-10'},session);await call('workspace/invoice/pay',{cardId:card.id,cycle:'2026-10',accountId:bank.id,amount:3000,date:'2026-10-15',requestId:randomUUID()},session);
 await call('account/delete',{password:'incorrect',confirmation:'EXCLUIR'},session,403);await call('account/delete',{password,confirmation:'SIM'},session,400);await call('account/delete',{password,confirmation:'EXCLUIR'},'',401);
 const key=(await call('auth/mfa/setup',{},session)).data.secret;await call('auth/mfa/enable',{mode:'totp',code:code(key)},session);await call('account/delete',{password,confirmation:'EXCLUIR',code:'000000'},session,403);await call('records',undefined,session);
 await call('account/delete',{password:process.env.WZY_QA_ADMIN_PASSWORD,confirmation:'EXCLUIR',code:'000000'},admin,403);await call('admin/users',undefined,admin);test('Account deletion requires the password, a typed confirmation and the second factor, and refuses administrators');
 const local=process.env.WZY_LOCAL_QA==='1',{Pool}=await import(local?'pg':'@neondatabase/serverless'),pool=new Pool({connectionString:process.env.DATABASE_URL}),client=await pool.connect(),schema=process.env.WZY_TEST_SCHEMA;
 try{
  const tables=(await client.query("SELECT table_name,column_name FROM information_schema.columns WHERE table_schema=$1 AND column_name IN ('user_id','owner_id','member_user_id')",[schema])).rows;assert.ok(tables.length>10);
  // As tabelas exigem o contexto de sistema para mostrar linhas de qualquer pessoa.
  const count=async who=>{let total=0;await client.query('BEGIN');await client.query("SELECT set_config('wzy.system','1',true)");for(const t of tables)total+=Number((await client.query(`SELECT count(*) n FROM "${schema}"."${t.table_name}" WHERE ${t.column_name}=$1`,[who])).rows[0].n);await client.query('COMMIT');return total};
  assert.ok(await count(id)>5);const kept=await count(userId);assert.ok(kept>0);
  await call('account/delete',{password,confirmation:'EXCLUIR',code:code(key,1)},session);
  assert.equal(await count(id),0);assert.equal(await count(userId),kept);
 }finally{client.release();await pool.end()}
 await call('records',undefined,session,401);await call('auth/login',leaving,'',401);await call('auth/register',{name:'Nova pessoa QA',...leaving},'',201);
 test('Account deletion removes protected movements, closed invoices and files in every table and leaves other people untouched');
}
console.log(JSON.stringify({passed:checks.length,checks},null,2));
