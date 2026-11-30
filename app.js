(() => {
  'use strict';
  const data = window.RIPPERS;
  const main = document.getElementById('main');
  const nav = document.getElementById('main-nav');
  const menu = document.querySelector('.menu-toggle');
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl = (value) => {
    if (!value) return '';
    try { const url = new URL(value, location.href); return ['https:', 'http:'].includes(url.protocol) ? esc(url.href) : ''; } catch { return ''; }
  };
  const arrow = '';
  const calendarIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M7 2v6M17 2v6M3 10h18M7 14h3M14 14h3M7 17h3"/></svg>';
  const scoreIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 5h18v14H3zM12 5v14M7 2v3M17 2v3M6 10h3v4H6zM15 10h3v4h-3z"/></svg>';
  const shirtIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="m8 3-5 3-2 5 5 2v8h12v-8l5-2-2-5-5-3c0 4-8 4-8 0Z"/></svg>';
  const cta = (label, page, kind = '') => `<a class="btn ${kind}" href="#/${page}">${label}${arrow}</a>`;
  const poster = () => `<figure class="official-poster"><a href="${safeUrl(data.tournament.poster)}" target="_blank" rel="noopener noreferrer" aria-label="View the complete Rip City tournament flyer"><img src="${safeUrl(data.tournament.poster)}" alt="Rip City Roller Tournament flyer: March 27, 2027, Rockville Sportsplex, with team entry pricing and March 28 training details" width="1600" height="2071" loading="lazy"></a><figcaption>Rip City event flyer <a href="${safeUrl(data.tournament.poster)}" target="_blank" rel="noopener noreferrer">View full size</a></figcaption></figure>`;
  const dateLabel = () => data.tournament.dateLabel || 'Dates coming soon';
  const venueLabel = () => data.tournament.venue || 'Venue to be announced';
  const eventBar = () => `<div class="event-bar"><div><span class="field-label">The next chapter</span><div class="event-name"><span class="tiny-star" aria-hidden="true"></span> Rip City Tournament</div></div><div><span class="field-label">When</span><span class="field-value">${esc(dateLabel())}</span></div><div><span class="field-label">Where</span><span class="field-value">${esc(venueLabel())}</span></div><a class="text-link" href="#/rip-city">Explore Rip City ${arrow}</a></div>`;
  const renderHome = () => {
    const recent = [...data.games].filter(g => ['final','live'].includes(g.status)).sort((a,b) => new Date(b.date)-new Date(a.date)).slice(0,3);
    const fee=window.RippersRegistration.currentEntryFee();
    return `<section class="hero hero-real-photo" aria-labelledby="hero-title"><img class="hero-art" src="${safeUrl(data.heroImage)}" alt="Rippers player wearing the pink team jersey" width="1254" height="1254" fetchpriority="high"><div class="hero-stamp">MAVIN RIPPERS HOCKEY</div><div class="hero-content"><p class="eyebrow">Roller hockey. Relentless energy.</p><h1 id="hero-title">BUILT TO<span class="pink">RIP.</span></h1><p class="intro">Mavin Rippers. Rockville Sportsplex. March 27. Bring your team to the Rip City Roller Tournament.</p><div class="button-row">${cta('Register your team','home?section=team-registration','btn-primary')}${cta('Tournament details','rip-city')}</div></div></section>
    ${eventBar()}
    <section class="section feature-section">${poster()}<div class="feature-copy"><p class="eyebrow">March 27, 2027 · Rockville, MD</p><h2>WELCOME TO<br><span class="cyan">RIP CITY.</span></h2><p>Three divisions. Cash prizes for division winners. A full day of roller hockey, hosted by Mavin Rippers.</p><div class="home-entry-offer"><span class="field-label">${fee.early?'Early-bird team entry':'Team entry'}</span><strong>$${fee.amount}<span> / team</span></strong><p>${fee.early?'Register by February 1, 2027 for the $675 early-bird rate. Regular entry is $750 per team.':'Regular team entry is $750. Early-bird registration closed February 1, 2027.'}</p></div><div class="division-chips" aria-label="Tournament divisions">${data.tournament.divisions.map(d=>`<span>${esc(d)}</span>`).join('')}</div>${cta('Start your team entry','home?section=team-registration','btn-cyan')}</div></section>
    ${window.RippersRegistration.render()}
    ${trainingSection()}
    <div class="ticker" aria-hidden="true">ROLL IN <span class="ticker-separator"></span> RIP IT <span class="ticker-separator"></span> MAVIN RIPPERS <span class="ticker-separator"></span> ROLL IN <span class="ticker-separator"></span> RIP IT</div>
    <section class="section scores-section"><div class="section-header"><div><p class="eyebrow">From the rink</p><h2>THE SCOREBOARD.</h2></div><a class="text-link" href="#/scores">All scores</a></div>${recent.length ? `<div class="game-list">${recent.map(gameCard).join('')}</div>` : `<div class="empty-panel"><div class="empty-icon">${scoreIcon}</div><div><h3>THE FIRST WHISTLE IS COMING.</h3><p>Tournament matchups and results will appear here as they’re confirmed.</p></div><a class="text-link" href="#/schedule">Check the schedule</a></div>`}</section>
    ${renderUpdates()}<section class="section team-teaser"><div><p class="eyebrow">Meet your Rippers</p><h2>ONE TEAM.<br><span class="pink">ALL RIP.</span></h2><p>For the love of the game, the people beside us, and every shift ahead. This is Mavin Rippers roller hockey.</p><a class="text-link" href="#/team">Get to know the team</a></div><a class="home-team-photo" href="#/team"><img src="${safeUrl(data.banner)}" alt="Home of the Rippers, sponsored by Mavin Hockey" width="1983" height="793" loading="lazy"></a></section>`;
  };
  const pageHead = (eyebrow, heading, description) => `<div class="page-head"><p class="eyebrow">${eyebrow}</p><h1>${heading}</h1><p>${description}</p></div>`;
  const empty = (icon, heading, copy, linkLabel, page) => `<div class="large-empty" role="status"><div class="empty-icon">${icon}</div><h2>${heading}</h2><p>${copy}</p>${linkLabel ? cta(linkLabel,page) : ''}</div>`;
  let scoreFilter = 'all';
  let scheduleFilter = 'upcoming';
  let divisionFilter = 'all';
  let searchQuery = '';
  let eventFilter = 'all';
  let scoreView = 'results';
  const divisions = () => [...new Set(data.games.map(g=>g.division).filter(Boolean))].sort();
  const divisionSelect = () => `<label class="select-wrap">Division<select id="division-filter"><option value="all">All divisions</option>${divisions().map(d=>`<option value="${esc(d)}" ${divisionFilter===d?'selected':''}>${esc(d)}</option>`).join('')}</select></label>`;
  const gameMatches = game => (eventFilter==='all'||game.tournament===eventFilter) && (!searchQuery||[game.home,game.away,game.tournament,game.venue].some(v=>String(v||'').toLowerCase().includes(searchQuery.toLowerCase())));
  const gameSearch = () => `<div class="search-tools"><label class="search-field"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input type="search" id="game-search" placeholder="Find a team, tournament, or rink" value="${esc(searchQuery)}" aria-label="Search teams, tournaments, or rinks"></label><label class="select-wrap">Event<select id="event-filter"><option value="all">All events</option>${[...new Set(data.games.map(g=>g.tournament).filter(Boolean))].sort().map(e=>`<option value="${esc(e)}" ${eventFilter===e?'selected':''}>${esc(e)}</option>`).join('')}</select></label></div>`;
  const resultTabs = () => `<div class="result-tabs" aria-label="Scoreboard view"><button type="button" data-score-view="results" aria-pressed="${scoreView==='results'}">Game results <span></span></button><button type="button" data-score-view="records" aria-pressed="${scoreView==='records'}">Team records <span></span></button></div>`;
  function teamRecords() {
    const teams = new Map();
    data.games.filter(g=>g.status==='final' && (eventFilter==='all'||g.tournament===eventFilter) && (divisionFilter==='all'||g.division===divisionFilter)).forEach(g=>{
      if(!Number.isFinite(g.homeScore)||!Number.isFinite(g.awayScore)) return;
      [[g.home,g.homeScore,g.awayScore],[g.away,g.awayScore,g.homeScore]].forEach(([name,gf,ga])=>{
        const t=teams.get(name)||{name,gp:0,w:0,l:0,d:0,gf:0,ga:0};t.gp++;t.w+=Number(gf>ga);t.l+=Number(gf<ga);t.d+=Number(gf===ga);t.gf+=gf;t.ga+=ga;teams.set(name,t);
      });
    });
    const rows=[...teams.values()].filter(t=>t.name.toLowerCase().includes(searchQuery.toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name));
    return rows.length?`<div class="records-wrap"><table class="records-table"><caption>Team records from posted final games</caption><thead><tr><th scope="col">Team</th><th scope="col"><abbr title="Games played">GP</abbr></th><th scope="col"><abbr title="Wins">W</abbr></th><th scope="col"><abbr title="Losses">L</abbr></th><th scope="col"><abbr title="Draws">D</abbr></th><th scope="col"><abbr title="Goals for">GF</abbr></th><th scope="col"><abbr title="Goals against">GA</abbr></th><th scope="col"><abbr title="Goal difference">GD</abbr></th></tr></thead><tbody>${rows.map(t=>`<tr><th scope="row">${esc(t.name)}</th><td>${t.gp}</td><td class="cyan">${t.w}</td><td>${t.l}</td><td>${t.d}</td><td>${t.gf}</td><td>${t.ga}</td><td>${t.gf-t.ga>0?'+':''}${t.gf-t.ga}</td></tr>`).join('')}</tbody></table></div><p class="helper-note">Calculated from published final scores. Official standings, points, and tiebreakers will follow the confirmed tournament rules.</p>`:empty(scoreIcon,'EVERY TEAM STARTS HERE.','Team records will be calculated from posted final results. Official tournament standings will follow the announced rules.');
  }
  function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.valueOf()) ? 'Date to be announced' : new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(date);
  }
  function gameCard(game) {
    const score = n => n === null || n === undefined ? '—' : esc(n);
    return `<article class="game-card"${game.id?` id="game-${esc(game.id)}"`:''}><div><h3>${esc(game.tournament || 'Mavin Rippers')}</h3><div class="game-meta">${esc(formatDate(game.date))}${game.division ? ` · ${esc(game.division)}` : ''}${game.venue ? `<br>${esc(game.venue)}` : ''}</div></div><div class="game-teams"><div class="game-team"><span>${esc(game.home)}</span><span class="game-score">${score(game.homeScore)}</span></div><div class="game-team"><span>${esc(game.away)}</span><span class="game-score">${score(game.awayScore)}</span></div></div><div class="game-actions"><span class="game-status">${esc(game.status)}</span>${game.id?`<button type="button" class="share-game" data-share-game="${esc(game.id)}" aria-label="Copy link to ${esc(game.home)} versus ${esc(game.away)}">Copy game link </button>`:''}</div></article>`;
  }
  const renderScores = () => {
    const games = data.games.filter(g=>['final','live'].includes(g.status) && (scoreFilter === 'all' || g.status === scoreFilter) && (divisionFilter==='all'||g.division===divisionFilter) && gameMatches(g)).sort((a,b)=>new Date(b.date)-new Date(a.date));
    return `${pageHead('Every shift. Every result.','THE <span class="cyan">SCORES.</span>','The place for Mavin Rippers results and the Rip City Tournament scoreboard.')}<section class="page-content" aria-label="Scoreboard">${resultTabs()}${gameSearch()}<div class="toolbar"><div class="segmented" aria-label="Filter scores" ${scoreView==='records'?'hidden':''}>${[['all','All scores'],['live','Live'],['final','Final']].map(([key,label])=>`<button type="button" data-score-filter="${key}" aria-pressed="${scoreFilter===key}">${label}</button>`).join('')}</div>${divisionSelect()}</div>${scoreView==='records'?teamRecords():games.length ? `<p class="results-count" role="status">${games.length} ${games.length===1?'game':'games'} found</p><div class="game-list">${games.map(gameCard).join('')}</div>` : empty(scoreIcon,scoreFilter==='live'?'NO GAMES LIVE RIGHT NOW.':data.games.length?'NO RESULTS FOR THIS FILTER.':'THE SCOREBOARD IS WARMING UP.',scoreFilter==='live'?'Check the schedule for the next puck drop.':data.games.length?'Try another status or division to see more results.':'Official scores will appear here when games begin. Check back for team results and Rip City Tournament action.','View schedule','schedule')}<p class="helper-note">Official results will appear here as games are confirmed.</p></section>`;
  };
  const renderSchedule = () => {
    const games = data.games.filter(g=>(scheduleFilter==='all'||(scheduleFilter==='upcoming'?g.status!=='final':g.status==='final'))&&(divisionFilter==='all'||g.division===divisionFilter) && gameMatches(g)).sort((a,b)=>scheduleFilter==='past'?new Date(b.date)-new Date(a.date):new Date(a.date)-new Date(b.date));
    return `${pageHead('Know the next puck drop.','THE <span class="pink">SCHEDULE.</span>','Team games and Rip City Tournament matchups, all in one place.')}<section class="page-content" aria-label="Game schedule">${gameSearch()}<div class="toolbar"><div class="segmented" aria-label="Filter schedule">${[['upcoming','Upcoming'],['past','Past games'],['all','All games']].map(([key,label])=>`<button type="button" data-schedule-filter="${key}" aria-pressed="${scheduleFilter===key}">${label}</button>`).join('')}</div>${divisionSelect()}</div>${games.length?`<div class="game-list">${games.map(gameCard).join('')}</div>`:empty(calendarIcon,data.games.length?'NO GAMES FOR THIS FILTER.':'NEXT UP: DETAILS COMING SOON.',data.games.length?'Choose another filter to explore the schedule.':'Tournament day is March 27, 2027 at Rockville Sportsplex. Game times and matchups will appear here when confirmed.','Explore Rip City','rip-city')}</section>`;
  };
  const renderRipCity = () => {
    const t = data.tournament;
    return `<nav class="tournament-nav" aria-label="Tournament sections"><a href="#/rip-city?section=overview">Overview</a><a href="#/home?section=team-registration">Team registration</a><a href="#/schedule">Schedule & results</a><a href="#/rip-city?section=training">March 28 training</a><a href="#/rip-city?section=venue">The venue</a><a href="#/rip-city?section=tournament-faq">FAQs</a></nav><section class="rip-hero" id="overview"><div><p class="eyebrow">Mavin Rippers presents</p><h1>RIP<span class="cyan">CITY.</span></h1><span class="status-tag">MARCH 27, 2027 · ROCKVILLE, MD</span><p>Roll into Rockville Sportsplex for a day of tournament hockey. Three divisions, cash prizes for division winners, and Rippers energy from the first whistle.</p><div class="button-row">${cta('Register your team','home?section=team-registration','btn-primary')}<button class="btn" id="add-calendar" type="button">Add tournament to calendar</button></div></div>${poster()}</section><section class="page-content" id="tournament-details" aria-label="Tournament information"><div class="event-details"><div><span class="field-label">Tournament day</span><strong>${esc(t.dateLabel)}</strong></div><div><span class="field-label">The rink</span><strong>${esc(t.venue)}</strong><p class="inline-status">${esc(t.location)}</p></div><div><span class="field-label">Standard team entry</span><strong>${esc(t.entryFee)}</strong><p class="inline-status">$675 early-bird entry by February 1</p></div></div>${tournamentEssentials()}<section class="tournament-prizes"><div><p class="eyebrow">Something to play for</p><h2>PLAY FOR<br><span class="pink">THE PRIZE.</span></h2></div><div><p>${esc(t.prizes)}</p><span class="field-label">Featured on the event flyer</span><div class="supporter-list">${t.supporters.map(name=>`<span>${esc(name)}</span>`).join('')}</div></div></section>${trainingSection(false)}<div class="rip-body"><div><p class="eyebrow">Your tournament hub</p><h2>ALL ROADS LEAD<br>TO <span class="pink">RIP CITY.</span></h2><p>Find the flyer, team registration, venue, and training information here. Matchups and puck-drop times will be posted as they are confirmed.</p><ul class="event-feature-list"><li>18U-Club, Bronze-Silver, and Gold divisions</li><li>$675 early-bird entry by February 1, 2027</li><li>$750 regular entry per team</li><li>March 28 open training with John Schiavo</li></ul><div class="button-row">${cta('Tournament schedule','schedule')}${cta('Scoreboard','scores')}</div></div><div id="tournament-faq"><p class="eyebrow">Before you roll in</p><h2>GOOD TO KNOW.</h2><details open><summary>When and where is Rip City?</summary><p>The tournament is March 27, 2027 at Rockville Sportsplex in Rockville, Maryland. Individual game times will be shared in the Schedule tab.</p></details><details><summary>How much is team registration?</summary><p>Early-bird entry is $675 per team for registration by February 1, 2027. Regular entry is $750 per team. The homepage form does not collect payment.</p></details><details><summary>How do I register my team?</summary><p><a class="cyan" href="#/home?section=team-registration">Complete the team registration form</a> on the homepage. ${window.RippersRegistration.isReady()?'Review your team information before submitting.':'The form is available to preview; online submissions open soon.'}</p></details><details><summary>Which divisions are listed?</summary><p>The flyer lists three divisions: 18U-Club, Bronze-Silver, and Gold. If you are unsure which fits your team, choose “Not sure” on the form so the organizers can advise.</p></details><details><summary>What is the March 28 training session?</summary><p>Open training with John Schiavo takes place March 28, 2027. It costs $50 per person and has limited spots. Training is separate from team tournament registration; indicating interest on the team form does not reserve a training spot.</p></details><details><summary>Where can I find rules and game times?</summary><p>${safeUrl(t.rulesUrl)?`<a class="cyan" href="${safeUrl(t.rulesUrl)}" target="_blank" rel="noopener noreferrer">Read the official tournament rules.</a>`:'The competition format, roster requirements, game guarantee, and official rules will be posted when confirmed.'} Visit <a class="cyan" href="#/schedule">Schedule</a> for matchups and puck-drop times, and <a class="cyan" href="#/scores">Scores</a> for published results.</p></details></div></div>${tournamentDownloads()}${contact()}</section>`;
  };
  const contact = () => data.contactEmail ? `<p class="contact-line">Questions for the team? <a href="mailto:${esc(data.contactEmail)}">${esc(data.contactEmail)}</a></p>` : '';
  const renderTeam = () => `${pageHead('This is Mavin Rippers.','ONE TEAM. <span class="cyan">ALL RIP.</span>','A love for roller hockey. A team to stand behind. A next chapter to build together.')}<section class="page-content" aria-label="About the team"><a class="team-brand-banner" href="${safeUrl(data.banner)}" target="_blank" rel="noopener noreferrer"><img src="${safeUrl(data.banner)}" alt="Home of the Rippers, sponsored by Mavin Hockey" width="1983" height="793" loading="lazy"></a><div class="team-intro"><div class="team-photo"><img src="${safeUrl(data.heroImage)}" alt="Rippers player wearing a pink jersey" width="1254" height="1254" loading="lazy"></div><div><p class="eyebrow">The Rippers way</p><h2>BRING THE ENERGY.<br>BACK YOUR TEAM.</h2><p>Welcome to the home of Mavin Rippers roller hockey. Follow the team, catch the scores, and find out what’s next on the schedule.</p><p>We’re building the next chapter with the Rip City Tournament. You’ll find every announcement right here.</p>${cta('Explore Rip City','rip-city','btn-primary')}</div></div><div class="section-header"><div><p class="eyebrow">The people behind the jersey</p><h2>YOUR RIPPERS.</h2></div></div>${data.roster.length?`<div class="roster-grid">${data.roster.map(player=>`<article class="player">${safeUrl(player.photo)?`<img src="${safeUrl(player.photo)}" alt="${esc(player.name)}" loading="lazy">`:`<span class="player-number">${player.number!==null&&player.number!==undefined?'#'+esc(player.number):'MR'}</span>`}<h3>${esc(player.name)}</h3><p>${esc(player.position)}</p></article>`).join('')}</div>`:empty(shirtIcon,'MEET THE SQUAD. SOON.','The player roster will be added when confirmed. Explore the team’s photography and artwork below.')} ${gallerySection()}${partnerSection()}${contact()}${data.socialLinks.filter(s=>safeUrl(s.url)).length?`<div class="contact-line">Follow the team: ${data.socialLinks.filter(s=>safeUrl(s.url)).map(s=>`<a href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} </a>`).join(' · ')}</div>`:''}</section>`;
  function renderUpdates() {
    const updates = [...data.updates].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3);
    return `<section class="section updates-section"><div class="section-header"><div><p class="eyebrow">The latest chapter</p><h2>RIPPERS <span class="cyan">DISPATCH.</span></h2></div></div>${updates.length?`<div class="updates-grid">${updates.map(update=>`<article class="update-card"><div class="update-meta"><span>${esc(update.category||'Team update')}</span><time>${esc(update.date||'')}</time></div><h3>${esc(update.title)}</h3><p>${esc(update.excerpt)}</p>${safeUrl(update.url)?`<a class="text-link" href="${safeUrl(update.url)}"${update.url.startsWith('#/')?'':' target="_blank" rel="noopener noreferrer"'}>Read the update ${arrow}</a>`:''}</article>`).join('')}</div>`:`<div class="dispatch-empty"><span class="dispatch-number" aria-hidden="true">01</span><div><span class="field-label">The next announcement</span><h3>RIP CITY. MARCH 2027.</h3><p>Tournament dates, registration details, and news from the team. This is where it all drops.</p></div><a class="text-link" href="#/rip-city">Visit the tournament hub ${arrow}</a></div>`}</section>`;
  }
  function tournamentEssentials() {
    const t=data.tournament;
    const fee=window.RippersRegistration.currentEntryFee();
    return `<div class="tournament-section-heading" id="registration"><p class="eyebrow">Your spot in Rip City</p><h2>READY TO <span class="pink">ROLL?</span></h2></div><div class="registration-grid"><div class="registration-panel"><span class="status-tag">${fee.early?'EARLY-BIRD TEAM ENTRY':'REGULAR TEAM ENTRY'}</span><h3>BRING YOUR TEAM.</h3><p>Make March 27 a hockey day. Start with your team’s details and the best contact for your entry.</p><div class="registration-facts"><div><span class="field-label">Early-bird entry</span><strong>$675 per team</strong><span class="inline-status">By February 1, 2027</span></div><div><span class="field-label">Regular entry</span><strong>$750 per team</strong></div></div>${cta('Team registration form','home?section=team-registration','btn-primary')}</div><div class="tournament-format"><p class="eyebrow">The competition</p><h3>FIND YOUR DIVISION.</h3><div class="division-chips">${t.divisions.map(d=>`<span>${esc(d)}</span>`).join('')}</div><dl><div><dt>Tournament format</dt><dd>${esc(t.formatLabel||'Details to be announced')}</dd></div><div><dt>Game guarantee</dt><dd>${esc(t.gameGuarantee||'Details to be announced')}</dd></div><div><dt>Official rules</dt><dd>${safeUrl(t.rulesUrl)?`<a class="cyan" href="${safeUrl(t.rulesUrl)}" target="_blank" rel="noopener noreferrer">View rules</a>`:'To be published'}</dd></div></dl></div></div><div class="venue-panel" id="venue"><div><p class="eyebrow">The home of Rip City</p><h3>${esc(t.venue)}</h3><p>${esc(t.location)}. Tournament day: March 27, 2027.</p><a class="text-link" href="${safeUrl(t.mapUrl)}" target="_blank" rel="noopener noreferrer">Find the Sportsplex on the map</a></div><div class="rink-diagram" role="img" aria-label="Roller hockey rink illustration"><div class="rink-center"></div><span class="rink-line"></span><span class="rink-circle rink-circle-left"></span><span class="rink-circle rink-circle-right"></span><span class="rink-goal rink-goal-left"></span><span class="rink-goal rink-goal-right"></span></div></div>`;
  }
  function trainingSection(standalone=true) {
    const c=data.tournament.clinic;
    return `<section class="${standalone?'section ':''}training-section" id="training" aria-labelledby="training-title"><div class="training-card"><div class="training-date" aria-hidden="true"><span>MAR</span><strong>28</strong><span>2027</span></div><div class="training-copy"><p class="eyebrow">Keep the weekend rolling</p><h2 id="training-title">TRAIN WITH<br><span class="cyan">JOHN SCHIAVO.</span></h2><p>Open training · ${esc(c.dateLabel)} · ${esc(c.price)}.</p><p class="training-note">${esc(c.note)}</p></div><a class="btn" href="#/home?section=team-registration">Ask about training with your entry</a></div></section>`;
  }
  function tournamentDownloads() {
    const downloads=data.tournament.downloads.filter(d=>safeUrl(d.url));
    return downloads.length?`<section class="download-section"><p class="eyebrow">The details, on hand</p><h2>TOURNAMENT RESOURCES.</h2><div class="download-list">${downloads.map(d=>`<a href="${safeUrl(d.url)}" class="download-link" target="_blank" rel="noopener noreferrer"><span>${esc(d.title)}</span><span>${esc(d.type||'Document')} ${arrow}</span></a>`).join('')}</div></section>`:'';
  }
  function gallerySection() {
    return `<section class="gallery-section"><div class="section-header"><div><p class="eyebrow">Inside the Rippers</p><h2>LIFE AT <span class="pink">RINK LEVEL.</span></h2></div></div>${data.gallery.length?`<div class="gallery-grid">${data.gallery.map((photo,index)=>safeUrl(photo.src)?`<button type="button" class="gallery-photo" data-photo="${index}" aria-label="View photo: ${esc(photo.alt)}"><img src="${safeUrl(photo.src)}" alt="${esc(photo.alt)}" loading="lazy"><span>${esc(photo.caption||'View photo')} ${arrow}</span></button>`:'').join('')}</div>`:'<div class="gallery-placeholder"><div class="gallery-graphic" aria-hidden="true"><span>RINK<br>LEVEL.</span></div><div><span class="field-label">The team, in focus</span><h3>REAL MOMENTS.<br>RIPPERS ENERGY.</h3><p>Team photography, game-day moments, and behind-the-scenes stories are coming to this space.</p></div></div>'}</section>`;
  }
  function partnerSection() {
    return data.partners.length?`<section class="partners-section"><p class="eyebrow">In our corner</p><h2>RIPPERS PARTNERS.</h2><div class="partner-grid">${data.partners.map(p=>{const inner=`${safeUrl(p.logo)?`<img src="${safeUrl(p.logo)}" alt="${esc(p.name)}" loading="lazy">`:`<strong>${esc(p.name)}</strong>`}`;return safeUrl(p.url)?`<a href="${safeUrl(p.url)}" target="_blank" rel="noopener noreferrer">${inner}</a>`:`<div>${inner}</div>`;}).join('')}</div></section>`:'';
  }
  const pages = {home:renderHome,scores:renderScores,schedule:renderSchedule,team:renderTeam,'rip-city':renderRipCity};
  let currentPage = '';
  function render(isRouteChange = false) {
    const requested = location.hash.replace(/^#\/?/,'').split(/[?#]/)[0];
    const query = new URLSearchParams(location.hash.split('?')[1] || '');
    if (isRouteChange && query.has('game')) { scoreFilter='all';scheduleFilter='all';divisionFilter='all';eventFilter='all';searchQuery='';scoreView='results'; }
    const page = pages[requested] ? requested : (requested === 'tournament-details' ? 'rip-city' : currentPage || 'home');
    const changed = page !== currentPage;
    currentPage = page;
    main.innerHTML = `<div class="${changed?'page-enter':''}">${pages[page]()}</div>`;
    document.title = `${({home:'Roller Hockey',scores:'Scores',schedule:'Schedule',team:'The Team','rip-city':'Rip City Tournament'})[page]} | Mavin Rippers`;
    nav.querySelectorAll('[data-page]').forEach(a=>a.dataset.page===page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    nav.classList.remove('is-open'); menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');
    bindFilters();
    bindEnhanced();
    window.RippersRegistration.bind();
    document.getElementById('add-calendar')?.addEventListener('click',downloadCalendar);
    if (query.has('section')) document.getElementById(query.get('section'))?.scrollIntoView();
    else if (query.has('game')) { const card=document.getElementById('game-'+query.get('game')); if(card){card.scrollIntoView({block:'center'});card.classList.add('game-highlight');} }
    else if (requested === 'tournament-details') document.getElementById('tournament-details')?.scrollIntoView();
    else if (requested === 'main') main.scrollIntoView();
    else if (isRouteChange && changed) { window.scrollTo({top:0,behavior:'instant'}); main.focus({preventScroll:true}); }
  }
  function bindFilters() {
    main.querySelectorAll('[data-score-filter]').forEach(button=>button.addEventListener('click',()=>{scoreFilter=button.dataset.scoreFilter;render();main.querySelector(`[data-score-filter="${scoreFilter}"]`)?.focus();}));
    main.querySelectorAll('[data-schedule-filter]').forEach(button=>button.addEventListener('click',()=>{scheduleFilter=button.dataset.scheduleFilter;render();main.querySelector(`[data-schedule-filter="${scheduleFilter}"]`)?.focus();}));
    document.getElementById('division-filter')?.addEventListener('change',event=>{divisionFilter=event.target.value;render();document.getElementById('division-filter')?.focus();});
  }
  function bindEnhanced() {
    main.querySelectorAll('[data-score-view]').forEach(button=>button.addEventListener('click',()=>{scoreView=button.dataset.scoreView;render();main.querySelector(`[data-score-view="${scoreView}"]`)?.focus();}));
    document.getElementById('event-filter')?.addEventListener('change',event=>{eventFilter=event.target.value;render();document.getElementById('event-filter')?.focus();});
    document.getElementById('game-search')?.addEventListener('input',event=>{searchQuery=event.target.value;const cursor=event.target.selectionStart;render();const input=document.getElementById('game-search');input?.focus();try{input?.setSelectionRange(cursor,cursor);}catch{}});
    main.querySelectorAll('[data-share-game]').forEach(button=>button.addEventListener('click',async()=>{
      const game=data.games.find(g=>String(g.id)===button.dataset.shareGame);if(!game)return;
      const url=new URL(location.href);url.hash=`/${game.status==='scheduled'?'schedule':'scores'}?game=${encodeURIComponent(game.id)}`;
      try { await navigator.clipboard.writeText(url.href);button.textContent='Link copied';button.setAttribute('aria-label','Game link copied'); } catch {button.textContent='Copy from the address bar';location.hash=url.hash;}
    }));
    main.querySelectorAll('[data-photo]').forEach(button=>button.addEventListener('click',()=>{
      const photo=data.gallery[Number(button.dataset.photo)];if(!photo||!safeUrl(photo.src))return;
      const viewer=document.getElementById('photo-viewer');document.getElementById('photo-full').src=photo.src;document.getElementById('photo-full').alt=photo.alt||'';document.getElementById('photo-caption').textContent=photo.caption||photo.alt||'Team photo';document.getElementById('photo-credit').textContent=photo.credit||'';viewer.showModal();
    }));
  }
  function downloadCalendar() {
    const t=data.tournament;
    const start = new Date(t.allDay ? t.startDate+'T00:00:00Z' : t.startDate);
    if(Number.isNaN(start.valueOf())) return;
    const end = t.endDate ? new Date(t.allDay ? t.endDate+'T00:00:00Z' : t.endDate) : new Date(start.valueOf()+(t.allDay?24:2)*60*60*1000);
    if(Number.isNaN(end.valueOf()) || end <= start) return;
    const icsDate=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const icsText=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
    const calendarStart=t.allDay?'DTSTART;VALUE=DATE:'+t.startDate.replace(/-/g,''):'DTSTART:'+icsDate(start);
    const calendarEnd=t.allDay?'DTEND;VALUE=DATE:'+end.toISOString().slice(0,10).replace(/-/g,''):'DTEND:'+icsDate(end);
    const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mavin Rippers//Rip City//EN','BEGIN:VEVENT','UID:rip-city-'+icsDate(start)+'@mavin-rippers','DTSTAMP:'+icsDate(new Date()),calendarStart,calendarEnd,'SUMMARY:'+icsText(t.name),'LOCATION:'+icsText([t.venue,t.location].filter(Boolean).join(', ')),'END:VEVENT','END:VCALENDAR'].join('\r\n')+'\r\n';
    const url=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='rip-city-tournament.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.classList.toggle('is-open',open);});
  const photoViewer=document.getElementById('photo-viewer');
  document.querySelector('.photo-close').addEventListener('click',()=>photoViewer.close());
  photoViewer.addEventListener('click',event=>{if(event.target===photoViewer)photoViewer.close();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');menu.focus();}});
  window.addEventListener('hashchange',()=>render(true));
  document.addEventListener('click',event=>{
    const link=event.target.closest?.('a[href^="#/"]');
    if(!link||link.getAttribute('href')!==location.hash)return;
    event.preventDefault();
    const section=new URLSearchParams(location.hash.split('?')[1]||'').get('section');
    if(section)document.getElementById(section)?.scrollIntoView({behavior:'smooth'});
    else window.scrollTo({top:0,behavior:'smooth'});
    nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');
  });
  document.getElementById('year').textContent=new Date().getFullYear();
  render();
})();
