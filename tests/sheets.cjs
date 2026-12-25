const {test}=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
test('Sheet validates five games, preserves payment, prevents duplicate or unauthorized writes and locks at tipoff',()=>{
 const rows=['Entry_ID Participant Game_ID Selection Updated_At Year Family Signed_Margin Paid Edit_Hash'.split(' ')];
 const tab={getLastRow:()=>rows.length,getRange:(i,c,n)=>({
   getValues:()=>rows.slice(i-1,i-1+n).map(r=>r.slice()),
   setValues:values=>rows.splice(i-1,n,...values)
 })};
 let now=Date.parse('2026-12-25T16:00Z');
 const ctx=vm.createContext({
   Date:class extends Date{static now(){return now}},
   SpreadsheetApp:{openById:()=>({getSheetByName:()=>tab}),flush(){}},
   ContentService:{MimeType:{JSON:1},createTextOutput:str=>({setMimeType:()=>JSON.parse(str)})},
   LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
   Utilities:{computeDigest:(_,s)=>s,base64EncodeWebSafe:s=>'hash'+s,DigestAlgorithm:{},getUuid:()=> 'id'}
 });
 vm.runInContext(fs.readFileSync(__dirname+'/../integration/Pickem.gs','utf8'),ctx);
 const entry={name:'Jane',family:'Moore',token:'a'.repeat(36),picks:['Spurs','Heat','76ers','Thunder','Nuggets'],margins:Array(5).fill(-10)};
 const send=changes=>ctx.doPost({postData:{contents:JSON.stringify({...entry,...changes})}});
 assert(send({margins:[1]}).error);
 assert(send({margins:Array(5).fill(-5)}).error);
 assert(send({name:'=1+2'}).error);
 assert.equal(send().id,'id');
 assert.equal(rows.length,6);
 assert.equal(ctx.doGet().entries[0].picks,undefined);
 rows[1][8]=true;
 assert(send({token:'b'.repeat(36)}).error);
 assert.equal(send({margins:Array(5).fill(-20)}).id,'id');
 assert.equal(rows.length,6);
 assert.equal(rows[1][8],true);
 now+=3600000;
 assert(send().error);
 assert.deepEqual(ctx.doGet().entries[0].margins,Array(5).fill(-20));
});
