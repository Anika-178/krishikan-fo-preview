angular.module('kkAdmin',['krishikan.ui','kkAdminData']).controller('Admin',function(AdminStore,$filter,$scope,$timeout){
 const v=this,g=window.KKModuleGalleries;
 const ids='overview field orders farmers finance support agronomy harvest availability reports prices tasks logistics accounts'.split(' ');
 v.menu='Main Dashboard|Field Operations|Operations|Farmers|Finance|Support|Agronomy|Harvest|Stock|Reports|Price Tracker|User Tasks|Logistics|Admin & Accounts'.split('|').map((label,i)=>({label,id:ids[i]}));
 v.title=id=>v.menu.find(m=>m.id===id).label;
 g.field.forEach((c,i)=>c.label=['Crop Cycles','Field Reports','Field Visit Scheduler','Update Farmland Geo Tags','Prescriptions','Indents'][i]);
 function cards(names,images=[]){return names.split('|').map((label,i)=>({label,image:'img'+(images[i]||label.replaceAll(' ',''))}))}
 g.orders=cards('Crop Insurance|Margins|Vendor Payout|Input Bill Reconciliation|Input Bill Reporting|Pending Input Bills|Upload Input Bills|Farmer Loan Approvals|Farmer Loan Repayments|Harvest Settlement|Advance Requests|Advance Approvals|Advance Settlements|Settlement Approvals|Repayment Approvals|Requestor Payments|Purchase Orders|Purchase Order Approvals|Process Purchase Order|Work Orders|Quotations');
 g.availability=cards('Stock Availability|Stock Inwards|Stock Check In|Stock Transfers|Stock Requests|Stock Issue|Stock Issue List',[null,null,null,'AgricultureStockTransfers','AgricultureStockRequests','AgricultureStockIssue','AgricultureImage']);
 g.logistics=cards('Logistics Entries|New Logistics Entry|Logistics Payment Requests|Logistics Payments',['HarvestTransport','ProduceReadyForDispatch','GrainDelivery','GrainDelivery'].map(x=>'AgriculturalLogistics'+x));
 g.tasks=[{label:'User Tasks'}];
 v.home=g.overview;v.quick=['farmers','field','harvest','availability'];v.explore=['field','farmers','finance','harvest','availability','logistics'];
 const key='kk-admin-workspaces-v2';
 let db={'Purchase Orders':AdminStore.list('orders').map(r=>({id:r.id,Customer:r.customer,'PO Date':r.date,Type:r.type,'Financial Year':r.financialYear,Status:r.status})),
 'Stock Availability':AdminStore.list('availability').map(r=>({id:r.id,Warehouse:r.warehouse,'Warehouse Type':'Owned','Stock Type':'Crop',Crop:r.crop,Quantity:r.quantity,Unit:r.unit,Status:r.status})),
 'Logistics Entries':AdminStore.list('logistics').map(r=>({id:r.id,'Invoice No':r.id,'Transport Vendor':r.vendor,'Start Date':r.date,Status:r.status}))};
 try{db=JSON.parse(localStorage.getItem(key))||db}catch(e){v.memory=true}
 function save(){
   try{localStorage.setItem(key,angular.toJson(db))}
   catch(e){v.memory=true}
 }
 installJourney(v,g,ids,db,save,$filter('date'),$scope);
 installAccess(v,$timeout);
});
