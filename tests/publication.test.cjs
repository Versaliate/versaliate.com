const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const test = require('node:test');
const root = path.resolve(__dirname,'..');
const read = file=>fs.readFileSync(path.join(root,file));
const hash = b=>crypto.createHash('sha256').update(b).digest('hex');
const json = read('assets/catalog/catalog.json').toString();
const c = JSON.parse(json);
const languages = ['de','en','fr','es','pt'];
const index = [...c.items,...c.materials];
const pages = ['','de/','es/','fr/','pt-br/','en/'];
test('development release has a full multilingual catalogue, separate from player saves',()=>{
  assert.equal(c.schema,1);
  assert.equal(c.status,'development');
  assert.doesNotMatch(json,/file:\/\/|[a-z]:[\\/]|localhost|\.codex|\.unity|[\/\\]users[\/\\]/i);
  const ids=new Set();
  for(const [k,count] of Object.entries(c.counts)){
    assert.equal(c[k].length,count);
    for(const v of c[k]){
      assert(!ids.has(v.id),v.id); ids.add(v.id);
      for(const lang of languages)assert(v.name[lang].trim(),v.id+' '+lang);
      assert(v.era>=1&&v.era<=8);
    }
  }
  assert.equal(c.quests.length,139);
  assert.equal(c.quests.filter(r=>r.branch!=='trap').length,135);
  assert.equal(c.quests.filter(r=>r.branch!=='fishing').length,135);
  assert.equal(c.quests.filter(r=>r.era===8).length,10);
  assert.equal(c.items.length,1519);
  assert.equal(c.materials.length,34);
  assert.equal(c.recipes.length,1494);
  for (const r of c.projects)assert.ok(ids.has(r.after));
  for (const r of c.quests)if(r.related)assert.ok(ids.has(r.related));
});
test('ingredients, products and energy resolve to known records',()=>{
  const refs=new Set([...index.map(r=>r.id),'Makavyr','Ektiven','Tervyss']);
  for(const r of c.recipes){
    assert(r.outputs.length);
    for(const x of [...r.inputs,...r.outputs]){
      assert(refs.has(x.id),r.id+' '+x.id);
      assert(x.qty>0 && x.unit);
    }
    assert(r.stationName);
  }
});
test('original PNGs match content addresses, no private export report',()=>{
  const icons=new Set();
  for(const obj of index) assert(obj.icon,obj.id);
  for(const key of Object.keys(c.counts))for(const obj of c[key])for(const p of [obj.icon,obj.portrait])if(p)icons.add(p);
  for(const name of icons){
    const data=read('assets/catalog/'+name);
    assert.equal(data.readUInt32BE(),0x89504e47);
    assert.equal('icons/'+hash(data).slice(0,24)+'.png',name);
  }
  const dir=path.join(root,'assets/catalog');
  assert.deepEqual(fs.readdirSync(dir).sort(),['catalog.json','icons']);
  assert.equal(icons.size,fs.readdirSync(path.join(dir,'icons')).length);
  assert(!fs.existsSync(dir+'.validation.json'));
});
test('all landing pages link four localized books and all translated editions, distinct from archive and public build',()=>{
  const pdf = file=>read('assets/papers/'+file+'.pdf');
  assert.equal(hash(pdf('versalox-1.0-en-2026-10-11')),'32bacc4d0dbe3a16f3fe36e6aca0b9550b38591a45e9df1f38a6c0fe19732e85');
  for(const l of pages)for(const page of ['index','development','codex']){
    if(l==='en/'&&page==='development')continue;
    const s=read(l+page+'.html').toString();
    assert.equal((s.match(/0\.0\.2/g)||[]).length,page==='codex'?0:1);
    assert.match(s,/0\.5\.0/);
    if(page==='index') {
      assert.match(s,/<section class="vx-download" id="prototype"[\s\S]*?0\.0\.2[\s\S]+?itch\.io\/versalox/);
      assert.equal((s.match(/data-step="\/assets\/veloris\//g)||[]).length,5);
    }
    const locale=l && l!=='en/' ? '-'+l.slice(0,-1) : '';
    assert.equal((s.match(/class="vx-volume"/g)||[]).length,4);
    for (const slug of ['game-and-systems-reference','technical-reference','handbook','atlas']) {
      for (const lang of ['','-de','-fr','-es','-pt-br']) {
        const base='versalox-'+slug+lang;
        assert.ok(s.includes('/assets/papers/'+base+'.pdf'),base);
        assert.equal(pdf(base).subarray(0,5).toString(),'%PDF-');
        if(locale===lang) {
          assert.ok(s.includes('download="'+base+'.pdf"'));
          assert.ok(s.includes('src="/assets/papers/covers/'+base+'.jpg"'));
        }
      }
    }
    if(page==='index'){
      assert.equal((s.match(/class="vx-step"/g)||[]).length,8);
      for(const m of s.matchAll(/#catalog\?view=items&amp;id=([^"]+)/g)) assert.ok(index.some(r=>r.id===m[1]),m[1]);
    }
    assert.match(s,/versalox-game-and-systems-reference\.pdf/);
    assert.doesNotMatch(s,/versalox-1\.0-en-2026-10-11\.pdf/);
    assert.equal((s.match(/id="system-paper"/g)||[]).length,1);
    if(page==='development') assert.equal((s.match(/<details id="era-/g)||[]).length,14);
    if(page!=='codex') {
      const shots=[...s.matchAll(/data-shot data-series="(\d)" href="\/assets\/veloris\/([a-z0-9_-]+\.webp)"/gi)];
      assert.equal(new Set(shots.map(m=>m[2])).size,36);
      for(let i=0;i<6;i++) assert.equal(shots.filter(m=>Number(m[1])===i).length,6);
      for(const m of shots) assert.equal(read('assets/veloris/'+m[2]).toString('ascii',8,12),'WEBP');
    }
    if(page==='codex') {
      assert.match(s,/id="catalog"/);
      assert.match(s,/id="codex-library"/);
    }
  }
});

test('every article and overview uses current game artwork and no legacy demo badges',()=>{
  let count=0;
  for(const dir of pages) for (const file of fs.readdirSync(path.join(root,dir))) {
    if(!/^(?:index|development|codex[^.]*)\.html$/.test(file))continue;
    const html=read(dir+file).toString();
    count++;
    assert.doesNotMatch(html,/\/assets\/(?:gallery-|hero-world|codex\/|og-versaliate)|data-release=|codex-release-badge/);
    if (!file.startsWith('codex-'))continue;
    assert.doesNotMatch(html,/0\.0\.2/);
    const icons=[...html.matchAll(/<img [^>]*src="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(icons.length,4);
    for(const img of icons) assert.match(img,/^\/assets\/catalog\/icons\/[a-f0-9]{24}\.png$/);
    const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])[0];
    assert.equal(new URL(schema.image).pathname,icons[0]);
  }
  assert.equal(count,112);
});
