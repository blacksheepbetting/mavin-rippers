/* Individual March 28 training signup. The form collects the attendee list
   first, then hands the confirmed quantity to the hosted Stripe checkout. */
(() => {
  'use strict';
  const data = window.RIPPERS;
  const fields = ['attendeeName', 'attendeeNames', 'email', 'phone', 'quantity', 'notes'];
  const maxAttendees = Math.min(99, Math.max(1, Number(data.trainingRegistration?.maxAttendees) || 99));
  const draft = Object.fromEntries(fields.map(name => [name, name === 'quantity' ? '1' : '']));
  let step = 'details';
  let submitting = false;
  let feedback = '';
  let feedbackType = '';
  let submitted = false;
  let submissionId = '';
  let submittedDraft = '';
  let confirmedReceipt = null;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = amount => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0}).format(amount);
  const clinic = () => data.tournament.clinic || {};
  const unitPrice = () => Number(clinic().unitPrice) || 50;
  const amount = () => Math.max(1, Number(draft.quantity) || 1) * unitPrice();
  function endpoint() {
    try { const url = new URL(data.registration?.endpoint); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; }
  }
  function ready() { return Boolean(data.registration?.enabled && data.trainingRegistration?.enabled && endpoint()); }
  function input(label, name, options = {}) {
    const {type='text', required=false, autocomplete='', placeholder='', maxLength=120} = options;
    const numeric = type === 'number';
    return `<label class="entry-field" for="training-${name}"><span>${label}${required ? '<span class="required-label">Required</span>' : '<span class="optional-label">Optional</span>'}</span><input id="training-${name}" name="${name}" type="${type}" value="${esc(draft[name])}"${required?' required':''}${autocomplete?` autocomplete="${autocomplete}"`:''}${placeholder?` placeholder="${placeholder}"`:''}${numeric?` min="1" max="${maxAttendees}" step="1"`:` maxlength="${maxLength}"`}></label>`;
  }
  function intro() {
    const c = clinic();
    return `<aside class="training-signup-intro"><p class="eyebrow">March 28 · Individual signup</p><h2>TRAIN WITH<br><span class="cyan">JOHN SCHIAVO.</span></h2><p>${esc(c.registrationNote || 'Reserve one or more individual spots for the open training session.')}</p><dl class="training-signup-facts"><div><dt>When</dt><dd>${esc(c.dateLabel || 'March 28, 2027')}</dd></div><div><dt>Where</dt><dd>${esc(data.tournament.venue)}<span>${esc(data.tournament.location)}</span></dd></div><div><dt>Price</dt><dd class="training-signup-price">${money(unitPrice())}<span>per person</span></dd></div></dl><p class="entry-fee-detail">Training is separate from team tournament registration. Submit the attendee details below, then complete secure Stripe checkout for the number of spots selected.</p></aside>`;
  }
  function detailsForm() {
    return `<form id="training-entry-form" class="team-entry-form training-entry-form"><div class="entry-form-heading"><p class="field-label">Best Shift Training · Rockville Sportsplex</p><h3>RESERVE YOUR <br><span class="cyan">SPOT.</span></h3><p>One signup per purchasing contact. Choose how many individual training spots you need.</p></div><fieldset><legend>Attendee details</legend><div class="entry-grid">${input('Primary attendee name','attendeeName',{required:true,autocomplete:'name',placeholder:'First and last name'})}${input('Email address','email',{type:'email',required:true,autocomplete:'email',placeholder:'you@example.com',maxLength:254})}${input('Phone number','phone',{type:'tel',autocomplete:'tel',placeholder:'Best number for the organizer',maxLength:40})}${input('Number of spots','quantity',{type:'number',required:true,placeholder:'1'})}</div><p class="entry-field-help">Each spot is ${money(unitPrice())}. For multiple spots, list every attendee below so the organizer can match the payment to the roster.</p></fieldset><label class="entry-field entry-notes" for="training-attendeeNames"><span>Attendee names<span class="optional-label">Optional</span></span><textarea id="training-attendeeNames" name="attendeeNames" rows="3" maxlength="1500" placeholder="One attendee per line, if registering more than one person">${esc(draft.attendeeNames)}</textarea></label><label class="entry-field entry-notes" for="training-notes"><span>Anything else we should know?<span class="optional-label">Optional</span></span><textarea id="training-notes" name="notes" rows="3" maxlength="1500" placeholder="Questions or accessibility notes">${esc(draft.notes)}</textarea></label><label class="entry-trap" aria-hidden="true">Leave this field empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label><p class="entry-privacy">Contact details are requested for training coordination. <a class="cyan" href="#/privacy">How we use registration details</a>.</p><button class="btn btn-primary entry-primary" type="submit">Review training signup</button><p class="entry-flow-note">You’ll review your details before anything is sent.</p></form>`;
  }
  function review() {
    const labels = {attendeeName:'Primary attendee', attendeeNames:'Additional attendees', email:'Email', phone:'Phone', quantity:'Training spots', notes:'Notes'};
    return `<div class="entry-review"><p class="field-label">Review your signup</p><h3>READY TO <br><span class="cyan">ROLL?</span></h3><p>Check the attendee details and spot count before submitting.</p><dl class="entry-review-list">${fields.filter(name => draft[name]).map(name => `<div><dt>${labels[name]}</dt><dd>${esc(name === 'quantity' ? `${draft[name]} × ${money(unitPrice())}` : draft[name])}</dd></div>`).join('')}<div class="entry-review-fee"><dt>Training total</dt><dd>${money(amount())}</dd></div></dl><p class="entry-field-help">Your signup is saved for organizer confirmation. After it is received, continue to Stripe to pay ${money(unitPrice())} per attendee.</p><div id="training-feedback" class="entry-feedback ${feedbackType}" role="status" aria-live="polite"${feedback?'':' hidden'}>${esc(feedback)}</div><div class="entry-actions"><button type="button" class="btn" id="edit-training-entry"${submitting?' disabled':''}>Edit details</button><button type="button" class="btn btn-primary" id="submit-training-entry"${!ready()||submitting?' disabled':''}>${submitting?'Sending signup…':'Submit training signup'}</button></div>${!ready()?'<p class="entry-unavailable">Online submissions open soon. This signup has not been sent.</p>':''}</div>`;
  }
  function success() {
    const checkout = window.RippersCheckout?.getTrainingCheckout(confirmedReceipt, Number(draft.quantity));
    const payment = checkout ? `<div class="entry-checkout"><p class="field-label">${checkout.isTest?'Test checkout · no real payment':'Next: complete your payment'}</p><h4>YOUR TRAINING SPOTS</h4><p>Continue to Stripe to pay ${money(checkout.unitAmount)} per attendee for ${checkout.quantity} ${checkout.quantity === 1 ? 'spot' : 'spots'}.</p><a class="btn btn-primary" id="training-stripe-checkout-link" href="${esc(checkout.url)}" referrerpolicy="no-referrer">${checkout.isTest?'Open test checkout':'Continue to secure checkout'} · ${money(checkout.amount)}</a><p class="entry-field-help">Stripe will show the final quantity and total. Keep your receipt; the organizers will confirm your training spots after payment.</p><p class="entry-reference">Signup reference: <span>${esc(submissionId)}</span></p></div>` : '<p class="entry-field-help">Your signup was received. Stripe checkout is being connected; the organizers can follow up at ashton@mavinrippers.com.</p>';
    return `<div class="entry-success" role="status"><p class="eyebrow">Signup received</p><h3>YOU’RE IN THE <br><span class="cyan">MIX.</span></h3><p>The organizers received your training request and can contact ${esc(draft.attendeeName)} at ${esc(draft.email)}.</p>${payment}</div>`;
  }
  function panel() { return submitted ? success() : step === 'review' ? review() : detailsForm(); }
  function render() {
    return `<section id="training-registration" class="section training-registration" aria-labelledby="training-registration-title"><span id="training-registration-title" class="sr-only">March 28 individual training signup</span><div class="training-signup-layout">${intro()}<div class="entry-card training-entry-card">${!ready()?'<div class="entry-preview-notice"><strong>Signup preview</strong><span>Online submissions open soon. You can fill out and review the form; no signup will be sent.</span></div>':''}<div id="training-entry-panel">${panel()}</div></div></div></section>`;
  }
  function readDraft(form) {
    fields.forEach(name => { draft[name] = String(form.elements.namedItem(name)?.value || '').trim(); });
  }
  function refreshPanel(focusHeading = true) {
    const target = document.getElementById('training-entry-panel');
    if (!target) return;
    target.innerHTML = panel();
    bindPanel();
    if (focusHeading) { target.scrollIntoView({block:'start', behavior:'smooth'}); const heading = target.querySelector('h3'); heading?.setAttribute('tabindex','-1'); heading?.focus({preventScroll:true}); }
  }
  async function submit() {
    if (!ready() || submitting || submitted) return;
    const quantity = Number(draft.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxAttendees) return;
    submitting = true; feedback = ''; feedbackType = ''; refreshPanel(false);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const fingerprint = JSON.stringify(draft);
      if (!submissionId || submittedDraft !== fingerprint) { submissionId = window.crypto?.randomUUID?.() || 'training-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2); submittedDraft = fingerprint; }
      const response = await fetch(endpoint(), {method:'POST', headers:{'Accept':'application/json', 'Content-Type': data.registration?.provider === 'google-apps-script' ? 'text/plain;charset=utf-8' : 'application/json'}, credentials:'omit', body:JSON.stringify({registrationType:'training', submissionId, attendeeName:draft.attendeeName, attendeeNames:draft.attendeeNames, email:draft.email, phone:draft.phone, quantity, notes:draft.notes, event:data.tournament.name, eventDate:data.tournament.endDate, unitAmount:unitPrice(), selectedPaymentAmount:amount(), paymentStatus:'not_collected', currency:'USD', trainingInterestIsBooking:true, _gotcha:''}), signal:controller.signal});
      const receipt = await response.json();
      if (!response.ok || receipt.success !== true || receipt.registrationType !== 'training' || receipt.submissionId !== submissionId) throw new Error('unconfirmed');
      confirmedReceipt = receipt; submitted = true; step = 'complete'; refreshPanel();
    } catch (error) {
      feedback = error.name === 'AbortError' ? 'We could not confirm receipt in time. Please check with the organizers before trying again.' : 'We could not confirm your signup was received. Your details remain in this tab so you can review them and try again.';
      feedbackType = 'entry-error';
    } finally { clearTimeout(timeout); submitting = false; if (!submitted) refreshPanel(false); }
  }
  function bindPanel() {
    const form = document.getElementById('training-entry-form');
    form?.addEventListener('input', event => { event.target.setCustomValidity?.(''); readDraft(form); });
    form?.addEventListener('submit', event => {
      event.preventDefault();
      form.querySelectorAll('input[required]').forEach(input => { input.value = input.value.trim(); input.setCustomValidity(''); });
      const phone = form.elements.namedItem('phone');
      const quantity = form.elements.namedItem('quantity');
      if (phone?.value && phone.value.replace(/\D/g, '').length < 7) phone.setCustomValidity('Enter a phone number with at least 7 digits.');
      if (quantity?.value && (!/^\d+$/.test(quantity.value) || Number(quantity.value) < 1 || Number(quantity.value) > maxAttendees)) quantity.setCustomValidity(`Choose between 1 and ${maxAttendees} training spots.`);
      if (!form.reportValidity() || form.elements.namedItem('website')?.value) return;
      readDraft(form); step = 'review'; feedback = ''; refreshPanel();
    });
    document.getElementById('edit-training-entry')?.addEventListener('click', () => { step = 'details'; feedback = ''; refreshPanel(); });
    document.getElementById('submit-training-entry')?.addEventListener('click', submit);
  }
  window.RippersTrainingRegistration = {render, bind: bindPanel, isReady: ready};
})();
