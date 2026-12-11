const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const current = fs.readFileSync(path.join(root,'assets/site.js'),'utf8');
const previous = execFileSync('git',['show','HEAD:assets/site.js'],{cwd:root,encoding:'utf8'});
const initializer = source => source.slice(source.indexOf('  function initShowcase()'),source.indexOf('  function renderModalAd('));
assert.equal(current.split('  function initShowcase()')[0],previous.split('  function initShowcase()')[0]);
assert.equal(current.slice(current.indexOf('  function renderModalAd(')),previous.slice(previous.indexOf('  function renderModalAd(')));
const codes = source => JSON.parse(source.match(/const curatedShowcaseCodes=(\{[\s\S]*?\n  \});/)[1]);
assert.deepEqual(codes(current),codes(previous));
const byCode = new Map();
for (const dir of fs.readdirSync(path.join(root,'en/records'))) {
  const source = fs.readFileSync(path.join(root,'en/records',dir,'index.html'),'utf8');
  const schemas = [...source.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  const doc = schemas.find(s=>s['@type']==='DigitalDocument');
  const code=(doc.name.match(/^[A-Z]+-UAP-(?:D|PR|VM)?\d+[A-Z]?/i)?.[0]||doc.name.split(',')[0]).toUpperCase().replace(/[^A-Z0-9]/g,'');
  byCode.set(code,{id:doc.name,url:doc.url});
}
const items = Object.entries(codes(current)).sort().reverse().flatMap(([release,selected])=>selected.map(code=>{
  assert.ok(byCode.has(code),code);
  return {...byCode.get(code),release,releaseDate:'11/20/26'};
}));
assert.equal(items.length,40);
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function runtime(source) {
  const nodes = Object.fromEntries(['release-showcase','showcase-track','showcase-dots','showcase-summary','showcase-date','showcase-tabs','showcase-title'].map(id=>[id,{innerHTML:'',textContent:''}]));
  const context = vm.createContext({
    document:{getElementById:id=>nodes[id],querySelector:()=>({addEventListener(){}})},
    window:{},showcaseIndex:0,showcaseItems:()=>items,showcaseIntro:()=>'',
    esc:escape,clean:String,trRelease:release=>release,trTitle:d=>d.id,
    recordPageUrl:d=>d.url,showcaseDateCode:date=>date,
    showcaseImageMarkup:d=>`<img src="${escape(d.url)}cover.jpg" alt="${escape(d.id)}"><span><b>${escape(d.release)}</b>${escape(d.id)}</span>`
  });
  vm.runInContext(initializer(source)+'\ninitShowcase();',context);
  return {context,nodes};
}
const before=runtime(previous),after=runtime(current);
const layout = markup => ({
  classes:[...markup.matchAll(/class="([^"]*)"/g)].map(m=>m[1]),
  images:[...markup.matchAll(/<img\b[^>]*src="([^"]+)"/g)].map(m=>m[1]),
  visibleText:markup.replace(/<[^>]+>/g,'')
});
for(const id of ['showcase-tabs','showcase-track','showcase-dots','showcase-summary']) {
  assert.deepEqual(layout(after.nodes[id].innerHTML),layout(before.nodes[id].innerHTML),id);
}
const urls = new Set(items.map(d=>escape(d.url)));
for(const id of ['showcase-tabs','showcase-track','showcase-dots']) {
  const links = [...after.nodes[id].innerHTML.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(links.length,id==='showcase-tabs'?8:id==='showcase-track'?5:40,id);
  assert.ok(links.every(url=>urls.has(url)),id);
}
assert.equal(new Set([...after.nodes['showcase-dots'].innerHTML.matchAll(/href="([^"]+)"/g)].map(m=>m[1])).size,40);
for(const attributes of [{},{button:1},{metaKey:true},{ctrlKey:true},{shiftKey:true},{altKey:true},{defaultPrevented:true}]) {
  const run=runtime(current); let prevented=false;
  const event={button:0,defaultPrevented:false,preventDefault(){prevented=true},...attributes};
  run.context.window.uapShowcaseActivate(event,7);
  const plain=Object.keys(attributes).length===0;
  assert.equal(prevented,plain);
  assert.equal(run.context.showcaseIndex,plain?7:0);
}
const keydown = after.nodes['showcase-dots'].innerHTML.match(/onkeydown="([^"]+)"/)[1];
let clicks=0,prevented=false;
vm.runInNewContext('(function(){'+keydown+'}).call(link)',{event:{key:' ',preventDefault(){prevented=true}},link:{click(){clicks++}}});
assert.ok(prevented);assert.equal(clicks,1);
const css=fs.readFileSync(path.join(root,'assets/style.css'),'utf8');
const oldCss=execFileSync('git',['show','HEAD:assets/style.css'],{cwd:root,encoding:'utf8'});
assert.equal(css.replaceAll('.showcase-tabs :is(button,a)','.showcase-tabs button').replaceAll('.showcase-dots :is(button,a)','.showcase-dots button').replace('.showcase-tabs a,.showcase-dots a{display:block;text-decoration:none}','').trim(),oldCss.trim());
console.log('PASS: all 40 original featured records have real links; existing control layout/image/text output and CSS values preserved; normal click, modifier/middle click and Space activation behave correctly; archive logic and selections unchanged.');
