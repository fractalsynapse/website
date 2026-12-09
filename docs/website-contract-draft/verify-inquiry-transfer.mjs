import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { setTimeout } from 'node:timers/promises';
const project = process.env.TEAMSEED_ACCEPTANCE_PROJECT;
assert.match(project ?? '', /^teamseed-audit-\d+$/);
const origin = new URL(process.env.TEAMSEED_ACCEPTANCE_ORIGIN);
const mail = new URL(process.env.TEAMSEED_ACCEPTANCE_MAIL);
const workspace = 'ws_fractal_synapse';
const args = ['compose', '-p', project];
const compose = (cmd, opts) => execFileSync('docker', [...args, ...cmd], {
  encoding: 'utf8', stdio: ['pipe','pipe','pipe'], ...opts,
});
const sql = (db, ...params) => compose(['exec','-T','postgres','psql','-X','-q','-v','ON_ERROR_STOP=1','-U','postgres','-d',db,...params]);
const applyText = (db, input) => compose(['exec','-T','postgres','psql','-X','-q','-v','ON_ERROR_STOP=1','-U','postgres','-d',db], { input });
const tmp = '/tmp/website-inquiry-transfer';
const runScript = (name, database, input) => {
  const path = tmp + '-' + name + '.sql';
  compose(['exec','-T','postgres','sh','-ec','cat > "$1"','sh',path],{ input: readFileSync(new URL('./' + name + '.sql', import.meta.url)) });
  return compose(['exec','-T','postgres','psql','-X','-q','-v','ON_ERROR_STOP=1','-v','workspace_id='+workspace,'-U','postgres','-d',database,'-f',path],{ input });
};
const form = await fetch(new URL('/get-involved', origin));
assert.equal(form.status, 200);
const csrf = /data-csrf="([A-Za-z0-9_-]{43})"/.exec(await form.text())?.[1];
const cookie = form.headers.getSetCookie().find(value => value.startsWith('teamseed_browser='))?.split(';')[0];
assert.ok(csrf && cookie);
async function submit(body, key) {
  const response = await fetch(new URL('/api/v1/public/inquiries',origin), {
    method:'POST', headers:{ 'Content-Type':'application/json', 'Idempotency-Key':key, 'X-CSRF-Token':csrf, Origin:origin.origin, Cookie:cookie },
    body:JSON.stringify(body),
  });
  assert.equal(response.status,201);
  return response.json();
}
const fixture = [
  {topic:'investor', name:'Receipt fixture',email:'investor@example.invalid'},
  {topic:'account_access',name:'Accepted at sink fixture',email:'account@example.invalid',message:'Retry after the sink acknowledgement.'},
  {topic:'general',name:'Pending fixture',email:'contact@example.invalid',message:'Line one, with commas and "quotes".\nLine two with a backslash \\ and café.'},
];
const saved = [];
for (const body of fixture) {
  const key = randomUUID();
  const receipt = await submit(body,key);
  assert.match(receipt.id, /^inquiry_[a-f0-9-]+$/);
  assert.deepEqual(await submit(body,key),receipt);
  saved.push(receipt);
}
const foundInMail = async (receipt) => {
  const search = new URL('/api/v1/search', mail);
  search.searchParams.set('query', 'subject:'+receipt.id);
  const response=await fetch(search);
  const { messages }=await response.json();
  return messages?.length ?? 0;
};
const deadline=Date.now()+15_000;
while (Date.now()<deadline && (await Promise.all(saved.map(foundInMail))).some(count=>count!==1)) await setTimeout(250);
assert.deepEqual(await Promise.all(saved.map(foundInMail)), [1,1,1]);
compose(['stop','app']);
// Simulate two saved queue states after recording three real receipts.
const [, accepted, pending] = saved;
applyText('teamseed',`
UPDATE public_inquiry_deliveries SET delivered_at=NULL, attempts=2 WHERE inquiry_id='${accepted.id}';
UPDATE public_inquiry_deliveries SET delivered_at=NULL, attempts=0 WHERE inquiry_id='${pending.id}';
INSERT INTO public_inquiries (id, workspace_id, browser_digest, topic, name, email)
VALUES ('inquiry_unrelated','ws_other','other','investor','Other workspace','other@example.invalid');
INSERT INTO public_inquiry_deliveries (inquiry_id) VALUES ('inquiry_unrelated');
INSERT INTO idempotent_writes VALUES ('${workspace}','unrelated','createContinuation','/work','unrelated','unrelated','{}');
`);
const bundle = runScript('export-inquiries','teamseed');
assert.equal(bundle.trim().split('\n').length,10);
assert.ok(!bundle.includes('ws_other') && !bundle.includes('createContinuation'));
assert.ok(!bundle.includes(cookie.split('=')[1]));
const migrations=readFileSync('config/postgres/migrations/002_idempotent_writes.sql','utf8')+readFileSync('config/postgres/migrations/021_public_inquiries.sql','utf8');
for (const db of ['website_inquiry_rehearsal','website_inquiry_conflict']) {
  compose(['exec','-T','postgres','createdb','-U','postgres',db]);
  applyText(db,migrations);
}
for (let run=0; run<2; run++) runScript('import-inquiries','website_inquiry_rehearsal',bundle);
const imported=runScript('export-inquiries','website_inquiry_rehearsal');
const sortLines=(value)=>value.trim().split('\n').sort();
assert.ok(JSON.stringify(sortLines(imported))===JSON.stringify(sortLines(bundle)), 'The re-export must reproduce every transferred value.');
const conflict='website_inquiry_conflict';
function expectRejection(expected,bundleCopy) {
  assert.throws(()=>runScript('import-inquiries',conflict,bundleCopy),error =>
    error.status !== 0 && expected.test(error.stderr));
}
expectRejection(/manifest or scope/,bundle.trimEnd().split('\n').slice(0,-1).join('\n')+'\n');
assert.equal(sql(conflict,'-Atc','SELECT count(*) FROM public_inquiries').trim(),'0');
applyText(conflict,`INSERT INTO public_inquiries (id, workspace_id, browser_digest, topic, name, email)
VALUES ('${saved[0].id}','${workspace}','existing','investor','Conflicting fixture','conflict@example.invalid');`);
expectRejection(/conflicting inquiry records/,bundle);
assert.equal(sql(conflict,'-Atc',"SELECT (SELECT count(*) FROM public_inquiries) || '/' || (SELECT count(*) FROM public_inquiry_deliveries) || '/' || (SELECT count(*) FROM idempotent_writes)").trim(),'1/0/0');
const outcome={project,savedInquiries:3,importedDeliveries:3,importedReplayRecords:3,exactRetry:true,identicalReplay:true,mismatchedBundlesRejected:true,conflictingImportRolledBack:true};
console.log(outcome);
