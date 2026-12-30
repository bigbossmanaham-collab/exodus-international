import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const ctx=vm.createContext({document:{querySelector(){return{}},addEventListener(){}},addEventListener(){},window:{},location:{hash:'#home'}});
for(const x of ['data','catalogue','trade-resources','app'])vm.runInContext(fs.readFileSync('dist/public/'+x+'.js','utf8'),ctx);
const val=x=>vm.runInContext(x,ctx);
for(const query of ['knowledge()','knowledgeArticle("first-aid")','knowledgeArticle("minor-wounds")','knowledgeArticle("cumin-rice")','knowledgeArticle("karahi")','knowledgeArticle("sport-together")','knowledgeArticle("toString")']){
 const h=val(query);assert.ok(!/<img|knowledge-image/.test(h),query);assert.ok(h.includes('<h1>'),query)
}
assert.match(val('womenPage()'),/Women & Girls/);
assert.match(val('womenPage("volleyball")'),/#quote\/women-volleyball/);
assert.match(val('quote("quote","women-volleyball")'),/Women’s volleyball kits/);
assert.match(val('tradeInsights()'),/Global Market Updates/);
assert.match(val('tradeInsights("import-export")'),/Ghana Revenue Authority/);
assert.match(val('tradeExploreResult({category:"Rice",source:"<script>",destination:"Ghana"})'),/&lt;script&gt;/);
assert.match(val('trackingMarkup({kind:"order",status:"Dispatched",reference:"EXD-TEST",events:[{status:"Request received",created_at:"2026-01-01"}],tracking_url:"https://example.invalid"})'),/Open carrier tracking/);
assert.doesNotMatch(val('trackingMarkup({kind:"order",status:"Dispatched",reference:"EXD-TEST",events:[]})'),/done [^>]*">Payment verified/);
console.log('PASS: rendered Knowledge, Women & Girls, Trade Insights and tracking routes.');
