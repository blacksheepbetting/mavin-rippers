/* Hosted Stripe checkout only. No private keys or payment confirmation in the browser. */
(() => {
  'use strict';
  function settings() {
    const config = window.RIPPERS.payments;
    return config?.enabled === true && config.provider === 'stripe-payment-links' &&
      ['test', 'live'].includes(config.mode) ? config : null;
  }
  function validLink(value, mode) {
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.hostname !== 'buy.stripe.com' || url.port || url.username || url.password) return null;
      if (!/^\/(?:test_)?[A-Za-z0-9]+$/.test(url.pathname)) return null;
      if (url.pathname.startsWith('/test_') !== (mode === 'test')) return null;
      url.search = ''; url.hash = '';
      return url;
    } catch { return null; }
  }
  function isConfigured() {
    const config = settings();
    return Boolean(config && ['reserve', 'earlyBird', 'standard'].every(key => validLink(config.links?.[config.mode]?.[key], config.mode)));
  }
  function isTrainingConfigured() {
    const config = settings();
    return Boolean(config && validLink(config.links?.[config.mode]?.training, config.mode));
  }
  function getCheckout(receipt, paymentOption) {
    if (!isConfigured() || !receipt || !/^[A-Za-z0-9_-]{12,100}$/.test(receipt.submissionId || '')) return null;
    if (receipt.currency !== 'USD' || receipt.paymentStatus !== 'not_collected') return null;
    if (!['full', 'reserve'].includes(paymentOption) || ![675, 750].includes(receipt.listedEntryFee)) return null;
    const amount = paymentOption === 'reserve' ? 100 : receipt.listedEntryFee;
    if (receipt.selectedPaymentAmount !== amount) return null;
    const config = settings();
    const key = paymentOption === 'reserve' ? 'reserve' : amount === 675 ? 'earlyBird' : 'standard';
    const url = validLink(config.links[config.mode][key], config.mode);
    url.searchParams.set('client_reference_id', receipt.submissionId);
    return {url: url.href, amount, isTest: config.mode === 'test',
      remainingAfterReservation: paymentOption === 'reserve' ? receipt.listedEntryFee - 100 : 0};
  }
  function getTrainingCheckout(receipt, quantity) {
    if (!isTrainingConfigured() || !receipt || receipt.registrationType !== 'training') return null;
    const count = Number(quantity);
    if (!Number.isInteger(count) || count < 1 || count > 99 || receipt.quantity !== count) return null;
    if (receipt.currency !== 'USD' || receipt.paymentStatus !== 'not_collected' || receipt.unitAmount !== 50) return null;
    if (receipt.selectedPaymentAmount !== count * receipt.unitAmount) return null;
    const config = settings();
    const url = validLink(config.links[config.mode].training, config.mode);
    url.searchParams.set('client_reference_id', receipt.submissionId);
    url.searchParams.set('quantity', String(count));
    return {url: url.href, amount: receipt.selectedPaymentAmount, quantity: count,
      unitAmount: receipt.unitAmount, isTest: config.mode === 'test'};
  }
  window.RippersCheckout = {isConfigured, isTrainingConfigured, getCheckout, getTrainingCheckout};
})();
