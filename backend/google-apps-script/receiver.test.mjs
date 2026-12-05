import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export async function run(sourcePath) {
  const source = await fs.readFile(sourcePath, 'utf8');
  function setup(now = '2026-12-04T15:00:00Z') {
    const properties = new Map([['REGISTRATION_SHEET_ID', 'private-test-sheet'], ['REGISTRATION_OPEN', 'true']]);
    const cache = new Map(), rows = [], emails = [];
    let quota = 100, failMail = false;
    class Clock extends Date { constructor(...args) { super(...(args.length ? args : [now])); } }
    function range(row, column, height = 1, width = 1) {
      return {
        getValues: () => Array.from({length:height}, (_,r) => Array.from({length:width}, (_,c) => rows[row+r-1]?.[column+c-1] ?? '')),
        getValue: () => rows[row-1]?.[column-1] ?? '',
        setValues(values) { values.forEach((values,r) => values.forEach((value,c) => {rows[row+r-1] ||= []; rows[row+r-1][column+c-1] = value;})); return this; },
        setValue(value) { return this.setValues([[value]]); },
        createTextFinder(id) { return {matchEntireCell() {return this;},findNext() {
          const index = rows.findIndex((values,r) => r >= row-1 && r < row+height-1 && values[column-1] === id);
          return index < 0 ? null : {getRow: () => index+1};
        }};},
        setFontWeight(){return this;},setBackground(){return this;},setFontColor(){return this;},setWrap(){return this;},setNumberFormat(){return this;}
      };
    }
    const sheet = {getLastRow: () => rows.length, getRange:range};
    const context = {Date:Clock,JSON,Object,String,Number,Array,Error,
      PropertiesService:{getScriptProperties: () => ({getProperty:key => properties.get(key),setProperty(key,value){properties.set(key,value);}})},
      SpreadsheetApp:{openById(id){assert.equal(id,'private-test-sheet');return {getSheetByName: () => sheet};},flush(){}},
      LockService:{getScriptLock: () => ({tryLock: () => true,hasLock: () => true,releaseLock(){}})},
      CacheService:{getScriptCache: () => ({get:key => cache.get(key),put:(key,value) => cache.set(key,value)})},
      MailApp:{getRemainingDailyQuota: () => quota,sendEmail(message){if(failMail)throw new Error('Mail unavailable');emails.push(message);}},
      Utilities:{DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},
        computeDigest:(_,value) => createHash('sha256').update(value).digest(),
        base64EncodeWebSafe:value => Buffer.from(value).toString('base64url'),
        formatDate(date,timeZone){return new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).format(date);}},
      ContentService:{MimeType:{JSON:'json'},createTextOutput:value => ({setMimeType: () => JSON.parse(value)})}
    };
    vm.createContext(context);vm.runInContext(source,context);
    rows.push(Array.from(vm.runInContext('REGISTRATION.headers',context)));
    const entry = {submissionId:'test-entry-000001',teamName:'Example Team',division:'Club/Bronze',teamCity:'Rockville, MD',
      playerCount:'10',contactName:'Test Manager',email:'team@example.com',phone:'2025550100',trainingInterest:'',notes:'Test only',
      paymentOption:'reserve',reservationAcknowledged:true,_gotcha:''};
    return {rows,emails,entry,properties,setQuota:value => {quota=value;},failMail:value => {failMail=value;},
      post:input => context.doPost({postData:{contents:JSON.stringify(input)}}),get:() => context.doGet()};
  }
  const valid=setup();
  const receipt = valid.post({...valid.entry,selectedPaymentAmount:1,to:'attacker@example.com'});
  assert.equal(receipt.success,true);
  assert.equal(receipt.selectedPaymentAmount,100);assert.equal(receipt.listedEntryFee,675);
  assert.equal(receipt.currency,'USD');assert.equal(receipt.paymentStatus,'not_collected');
  assert.equal(receipt.submissionId,valid.entry.submissionId);
  assert.equal(valid.rows[1][10],100);assert.equal(valid.rows[1][11],675);assert.equal(valid.rows[1][13],'Not collected');
  assert.equal(valid.emails[0].to,'ashton@mavinrippers.com');assert.equal(valid.emails[0].replyTo,'team@example.com');
  assert.match(valid.emails[0].body,/NOT COLLECTED/);
  assert.match(valid.emails[0].body,/credited toward the total team entry fee/);
  const duplicateReceipt = valid.post(valid.entry);
  assert.equal(JSON.stringify(duplicateReceipt),JSON.stringify(receipt));
  assert.equal(valid.post(valid.entry).success,true);assert.equal(valid.rows.length,2);assert.equal(valid.emails.length,1);
  assert.equal(valid.post({...valid.entry,teamName:'Changed team'}).success,false);assert.equal(valid.rows.length,2);
  const invalid=setup();
  for(const changed of [{reservationAcknowledged:false},{division:'Invalid division'},{email:'bad\r\nBcc: bad@example.com'},
    {playerCount:'0'},{_gotcha:'spam'},{submissionId:'bad'},{teamName:''},{paymentOption:'paid'},{notes:'x'.repeat(1501)}]) {
    assert.equal(invalid.post({...invalid.entry,...changed}).success,false);
  }
  assert.equal(invalid.rows.length,1);assert.equal(invalid.emails.length,0);
  const retry=setup();retry.setQuota(0);
  assert.equal(retry.post(retry.entry).success,false);assert.equal(retry.rows[1][16],'Pending');
  retry.setQuota(100);assert.equal(retry.post(retry.entry).success,true);assert.equal(retry.rows.length,2);assert.equal(retry.emails.length,1);
  const failure=setup();failure.failMail(true);assert.equal(failure.post(failure.entry).success,false);
  failure.failMail(false);assert.equal(failure.post(failure.entry).success,true);assert.equal(failure.rows.length,2);
  const regular=setup('2027-02-02T05:00:00Z');
  assert.equal(regular.post({...regular.entry,paymentOption:'full',reservationAcknowledged:false,selectedPaymentAmount:1}).success,true);
  assert.equal(regular.rows[1][10],750);assert.equal(regular.rows[1][11],750);
  const literal=setup();assert.equal(literal.post({...literal.entry,teamName:'=1+1',notes:'@SUM(A1)'}).success,true);
  assert.equal(literal.rows[1][2],"'=1+1");assert.equal(literal.rows[1][15],"'@SUM(A1)");
  const limited=setup();for(let i=0;i<5;i++)assert.equal(limited.post({...limited.entry,submissionId:'rate-test-'+String(i).padStart(6,'0')}).success,true);
  assert.equal(limited.post({...limited.entry,submissionId:'rate-test-999999'}).success,false);assert.equal(limited.rows.length,6);
  const closed=setup();closed.properties.set('REGISTRATION_OPEN','false');assert.equal(closed.post(closed.entry).success,false);
  assert.equal(closed.rows.length,1);assert.equal(closed.get().acceptingEntries,false);
  assert.doesNotMatch(JSON.stringify(closed.get()),/ashton|private-test-sheet/);
  return 'Passed: fixed recipient/reply-to, server pricing, unpaid status, validation, formula protection, closed registration, rate limiting, idempotent rows, notification failure/retry, and regular-rate cutoff. Google services and emails were mocked.';
}
