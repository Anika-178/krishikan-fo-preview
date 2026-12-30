function installJourney(v,g,ids,db,save,date,$scope){
 const frames=window.framesKK, routes=window.routesKK;
 const profile=[3345,3424,3505,3580,3659,3737,3816,3897],tabs=['Timeline','Personal','Family','Machinery','Documents','Bank','Communications','Farmland'];
 const steps=[3993,4099,4170,4231,4296],drafts={},completed=new Set();
 // Each destination owns its image and crop. Shared destinations reuse the same subject.
 const photos={
   4368:'rows',4666:'assets/238_1912_imgMetricFieldOfficers.png',4734:'planting',4857:'india/17.jpeg',4942:'assets/238_10528_imgAgronomistInspectingCropLeaves.png',5073:'nursery',
   5205:'india/3.jpeg',5279:'india/9.jpeg',5344:'dispatch',5614:'assets/imgInputBillReconciliation.png',5679:'assets/imgInputBillReporting.png',5749:'assets/imgPendingInputBills.png',6481:'assets/imgUploadInputBills.png',
   5409:'assets/imgFarmerLoanApprovals.png',5486:'assets/imgFarmerLoanRepayments.png',5552:'yard',6540:'furrows',5825:'assets/238_1912_imgFarmlandCurves1.png',5888:'drying',5944:'sample',5999:'pods',6061:'india/36.jpeg',
   6125:'green',6212:'india/47.jpeg',6272:'beetroot',6333:'india/49.jpeg',6402:'india/4.jpeg',
   3253:'assets/238_1912_imgFarmlandCurves1.png',3993:'assets/imgFarmerLoanApprovals.png',6751:'drying',6810:'sample',
   6870:'assets/imgFarmerLoanRepayments.png',6933:'assets/238_2600_imgFarmerCalls.png',
   7001:'seedling',7061:'india/19.jpeg',7142:'plot',7216:'assets/238_2662_imgWeather.png',7280:'india/17.jpeg',
   7342:'green',7411:'dispatch',7472:'vegetable',7544:'india/47.jpeg',7612:'assets/238_2737_imgEnterBagTag.png',
   7666:'assets/238_1912_imgPictureStock.png',7730:'dispatch',7852:'india/47.jpeg',7906:'assets/238_1912_imgPictureLogistics.png',7971:'yard',8069:'india/43.jpeg',8128:'beetroot',
   8192:'assets/238_1912_imgMetricOrganizers.png',8275:'rows',8368:'planting',8422:'drying',8476:'india/4.jpeg',
   8554:'pods',8641:'sample',8841:'assets/238_1912_imgPictureLogistics.png',8935:'dispatch',8997:'india/47.jpeg',9077:'india/9.jpeg',
   9139:'assets/238_1912_imgMetricFieldOfficers.png',9237:'assets/238_10528_imgAgronomistInspectingCropLeaves.png',9319:'assets/238_1912_imgMetricOrganizers.png',10392:'assets/238_1912_imgFarmlandCurves1.png',
   9405:'dispatch',9477:'india/4.jpeg',9546:'assets/238_1912_imgPictureStock.png',9615:'india/9.jpeg',9688:'india/17.jpeg',9760:'green',9831:'india/47.jpeg',9903:'assets/imgStockInwards.png',9979:'planting',10336:'india/35.jpeg',10052:'furrows',10121:'beetroot',10196:'india/40.jpeg',10266:'sample'
 };
 const focus={4666:'65% 50%',4734:'48% 44%',6933:'82% 50%',7216:'86% 50%',7612:'82% 50%',8935:'56% 53%',9139:'65% 50%',9319:'75% 50%',8192:'75% 50%',5486:'55% 50%',6870:'55% 50%',8841:'52% 50%',5409:'54% 50%',3993:'54% 50%'};
 v.art=c=>c.photo?.includes('/')?c.photo:c.photo?'india/'+c.photo+'.jpg':'assets/'+c.image+'.png';
 v.moduleIcons={overview:'layout-dashboard',field:'tractor',orders:'clipboard-list',farmers:'users',finance:'indian-rupee',support:'headset',agronomy:'sprout',harvest:'wheat',availability:'warehouse',reports:'chart-column',prices:'trending-up',tasks:'list-checks',logistics:'truck',accounts:'settings'};
 v.quickIcons={farmers:'users',field:'clipboard-check',harvest:'wheat',availability:'warehouse'};
 v.explorePhotos={field:'india/rows.jpg',farmers:'assets/238_1912_imgFarmlandCurves1.png',finance:'assets/imgFarmerLoanApprovals.png',harvest:'india/pods.jpg',availability:'assets/238_1912_imgPictureStock.png',logistics:'india/dispatch.jpg'};
 const layouts=window.kkLayouts,tables=window.kkTables;
 const parent={3993:3253,4099:3253,4170:3253,4231:3253,4296:3253,4562:4368,4797:4734,5006:4942,5151:5073,6481:5749,6626:6540,6685:6125,7061:7001,7612:7544,7796:7730,8641:8554,8771:8699,8935:8841};
 const sources={6212:6125,6272:6125,5825:6540,5888:6540,6061:6540,6810:6751,7280:7216};
 const owner={4468:'field',10454:'accounts'};
 profile.forEach(n=>owner[n]='farmers');
 ids.slice(1).forEach((id,i)=>g[id].forEach((c,j)=>{
   c.node=routes[i][j];c.photo=photos[c.node];c.focus=focus[c.node]||"50% 50%";owner[c.node]??=id;
 }));
 for(const [n,t] of Object.entries(tables)){
   const name=frames[n].title;
   if(t.rows.length && !db[name]) db[name]=t.rows.map((values,i)=>Object.assign({id:'Demo-'+n+'-'+i},Object.fromEntries(t.cols.map((k,j)=>[k,values[j]]))));
 }
 const list=n=>db[frames[n].title]||[];
 const fields=(n,k)=>list(n).map(r=>r[k]).filter(Boolean);
 const context={};


 for(const id of ids.slice(1))for(const c of g[id]){
   const f=frames[c.node];c.hint=f.form?'Enter and review details':f.reports.length?'Choose a report':c.node===7852?'Access or validation required':'Open workspace'
 }
 v.searchIndex=ids.slice(1).flatMap(id=>g[id].map(c=>({title:c.label,group:v.title(id),node:c.node,id})));
 v.lookup=()=>{
   const term=v.query?.trim().toLowerCase();
   v.found=term?[...list(3253).map(r=>({title:r['Farmer Name']||r['Farmer name'],group:'Farmer Directory',node:3253,row:r})),...v.searchIndex].filter(x=>(x.title+' '+x.group).toLowerCase().includes(term)).slice(0,8):[]
 };
 v.pick=hit=>{v.query='';v.found=[];if(hit.id)v.jump(hit.id);v.visit(hit.node);if(hit.row)v.selectRow(hit.row)};
 v.filterGallery=()=>{
   v.error="";if(!validDates(v.criteria))return;
   context[v.navActive]=angular.copy(v.criteria);
   v.galleryNote='Filters applied to matching fields in this workspace.'
 };
 v.clearGallery=()=>{v.criteria={};delete context[v.navActive];v.galleryNote='';v.error=''};
 v.gallerySetup=id=>{

   v.heading=({finance:'Finance Dashboard',accounts:'Admin & Account Management'})[id]||v.title(id);
   v.cycleFilter=['field','finance','harvest'].includes(id);
   v.coming=['farmers','support','agronomy','logistics'].includes(id);
   v.cycles=fields(4368,'Crop Cycle Name');
   v.criteria=angular.copy(context[id]||{});v.galleryNote='';
   v.query='';v.found=[]
 };
 const profileText=[
  ['No posts yet'],['Personal Information','Login'],['No family data available'],['Machinery Information'],['No documents data available'],['Bank details'],['Present Address','Permanent Address'],[]
 ];
 const choices={
  'My Tasks / Created Tasks':['My Tasks','Created Tasks'],Priority:['High','Medium','Low'],
  'Task Based / Visit Based':['Task Based','Visit Based'],'Stock Availability Type':['Available','Out of stock'],
  'Warehouse Type':['Owned','Rented'],'Stock Type':['Crop','Product'],'Loan / Cash':['Loan','Cash'],
  'Domestic / International':['Domestic','International'],'Immediate / Consignment':['Immediate','Consignment'],
  Gender:['Female','Male','Other'],'Marital Status':['Single','Married','Other'],'Account Type':['Savings','Current'],
  'Government Document Type':['Aadhaar','Voter ID','PAN'],'Document Category':['Identity','Land','Bank'],
  'Document Type':['Aadhaar','PAN','Land record','Passbook'],Season:['Kharif','Rabi','Zaid'],
  Country:['India'],State:['Karnataka','Andhra Pradesh','Telangana','Maharashtra'],
  Crop:['Chilli','Turmeric','Cotton','Paddy'],Unit:['kg','g','L','ml'],Status:['Active','Pending','Approved','Completed'],
  'Data Point':['Temperature','Humidity','Rainfall'],'Assignee Role':['Field Officer','Admin'],Assignee:['ERA FO','ERA Admin'],
  'Field Officer':['ERA FO'],Farmland:['Demo plot · 10 acres'],FPO:['Not assigned'],Type:['Crop','Product']
 };
 v.profiles=profile;v.tabs=tabs;v.steps=steps;v.drafts=drafts;
 v.reviewNames=['Basic information','Financial information','Farmland','Documents'];
 v.destination=n=>frames[n].title;
 v.isEntry=n=>frames[n].form;
 v.go=m=>v.jump(m.id);
 // Keep the module in the URL because Finance and Operations share destinations.
 function route(){
   const hash='#/'+v.navActive+(v.node?'/'+v.node:'');
   if(location.hash!==hash)history.pushState(null,'',hash)
 }
 v.restore=()=>{
   const [,id,raw]=location.hash.split('/'),n=Number(raw);
   if(!ids.includes(id))return v.jump('overview');
   if(n&&frames[n]&&(owner[n]===id||owner[parent[n]]===id||g[id]?.some(c=>c.node===n))){
     v.navActive=id;v.gallery=g[id];v.gallerySetup(id);v.visit(n)
   }else v.jump(id)
 };
 const restore=()=>$scope.$evalAsync(v.restore);
 window.addEventListener('popstate',restore);
 $scope.$on('$destroy',()=>window.removeEventListener('popstate',restore));
 function release(){(v.files||[]).forEach(f=>{if(f.url)URL.revokeObjectURL(f.url)});v.files=[]}
 $scope.$on('$destroy',release);
 function resetView(){
   release();v.showHelp=false;v.returnNode=null;v.searchDone=false;v.detail=null;v.error='';v.notice='';v.confirm=false;v.pending=null;v.edit=null;v.rowEdit=null;v.section=0;v.report=null;v.card=null;
   v.frame=null;v.node=null;v.layout=null;v.points=[];v.products=[];v.subtasks=[];v.subtask='';v.checkedPO=null;
   window.scrollTo(0,0)
 }
 v.jump=function(id,index){
   resetView();v.navActive=id;v.heading=v.title(id);v.gallery=g[id];v.search='';v.gallerySetup(id);
   if(id==='tasks'||index!=null)v.open(v.gallery[index||0]);else route()
 };
 v.open=c=>v.visit(c.node);
 v.back=()=>v.jump(v.navActive==='tasks'&&v.node===8699?'overview':v.navActive);
 v.visit=function(n){
   resetView();
   if(!v.gallery?.some(c=>c.node===n))v.navActive=owner[n]||owner[parent[n]];
   v.gallery=g[v.navActive];v.card=true;v.node=n;route();
   const f=v.frame=frames[n],m=v.layout=layouts[n];
   v.heading=f.title;v.registration=steps.includes(n);v.profile=profile.includes(n);
   v.profileIndex=profile.indexOf(n);v.profileText=profileText[v.profileIndex];
   v.links=f.links.filter(id=>id!==m.to&&!v.profile&&!v.registration);
   v.reports=f.reports.filter(x=>!x.startsWith('Report-specific')).map((name,i)=>({
     name,criteria:{},keys:n===8192?[f.fields.slice(0,4),f.fields.slice(4,6),...f.fields.slice(6).map(k=>[k])][i]:[]
   }));
   v.key=frames[sources[n]||parent[n]||n].title;
   v.rows=db[v.key]??=[];v.table=tables[n];
   v.savedRecords=[4857,10392].includes(n)?v.rows:[];
   v.edit=f.form?angular.copy(drafts[n]||{}):null;

   v.controls=f.fields.map(control);
   v.reset();
   const preset=context[v.navActive];
   if(preset){
     for(const c of v.controls)if(preset[c.key]!=null&&v.model[c.key]==null)v.model[c.key]=preset[c.key];
     if(v.navActive==='prices'&&n===8641)v.edit.Date=preset['Start Date'];
     if(!v.edit)v.apply()
   }
 };
 function control(label){
   const key=label.replace('*','').split(' · maximum')[0],required=label.includes('*');
   let type='text',max,min,limit=Number(label.match(/maximum (\d+)/)?.[1]||255);
   if(v.layout.dates?.includes(key)||/^(Weather Start|Weather End|DOP From|DOP To|Ready For Sale From|Ready For Sale To)$/.test(key))type='date';
   else if(/^(Images|Profile Photo|Upload Document|Documents)$/.test(key))type='file';
   else if(key==='Validate PO Number')type='validate';
   else if(key==='Alert Email')type='email';
   else if(/^(Mobile Number|Alternate Mobile)$/.test(key)){type='tel';limit=10}
   else if(/Latitude|Longitude|^Quantity$|^Duration|^Waiting Cost|^Call Interval|^Tank Size|^Hourly Rental| · (Kg|ppm|%|dS|0–14)/.test(key)){
     type='number';min=0;
     if(key.includes('Latitude')){max=90;min=-90}
     if(key.includes('Longitude')){max=180;min=-180}
     if(key.startsWith('pH'))max=14;
     if(key==='Quantity')min=0.000001
   }
   const options=new Set([...v.rows.map(r=>r[key]),...choices[key]||[]].filter(x=>x!=null&&x!==''));
   if(key==='Crop Cycle')fields(4368,'Crop Cycle Name').forEach(x=>options.add(x));
   if(key==='Farmer'||key==='Farmer Name')fields(3253,'Farmer Name').forEach(x=>options.add(x));
   if(key.includes('Warehouse')&&!key.includes('Type'))fields(7666,'Warehouse').forEach(x=>options.add(x));
   if(key.includes('Warehouse Type'))choices['Warehouse Type'].forEach(x=>options.add(x));
   if(key==='Customer')fields(6125,'Customer').forEach(x=>options.add(x));
   if(key.includes('Mapped')||key.includes('Mapped To'))fields(key==='Role Mapped To'?9237:9139,key==='Role Mapped To'?'Role Name':'Name').forEach(x=>options.add(x));
   if(key==='Category'&&[6540,5825,6061,6626].includes(v.node))layouts[6626].steps.forEach(x=>options.add(x));
   if(/\?$|^Owns Smartphone|Ownership$|^Same as|^Email Active|^Weather Data Collection|^Transferred Harvests|^Unknown Product Exists|^Include Time Data|^Deleted Work Orders/.test(key)){
     type='select';options.add('Yes');options.add('No')
   }
   if(['My Tasks / Created Tasks','Stock Availability Type','Task Based / Visit Based','Loan / Cash','Domestic / International','Immediate / Consignment'].includes(key)||key==='Category'&&v.node===6626)type='select';
   if(key==='Purchase Order'&&v.node===6272)type='order';
   return {label,key,type,required,limit,min,max,options:[...options]};
 }
 v.orders=()=>v.rows.filter(r=>r.Customer===v.f.Customer&&r.Status==='Approved');
 v.changed=k=>{
   v.error='';
   if(k==='Customer')delete v.f['Purchase Order'];
   if(k==='PO Number')v.checkedPO=null;
   if(v.node===6626&&k==='Category')v.section=v.layout.steps.indexOf(v.edit.Category);
   if(v.edit?.['Same as Present Address']==='Yes')v.edit['Permanent Address']=v.edit['Present Address'];
 };
 v.setPage=p=>{v.page=p;v.visible=v.results.slice((p-1)*10,p*10)};
 v.display=x=>x instanceof Date?date(x,'dd/MM/yyyy'):typeof x==='object'&&x!==null?Object.keys(x).filter(k=>!k.startsWith('$')).map(k=>v.display(x[k])).join(' · '):x;
 function show(rows){
   v.reference=rows.length>0&&rows.every(x=>x.id?.startsWith('Demo-'));v.results=rows;v.pages=Math.max(1,Math.ceil(rows.length/10));v.setPage(1);
   v.columns=v.table?.cols||[...new Set(rows.flatMap(r=>Object.keys(r)))].filter(k=>!k.startsWith('$')&&k!=='id'&&k!=='Status').slice(0,5).concat('Status');
 }
 function matches(r,k,x){
   if(x==null||x==='')return true;
   if(k==='Search')return Object.keys(r).filter(k=>!k.startsWith('$')).map(k=>r[k]).join(' ').toLowerCase().includes(x.toLowerCase());
   if(k==='Stock Availability Type')return (r.Quantity>0)===(x==='Available');
   if(k==='My Tasks / Created Tasks')return (x==='My Tasks'?r.Assignee||r['Assigned to']:r['Created By'])==='ERA Admin';
   if(k==='Purchase Order'&&v.node===6272)return r.id===x;
   if(x instanceof Date){
     const d=date(x,'yyyy-MM-dd'),value=r[k]||r.Date||r['PO Date']||r['Start Date']||r['Created On']||'';
     if(/From|Start Date/.test(k))return value>=d;
     if(/To|End Date/.test(k))return !!value&&value<=d;
     return value===d
   }
   return String(r[k]??'').toLowerCase()===String(x).toLowerCase()
 }
 function validDates(data){
   for(const k in data)if(data[k] instanceof Date&&/Start|From/.test(k)&&data[k]>data[k.replace('Start','End').replace('From','To')]){
     v.error='Check the date range. The end date must be on or after the start date.';return false
   }
   return true
 }
 v.apply=function(){
   v.error='';if(!validDates(v.f))return;
   const n=v.node;
   show(v.rows.filter(r=>{
     if(n===8554&&context.prices && (r['Crop Variety']!==context.prices['Crop Variety']||r.Date<date(context.prices['Start Date'],'yyyy-MM-dd')||r.Date>date(context.prices['End Date'],'yyyy-MM-dd')))return false;
     if(n===6212&&r.Status!=='Pending')return false;
     if(n===6272&&(!v.f['Purchase Order']||!v.f.Customer||r.Status!=='Approved'))return false;
     if(n===5825&&!(v.section===2&&r.Status==='Approved')&&r.Status!==['Pending','Approved','Payment updated','Rejected'][v.section])return false;
     if(n===5888&&!(v.section===0&&r.Status==='Payment updated')&&r.Status!==['Approved','Settled'][v.section])return false;
     if(n===6061&&!((v.section===0?['Approved']:['Payment updated','Settled']).includes(r.Status)))return false;
     return Object.entries(v.f).every(([k,x])=>matches(r,k,x))
   }))
 };
 v.reset=()=>{v.error='';v.f={};v.model=v.edit||v.f;if((!v.table||!v.table.rows.length)&&v.controls.length&&!v.edit)show([]);else v.apply()};
 v.sectionClick=i=>{
   if(v.registration){if(i<steps.indexOf(v.node)){v.saveProgress();v.visit(steps[i])}return}
   v.section=i;
   if(v.node===6626)v.edit.Category=v.layout.steps[i];
   if(!v.edit)v.apply();
   if(v.node===6481&&i===1){(document.getElementById('entry-preview')||document.getElementById('entry-1'))?.scrollIntoView({block:'center'});return}
   if(v.node===10392&&i===3){document.getElementById('submit-entry')?.focus();return}
   const index=({4562:[0,26,27,30,33],4857:[0,1,2,3,5],5006:[2,3],8771:[7,9],8935:[0,2],10392:[0,1,2,3],6481:[1,2]})[v.node]?.[i];
   if(index!=null)document.getElementById('entry-'+index)?.focus()
 };
 v.action=(r,action)=>{
   if(action==='View')return v.selectRow(r);
   if(action==='Edit'&&v.node===8554){v.detail=r;return v.editRecord()}
   if(action==='Delete'){v.pending={remove:r};v.confirm=true;return}
   const row=angular.copy(r);
   if(action==='Copy'){delete row.id;row.Name+=' (copy)'}
   v.rowEdit=row;
 };
 v.saveInline=()=>{v.pending={inline:v.rowEdit};v.confirm=true};
 v.selectRow=r=>{
   if(r.id?.startsWith('Demo-3253')||v.node===4468)return v.visit(3345);
   if(r.id?.startsWith('Demo-4368'))return v.visit(4468);
   v.detail=r;window.scrollTo(0,0)
 };

 v.validatePO=function(){
   const num=v.edit['PO Number']?.trim();
   v.error='';v.checkedPO=null;
   if(!num){v.error='Enter a PO number to check.';return false}
   if(v.rows.some(r=>r.id!==v.edit.id&&[r.id,r['PO Number']].some(x=>x?.trim().toLowerCase()===num.toLowerCase()))){v.error='That PO number is already in use.';return false}
   v.checkedPO=num;return true
 };
 v.attach=function(files,key){
   release();v.error='';delete v.edit[key];
   const images=key==='Images'||key==='Profile Photo';
   const bad=files.find(f=>f.size>5242880||!(/^image\/(png|jpeg|webp)$/.test(f.type)||!images&&f.type==='application/pdf'));
   if(bad){v.error='Select JPG, PNG, WebP'+(images?'':' or PDF')+' files up to 5 MB each.';return}
   v.files=files.map(f=>({name:f.name,url:f.type.startsWith('image/')?URL.createObjectURL(f):null}));
   v.edit[key]=files.map(f=>f.name).join(', ')
 };
 v.addPoint=function(){
   const lat=v.edit['Boundary Latitude'],lng=v.edit['Boundary Longitude'];
   if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180){v.error='Enter a valid latitude and longitude for this boundary point.';return}
   if(v.points.some(p=>p.lat===lat&&p.lng===lng)){v.error='This point is already on the boundary.';return}
   v.points.push({lat,lng});v.error='';delete v.edit['Boundary Latitude'];delete v.edit['Boundary Longitude']
 };
 v.outline=function(){
   const lats=v.points.map(p=>p.lat),lngs=v.points.map(p=>p.lng);
   const project=(a,x)=>(x-Math.min(...a))/(Math.max(...a)-Math.min(...a)||1)*160;
   return v.points.map(p=>(20+project(lngs,p.lng))+','+(180-project(lats,p.lat))).join(' ')
 };
 v.locate=function(){
   const current=v.edit;
   if(!navigator.geolocation){v.error='Location unavailable. Enter coordinates manually.';return}
   v.notice='Finding location…';
   navigator.geolocation.getCurrentPosition(p=>$scope.$evalAsync(()=>{
     if(current!==v.edit)return;
     current.Latitude=p.coords.latitude;current.Longitude=p.coords.longitude;v.notice='Location found. Check the coordinates before saving.'
   }),()=>$scope.$evalAsync(()=>{if(current===v.edit)v.notice='Location unavailable. You can enter coordinates manually.'}),{timeout:10000})
 };
 const productKeys=['Product Category','Product','Quantity','Unit'];
 v.productReady=()=>productKeys.every(k=>v.edit[k])&&v.edit.Quantity>0;
 v.addProduct=()=>{
   if(!v.productReady()){v.error='Enter the category, product, quantity and unit.';return}
   v.products.push(Object.fromEntries(productKeys.map(k=>[k,v.edit[k]])));
   productKeys.forEach(k=>delete v.edit[k]);v.error=''
 };
 v.required=c=>c.required&&!(v.node===5006&&v.products.length&&productKeys.includes(c.key)&&!productKeys.some(k=>v.edit[k]!=null&&v.edit[k]!==''));
 v.saveProgress=()=>{completed.delete(v.node);drafts[v.node]=angular.copy(v.edit);v.notice='Draft saved until this page is refreshed.'};
 v.hasData=row=>row&&Object.values(row).some(x=>x!=null&&x!=='');
 v.reviewValue=(k,x)=>/Account Number|Document Number|Mobile/.test(k)?'••••'+String(x).slice(-4):v.display(x);
 v.ask=(row,status)=>{v.pending={row,status};v.confirm=true};
 v.finish=function(){
   const missing=steps.slice(0,4).find(n=>!completed.has(n));
   if(missing)return v.visit(missing);
   const basic=drafts[3993];
   v.ask({'Farmer Name':[basic['First Name'],basic['Middle Name'],basic['Last Name']].filter(Boolean).join(' '),Village:basic.Village,'Field Officer':basic['Field Officer'],FPO:basic.FPO,Organizer:basic.Organizer},'Pending')
 };
 v.submit=function(){
   v.error='';const n=v.node,d=v.edit;
   if(!validDates(d))return;
   if(v.registration){
     if(d['Date of Birth']>new Date()){v.error='Date of birth cannot be in the future.';return}
     if(d['Account Number']!==d['Repeat Account Number']){v.error='Account numbers must match.';return}
     if(d['Add Bank Details?']==='No')Object.keys(d).filter(k=>k!=='Add Bank Details?').forEach(k=>delete d[k]);
     completed.add(n);drafts[n]=angular.copy(d);v.visit(steps[steps.indexOf(n)+1]);return
   }
   if(n===4797){
     v.searchDone=true;show(v.rows.filter(r=>r['Crop Cycle']===d['Crop Cycle']&&r['Task Based / Visit Based']===d['Task Based / Visit Based']&&r['Start Date']<=date(d['End Date'],'yyyy-MM-dd')&&r['End Date']>=date(d['Start Date'],'yyyy-MM-dd')));return
   }
   if(n===6685&&d['PO Number']&&!v.validatePO())return;
   if(n===4857){
     if(d['Boundary Latitude']!=null||d['Boundary Longitude']!=null){v.addPoint();if(v.error)return}
     if(v.points.length<3){v.error='Add at least three distinct boundary points.';return}
     const [a,b]=v.points;
     if(v.points.every(p=>Math.abs((p.lat-a.lat)*(b.lng-a.lng)-(b.lat-a.lat)*(p.lng-a.lng))<1e-14)){v.error='The boundary needs to enclose an area.';return}
   }
   if(n===6481&&!v.files.length){v.error='Choose at least one image.';return}
   if(n===7612&&v.rows.some(r=>r.id!==d.id&&r['Bag Tag']===d['Bag Tag'])){v.error='Bag tag already recorded.';return}
   if(n===10392&&!v.controls.every(c=>d[c.key])){v.error='Choose a role, a user and the users to map.';return}
   if(n===5006&&v.productReady())v.addProduct();
   if(n===5006&&!v.products.length){v.error='Add at least one product.';return}
   const row=angular.copy(d);
   if([5006,7612].includes(n)&&context[v.navActive]?.['Crop Cycle'])row['Crop Cycle']=context[v.navActive]['Crop Cycle'];
   if(n===8641&&context.prices)row['Crop Variety']=context.prices['Crop Variety'];
   if(n===6626)row['Requested By']='ERA Admin';
   for(const k in row)if(row[k] instanceof Date)row[k]=date(row[k],'yyyy-MM-dd');
   if(n===4857)row.Boundary=angular.copy(v.points);
   if(n===5006)row.Products=angular.copy(v.products);
   if(n===4562){row.Block=row.Blocks;row['Crop Cycle Name']=row.Name;row.Type=row['Loan / Cash'];row['Created By']='ERA Admin'}
   if(n===7796)row.Supplier=row['Supplier Name'];
   if(n===8771){row['Created By']='ERA Admin';row['Created By Role']='Admin';row['Created On']??=date(new Date(),'yyyy-MM-dd');row.Subtasks=angular.copy(v.subtasks)}
   if(n===6685){row.Type=row['Crops / Products'];const year=d['PO Date'].getFullYear()-(d['PO Date'].getMonth()<3?1:0);row['Financial Year']=year+'–'+String(year+1).slice(-2)}
   if(n===6481){row.Photo=row.Images;row['Pending Reason']='Awaiting upload'}
   v.ask(row,row.Status||'Pending')
 };
 v.commit=function(){
   const {row,status,remove,inline}=v.pending,n=v.node;
   if(remove||inline){
     const index=v.rows.findIndex(x=>x.id===(remove||inline).id);
     if(remove&&index>=0)v.rows.splice(index,1);
     if(inline){
       if(index>=0)v.rows[index]=inline;
       else v.rows.unshift({...inline,id:'KK-'+Date.now()})
     }
     save();v.visit(n);v.notice=remove?'Removed local sample.':'Changes saved locally.';return
   }
   const item={...row,Status:status};
   if(!item.id){
     item.id=(v.key==='Purchase Orders'?'PO-':'KK-')+Date.now();
     if(n===4296)item.KKID=item.id;
     if(n===4562)item.ID=item.id;
     if(n===6481)item['Sl No']=v.rows.length+1;
     if(n===8935)item['Invoice No']=item.id;
     v.rows.unshift(item)
   }else{
     const index=v.rows.findIndex(r=>r.id===item.id);
     if(index>=0)v.rows[index]=item
   }
   save();
   if(n===4296){completed.clear();Object.keys(drafts).forEach(k=>delete drafts[k])}
   if(n===4857||n===10392){v.visit(n);v.detail=item}
   else v.visit(v.returnNode||parent[n]||n);
   v.returnNode=null;
   if(!v.edit)v.apply();
   v.notice='Saved locally · '+item.id+' · '+status;
 };
 v.editRecord=function(){
   const row=angular.copy(v.detail),from=v.node;
   const to=({4368:4562,4942:5006,6125:6685,6540:6626,7001:7061,7544:7612,7730:7796,8554:8641,8699:8771,8841:8935,4857:4857,10392:10392})[from];
   v.visit(to);v.returnNode=from;
   for(const c of v.controls)if(c.type==='date'&&row[c.key])row[c.key]=/^\d{4}-\d{2}-\d{2}$/.test(row[c.key])?new Date(row[c.key]+'T00:00:00'):null;
   v.edit=v.model=row;v.products=row.Products||[];v.points=row.Boundary||[];v.subtasks=row.Subtasks||[]
 };
 v.canEdit=()=>v.detail&&(v.node===8554||!String(v.detail.id).startsWith('Demo-'))&&[4368,4942,6125,6540,7001,7544,7730,8554,8699,8841,4857,10392].includes(v.node)&&v.detail.Status!=='Processed'&&v.detail.Status!=='Approved';
 v.reportSearch=r=>{
   if(!r.keys.length&&v.report===r){v.report=null;return}
   v.report=r;
   let source=({8192:3253,8275:4368,8368:4666,8422:7472,8476:10121})[v.node];
   if(/Loan/.test(r.name))source=/Repayment/.test(r.name)?5486:5409;
   else if(/Harvest/.test(r.name))source=v.node===8422?7472:7342;
   else if(/Product Usage/.test(r.name))source=4942;
   else if(/Wallet/.test(r.name))source=9139;
   else if(/Village|FO /.test(r.name))source=3253;
   else if(/Transplanting|Linked–Transplanted/.test(r.name))source=4468;
   r.source=frames[source].title;
   show(list(source).filter(row=>Object.entries(r.criteria).every(([k,x])=>{
     if(!x)return true;
     if(k==='KKID From')return Number(row.KKID)>=Number(x);
     if(k==='KKID To')return Number(row.KKID)<=Number(x);
     return matches(row,k,x)
   })));
 };
 v.export=function(){
   const keys=[...new Set(v.results.flatMap(r=>Object.keys(r).filter(k=>!k.startsWith('$'))))],quote=x=>'"'+String(v.display(x)??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"';
   const csv=[keys,...v.results.map(r=>keys.map(k=>r[k]))].map(row=>row.map(quote).join(',')).join('\r\n');
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download=(v.report?.name||v.heading)+' - local records.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 };
}
angular.module('kkAdmin').directive('kkFiles',function(){
 return {link(scope,element,attrs){
   const node=element[0];
   function receive(files){scope.$evalAsync(()=>scope.v.attach(files,attrs.kkFiles))}
   element.on('change',()=>{receive(Array.from(node.files));node.value=''});
   element.on('dragover',event=>event.preventDefault());
   element.on('drop',event=>{event.preventDefault();receive(Array.from(event.dataTransfer.files).slice(0,node.multiple?undefined:1))})
 }}
});

