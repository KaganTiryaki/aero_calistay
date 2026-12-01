import test from 'node:test';
import assert from 'node:assert/strict';
import {durationBands,changePercent,rate,toCsv} from '../../lib/analytics/report.ts';

test('reading bands are exclusive and sum to visits, without inventing exact duration',()=>{
 assert.deepEqual(durationBands(10,{'15':8,'30':5,'60':3,'120':1}),[2,3,2,2,1]);
 assert.deepEqual(durationBands(0,{}),[0,0,0,0,0]);
 assert.equal(durationBands(1,{'15':2,'30':1}).reduce((a,b)=>a+b,0),1);
 assert.deepEqual(durationBands(10,{'30':5}),[5,0,5,0,0],'known 30s readings cannot be classified as under 15s');
});
test('growth and rates handle missing baseline and zero visits',()=>{
 assert.equal(changePercent(12,8),50);assert.equal(changePercent(0,8),-100);assert.equal(changePercent(8,0),null);assert.equal(changePercent(8,null),null);
 assert.equal(rate(3,0),0);assert.equal(rate(3,4),75);
});
test('CSV preserves Turkish, escaped multiline values and blocks spreadsheet formulas',()=>{
 const csv=toCsv([['Türkçe','a"b','x\ny','=1+2','+1','-1','@cmd',12]]);
 assert.ok(csv.startsWith('\uFEFF'));assert.ok(csv.includes('"a""b"'));assert.ok(csv.includes('"x\ny"'));assert.ok(csv.includes('"\'=1+2"'));assert.ok(csv.includes('"\'+1"'));assert.ok(csv.includes('"\'-1"'));assert.ok(csv.includes('"\'@cmd"'));assert.ok(csv.includes('"12"'));
});
