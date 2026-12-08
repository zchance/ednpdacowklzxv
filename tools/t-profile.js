/* Player setup: pronouns, how the name is said, name recordings and an uploaded photo.  Run: node tools/t-profile.js */
const assert = require('assert'), boot = require('./harness');
// The app runs in its own sandbox, so its objects are compared as JSON.
const same = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);
const old = { v: 1, current: 'p1', profiles: [{ id: 'p1', nick: 'Sam', name: 'Sample', avatar: 'cat', settings: {}, unlocked: { B: true } }], items: [] };
const h = boot({ store: { 'lg.v1': JSON.stringify(old) } }), { S } = h, p = S.current();

// An older saved player opens with no pronouns, and the name stands in (never they / them).
assert.strictEqual(p.pronouns, null); assert.strictEqual(p.callBy, 'nick'); same(p.clips, {}); assert.strictEqual(p.photo, '');
assert.strictEqual(S.pro(p, 'sub'), 'Sam'); assert.strictEqual(S.pro(p, 'pos'), "Sam's");
same(S.proPart(p, 'sub'), { name: true, t: 'Sam', say: '', clip: '' });

// Pronouns are she / her or he / him only.
S.setWho(p, { pronouns: 'they' }); assert.strictEqual(p.pronouns, null, 'they / them is not a choice for one player');
S.setWho(p, { pronouns: 'she' });
same(['sub', 'obj', 'pos', 'abs', 'refl'].map(f => S.pro(p, f)), ['she', 'her', 'her', 'hers', 'herself']);
assert.strictEqual(S.pro(p, 'sub', true), 'She');
S.setWho(p, { pronouns: 'he' });
same(['sub', 'obj', 'pos', 'abs', 'refl'].map(f => S.pro(p, f)), ['he', 'him', 'his', 'his', 'himself']);
same(S.proPart(p, 'obj'), { k: 'pr_him', t: 'him' });

// Every pronoun clip key that proPart can produce is in the pack or in the new-clips list.
const fs = require('fs'), path = require('path'), want = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'profile.json'), 'utf8'));
for (const set of Object.values(S.PRON)) for (const w of Object.values(set)) assert.ok(h.LG.audioPack['pr_' + w] || want['pr_' + w], 'clip key pr_' + w + ' is listed');

// The spoken name: the device voice says "Say it as" when there is no recording; a recording wins.
S.setWho(p, { sayAs: '  Sammy  ' }); assert.strictEqual(p.sayAs, 'Sammy');
same(S.namePart(p), { name: true, t: 'Sam', say: 'Sammy', clip: '' });
S.setClip(p, 'nick', 'data:audio/mpeg;base64,AAAA'); assert.strictEqual(S.namePart(p).clip, 'data:audio/mpeg;base64,AAAA');
S.setWho(p, { callBy: 'name' }); assert.strictEqual(S.namePart(p).t, 'Sample'); assert.strictEqual(S.namePart(p).clip, '', 'the full name has no recording yet');
S.setClip(p, 'name', 'data:audio/mpeg;base64,BBBB'); assert.strictEqual(S.namePart(p).clip, 'data:audio/mpeg;base64,BBBB');
S.setClip(p, 'nick', null); assert.ok(!p.clips.nick, 'a recording can be removed');

// Photo: kept as a data URL, survives a reload, rides along in the backup; anything that is not an image is dropped on load.
S.setPicture(p, { photo: 'data:image/jpeg;base64,CCCC' });
const b = JSON.parse(S.exportJSON(p)); assert.strictEqual(b.profile.photo, 'data:image/jpeg;base64,CCCC'); assert.strictEqual(b.profile.pronouns, 'he');
const h2 = boot({ store: { 'lg.v1': JSON.stringify(Object.assign({}, S.db, { profiles: [Object.assign({}, p, { photo: 'javascript:alert(1)' })] })) } });
assert.strictEqual(h2.S.current().photo, '', 'a photo that is not an image is dropped');
S.setPicture(p, { avatar: 'dog', photo: '' }); assert.strictEqual(p.avatar, 'dog'); assert.strictEqual(p.photo, '');

// New players carry the setup answers.
const np = S.addProfile({ nick: 'Kay', avatar: 'frog', level: 'B', pronouns: 'she', sayAs: 'Kay-tee', photo: 'data:image/jpeg;base64,DDDD' });
assert.strictEqual(np.pronouns, 'she'); assert.strictEqual(np.sayAs, 'Kay-tee'); assert.strictEqual(np.photo, 'data:image/jpeg;base64,DDDD');
console.log('profile checks passed');
