/* Smit & Amrita invitation, config version 6.11 (24 Dec 2026)
   config.js = all text, settings and painted-image links. Edit here; app.js does not need editing.
   Works with index.html v6.10 and app.js v6.4.
   6.11: sister's line on the last story page (UI.sisLine + UI.sisSig). Leave sisLine '' to hide it.
   6.10: Amrita's family line split so "Shaileshbhai Kothari" starts a new line.
   6.9: fourth invocation line 'Shree Mulji Daday Namah'; grandparents named in the blessing line (no separate memory line).
   6.7: lockMsg for the closed cover page. 6.6: envelope card line without "and your family"; Mandap Ropan line mentions the manek stambh.
   6.5: review panel off. 6.4: WhatsApp number. 6.3: RSVP connected (scriptUrl). 6.2: images from img/haveli-<page>.jpg. */
const CONFIG = {
  scriptUrl: 'https://script.google.com/macros/s/AKfycbw6jtLXS66PNCwU4YxvjGlsDrXAtpcKsNoKVmiHim45Y6NZTIIERjef6OX72fexFZ_9Ow/exec', // RSVP web app (Google Apps Script)
  whatsapp: '918460014695', // WhatsApp number with country code, digits only (+91 84600 14695)
  music: 'music.mp3',   // song file uploaded next to index.html. '' = no music
  review: false,        // false = final: no look switcher / counter panel. true = show it again for testing.
  option: 2,            // final look: 2 Gujarati Haveli (1 animated line art | 3 Pastel Floral are kept only for reference)
  imgFolder: 'img',     // folder in the repo holding the painted images, named <look>-<page>.jpg (e.g. img/haveli-cover.jpg)
  videos: true,         // true = play <look>-<page>.mp4 clips found next to index.html (looks 2 and 3 only)
  swipeGap: 1000,       // milliseconds after a new page appears before the next swipe works. 800 to 1500 is sensible
  petalAlpha: 0.22,     // how visible the falling flowers are: 0 = invisible, 1 = solid
  flowers: 'mix',       // rose | marigold | mix
  rsvpOpen: true,
  firstEvent: { 1: '2027-01-27T16:00:00+05:30', 2: '2027-01-28T08:00:00+05:30' }
};

/* Painted images. Any page NOT listed in PIC_IDS loads from the img folder above (img/haveli-<page>.jpg).
   A page listed here loads from Google Drive instead.
   Page names: cover bless couple date sanji mandap mameru pithi bhojan raas jaan hastmelap final */
const PIC_PREFIX = { 2: 'haveli', 3: 'pastel' };
const PIC_PAGES = ['cover','bless','couple','date','sanji','mandap','mameru','pithi','bhojan','raas','jaan','hastmelap','final'];
const PIC_IDS = {
  2: { // Gujarati Haveli: empty on purpose, so all 13 load from img/haveli-<page>.jpg in the repo
  },
  3: { // Pastel Floral (not used: Haveli is final)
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
  }
};
/* Backup: the Haveli images' Google Drive IDs. To go back to Drive for a page, copy its line into PIC_IDS[2] above.
    cover:'1Vh10bLyhzo4RR-FdwdPP5-x2zr2RljqL'  bless:'1G5bAY4GCcTLyAHLPpWZ09kFKMfRx0hPZ'  couple:'1YM7jcQKSzJZw6TJBPQ8fha_xsldjVfRY'
    date:'1K2XyaoMrzBHmOfaJRFNMgyx2xxISkAm3'  sanji:'1H1FKOdu4X8QibrlUMSQ0cknZDo0a7EF9'  mandap:'1kirDt5ElAHFMNgl7nCu4pgHiL5k4JDAx'
    mameru:'1SNHuJfb8LQ9WpAngZ-8bjKi4C1UdGpAD'  pithi:'1nKVJs8_txgiN_hh6uH_fhN5SKJQbiJmC'  bhojan:'1Ht_qYAX4quCbE_ZaaWsBVny_z6TtxwCJ'
    raas:'1Qkf4GNjoK8uaAMGjPQ_zpY3PqbKa2d9r'  jaan:'1u4-V6iIEQI_bl3-zKlFvMEW0GNJK1ana'  hastmelap:'1seEf6Y4sH5RIkmO8kRf_ANG4YT4pfkEb'
    final:'1FXQ3n3vjak_tETtm6Yh_e8bvjbA7Tuim' */

const COUPLE = {
  first: { en: ['Smit', 'Amrita'], gu: ['સ્મિત', 'અમ્રિતા'] },
  dates: { 1: { en: '27 · 28 · 29 January 2027', gu: '27 · 28 · 29 જાન્યુઆરી 2027' },
           2: { en: 'Thursday, 28 January 2027', gu: 'ગુરુવાર, 28 જાન્યુઆરી 2027' } },
  places:{ 1: { en: 'Junagadh · Rajkot', gu: 'જૂનાગઢ · રાજકોટ' }, 2: { en: 'Junagadh', gu: 'જૂનાગઢ' } },
  /* Family lines. "pre" is shown above the name, "post" below it. Each item in the list is its own line. */
  smit:  { en: { pre: [], post: ['Son of Ritaben & Kalpeshbhai Modi'] },
           gu: { pre: ['રીટાબેન તથા કલ્પેશભાઈ મોદીના સુપુત્ર'], post: [] } },
  amrita:{ en: { pre: [], post: ['Daughter of Bhartiben &', 'Shaileshbhai Kothari'] },
           gu: { pre: ['ભારતીબેન તથા', 'શૈલેષભાઈ કોઠારીની સુપુત્રી'], post: [] } },
  /* Grandparents are now named in the blessing line (UI.blessLine). Leave these empty to show no extra line on the couple page. */
  memory:{ en: '', gu: '' },
  memoryAt: { en: 'smitPost', gu: 'smitPre' }
};
/* Invocation lines on the blessing page (each item is one line). "Jai Jinendra" follows them in large script. */
const SHLOKA = {
  en: ['॥ श्री गणेशाय नमः ॥', '॥ श्री अंबे माताय नमः ॥', '॥ श्री महावीराय नमः ॥', '॥ श्री मूलजी दादाय नमः ॥'],
  gu: ['॥ શ્રી ગણેશાય નમઃ ॥', '॥ શ્રી અંબે માતાય નમઃ ॥', '॥ શ્રી મહાવીરાય નમઃ ॥', '॥ શ્રી મૂળજી દાદાય નમઃ ॥']
};
const DAYS = {
  27: { en: 'Wednesday, 27 January', gu: 'બુધવાર, 27 જાન્યુઆરી', short: { en: '27 Jan', gu: '27 જાન્યુ.' }, wd: { en: 'Wednesday', gu: 'બુધવાર' } },
  28: { en: 'Thursday, 28 January', gu: 'ગુરુવાર, 28 જાન્યુઆરી', short: { en: '28 Jan', gu: '28 જાન્યુ.' }, wd: { en: 'Thursday', gu: 'ગુરુવાર' } },
  29: { en: 'Friday, 29 January', gu: 'શુક્રવાર, 29 જાન્યુઆરી', short: { en: '29 Jan', gu: '29 જાન્યુ.' }, wd: { en: 'Friday', gu: 'શુક્રવાર' } }
};
const CITIES = { en: ['Junagadh', 'Rajkot'], gu: ['જૂનાગઢ', 'રાજકોટ'] };
const VENUES = {
  home:    { private: true },
  shreeji: { name: { en: 'Shreeji Farm & Party Plot', gu: 'શ્રીજી ફાર્મ & પાર્ટી પ્લોટ' },
             addr: { en: 'Opposite DMart, near Zanzarda Cross Road, Junagadh', gu: 'ડીમાર્ટની સામે, ઝાંઝરડા ક્રોસ રોડ પાસે, જૂનાગઢ' },
             map: 'https://www.google.com/maps/search/?api=1&query=21.530854,70.434161&query_place_id=ChIJPUqr4QACWDkRgoUaeeSQJkA' },
  hall:    { name: { en: 'Navnirmit Hall, Santosh Park', gu: 'નવનિર્મિત હોલ, સંતોષ પાર્ક' }, addr: { en: 'Santosh Park, Rajkot', gu: 'સંતોષ પાર્ક, રાજકોટ' },
             map: 'https://www.google.com/maps/search/?api=1&query=22.3062666,70.7628543&query_place_id=ChIJCdYoJgDJWTkRdSr0rKkiaA4' }
};
const EVENTS = [
  { key:'sanji', day:27, time:'16:00', dur:180, venue:'home', types:[1], t:{en:'4:00 PM', gu:'સાંજે 4:00'},
    en:{name:'Sanji', gloss:'An evening of traditional wedding songs with family'}, gu:{name:'સાંજી', gloss:'પરિવાર સાથે લગ્નગીતોની સાંજ'} },
  { key:'mandap', day:28, time:'08:00', dur:90, venue:'shreeji', types:[1,2], t:{en:'8:00 AM', gu:'સવારે 8:00'},
    en:{name:'Mandap Ropan', gloss:'Planting the manek stambh, the auspicious start of the rituals'}, gu:{name:'મંડપ રોપણ', gloss:'માણેક સ્તંભ રોપણ સાથે લગ્ન વિધિઓની શુભ શરૂઆત'} },
  { key:'mameru', day:28, time:'10:00', dur:90, venue:'shreeji', types:[1,2], t:{en:'10:00 AM', gu:'સવારે 10:00'},
    en:{name:'Mameru', gloss:'Gifts and blessings from the maternal family'}, gu:{name:'મામેરું', gloss:'મોસાળ પક્ષ તરફથી ભેટ અને આશીર્વાદ'} },
  { key:'pithi', day:28, time:'14:00', dur:120, venue:'shreeji', types:[1,2], t:{en:'2:00 PM', gu:'બપોરે 2:00'},
    en:{name:'Pithi & Petals', gloss:'The turmeric ceremony, with songs and laughter'}, gu:{name:'પીઠી', gloss:'ગીતો અને આનંદ સાથે પીઠીની વિધિ'} },
  { key:'bhojan', day:28, time:'19:00', dur:90, venue:'shreeji', types:[1,2], t:{en:'7:00 PM', gu:'સાંજે 7:00'},
    en:{name:'Bhojan Samarambh', gloss:'The wedding dinner'}, gu:{name:'ભોજન સમારંભ', gloss:'લગ્ન ભોજન'} },
  { key:'raas', day:28, time:'20:30', dur:180, venue:'shreeji', types:[1,2], t:{en:'8:30 PM', gu:'રાત્રે 8:30'},
    en:{name:'Sangeet', gloss:'A night of music and garba, danced to joyful claps'}, gu:{name:'ગરબા', gloss:'તાળીઓના તાલે ગરબાની રાત'} },
  { key:'jaan', day:29, time:'04:30', dur:60, venue:'shreeji', types:[1], t:{en:'4:30 AM', gu:'વહેલી સવારે 4:30'},
    en:{name:'Jaan Prasthan', gloss:'The wedding party leaves for Rajkot'}, gu:{name:'જાન પ્રસ્થાન', gloss:'જાન રાજકોટ જવા રવાના'} },
  { key:'hastmelap', day:29, time:'10:30', dur:120, venue:'hall', types:[1], t:{en:'10:30 AM', gu:'સવારે 10:30'},
    en:{name:'Hast Melap', gloss:'The joining of hands, the wedding ceremony'}, gu:{name:'હસ્તમેળાપ', gloss:'લગ્ન વિધિ, હસ્તમેળાપ'} }
];
const UI = {
  en: { jj:'Jai Jinendra', dear:'Dear', dearGuest:'Dear Guest', forYou:'For you',
    cardInv:'With great joy, you are warmly invited to the wedding celebrations of',
    pullRib:'Tap or pull the ribbon', tapOpen:'Tap to open', pullScroll:'Pull down to unroll ↓',
    blessLine:'With the blessings of God, our elders, Late Shashikantbhai & Late Pushpaben Modi', weddingOf:'The wedding of', saveDate:'Save the date', month:'January 2027',
    wd1:'Wednesday · Thursday · Friday', swipe:'Swipe up', skip:'Skip ↓',
    closeEm:'Your presence', closeRest:'is what will make our celebration complete.', replyBelow:'Reply to the invitation',
    sisLine:'"From tying his rakhi to tying his safa, come share my brother\'s big day."', sisSig:'Janvi',
    lockMsg:'Please open the personal invitation link sent to you.',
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
    cardInv:'શુભ લગ્નોત્સવમાં પધારવા આપને સ્નેહભર્યું આમંત્રણ',
    pullRib:'રિબન પર ટેપ કરો અથવા ખેંચો', tapOpen:'ખોલવા ટેપ કરો', pullScroll:'ખોલવા નીચે ખેંચો ↓',
    blessLine:'ઈશ્વર, વડીલો તથા સ્વ. શશિકાંતભાઈ અને સ્વ. પુષ્પાબેન મોદીના આશીર્વાદ સાથે', weddingOf:'શુભ લગ્નોત્સવ', saveDate:'શુભ અવસરની તારીખ', month:'જાન્યુઆરી 2027',
    wd1:'બુધવાર · ગુરુવાર · શુક્રવાર', swipe:'ઉપર સ્વાઇપ કરો', skip:'વિગતો ↓',
    closeEm:'આપની ઉપસ્થિતિથી જ', closeRest:'અમારો પ્રસંગ સંપૂર્ણ થશે.', replyBelow:'આમંત્રણનો જવાબ આપશો',
    sisLine:'"રાખડી બાંધવાથી સાફો બાંધવા સુધી… ભાઈના આ ખાસ દિવસે આપ જરૂર પધારજો."', sisSig:'જાનવી',
    lockMsg:'કૃપા કરીને આપને મોકલેલી અંગત આમંત્રણ લિંક ખોલશો.',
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
           privateVenues:{ home:{ name:'Home', address:'1003, Somnath Tower, Zanzarda Road, Junagadh', map:'https://maps.app.goo.gl/wv6wtmXpkpEHqoU68' } } },
  DEMO2: { ok:true, id:'DEMO2', name:'Mehta Family', nameGu:'મહેતા પરિવાર', type:2, max:3, open:true, lang:'en' }
};
