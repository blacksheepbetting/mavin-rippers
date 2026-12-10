/* Owner content: update this file when official details are available.
   Exact game times should use ISO timestamps with timezone. Event dates can be all-day.
   Leave unknown values null. Empty arrays produce honest coming-soon states. */
window.RIPPERS = {
  teamName: 'Phantom Rippers',
  community: {
    title: 'Growing the game.',
    intro: 'The Rippers are dedicated to growing the game of inline hockey and creating the same opportunities many of us had growing up.',
    proceeds: 'A portion of tournament proceeds will support equipment, coaching, and development for the youth inline league in our hometown.',
    donation: 'Hockey is one of the most expensive sports for kids to enter, so every contribution helps. To discuss donations or youth-league support, email'
  },
  heroImage: 'assets/rippers-team.webp',
  heroImageSmall: 'assets/rippers-team-mobile.webp',
  heroImageKind: 'team',
  heroWidth: 1600,
  heroHeight: 2133,
  heroAlt: 'Phantom Rippers team together at the rink in black, pink, and cyan jerseys',
  playerImage: 'assets/rippers-player.webp',
  heroImageIsPlaceholder: false,
  logo: 'assets/rippers-logo.webp',
  banner: 'assets/rippers-banner.webp',
  tournament: {
    name: 'Rip City Roller Tournament',
    dateLabel: 'March 27, 2027',
    startDate: '2027-03-27',
    endDate: '2027-03-28', // Exclusive end date for an all-day calendar event.
    allDay: true,
    venue: 'Rockville Sportsplex',
    location: 'Rockville, MD',
    address: null,
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Rockville+Sportsplex+Rockville+MD',
    divisions: ['18U', 'Club/Bronze', 'Silver/Gold'],
    registrationUrl: null,
    registrationDeadline: null,
    entryFee: '$750 per team',
    standardFee: 750,
    earlyBirdFee: 675,
    reservationFee: 100,
    reservationCreditedTowardEntry: true,
    earlyBirdDeadline: '2027-02-01',
    earlyBirdDateLabel: 'February 1, 2027',
    poster: 'assets/rip-city-flyer-square.webp',
    portraitFlyer: 'assets/rip-city-poster.webp?v=2',
    wideFlyer: 'assets/rip-city-flyer-wide.webp?v=2',
    prizes: 'Cash prizes for division winners. Prizes from Rinkster, Mavin Hockey, and Sickmitts for MVP and top goalies.',
    writeup: "Welcome to the first annual Rip City Roller Tournament. The Mavin Rippers, in partnership with Best Shift Training, are hosting a one-day tournament on Saturday, March 27, 2027, with three divisions: 18U, Adult Club, and Adult Silver/Gold.",
    trainingWriteup: "On Sunday, March 28, we will keep the weekend moving with a two-hour training session led by Best Shift Training owner John Schiavo. John will also play in the tournament, giving teams the chance to meet and compete against one of the best inline players of all time.",
    awards: 'Awards sponsored by Mavin Hockey, Rinkster, and Sickmitts will recognize division MVPs, top goalies, and team sportsmanship.',
    formatLabel: null,
    gameGuarantee: null,
    rulesUrl: null,
    downloads: [{title:'Rip City square flyer', url:'assets/rip-city-flyer-square.webp', type:'Square'}, {title:'Rip City portrait flyer', url:'assets/rip-city-poster.webp?v=2', type:'Portrait'}, {title:'Rip City landscape flyer', url:'assets/rip-city-flyer-wide.webp?v=2', type:'Landscape'}],
    clinic: {
      title: 'Open training with John Schiavo',
      dateLabel: 'March 28, 2027',
      price: '$50 per person',
      unitPrice: 50,
      note: 'Limited spots available. Training is a separate event from team tournament registration.',
      registrationNote: 'Reserve one or more individual spots below. Each attendee is $50.'
    },
    supporters: ['Sickmitts', 'Mavin Hockey', 'Rinkster', 'Jersey Mike’s', 'Best Shift Hockey']
  },
  registration: {
    // Private Google Sheets tracker and organizer email receiver.
    // Only enable a deployment after verifying a matching receipt and inbox delivery.
    organizerEmail: 'ashton@mavinrippers.com',
    provider: 'google-apps-script',
    endpoint: 'https://script.google.com/macros/s/AKfycby6pH4zD8Gg3ef6-pldkoF94XoaHmYRMDj2FGq_eEQdpd_l5qY5XXmCP-CEslGscFVXHA/exec',
    enabled: true
  },
  trainingRegistration: {
    enabled: true,
    provider: 'google-apps-script',
    maxAttendees: 99
  },
  payments: {
    provider: 'stripe-payment-links',
    // Live checkout verified in Safari on December 5, 2026.
    enabled: true,
    mode: 'live',
    links: {
      test: {
        reserve: 'https://buy.stripe.com/test_eVqcN54kIa0s4oyaH0fjG00',
        earlyBird: 'https://buy.stripe.com/test_eVq9ATg3q6OgbR08ySfjG01',
        standard: 'https://buy.stripe.com/test_fZu3cvaJ6fkM4oy16qfjG02',
        training: null
      },
      live: {
        reserve: 'https://buy.stripe.com/14A8wPaMw2ticE3grn1Fe01',
        earlyBird: 'https://buy.stripe.com/4gM9ATbQA9VK5bBb731Fe02',
        standard: 'https://buy.stripe.com/14AfZhbQA0la47xgrn1Fe00',
        training: 'https://buy.stripe.com/8x29AT9Isc3S7jJb731Fe04'
      }
    }
  },
  /* Games: {id, date, division, home, away, homeScore, awayScore,
     status: 'scheduled'|'live'|'final', venue, tournament: 'Rip City Tournament'} */
  games: [],
  /* Roster: {name, number, position, photo}; photo can be null. */
  roster: [],
  /* Updates: { title, date: 'YYYY-MM-DD', category, excerpt, url } */
  updates: [{
    title:'Rip City hits Rockville on March 27',
    date:'2026-11-30',
    category:'Tournament announcement',
    excerpt:'The first annual Rip City Roller Tournament brings three divisions, cash prizes, and a full day of inline hockey to Rockville Sportsplex.',
    url:'#/rip-city'
  }, {
    title:'Train with John Schiavo',
    date:'2026-11-30',
    category:'March 28 training',
    excerpt:'Open training follows the tournament on March 28, 2027. $50 per person, with limited spots available.',
    url:'#/rip-city?section=training'
  }],
  /* Gallery: { src, alt, caption, credit }; use owner-approved photos only. */
  gallery: [{src:'assets/rippers-player.webp', alt:'Rippers player wearing the pink team jersey', caption:'The Rippers, in full color.', credit:''}, {src:'assets/rippers-banner.webp', alt:'Home of the Rippers banner, sponsored by Mavin Hockey', caption:'Home of the Rippers.', credit:''}],
  /* Partners: {name, logo, url}; only add confirmed partners. */
  partners: [],
  /* Add only verified, owner-approved public links. */
  socialLinks: [{label:'Instagram', url:'https://www.instagram.com/dcphantomrippers/'}],
  contactEmail: 'ashton@mavinrippers.com'
};
