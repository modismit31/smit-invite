/* Smit & Amrita invitation, version 5.3 (17 Dec 2026)
   config.js = all text, settings, painted-image links and video clips. Edit here; app.js does not need editing.
   5.3: links haveli-final and 11 pastel images (pastel hastmelap and final not made yet).
   5.2: fixed "0 / 13 images found" and added video clips: upload haveli-<page>.mp4 or pastel-<page>.mp4
        next to index.html and it plays by itself. */
const CONFIG = {
  scriptUrl: '',        // Google Apps Script web app URL (ends with /exec). Empty = preview mode with sample guests.
  whatsapp: '',         // WhatsApp number with country code, digits only
  music: 'music.mp3',   // song file uploaded next to index.html. '' = no music
  review: true,         // true = show the look switcher (1/2/3). Set false when final.
  option: 1,            // 1 animated line art | 2 Gujarati Haveli (painted) | 3 Pastel Floral (painted)
  imgFolder: 'img',     // fallback location for images not listed in PIC_IDS below
  videos: true,         // true = play <look>-<page>.mp4 clips found next to index.html (looks 2 and 3 only)
  flowers: 'mix',       // rose | marigold | mix
  rsvpOpen: true,
  firstEvent: { 1: '2027-01-27T16:00:00+05:30', 2: '2027-01-28T08:00:00+05:30' }
};

/* Painted images for looks 2 and 3, loaded straight from Google Drive (the folder must be shared "Anyone with the link").
   Page names: cover bless couple date sanji mandap mameru pithi bhojan raas jaan hastmelap final */
const PIC_PREFIX = { 2: 'haveli', 3: 'pastel' };
const PIC_PAGES = ['cover','bless','couple','date','sanji','mandap','mameru','pithi','bhojan','raas','jaan','hastmelap','final'];
const PIC_IDS = {
  2: { // Gujarati Haveli: all 13
    cover:     '1Vh10bLyhzo4RR-FdwdPP5-x2zr2RljqL',
    bless:     '1G5bAY4GCcTLyAHLPpWZ09kFKMfRx0hPZ',
    couple:    '1YM7jcQKSzJZw6TJBPQ8fha_xsldjVfRY',
    date:      '1K2XyaoMrzBHmOfaJRFNMgyx2xxISkAm3',
    sanji:     '1H1FKOdu4X8QibrlUMSQ0cknZDo0a7EF9',
    mandap:    '1kirDt5ElAHFMNgl7nCu4pgHiL5k4JDAx',
    mameru:    '1SNHuJfb8LQ9WpAngZ-8bjKi4C1UdGpAD',
    pithi:     '1nKVJs8_txgiN_hh6uH_fhN5SKJQbiJmC',
    bhojan:    '1Ht_qYAX4quCbE_ZaaWsBVny_z6TtxwCJ',
    raas:      '1Qkf4GNjoK8uaAMGjPQ_zpY3PqbKa2d9r',
    jaan:      '1u4-V6iIEQI_bl3-zKlFvMEW0GNJK1ana',
    hastmelap: '1seEf6Y4sH5RIkmO8kRf_ANG4YT4pfkEb',
    final:     '1FXQ3n3vjak_tETtm6Yh_e8bvjbA7Tuim'
  },
  3: { // Pastel Floral: 11 of 13
    cover:     '14ypM1k0OPiJfzM_BftWyCp3G2OGk65jk',
    bless:     '163O5kdlWwgf6ZV7Oqg-TlUb1JkBL95n0',
    couple:    '1h-wvqBKDA-STHE10-K5ncSUePR0nqbf3',
    date:      '1kagKWymZI5C1VfF37n2wx67W-JnfCJHJ',
    sanji:     '1cyWZE8FTB--tmM0clFQW8ujCIGLoq6_Z',
    mandap:    '1GccRgCzFiF1JkBnFWgl2CDFpOSpnR1Pz',
    mameru:    '1DCAqoyWsujzw5NlZ_-nElCka0mRGOUV4',
    pithi:     '1i7hiwmKU6lkRs0upAy3PvZfRfHqFDIjp',
    bhojan:    '1xsWaDIKVucoCWpr3jaj-p9t4vAAtMOHc',
    raas:      '1G5sZyUs5JFikd4HrycWwCv36bPXsysLH',
    jaan:      '1BazPys1-N4J6qem1tebKUfRPbux8lMro'
    // hastmelap, final: not yet made
  }
};

const COUPLE = {
  first: { en: ['Smit', 'Amrita'], gu: ['સ્મિત', 'અમ્રિતા'] },
  dates: { 1: { en: '27 · 28 · 29 January 2027', gu: '27 · 28 · 29 જાન્યુઆરી 2027' },
           2: { en: 'Thursday, 28 January 2027', gu: 'ગુરુવાર, 28 જાન્યુઆરી 2027' } },
  places:{ 1: { en: 'Junagadh · Rajkot', gu: 'જૂનાગઢ · રાજકોટ' }, 2: { en: 'Junagadh', gu: 'જૂનાગઢ' } },
  /* Family lines. "pre" is shown above the name, "post" below it. */
  smit:  { en: { pre: [], post: ['Son of Ritaben & Kalpeshbhai Modi', 'Brother of Janvi'] },
           gu: { pre: ['રીટાબેન તથા કલ્પેશભાઈ મોદીના સુપુત્ર'], post: ['જાનવીનો ભાઈ'] } },
  amrita:{ en: { pre: [], post: ['Daughter of Bhartiben & Shaileshbhai Kothari'] },
           gu: { pre: ['ભારતીબેન તથા શૈલેષભાઈ કોઠારીની સુપુત્રી'], post: [] } },
  memory:{ en: 'In loving memory of Late Pushpaben & Late Shashikant Modi', gu: 'સ્વ. પુષ્પાબેન તથા સ્વ. શશિકાંતભાઈ મોદીની પુણ્ય સ્મૃતિમાં' }
};
const SHLOKA = {
  en: 'चत्तारि मंगलं – अरिहंता मंगलं, सिद्धा मंगलं, साहू मंगलं, केवलिपन्नत्तो धम्मो मंगलं ॥',
  gu: 'ચત્તારિ મંગલં – અરિહંતા મંગલં, સિદ્ધા મંગલં, સાહૂ મંગલં, કેવલિપન્નત્તો ધમ્મો મંગલં ॥'
};
const DAYS = {
  27: { en: 'Wednesday, 27 January', gu: 'બુધવાર, 27 જાન્યુઆરી', short: { en: '27 Jan', gu: '27 જાન્યુ.' }, wd: { en: 'Wednesday', gu: 'બુધવાર' } },
  28: { en: 'Thursday, 28 January', gu: 'ગુરુવાર, 28 જાન્યુઆરી', short: { en: '28 Jan', gu: '28 જાન્યુ.' }, wd: { en: 'Thursday', gu: 'ગુરુવાર' } },
  29: { en: 'Friday, 29 January', gu: 'શુક્રવાર, 29 જાન્યુઆરી', short: { en: '29 Jan', gu: '29 જાન્યુ.' }, wd: { en: 'Friday', gu: 'શુક્રવાર' } }
};
const CITIES = { en: ['Junagadh', 'Rajkot'], gu: ['જૂનાગઢ', 'રાજકોટ'] };
const VENUES = {
  home:    { private: true },
  shreeji: { name: { en: 'Shreeji Farm & Party Plot', gu: 'શ્રીજી ફાર્મ & પાર્ટી પ્લોટ' }, addr: { en: 'Near Zanzarda Cross Road, Junagadh', gu: 'ઝાંઝરડા ક્રોસ રોડ પાસે, જૂનાગઢ' },
             map: 'https://www.google.com/maps/search/?api=1&query=21.530854,70.434161&query_place_id=ChIJPUqr4QACWDkRgoUaeeSQJkA' },
  hall:    { name: { en: 'Navnirmit Hall, Santosh Park', gu: 'નવનિર્મિત હોલ, સંતોષ પાર્ક' }, addr: { en: 'Santosh Park, Rajkot', gu: 'સંતોષ પાર્ક, રાજકોટ' },
             map: 'https://www.google.com/maps/search/?api=1&query=22.3062666,70.7628543&query_place_id=ChIJCdYoJgDJWTkRdSr0rKkiaA4' }
};
const EVENTS = [
  { key:'sanji', day:27, time:'16:00', dur:180, venue:'home', types:[1], t:{en:'4:00 PM', gu:'સાંજે 4:00'},
    en:{name:'Sanji', gloss:'An evening of traditional wedding songs with family'}, gu:{name:'સાંજી', gloss:'પરિવાર સાથે લગ્નગીતોની સાંજ'} },
  { key:'mandap', day:28, time:'08:00', dur:90, venue:'shreeji', types:[1,2], t:{en:'8:00 AM', gu:'સવારે 8:00'},
    en:{name:'Mandap Ropan', gloss:'Raising the mandap, the auspicious start of the rituals'}, gu:{name:'મંડપ રોપણ', gloss:'મંડપ રોપણ સાથે લગ્ન વિધિઓની શુભ શરૂઆત'} },
  { key:'mameru', day:28, time:'10:00', dur:90, venue:'shreeji', types:[1,2], t:{en:'10:00 AM', gu:'સવારે 10:00'},
    en:{name:'Mameru', gloss:'Gifts and blessings from the maternal family'}, gu:{name:'મામેરું', gloss:'મોસાળ પક્ષ તરફથી ભેટ અને આશીર્વાદ'} },
  { key:'pithi', day:28, time:'15:00', dur:120, venue:'shreeji', types:[1,2], t:{en:'3:00 PM', gu:'બપોરે 3:00'},
    en:{name:'Haldi', gloss:'The turmeric ceremony, with songs and laughter'}, gu:{name:'પીઠી', gloss:'ગીતો અને આનંદ સાથે પીઠીની વિધિ'} },
  { key:'bhojan', day:28, time:'19:00', dur:90, venue:'shreeji', types:[1,2], t:{en:'7:00 PM', gu:'સાંજે 7:00'},
    en:{name:'Bhojan Samarambh', gloss:'The wedding dinner'}, gu:{name:'ભોજન સમારંભ', gloss:'લગ્ન ભોજન'} },
  { key:'raas', day:28, time:'20:30', dur:180, venue:'shreeji', types:[1,2], t:{en:'8:30 PM', gu:'રાત્રે 8:30'},
    en:{name:'Sangeet', gloss:'A night of music, garba and dandiya'}, gu:{name:'દાંડિયા રાસ', gloss:'દાંડિયા અને ગરબાની રાત'} },
  { key:'jaan', day:29, time:'04:30', dur:60, venue:'shreeji', types:[1], t:{en:'4:30 AM', gu:'વહેલી સવારે 4:30'},
    en:{name:'Jaan Prasthan', gloss:'The wedding party leaves for Rajkot'}, gu:{name:'જાન પ્રસ્થાન', gloss:'જાન રાજકોટ જવા રવાના'} },
  { key:'hastmelap', day:29, time:'10:30', dur:120, venue:'hall', types:[1], t:{en:'10:30 AM', gu:'સવારે 10:30'},
    en:{name:'Hast Melap', gloss:'The joining of hands, the wedding ceremony'}, gu:{name:'હસ્તમેળાપ', gloss:'લગ્ન વિધિ, હસ્તમેળાપ'} }
];
const UI = {
  en: { jj:'Jai Jinendra', dear:'Dear', dearGuest:'Dear Guest', forYou:'For you',
    cardInv:'With great joy, you and your family are warmly invited to the wedding celebrations of',
    pullRib:'Pull the ribbon →', tapOpen:'Tap to open', pullScroll:'Pull down to unroll ↓',
    blessLine:'With the blessings of our gurus and elders', weddingOf:'The wedding of', saveDate:'Save the date', month:'January 2027',
    wd1:'Wednesday · Thursday · Friday', swipe:'Swipe up', skip:'Skip ↓',
    closeLine:'Your presence will make our celebration complete.', replyBelow:'Reply to the invitation',
    glance:'At a glance', cdD:'Days', cdH:'Hours', cdM:'Min', cdS:'Sec', cdNote:'until the celebrations begin', cdOn:'The celebrations have begun',
    directions:'Directions', cal:'Add to calendar', privVenue:'Venue details are shared privately',
    rsvp:'RSVP', name:'Name', will:'Will you attend?', yes:'Yes, we will be there', no:'Regretfully, we cannot make it',
    which:'Events you will attend', many:'How many will attend?', upTo:'Up to {n} including you', person:'{n} person', people:'{n} people',
    phone:'Mobile number (optional)', msg:'Message (optional)', send:'Send reply', sending:'Sending…',
    thanks:'Thank you', savedYes:'Your reply is saved. We look forward to seeing you.', savedNo:'Your reply is saved. You will be missed.',
    edit:'Change my reply', errSend:'We could not save your reply. Please check your connection and try again, or message us on WhatsApp.',
    pickEv:'Please choose at least one event.', publicNote:'To reply, please use your personal invitation link, or message us on WhatsApp.',
    badLink:'This link was not recognised. Please use the link sent to you, or message us on WhatsApp.', closed:'Replies are now closed. Please message us on WhatsApp.',
    askWa:'Message us on WhatsApp', closeSig:'Smit & Amrita', closeJJ:'Jai Jinendra', foot:'Smit & Amrita · January 2027' },
  gu: { jj:'જય જિનેન્દ્ર', dear:'આદરણીય', dearGuest:'આદરણીય મહેમાન', forYou:'આપના માટે',
    cardInv:'શુભ લગ્નોત્સવમાં પધારવા આપને સહપરિવાર સ્નેહભર્યું આમંત્રણ',
    pullRib:'રિબન જમણી તરફ ખેંચો →', tapOpen:'ખોલવા ટેપ કરો', pullScroll:'ખોલવા નીચે ખેંચો ↓',
    blessLine:'ગુરુજનો અને વડીલોના આશીર્વાદ સાથે', weddingOf:'શુભ લગ્નોત્સવ', saveDate:'શુભ અવસરની તારીખ', month:'જાન્યુઆરી 2027',
    wd1:'બુધવાર · ગુરુવાર · શુક્રવાર', swipe:'ઉપર સ્વાઇપ કરો', skip:'વિગતો ↓',
    closeLine:'આપની ઉપસ્થિતિથી અમારો પ્રસંગ પૂર્ણ થશે.', replyBelow:'આમંત્રણનો જવાબ આપો',
    glance:'એક નજરે', cdD:'દિવસ', cdH:'કલાક', cdM:'મિનિટ', cdS:'સેકન્ડ', cdNote:'ઉત્સવ શરૂ થવામાં', cdOn:'ઉત્સવ શરૂ થઈ ગયો છે',
    directions:'રસ્તો જુઓ', cal:'કેલેન્ડરમાં ઉમેરો', privVenue:'સ્થળની વિગતો ખાનગીમાં જણાવવામાં આવશે',
    rsvp:'આપના પ્રતિભાવની સ્નેહપૂર્વક પ્રતીક્ષા', name:'નામ', will:'આપ પધારશો?', yes:'હા, અમે અવશ્ય પધારીશું', no:'ક્ષમા કરશો, અમે પધારી શકીશું નહીં',
    which:'આપ જે કાર્યક્રમોમાં પધારશો', many:'કેટલા સભ્યો પધારશે?', upTo:'આપ સહિત વધુમાં વધુ {n}', person:'{n} વ્યક્તિ', people:'{n} વ્યક્તિ',
    phone:'મોબાઇલ નંબર (વૈકલ્પિક)', msg:'સંદેશ (વૈકલ્પિક)', send:'જવાબ મોકલો', sending:'મોકલી રહ્યા છીએ…',
    thanks:'આભાર', savedYes:'આપનો જવાબ નોંધાઈ ગયો છે. આપને મળવાની આતુરતા છે.', savedNo:'આપનો જવાબ નોંધાઈ ગયો છે. આપની ખોટ સાલશે.',
    edit:'જવાબ બદલો', errSend:'આપનો જવાબ સાચવી શકાયો નથી. કૃપા કરીને ઇન્ટરનેટ તપાસી ફરી પ્રયત્ન કરો, અથવા અમને વોટ્સએપ કરો.',
    pickEv:'કૃપા કરીને ઓછામાં ઓછો એક કાર્યક્રમ પસંદ કરો.', publicNote:'જવાબ આપવા માટે કૃપા કરીને આપની અંગત આમંત્રણ લિંકનો ઉપયોગ કરો, અથવા અમને વોટ્સએપ કરો.',
    badLink:'આ લિંક ઓળખાઈ નથી. કૃપા કરીને આપને મોકલેલી લિંકનો ઉપયોગ કરો, અથવા અમને વોટ્સએપ કરો.', closed:'જવાબ આપવાનો સમય પૂરો થયો છે. કૃપા કરીને અમને વોટ્સએપ કરો.',
    askWa:'અમને વોટ્સએપ કરો', closeSig:'સ્મિત અને અમ્રિતા', closeJJ:'જય જિનેન્દ્ર', foot:'સ્મિત અને અમ્રિતા · જાન્યુઆરી 2027' }
};
const DEMO = {
  DEMO1: { ok:true, id:'DEMO1', name:'Shah Family', nameGu:'શાહ પરિવાર', type:1, max:4, open:true, lang:'en',
           privateVenues:{ home:{ name:'Home', address:'Somnath Tower, Zanzarda Road, Junagadh', map:'https://maps.app.goo.gl/wv6wtmXpkpEHqoU68' } } },
  DEMO2: { ok:true, id:'DEMO2', name:'Mehta Family', nameGu:'મહેતા પરિવાર', type:2, max:3, open:true, lang:'en' }
};

/* ---- Video clips for looks 2 and 3 ----
   A clip named <look>-<page>.mp4 (e.g. haveli-raas.mp4) uploaded next to index.html is found automatically.
   It plays muted on a loop behind the text, fading in over the painting; the painting shows until it is ready,
   and stays if the clip is missing, blocked or the phone is in data-saver / reduced-motion mode.
   Only the current and the next page's clips are downloaded. */
const VID = (() => {
  const found = { 2: {}, 3: {} };
  const url = (o, p) => `${PIC_PREFIX[o]}-${p}.mp4`;
  const off = () => !CONFIG.videos || reduce || !!(navigator.connection && navigator.connection.saveData);
  const el = sc => sc.bg.querySelector('video.pvid');
  function probe(o){
    if (o < 2 || off()) return;
    PIC_PAGES.forEach(p => {
      if (found[o][p] !== undefined) return;
      found[o][p] = null;
      fetch(url(o, p), { method: 'HEAD', cache: 'no-store' })
        .then(r => { found[o][p] = r.ok; })
        .catch(() => { found[o][p] = false; })
        .then(() => { count(); sync(); });
    });
  }
  function make(sc){
    const v = document.createElement('video'), o = opt, p = sc.pic;
    v.className = 'pvid';
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.preload = 'none';
    v.dataset.o = String(o); v.dataset.src = url(o, p);
    v.addEventListener('playing', () => v.classList.add('on'));
    v.addEventListener('timeupdate', () => { if (v.duration && v.currentTime > v.duration - .7) v.classList.remove('on'); });
    v.addEventListener('ended', () => { v.currentTime = 0; const pr = v.play(); if (pr) pr.catch(() => {}); });
    v.addEventListener('error', () => { found[o][p] = false; v.remove(); count(); });
    sc.bg.querySelector('.pbg').appendChild(v);
    return v;
  }
  function sync(){
    if (typeof SC === 'undefined' || !SC.length) return;
    SC.forEach((sc, i) => {
      let v = el(sc);
      const has = opt > 1 && !off() && found[opt] && found[opt][sc.pic] === true;
      if (!has){ if (v) v.remove(); return; }
      if (v && v.dataset.o !== String(opt)){ v.remove(); v = null; }
      const near = i === idx || i === idx + 1;
      if (!v){ if (!near) return; v = make(sc); }
      if (near && !v.getAttribute('src')){ v.preload = 'auto'; v.src = v.dataset.src; }
      if (i === idx && inStory){ const pr = v.play(); if (pr) pr.catch(() => {}); }
      else if (!v.paused) v.pause();
    });
  }
  function count(){
    const pc = document.getElementById('picCount');
    if (!pc || opt < 2) return;
    const n = PIC_PAGES.filter(p => found[opt][p] === true).length;
    pc.textContent = pc.textContent.replace(/ · clips.*$/, '') + ' · clips ' + n;
  }
  function reset(){
    if (typeof SC !== 'undefined') SC.forEach(sc => { const v = el(sc); if (v) v.remove(); });
    probe(opt); sync(); count();
  }
  return { probe, sync, count, reset };
})();

/* ---- Drive images, video hooks and small layout tweaks for the painted looks (runs after app.js has loaded) ---- */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof preloadPics !== 'function') return;
  picUrl = (o, p) => {
    const id = PIC_IDS[o] && PIC_IDS[o][p];
    return id ? `https://lh3.googleusercontent.com/d/${id}=w1080` : `${CONFIG.imgFolder}/${PIC_PREFIX[o]}-${p}.jpg`;
  };
  /* app.js has already started checking the old img/ links. A late "not found" from those
     must never cancel a Drive image that did load (this caused "0 / 13 found"). */
  const guard = () => new Proxy({}, { set(t, k, v){ if (!(v === false && t[k] === true)) t[k] = v; return true; } });
  PICS[2] = guard(); PICS[3] = guard();

  const _apply = applyPics;  applyPics  = function(){ _apply(); VID.count(); };
  const _show  = show;       show       = function(i, dir){ _show(i, dir); VID.sync(); };
  const _build = buildStory; buildStory = function(keep){ _build(keep); VID.sync(); };
  const _lock  = lockStory;  lockStory  = function(v){ _lock(v); VID.sync(); };
  const _opt   = setOpt;     setOpt     = function(o){ _opt(o); VID.reset(); };

  preloadPics(opt);
  VID.reset();

  const st = document.createElement('style');
  st.textContent = `
    .scene.haspic[data-k="names"]{padding-top:max(6vh,44px)}
    .scene.haspic[data-k="names"] .mid{font-size:clamp(30px,8.5vw,40px)}
    .scene.haspic[data-k="names"] .fam2{font-size:13.5px;line-height:1.35}
    .scene.haspic[data-k="names"] .mem2{font-size:14px;margin-top:8px}
    .scene.haspic[data-k="names"] .amp{font-size:24px;margin:2px 0}
    .pvid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center bottom;opacity:0;transition:opacity .6s ease;pointer-events:none}
    .pvid.on{opacity:1}`;
  document.head.appendChild(st);
});
