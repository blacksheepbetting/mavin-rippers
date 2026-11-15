/* Owner content: update this file when official details are available.
   Dates should use ISO format with timezone, e.g. 2027-06-12T09:00:00-04:00.
   Leave unknown values null. Empty arrays produce honest coming-soon states. */
window.RIPPERS = {
  teamName: 'Mavin Rippers',
  heroImage: 'assets/hero-placeholder.webp',
  heroImageIsPlaceholder: true,
  tournament: {
    name: 'Rip City Tournament',
    dateLabel: 'March 2027',
    startDate: null,
    endDate: null,
    venue: null,
    location: null,
    address: null,
    mapUrl: null,
    divisions: [],
    registrationUrl: null,
    registrationDeadline: null,
    entryFee: null,
    formatLabel: null,
    gameGuarantee: null,
    rulesUrl: null,
    downloads: [],
    faqs: []
  },
  /* Games: {id, date, division, home, away, homeScore, awayScore,
     status: 'scheduled'|'live'|'final', venue, tournament: 'Rip City Tournament'} */
  games: [],
  /* Roster: {name, number, position, photo}; photo can be null. */
  roster: [],
  /* Updates: { title, date: 'YYYY-MM-DD', category, excerpt, url } */
  updates: [],
  /* Gallery: { src, alt, caption, credit }; use owner-approved photos only. */
  gallery: [],
  /* Partners: {name, logo, url}; only add confirmed partners. */
  partners: [],
  /* Add only verified, owner-approved public links. */
  socialLinks: [],
  contactEmail: null
};
