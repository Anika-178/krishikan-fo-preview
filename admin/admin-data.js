(function(angular){
  'use strict';
  angular.module('kkAdminData',[]).factory('AdminStore',function(){
    var key='krishikan-admin-preview-v1';
    var definitions={
      orders:{title:'Purchase Orders',singular:'Purchase order',prefix:'PO',fields:['customer','poNumber','validatePo','crop','date','state','gstin','remarks'],columns:['id','customer','type','date','status'],create:true},
      availability:{title:'Stock Availability',singular:'Stock balance',prefix:'ST',fields:[],columns:['id','warehouse','crop','quantity','unit','status']},
      inwards:{title:'Stock Inwards',singular:'Stock inward',prefix:'IN',fields:['supplier'],columns:['id','warehouse','crop','quantity','date','status'],create:true},
      transfers:{title:'Stock Transfers',singular:'Stock transfer',prefix:'TR',fields:['source','destination','crop','quantity','unit','date','remarks'],columns:['id','source','destination','crop','quantity','status'],create:true},
      requests:{title:'Stock Requests',singular:'Stock request',prefix:'SR',fields:['warehouse','crop','quantity','unit','date','remarks'],columns:['id','warehouse','crop','quantity','status'],create:true},
      issues:{title:'Stock Issues',singular:'Stock issue',prefix:'IS',fields:['warehouse','crop','quantity','unit','date','remarks'],columns:['id','warehouse','crop','quantity','date','status'],create:true},
      logistics:{title:'Logistics Entries',singular:'Logistics entry',prefix:'LG',fields:['waitingCost','vendor'],columns:['id','vendor','vehicle','date','status'],create:true},
      advances:{title:'Procurement Advances',singular:'Procurement advance',prefix:'PA',fields:['customer','crop','amount','date','remarks'],columns:['id','customer','crop','amount','status'],create:true,conditional:true},
      payments:{title:'Logistics Payment Requests',singular:'Payment request',prefix:'PR',fields:[],columns:['id','vendor','amount','date','status'],conditional:true},
      paid:{title:'Logistics Payments',singular:'Payment',prefix:'PY',fields:[],columns:['id','vendor','amount','date','status'],conditional:true}
    };
    var seed={orders:[{id:'PO-1001',customer:'Green Valley Foods',type:'Crop',financialYear:'2026–27',date:'2026-12-18',quantity:120,unit:'kg',status:'Pending'},{id:'PO-1002',customer:'Deccan Produce',type:'Crop',financialYear:'2026–27',date:'2026-12-19',quantity:250,unit:'kg',status:'Approved'}],availability:[{id:'ST-1001',warehouse:'Pune Warehouse',crop:'Cotton',quantity:1200,unit:'kg',status:'Active'}],inwards:[],transfers:[],requests:[],issues:[],logistics:[{id:'LG-1001',vendor:'Sample Transport',vehicle:'MH 12 AB 1234',date:'2026-12-19',warehouse:'Pune Warehouse',status:'Pending',quantity:250,unit:'kg'}],advances:[],payments:[],paid:[]};
    var data=angular.copy(seed), persistent=true;
    try { var saved=localStorage.getItem(key); if(saved) data=JSON.parse(saved); } catch(e){persistent=false;}
    function save(){try{localStorage.setItem(key,JSON.stringify(data));}catch(e){persistent=false;}}
    return {definitions:definitions,options:{customer:['Green Valley Foods','Deccan Produce'],type:['Crop','Input'],financialYear:['2026–27','2027–28'],warehouse:['Pune Warehouse','Nashik Warehouse'],source:['Pune Warehouse','Nashik Warehouse'],destination:['Pune Warehouse','Nashik Warehouse'],crop:['Cotton','Soybean','Wheat'],unit:['kg','quintal','tonne'],vendor:['Sample Transport','Deccan Logistics']},
      list:function(k){return angular.copy(data[k]||[]);},
      create:function(k,fields){var d=definitions[k], id=d.prefix+'-'+Date.now().toString().slice(-8); var record=angular.extend({},fields,{id:id,status:'Pending'});data[k].push(record);save();return angular.copy(record);},
      changeStatus:function(k,id,status){var row=(data[k]||[]).filter(function(r){return r.id===id;})[0];if(!row)return false;row.status=status;save();return true;},
      persistent:function(){return persistent;},reset:function(){data=angular.copy(seed);save();}
    };
  });
})(window.angular);
