import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';

export async function run(root) {
  const sources=Object.fromEntries(await Promise.all(['site-data.js','stripe-checkout.js','registration.js'].map(async name=>[name,await fs.readFile(root+'/'+name,'utf8')])));
  const id='checkout-test-reference-001';
  const receipt={success:true,submissionId:id,listedEntryFee:675,selectedPaymentAmount:100,currency:'USD',paymentStatus:'not_collected'};
  function setup() {
    const context={window:{},URL};vm.createContext(context);vm.runInContext(sources['site-data.js'],context);
    context.window.RIPPERS.payments.enabled=true;
    context.window.RIPPERS.payments.mode='test';
    context.window.RIPPERS.payments.links.test={reserve:'https://buy.stripe.com/test_reserve001?client_reference_id=old#fragment',earlyBird:'https://buy.stripe.com/test_early001',standard:'https://buy.stripe.com/test_standard001'};
    vm.runInContext(sources['stripe-checkout.js'],context);
    return {context,payments:context.window.RippersCheckout,config:context.window.RIPPERS.payments};
  }
  const main=setup();assert.equal(main.payments.isConfigured(),true);
  const reserved=main.payments.getCheckout(receipt,'reserve');
  assert.equal(reserved.amount,100);assert.equal(reserved.remainingAfterReservation,575);assert.equal(reserved.isTest,true);
  assert.equal(reserved.url,'https://buy.stripe.com/test_reserve001?client_reference_id='+id);
  assert.match(main.payments.getCheckout({...receipt,selectedPaymentAmount:675},'full').url,/test_early001/);
  assert.match(main.payments.getCheckout({...receipt,listedEntryFee:750,selectedPaymentAmount:750},'full').url,/test_standard001/);
  assert.equal(main.payments.getCheckout({...receipt,listedEntryFee:750},'reserve').remainingAfterReservation,650);
  for(const invalid of [{selectedPaymentAmount:1},{selectedPaymentAmount:'100'},{listedEntryFee:1},{submissionId:'bad'},{currency:'EUR'},{paymentStatus:'paid'}]) assert.equal(main.payments.getCheckout({...receipt,...invalid},'reserve'),null);
  assert.equal(main.payments.getCheckout(null,'reserve'),null);assert.equal(main.payments.getCheckout(receipt,'invalid'),null);
  for(const bad of ['http://buy.stripe.com/test_reserve001','https://buy.stripe.com.evil.test/test_reserve001','https://name:password@buy.stripe.com/test_reserve001','https://buy.stripe.com:444/test_reserve001','javascript:alert(1)','https://buy.stripe.com/live001',null]) {
    const s=setup();s.config.links.test.reserve=bad;assert.equal(s.payments.isConfigured(),false);assert.equal(s.payments.getCheckout(receipt,'reserve'),null);
  }
  const disabled=setup();disabled.config.enabled=false;assert.equal(disabled.payments.getCheckout(receipt,'reserve'),null);
  const live=setup();live.config.mode='live';live.config.links.live={reserve:'https://buy.stripe.com/reserve001',earlyBird:'https://buy.stripe.com/early001',standard:'https://buy.stripe.com/standard001'};
  assert.equal(live.payments.getCheckout(receipt,'reserve').isTest,false);
  live.config.links.live.reserve='https://buy.stripe.com/test_reserve001';assert.equal(live.payments.isConfigured(),false);

  const deployed={window:{},URL};vm.createContext(deployed);
  vm.runInContext(sources['site-data.js'],deployed);vm.runInContext(sources['stripe-checkout.js'],deployed);
  assert.equal(deployed.window.RippersCheckout.isConfigured(),true);
  for(const [choice,rate,amount,link] of [
    ['reserve',675,100,'14A8wPaMw2ticE3grn1Fe01'],
    ['full',675,675,'4gM9ATbQA9VK5bBb731Fe02'],
    ['full',750,750,'14AfZhbQA0la47xgrn1Fe00']
  ]) {
    const checkout=deployed.window.RippersCheckout.getCheckout({...receipt,listedEntryFee:rate,selectedPaymentAmount:amount},choice);
    assert.equal(checkout.isTest,false);assert.equal(checkout.amount,amount);
    assert.equal(checkout.url,'https://buy.stripe.com/'+link+'?client_reference_id='+id);
  }

  async function formTest(paymentOption, responseKind='valid') {
    const s=setup(),nodes=new Map();
    const values={teamName:'Checkout <test>',division:'Club/Bronze',paymentOption,teamCity:'',contactName:'Test Manager',email:'test@example.com',phone:'2025550100',playerCount:'',trainingInterest:'',notes:'Synthetic test',website:''};
    const controls=Object.fromEntries(Object.entries(values).map(([name,value])=>[name,{name,value,setCustomValidity(){}}]));
    controls.reservationAcknowledged={name:'reservationAcknowledged',checked:paymentOption==='reserve'};
    function node(){return {innerHTML:'',handlers:{},elements:{namedItem:name=>controls[name]},addEventListener(type,fn){this.handlers[type]=fn;},querySelectorAll:()=>[],querySelector:()=>node(),setAttribute(){},focus(){},scrollIntoView(){},reportValidity:()=>true};}
    Object.assign(s.context,{Date,Intl,Object,String,Number,setTimeout,clearTimeout,AbortController,document:{getElementById(key){if(!nodes.has(key))nodes.set(key,node());return nodes.get(key);}},fetch:async(url,options)=>{
      const request=JSON.parse(options.body);
      return {ok:true,json:async()=>({...receipt,submissionId:responseKind==='mismatch'?'wrong-reference':request.submissionId,selectedPaymentAmount:responseKind==='missing'?undefined:paymentOption==='reserve'?100:675})};
    }});
    vm.runInContext(sources['registration.js'],s.context);
    const registration=s.context.window.RippersRegistration;registration.bind();
    assert.doesNotMatch(registration.render(),/id="stripe-checkout-link"/);
    nodes.get('team-entry-form').handlers.submit({preventDefault(){}});
    assert.doesNotMatch(nodes.get('entry-panel').innerHTML,/id="stripe-checkout-link"/);
    await nodes.get('submit-entry').handlers.click();
    return nodes.get('entry-panel').innerHTML;
  }
  const reserveHtml=await formTest('reserve');assert.match(reserveHtml,/id="stripe-checkout-link"/);assert.match(reserveHtml,/test_reserve001\?client_reference_id=/);assert.match(reserveHtml,/Test checkout · no real payment/);assert.match(reserveHtml,/credited toward your total/);assert.doesNotMatch(reserveHtml,/Payment received|Payment successful|entry confirmed/i);
  const fullHtml=await formTest('full');assert.match(fullHtml,/test_early001\?client_reference_id=/);assert.match(fullHtml,/\$675/);
  const mismatch=await formTest('full','mismatch');assert.match(mismatch,/could not confirm/);assert.doesNotMatch(mismatch,/id="stripe-checkout-link"/);
  const missing=await formTest('reserve','missing');assert.match(missing,/Registration received/);assert.doesNotMatch(missing,/id="stripe-checkout-link"/);
  return 'Passed: $100/$675/$750 routing, server-priced receipts, test/live isolation, approved Stripe URLs, registration references, disabled and invalid configuration, and checkout only after a confirmed matching registration. All network requests were mocked.';
}
