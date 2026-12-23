/* English → Telugu for the "తె" button.
   Names and places are written in Telugu letters (transliteration); common words are translated from a small built-in list.
   Longer English sentences are sent to the free MyMemory translator when the phone is online; if that fails the offline result is used. */
window.TeluguConvert = (() => {
  const DICT = {
    // time and days
    today: 'ఈరోజు', tomorrow: 'రేపు', yesterday: 'నిన్న', 'day after tomorrow': 'ఎల్లుండి', now: 'ఇప్పుడు', morning: 'ఉదయం', evening: 'సాయంత్రం', afternoon: 'మధ్యాహ్నం', night: 'రాత్రి',
    'this week': 'ఈ వారం', 'next week': 'వచ్చే వారం', week: 'వారం', month: 'నెల', 'this month': 'ఈ నెల', year: 'సంవత్సరం', daily: 'ప్రతిరోజూ', 'every day': 'ప్రతిరోజూ',
    sunday: 'ఆదివారం', monday: 'సోమవారం', tuesday: 'మంగళవారం', wednesday: 'బుధవారం', thursday: 'గురువారం', friday: 'శుక్రవారం', saturday: 'శనివారం',
    january: 'జనవరి', february: 'ఫిబ్రవరి', march: 'మార్చి', april: 'ఏప్రిల్', may: 'మే', june: 'జూన్', july: 'జూలై', august: 'ఆగస్టు', september: 'సెప్టెంబర్', october: 'అక్టోబర్', november: 'నవంబర్', december: 'డిసెంబర్',
    // farm words
    egg: 'గుడ్డు', eggs: 'గుడ్లు', 'country eggs': 'నాటు కోడి గుడ్లు', 'country egg': 'నాటు కోడి గుడ్డు', 'country chicken eggs': 'నాటు కోడి గుడ్లు', 'desi eggs': 'నాటు గుడ్లు', hen: 'కోడి', hens: 'కోళ్లు', chicken: 'కోడి', farm: 'ఫార్మ్', farms: 'ఫార్మ్స్',
    tray: 'ట్రే', trays: 'ట్రేలు', dozen: 'డజను', fresh: 'తాజా', natural: 'సహజమైన', organic: 'సహజమైన', pure: 'స్వచ్ఛమైన', healthy: 'ఆరోగ్యకరమైన', tasty: 'రుచికరమైన', taste: 'రుచి',
    milk: 'పాలు', curd: 'పెరుగు', ghee: 'నెయ్యి', butter: 'వెన్న', buffalo: 'గేదె', cow: 'ఆవు', feed: 'దాణా', grains: 'గింజలు',
    // selling words
    offer: 'ఆఫర్', discount: 'తగ్గింపు', price: 'ధర', prices: 'ధరలు', rate: 'ధర', cost: 'ఖర్చు', free: 'ఉచితం', 'free delivery': 'ఉచిత డెలివరీ', delivery: 'డెలివరీ', 'home delivery': 'ఇంటికే డెలివరీ',
    order: 'ఆర్డర్', orders: 'ఆర్డర్లు', available: 'అందుబాటులో ఉన్నాయి', 'available today': 'ఈరోజు అందుబాటులో ఉన్నాయి', ready: 'సిద్ధం', only: 'మాత్రమే', new: 'కొత్త', special: 'ప్రత్యేక', limited: 'పరిమితం', stock: 'స్టాక్',
    call: 'కాల్', 'call now': 'ఇప్పుడే కాల్ చేయండి', 'order now': 'ఇప్పుడే ఆర్డర్ చేయండి', whatsapp: 'వాట్సాప్', payment: 'చెల్లింపు', paid: 'చెల్లించారు', pending: 'బాకీ', received: 'వచ్చింది', sent: 'పంపించాం', packed: 'ప్యాక్ చేశాం', packing: 'ప్యాకింగ్',
    bus: 'బస్సు', courier: 'కొరియర్', 'by bus': 'బస్సు ద్వారా', 'by courier': 'కొరియర్ ద్వారా', send: 'పంపండి', sending: 'పంపుతున్నాం', will: '', 'will send': 'పంపిస్తాం', by: 'ద్వారా', parcel: 'పార్సెల్', rupees: 'రూపాయలు', rs: 'రూ', cash: 'నగదు', 'cash on delivery': 'డెలివరీ అప్పుడు డబ్బులు', upi: 'UPI',
    // people and greetings
    hello: 'నమస్తే', hi: 'నమస్తే', namaste: 'నమస్తే', 'good morning': 'శుభోదయం', 'thank you': 'ధన్యవాదాలు', thanks: 'ధన్యవాదాలు', welcome: 'స్వాగతం', please: 'దయచేసి', sorry: 'క్షమించండి', yes: 'అవును', no: 'కాదు', ok: 'సరే', okay: 'సరే',
    family: 'కుటుంబం', friends: 'స్నేహితులు', customer: 'కస్టమర్', customers: 'కస్టమర్లు', mother: 'అమ్మ', father: 'నాన్న', children: 'పిల్లలు', sir: 'గారు', madam: 'గారు', garu: 'గారు',
    happy: 'శుభ', 'happy sankranti': 'సంక్రాంతి శుభాకాంక్షలు', 'happy new year': 'నూతన సంవత్సర శుభాకాంక్షలు', 'happy diwali': 'దీపావళి శుభాకాంక్షలు', 'happy ugadi': 'ఉగాది శుభాకాంక్షలు', 'merry christmas': 'క్రిస్మస్ శుభాకాంక్షలు',
    and: 'మరియు', our: 'మా', your: 'మీ', we: 'మేము', you: 'మీరు', is: '', are: '', the: '', a: '', an: '', of: '', to: '', for: '', with: '',
    // places
    andhra: 'ఆంధ్ర', 'andhra pradesh': 'ఆంధ్రప్రదేశ్', ap: 'ఆంధ్రప్రదేశ్', telangana: 'తెలంగాణ', hyderabad: 'హైదరాబాద్', secunderabad: 'సికింద్రాబాద్', vijayawada: 'విజయవాడ', visakhapatnam: 'విశాఖపట్నం', vizag: 'విశాఖపట్నం', guntur: 'గుంటూరు',
    rajahmundry: 'రాజమహేంద్రవరం', rajamahendravaram: 'రాజమహేంద్రవరం', eluru: 'ఏలూరు', warangal: 'వరంగల్', tirupati: 'తిరుపతి', nellore: 'నెల్లూరు', kakinada: 'కాకినాడ', bhimavaram: 'భీమవరం', tanuku: 'తణుకు',
    tadepalligudem: 'తాడేపల్లిగూడెం', koyyalagudem: 'కొయ్యలగూడెం', jangareddygudem: 'జంగారెడ్డిగూడెం', ongole: 'ఒంగోలు', kurnool: 'కర్నూలు', kadapa: 'కడప', anantapur: 'అనంతపురం', khammam: 'ఖమ్మం', karimnagar: 'కరీంనగర్',
    nizamabad: 'నిజామాబాద్', nalgonda: 'నల్గొండ', srikakulam: 'శ్రీకాకుళం', vizianagaram: 'విజయనగరం', machilipatnam: 'మచిలీపట్నం', chennai: 'చెన్నై', bangalore: 'బెంగళూరు', bengaluru: 'బెంగళూరు', godavari: 'గోదావరి', 'west godavari': 'పశ్చిమ గోదావరి', 'east godavari': 'తూర్పు గోదావరి', krishna: 'కృష్ణ',
    // common names
    ramesh: 'రమేష్', suresh: 'సురేష్', mahesh: 'మహేష్', rajesh: 'రాజేష్', venkatesh: 'వెంకటేష్', srinivas: 'శ్రీనివాస్', srinivasa: 'శ్రీనివాస', prasad: 'ప్రసాద్', kumar: 'కుమార్', raju: 'రాజు', ravi: 'రవి', krishna_n: 'కృష్ణ', rama: 'రామ', ramu: 'రాము', babu: 'బాబు',
    rao: 'రావు', reddy: 'రెడ్డి', naidu: 'నాయుడు', chowdary: 'చౌదరి', choudary: 'చౌదరి', sharma: 'శర్మ', varma: 'వర్మ', lakshmi: 'లక్ష్మి', padma: 'పద్మ', sita: 'సీత', geetha: 'గీత', gita: 'గీత', radha: 'రాధ', sunitha: 'సునీత', kavitha: 'కవిత', swathi: 'స్వాతి', anitha: 'అనిత',
    prasanna: 'ప్రసన్న', jagadish: 'జగదీష్', jagdish: 'జగదీష్', kiran: 'కిరణ్', mohan: 'మోహన్', satish: 'సతీష్', naresh: 'నరేష్', ganesh: 'గణేష్', srinu: 'శ్రీను', sai: 'సాయి', anil: 'అనిల్', sunil: 'సునీల్', vijay: 'విజయ్', ajay: 'అజయ్', arun: 'అరుణ్', varun: 'వరుణ్', kalyan: 'కళ్యాణ్',
    hari: 'హరి', harish: 'హరీష్', gopal: 'గోపాల్', murali: 'మురళి', nagaraju: 'నాగరాజు', nagesh: 'నాగేష్', durga: 'దుర్గ', devi: 'దేవి', priya: 'ప్రియ', divya: 'దివ్య', sravani: 'శ్రావణి', bhavani: 'భవాని', manoj: 'మనోజ్', vamsi: 'వంశీ', chandu: 'చందు', teja: 'తేజ', josai: 'జోసై', arjun: 'అర్జున్', surya: 'సూర్య'
  };
  delete DICT.krishna_n;
  const VOW = ['aa', 'ai', 'au', 'ee', 'ii', 'oo', 'uu', 'ou', 'a', 'i', 'u', 'e', 'o'];
  const VM = { a: ['అ', ''], aa: ['ఆ', 'ా'], i: ['ఇ', 'ి'], ii: ['ఈ', 'ీ'], ee: ['ఈ', 'ీ'], u: ['ఉ', 'ు'], uu: ['ఊ', 'ూ'], oo: ['ఊ', 'ూ'], e: ['ఎ', 'ె'], E: ['ఏ', 'ే'], o: ['ఒ', 'ొ'], O: ['ఓ', 'ో'], ai: ['ఐ', 'ై'], au: ['ఔ', 'ౌ'], ou: ['ఔ', 'ౌ'] };
  const CON = [['ksh', 'క్ష'], ['chh', 'ఛ'], ['shh', 'ష'], ['kh', 'ఖ'], ['gh', 'ఘ'], ['ch', 'చ'], ['jh', 'ఝ'], ['th', 'త'], ['dh', 'ధ'], ['ph', 'ఫ'], ['bh', 'భ'], ['sh', 'ష'], ['gn', 'జ్ఞ'],
    ['k', 'క'], ['g', 'గ'], ['c', 'క'], ['j', 'జ'], ['t', 'ట'], ['d', 'ద'], ['n', 'న'], ['p', 'ప'], ['f', 'ఫ'], ['b', 'బ'], ['m', 'మ'], ['y', 'య'], ['r', 'ర'], ['l', 'ల'], ['v', 'వ'], ['w', 'వ'], ['s', 'స'], ['h', 'హ'], ['z', 'జ'], ['x', 'క్స'], ['q', 'క']];
  const NOANUS = ['n', 'm', 'y', 'r', 'l', 'v', 'w', 'h'];
  function translit(word) {
    const s = word.toLowerCase().replace(/([^aeiou])y$/, '$1i').replace(/dd/g, 'DD'), U = []; let i = 0;
    while (i < s.length) {
      if (s.startsWith('DD', i)) { U.push({ t: 'C', k: 'd', v: 'డ' }, { t: 'C', k: 'd', v: 'డ' }); i += 2; continue; }
      const v = VOW.find(x => s.startsWith(x, i)); if (v) { U.push({ t: 'V', k: v }); i += v.length; continue; }
      const c = CON.find(x => s.startsWith(x[0], i)); if (c) { U.push({ t: 'C', k: c[0], v: (c[0] === 'sh' && i === 0) ? 'శ' : c[1] }); i += c[0].length; continue; }
      U.push({ t: 'X', v: s[i] }); i++;
    }
    const longEO = j => { const a = U[j], b = U[j + 1]; return !a || (a.t === 'C' && (!b || b.t !== 'C')); };
    let out = '';
    for (let j = 0; j < U.length; j++) {
      const u = U[j], nx = U[j + 1];
      if (u.t === 'C') {
        if ((u.k === 'n' || u.k === 'm') && nx && nx.t === 'C' && !NOANUS.includes(nx.k) && out && !/్$/.test(out)) { out += 'ం'; continue; }
        out += u.v;
        if (nx && nx.t === 'V') { let k = nx.k; if ((k === 'e' || k === 'o') && longEO(j + 2)) k = k.toUpperCase(); out += VM[k][1]; j++; }
        else out += '్';
      } else if (u.t === 'V') { let k = u.k; if ((k === 'e' || k === 'o') && longEO(j + 1)) k = k.toUpperCase(); out += VM[k][0]; }
      else out += u.v;
    }
    return out;
  }
  const hasEn = t => /[A-Za-z]/.test(t);
  function offline(text) {
    const parts = text.split(/([A-Za-z][A-Za-z']*)/); // odd indexes are English words
    const out = [];
    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 0) { out.push(parts[i]); continue; }
      // try phrases of up to 4 words joined by single spaces
      let done = false;
      for (let n = 4; n >= 2 && !done; n--) {
        if (i + (n - 1) * 2 >= parts.length) continue;
        let ok = true, words = [];
        for (let k = 0; k < n; k++) { words.push(parts[i + k * 2]); if (k < n - 1 && parts[i + k * 2 + 1] !== ' ') ok = false; }
        const key = words.join(' ').toLowerCase();
        if (ok && DICT[key] != null) { out.push(DICT[key]); i += (n - 1) * 2; done = true; }
      }
      if (done) continue;
      const w = parts[i], key = w.toLowerCase().replace(/'s$/, '');
      if (DICT[key] != null) out.push(DICT[key]);
      else if (/^[A-Z]{2,5}$/.test(w)) out.push(w); // keep short ALL-CAPS like UPI, AP
      else out.push(translit(key));
    }
    return out.join('').replace(/ {2,}/g, ' ').replace(/^ | $/g, '');
  }
  async function online(text) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 7000);
    try {
      const r = await fetch('https://api.mymemory.translated.net/get?langpair=en|te&q=' + encodeURIComponent(text.slice(0, 450)), { signal: ctl.signal });
      const j = await r.json(), tr = j && j.responseData && j.responseData.translatedText;
      if (tr && /[\u0C00-\u0C7F]/.test(tr) && !/MYMEMORY|QUERY LENGTH|INVALID/i.test(tr)) return tr;
    } catch (e) {} finally { clearTimeout(t); }
    return null;
  }
  /* returns {text, how: 'online'|'offline'} */
  async function convert(text) {
    if (!hasEn(text)) return { text, how: 'none' };
    const words = (text.match(/[A-Za-z]+/g) || []), known = words.filter(w => DICT[w.toLowerCase()] != null).length;
    if (words.length >= 4 && known / words.length < 0.8 && !/[\u0C00-\u0C7F]/.test(text)) { const t = await online(text); if (t) return { text: t, how: 'online' }; }
    return { text: offline(text), how: 'offline' };
  }
  return { convert, offline, translit, hasEn };
})();
