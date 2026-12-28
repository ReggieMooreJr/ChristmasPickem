import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateUrl,verify} from './validate.mjs';
const url='https://script.google.com/macros/s/example_123/exec';
test('missing and malformed rejected before network',async()=>{
 for(const value of ['',undefined,'http://script.google.com/macros/s/a/exec','https://example.com/exec','https://script.google.com/macros/s/a/dev',url+'?x=1']){
 let called=false;await assert.rejects(verify(value,async()=>{called=true}));assert.equal(called,false);
 }
});
test('valid URL and schema',async()=>{assert.equal(validateUrl(url),url);assert.deepEqual(await verify(url,async()=>({ok:true,json:async()=>({entries:[{id:'1',name:'Synthetic',family:'QA'}]})})),{entries:[{id:'1',name:'Synthetic',family:'QA'}]})});
test('invalid schema and HTTP failure',async()=>{await assert.rejects(verify(url,async()=>({ok:true,json:async()=>({entries:[{}]})})));await assert.rejects(verify(url,async()=>({ok:false,status:503})))});
