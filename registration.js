/* Team registration UI. Drafts stay in page memory; no entries are sent until
   a verified organizer endpoint is configured and registration.enabled is true. */
(() => {
  'use strict';
  const data = window.RIPPERS;
  const fields = ['teamName', 'division', 'paymentOption', 'teamCity', 'contactName', 'email', 'phone', 'playerCount', 'trainingInterest', 'notes'];
  const draft = Object.fromEntries(fields.map(name => [name, '']));
  draft.reservationAcknowledged = false;
  let step = 'details';
  let submitting = false;
  let activeController = null;
  let feedback = '';
  let feedbackType = '';
  let submitted = false;
  let submissionId = '';
  let submittedDraft = '';
  let confirmedReceipt = null;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = amount => new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0}).format(amount);
  function currentEntryFee(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-US', {timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
    const part = type => parts.find(p => p.type === type).value;
    const date = `${part('year')}-${part('month')}-${part('day')}`;
    const early = Boolean(data.tournament.earlyBirdDeadline && date <= data.tournament.earlyBirdDeadline);
    return {early, amount:early ? data.tournament.earlyBirdFee : data.tournament.standardFee};
  }
  const reservationFee = () => data.tournament.reservationFee;
  const reservationCredit = () => data.tournament.reservationCreditedTowardEntry ? ' The reservation payment is credited toward your total team entry fee.' : '';
  const paymentNextStep = () => window.RippersCheckout?.isConfigured() ? 'After your registration is received, continue to Stripe to complete your selected payment.' : 'No payment is processed through this form.';
  const paymentLabel = () => draft.paymentOption==='reserve' ? `Reserve team spot — ${money(reservationFee())}, non-refundable` : 'Pay in full';
  function reservationTerms() {
    return draft.paymentOption==='reserve' ? `<label class="entry-reservation-ack" for="entry-reservationAcknowledged"><input id="entry-reservationAcknowledged" name="reservationAcknowledged" type="checkbox" required${draft.reservationAcknowledged?' checked':''}><span>I understand that the ${money(reservationFee())} reservation fee is non-refundable.${reservationCredit()}</span></label>` : '';
  }
  function paymentChoice() {
    const fee=currentEntryFee();
    return `<fieldset class="entry-payment-choice"><legend>Registration option</legend><label class="entry-field" for="entry-paymentOption"><span>Payment option<span class="required-label">Required</span></span><select id="entry-paymentOption" name="paymentOption" required aria-describedby="entry-payment-help"><option value="">Choose a payment option</option><option value="full"${draft.paymentOption==='full'?' selected':''}>Pay in full — ${money(fee.amount)}</option><option value="reserve"${draft.paymentOption==='reserve'?' selected':''}>Reserve spot — ${money(reservationFee())}, non-refundable</option></select></label><p id="entry-payment-help" class="entry-field-help">Choose full payment at the listed team entry rate, or reserve your team’s spot with a ${money(reservationFee())} non-refundable fee.${reservationCredit()} ${paymentNextStep()}</p><div id="entry-reservation-terms">${reservationTerms()}</div></fieldset>`;
  }
  function endpoint() {
    try { const url = new URL(data.registration?.endpoint); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; }
  }
  function ready() { return Boolean(data.registration?.enabled && endpoint()); }
  function input(label, name, options = {}) {
    const {type='text', required=false, autocomplete='', placeholder='', maxLength=120} = options;
    return `<label class="entry-field" for="entry-${name}"><span>${label}${required ? '<span class="required-label">Required</span>' : '<span class="optional-label">Optional</span>'}</span><input id="entry-${name}" name="${name}" type="${type}" value="${esc(draft[name])}"${required?' required':''}${autocomplete?` autocomplete="${autocomplete}"`:''}${placeholder?` placeholder="${placeholder}"`:''}${type==='number'?' min="1" step="1"':` maxlength="${maxLength}"`}></label>`;
  }
  function eventSummary() {
    const fee = currentEntryFee();
    return `<aside class="entry-intro"><p class="eyebrow">Rip City team registration</p><h2>BRING YOUR <br>TEAM TO<br><span class="pink">RIP CITY.</span></h2><p>A day of roller hockey. A division to compete in. Your team in the mix.</p><dl class="entry-event-facts"><div><dt>Tournament day</dt><dd>${esc(data.tournament.dateLabel)}</dd></div><div><dt>The rink</dt><dd>Rockville Sportsplex<span>Rockville, Maryland</span></dd></div><div><dt>${fee.early?'Early-bird entry':'Team entry'}</dt><dd class="entry-price">${money(fee.amount)}<span>per team${fee.early?' · by February 1, 2027':''}</span></dd></div></dl><p class="entry-fee-detail">${fee.early?'Regular entry: $750 per team.':'Early-bird pricing ended February 1, 2027.'} You can also reserve your team’s spot with a ${money(reservationFee())} non-refundable fee.${reservationCredit()} ${paymentNextStep()}</p><a class="text-link" href="#/rip-city">Read the tournament details</a></aside>`;
  }
  function detailsForm() {
    return `<form id="team-entry-form" class="team-entry-form"><div class="entry-form-heading"><p class="field-label">Your team. Your next tournament.</p><h3>TEAM DETAILS</h3><p>One entry per team, completed by a team manager or representative.</p></div><fieldset><legend>Team information</legend><div class="entry-grid">${input('Team name','teamName',{required:true,autocomplete:'organization',placeholder:'Your team name'})}<label class="entry-field" for="entry-division"><span>Division<span class="required-label">Required</span></span><select id="entry-division" name="division" required><option value="">Choose a division</option>${data.tournament.divisions.map(division=>`<option value="${esc(division)}"${draft.division===division?' selected':''}>${esc(division)}</option>`).join('')}<option value="Not sure — please contact me"${draft.division==='Not sure — please contact me'?' selected':''}>Not sure — please contact me</option></select></label>${input('Team city / state','teamCity',{placeholder:'e.g. Rockville, MD'})}${input('Estimated player count','playerCount',{type:'number'})}</div></fieldset>${paymentChoice()}<fieldset><legend>Team contact</legend><div class="entry-grid">${input('Contact name','contactName',{required:true,autocomplete:'name',placeholder:'First and last name'})}${input('Email address','email',{type:'email',required:true,autocomplete:'email',placeholder:'you@example.com',maxLength:254})}${input('Phone number','phone',{type:'tel',required:true,autocomplete:'tel',placeholder:'Best number for the team contact',maxLength:40})}<label class="entry-field" for="entry-trainingInterest"><span>March 28 training<span class="optional-label">Optional</span></span><select id="entry-trainingInterest" name="trainingInterest"><option value="">Any interest in the training?</option>${['Interested — send me details','No, tournament only'].map(value=>`<option value="${value}"${draft.trainingInterest===value?' selected':''}>${value}</option>`).join('')}</select></label></div><p class="entry-field-help">John Schiavo training is $50 per person. Selecting interest here does not book a training spot.</p></fieldset><label class="entry-field entry-notes" for="entry-notes"><span>Anything else we should know?<span class="optional-label">Optional</span></span><textarea id="entry-notes" name="notes" rows="4" maxlength="1500" placeholder="Questions about your team or division">${esc(draft.notes)}</textarea></label><label class="entry-trap" aria-hidden="true">Leave this field empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label><p class="entry-privacy">Contact details are requested for tournament coordination. <a class="cyan" href="#/privacy">How we use registration details</a>.</p><button class="btn btn-primary entry-primary" type="submit">Review team registration</button><p class="entry-flow-note">You’ll review your details before anything is sent.</p></form>`;
  }
  function review() {
    const fee = currentEntryFee();
    const labels = {teamName:'Team name',division:'Division',paymentOption:'Payment option',teamCity:'Team city / state',contactName:'Contact name',email:'Email',phone:'Phone',playerCount:'Estimated players',trainingInterest:'Training interest',notes:'Team notes'};
    return `<div class="entry-review"><p class="field-label">Review your entry</p><h3>LOOK GOOD,<br><span class="cyan">${esc(draft.teamName)}?</span></h3><p>Check your team’s information before submitting.</p><dl class="entry-review-list">${fields.filter(name=>draft[name]).map(name=>`<div><dt>${labels[name]}</dt><dd>${esc(name==='paymentOption'?paymentLabel():draft[name])}</dd></div>`).join('')}${draft.paymentOption==='reserve'?`<div><dt>Listed ${fee.early?'early-bird ':''}team entry</dt><dd>${money(fee.amount)}</dd></div>`:''}<div class="entry-review-fee"><dt>${draft.paymentOption==='reserve'?'Reservation fee · non-refundable':'Selected full payment'}</dt><dd>${money(draft.paymentOption==='reserve'?reservationFee():fee.amount)}</dd></div></dl>${draft.paymentOption==='reserve'?`<p class="entry-reservation-policy">The ${money(reservationFee())} reservation fee is non-refundable.${reservationCredit()} You have acknowledged this condition.</p>`:''}<p class="entry-field-help">${paymentNextStep()} Your registration and entry details must be confirmed by the organizers.</p><div id="entry-feedback" class="entry-feedback ${feedbackType}" role="status" aria-live="polite"${feedback?'':' hidden'}>${esc(feedback)}</div><div class="entry-actions"><button type="button" class="btn" id="edit-entry"${submitting?' disabled':''}>Edit details</button><button type="button" class="btn btn-primary" id="submit-entry"${!ready()||submitting?' disabled':''}>${submitting?'Sending registration…':'Submit team registration'}</button></div>${!ready()?'<p class="entry-unavailable">Online submissions open soon. This entry has not been sent.</p>':''}</div>`;
  }
  function success() {
    const checkout = window.RippersCheckout?.getCheckout(confirmedReceipt, draft.paymentOption);
    const payment = checkout ? `<div class="entry-checkout"><p class="field-label">${checkout.isTest?'Test checkout · no real payment':'Next: complete your payment'}</p><h4>${draft.paymentOption==='reserve'?'YOUR TEAM RESERVATION':'YOUR TEAM ENTRY'}</h4><p>${draft.paymentOption==='reserve'?`Pay the ${money(checkout.amount)} non-refundable reservation on Stripe.${reservationCredit()}`:`Pay your ${money(checkout.amount)} team entry securely on Stripe.`}</p><a class="btn btn-primary" id="stripe-checkout-link" href="${esc(checkout.url)}" referrerpolicy="no-referrer">${checkout.isTest?'Open test checkout':'Continue to secure checkout'} · ${money(checkout.amount)}</a><p class="entry-field-help">${checkout.isTest?'This checkout is in Stripe’s sandbox. No real money is collected.':'Payment is pending until Stripe confirms it. Keep your receipt; the organizers will confirm your team’s entry. If you have already paid, contact the organizers before paying again.'}</p><p class="entry-reference">Registration reference: <span>${esc(submissionId)}</span></p></div>` : '<p class="entry-field-help">No payment has been collected through this form.</p>';
    return `<div class="entry-success" role="status"><p class="eyebrow">Registration received</p><h3>THANK YOU,<br><span class="cyan">${esc(draft.teamName)}.</span></h3><p>Your team’s information has been received. The organizers can contact ${esc(draft.contactName)} at ${esc(draft.email)} to coordinate your entry.</p>${payment}</div>`;
  }
  function panel() { return submitted ? success() : step==='review' ? review() : detailsForm(); }
  function render() {
    return `<section id="team-registration" class="section team-registration" aria-labelledby="team-registration-title"><span id="team-registration-title" class="sr-only">Rip City full-team registration</span><div class="entry-layout">${eventSummary()}<div class="entry-card">${!ready()?'<div class="entry-preview-notice"><strong>Registration preview</strong><span>Online submissions open soon. You can fill out and review the form; no entry will be sent.</span></div>':''}<div id="entry-panel">${panel()}</div></div></div></section>`;
  }
  function readDraft(form) { fields.forEach(name=>{draft[name]=String(form.elements.namedItem(name)?.value||'').trim();});draft.reservationAcknowledged=draft.paymentOption==='reserve'&&Boolean(form.elements.namedItem('reservationAcknowledged')?.checked); }
  function refreshPanel(focusHeading = true) {
    const target = document.getElementById('entry-panel');
    if(!target)return;
    target.innerHTML=panel();bindPanel();
    if(focusHeading){target.scrollIntoView({block:'start',behavior:'smooth'});const heading=target.querySelector('h3');heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});}
  }
  async function submit() {
    if(!ready()||submitting||submitted||!['full','reserve'].includes(draft.paymentOption)||(draft.paymentOption==='reserve'&&!draft.reservationAcknowledged))return;
    submitting=true;feedback='';feedbackType='';refreshPanel(false);
    const controller=new AbortController();activeController=controller;
    const timeout=setTimeout(()=>controller.abort(),20000);
    try {
      const fee=currentEntryFee();
      const fingerprint=JSON.stringify(draft);
      if(!submissionId || submittedDraft!==fingerprint){submissionId=window.crypto?.randomUUID?.() || 'entry-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);submittedDraft=fingerprint;}
      const google=data.registration?.provider==='google-apps-script';
      const response=await fetch(endpoint(),{method:'POST',headers:{'Accept':'application/json','Content-Type':google?'text/plain;charset=utf-8':'application/json'},credentials:'omit',body:JSON.stringify({...draft,submissionId,event:data.tournament.name,eventDate:data.tournament.startDate,listedEntryFee:fee.amount,selectedPaymentAmount:draft.paymentOption==='reserve'?reservationFee():fee.amount,reservationFeeNonRefundable:draft.paymentOption==='reserve',paymentStatus:'not_collected',currency:'USD',trainingInterestIsBooking:false,_gotcha:''}),signal:controller.signal});
      const receipt=await response.json();
      if(!response.ok || !(receipt.success===true || receipt.ok===true))throw new Error('unconfirmed');
      if(google && receipt.submissionId!==submissionId)throw new Error('unconfirmed');
      confirmedReceipt = receipt;
      submitted=true;step='complete';refreshPanel();
    } catch(error) {
      feedback=error.name==='AbortError'?'We could not confirm receipt in time. Please check with the organizers before trying again.':'We could not confirm your registration was received. Your details remain in this tab so you can review them and try again.';
      feedbackType='entry-error';
    } finally {clearTimeout(timeout);submitting=false;activeController=null;if(!submitted)refreshPanel(false);}
  }
  function bindPanel() {
    const form=document.getElementById('team-entry-form');
    form?.addEventListener('input',event=>{event.target.setCustomValidity?.('');readDraft(form);});
    form?.addEventListener('change',event=>{if(event.target.name==='paymentOption'){draft.reservationAcknowledged=false;readDraft(form);draft.reservationAcknowledged=false;const terms=document.getElementById('entry-reservation-terms');if(terms)terms.innerHTML=reservationTerms();}else readDraft(form);});
    form?.addEventListener('submit',event=>{
      event.preventDefault();
      form.querySelectorAll('input[required]').forEach(input=>{input.value=input.value.trim();input.setCustomValidity('');});
      const phone=form.elements.namedItem('phone');
      if(phone?.value && phone.value.replace(/\D/g,'').length<7)phone.setCustomValidity('Enter a phone number with at least 7 digits.');
      if(!form.reportValidity()||form.elements.namedItem('website')?.value)return;
      readDraft(form);if(!['full','reserve'].includes(draft.paymentOption)||(draft.paymentOption==='reserve'&&!draft.reservationAcknowledged))return;step='review';feedback='';refreshPanel();
    });
    document.getElementById('edit-entry')?.addEventListener('click',()=>{step='details';feedback='';refreshPanel();});
    document.getElementById('submit-entry')?.addEventListener('click',submit);
  }
  window.RippersRegistration={render,bind:bindPanel,currentEntryFee,isReady:ready};
})();
