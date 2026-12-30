// Public sample profiles only. No real credentials, authorization or message delivery.
function installAccess(v,delay){
 const profiles=[
  {role:'Admin',email:'admin@krishikan.demo',mobile:'0000000001'},
  {role:'Field Officer',email:'field@krishikan.demo',mobile:'0000000002'}
 ];
 const key='kk-demo-session',hint='kk-demo-hint';
 function read(storage,name){
  try{return window[storage].getItem(name)}catch{return null}
 }
 function write(storage,name,value){
  try{if(value)window[storage].setItem(name,value);else window[storage].removeItem(name)}catch{a.warning='Browser storage unavailable. Use this tab for the demo.'}
 }
 const previous=read('localStorage',hint);
 const remembered=profiles.some(p=>p.email===previous)?previous:null;
 if(previous&&!remembered)write('localStorage',hint,null);
 const a=v.access={profiles,id:remembered||'',remember:!!remembered,stage:'login'};
 function find(){
  const id=(a.id||'').trim().toLowerCase();
  return profiles.find(p=>p.email===id||p.mobile===id.replace(/^\+91/,'').replace(/[ -]/g,''))
 }
 const pass=p=>read('sessionStorage','kk-test-'+p.role)||'Harvest26';
 const pin=()=>String(Math.floor(100000+Math.random()*900000));
 let account,code,expires,resendAt,attempts;
 a.change=stage=>{
  a.stage=stage;a.error=a.message=a.password=a.otp='';a.show=a.help=false;
  if(stage!=='verify')code=null;
  delay(()=>document.querySelector('.gate h1')?.focus(),0)
 };
 a.fill=p=>{a.id=p.email;a.password=pass(p);a.error='';a.show=false};
 a.issue=()=>{
  if(code&&Date.now()<resendAt){a.error='Please wait 15 seconds before requesting another code.';return}
  a.change('verify');attempts=0;code=pin();a.demoCode=code;expires=Date.now()+300000;resendAt=Date.now()+15000
 };
 const adminRestore=v.restore;
 let pending=location.hash;
 function enter(p){
  a.profile=p;a.password='';a.signed=true;
  write('sessionStorage',key,p.role);
  if(p===profiles[0]){
   if(/^#\/[a-z]+(\/\d+)?$/.test(pending))history.replaceState(null,'',pending);
   v.restore()
  }else{
   if(pending.startsWith('#/field-officer/'))history.replaceState(null,'',pending);
   v.restore()
  }
  window.scrollTo(0,0)
 }
 a.submit=()=>{
  if(a.busy)return;
  a.error=a.message='';
  if(a.stage==='verify'){
   if(!code||Date.now()>=expires||attempts>=5){a.error='Request a new code to continue.';return}
   if(a.otp!==code){attempts++;a.error='Incorrect code. Check the six digits.';return}
   const temp='Demo'+pin();
   write('sessionStorage','kk-test-'+account.role,temp);
   a.change('login');a.id=account.email;a.password=pass(account);
   a.message='New demo password for this tab: '+a.password+'. It has been filled in for you.';return
  }
  const p=find();
  if(!p){a.error='Choose a demo account below or enter its email or mobile number.';return}
  if(a.stage==='recover'){account=p;a.issue();return}
  if(a.password!==pass(p)){a.error='Incorrect demo password. Select your role below to refill the details.';return}
  a.busy=true;delay(()=>{
   a.busy=false;write('localStorage',hint,a.remember?p.email:null);enter(p)
  },350)
 };
 a.logout=()=>{
  write('sessionStorage',key,null);
  history.replaceState(null,'','#/login');
  location.reload()
 };
 v.restore=()=>{
  if(!a.signed){history.replaceState(null,'','#/login');return}
  if(a.profile.role==='Field Officer'){if(!location.hash.startsWith('#/field-officer/'))history.replaceState(null,'','#/field-officer');return}
  if(location.hash==='#/login')history.replaceState(null,'','#/overview');
  adminRestore()
 };
 const existing=profiles.find(p=>p.role===read('sessionStorage',key));
 if(existing)enter(existing);else {write('sessionStorage',key,null);v.restore()}
}
