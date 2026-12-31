/* AI video maker: the family says or types an idea → the app writes a Telugu script (scene by scene, with a visual for each)
   → the video studio turns it into an animated video with voice, music and captions.
   Writer: built-in library on the phone (free, offline), or Google's Gemini with the family's own free API key (optional). */
(() => {
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const D = SF.D, LS = SF.LS;

  /* ---------- what kinds of video ---------- */
  const CATS = { ad: ['📣', 'ప్రకటన', 'advertisement'], tips: ['🌱', 'వ్యవసాయ చిట్కాలు', 'farming tips'], aware: ['💡', 'అవగాహన', 'awareness'], kids: ['🧒', 'పిల్లలకు', 'education for children'], moral: ['📖', 'నీతి కథ', 'moral story'], health: ['💪', 'ఆరోగ్యం', 'health and nutrition'], fest: ['🪔', 'పండుగ', 'festival greetings'] };
  const PRODS = { all: 'అన్నీ', eggs: 'గుడ్లు', milk: 'పాలు, నెయ్యి', veg: 'కూరగాయలు', greens: 'ఆకుకూరలు', millets: 'చిరుధాన్యాలు', honey: 'తేనె' };
  const LENS = [[30, '30 సె'], [60, '1 నిమి'], [120, '2 నిమి'], [300, '5 నిమి'], [600, '10 నిమి']];
  const MUSIC = { ad: 'happy', tips: 'nature', aware: 'calm', kids: 'happy', moral: 'village', health: 'calm', fest: 'festive' };

  /* ---------- built-in library: [visual, words on screen, voice] ---------- */
  const LIB = [];
  const T = (id, cat, prods, n, en, kw, b) => LIB.push({ id, cat, prods, n, en, kw, b });
  T('eggs_ad', 'ad', ['eggs'], 'నాటు కోడి గుడ్లు', 'Country eggs ad', ['ప్రకటన', 'అమ్మకం', 'egg ad'], [
    ['sunrise', 'తెల్లవారుజామున మా ఫార్మ్', 'తెల్లవారుజామునే మా ఫార్మ్ లో రోజు మొదలవుతుంది.'],
    ['hens', 'ఆరుబయట స్వేచ్ఛగా', 'మా నాటు కోళ్లు రోజంతా ఆరుబయట స్వేచ్ఛగా తిరుగుతూ, గింజలు, పచ్చి మేత తింటాయి.'],
    ['nest', 'సహజంగా పెట్టిన గుడ్లు', 'సహజమైన ఆహారంతో పెరిగిన కోళ్లు పెట్టిన గుడ్లు ఇవి.'],
    ['eggs', 'రోజూ తాజా గుడ్లు', 'ప్రతి రోజు తాజాగా సేకరించి, జాగ్రత్తగా ట్రేలలో సర్దుతాం.'],
    ['points', 'చిన్న గుడ్డు | ముదురు పచ్చసొన | అసలైన రుచి', 'నాటు కోడి గుడ్డు చిన్నగా ఉంటుంది, కానీ రుచి మాత్రం అసలైనది.'],
    ['eggs', '{price}', '{price}'],
    ['delivery', 'ఇంటికే డెలివరీ', 'ఆంధ్రప్రదేశ్, తెలంగాణ అంతటా మీ ఇంటికే డెలివరీ చేస్తాం.']]);
  T('eggs_why', 'ad', ['eggs'], 'మా గుడ్లు ఎందుకు ప్రత్యేకం?', 'Why our eggs are special', ['ప్రత్యేక', 'తేడా', 'special', 'difference', 'why'], [
    ['compare', 'నాటు కోడి | ఫారం కోడి', 'నాటు కోడి గుడ్డుకీ, మామూలు ఫారం గుడ్డుకీ తేడా ఏమిటో చూద్దాం.'],
    ['hens', 'ఆరుబయట పెరిగే కోళ్లు', 'మా కోళ్లు ఇరుకు పంజరాల్లో కాదు, పొలంలో ఆరుబయట పెరుగుతాయి.'],
    ['millets', 'సహజమైన మేత', 'వాటికి గింజలు, చిరుధాన్యాలు, ఆకుకూరలు వంటి సహజమైన మేత పెడతాం.'],
    ['cooking', 'ముదురు పచ్చసొన', 'అందుకే ఈ గుడ్ల పచ్చసొన ముదురు రంగులో, రుచి కమ్మగా ఉంటుంది.'],
    ['family', 'కుటుంబం అంతటికీ', 'పిల్లల నుండి పెద్దల వరకు ఇంట్లో అందరికీ మంచి ఆహారం.'],
    ['points', 'సహజ మేత | ఆరుబయట కోళ్లు | రోజూ తాజా', 'సహజమైన మేత, ఆరుబయట కోళ్లు, రోజూ తాజా గుడ్లు. ఇదే మా ప్రత్యేకత.']]);
  T('farm_tour', 'ad', ['eggs', 'all'], 'మా ఫార్మ్ లో ఒక రోజు', 'A day at our farm', ['ఒక రోజు', 'దినచర్య', 'day', 'tour', 'routine', 'vlog'], [
    ['sunrise', 'ఉదయం ఐదు గంటలు', 'ఉదయం ఐదు గంటలకే మా ఫార్మ్ లో రోజు మొదలవుతుంది.'],
    ['farmer', 'గూడు శుభ్రం', 'ముందుగా కోళ్ల గూడును శుభ్రం చేసి, తాజా నీళ్లు పెడతాం.'],
    ['hens', 'కోళ్లు పొలంలోకి', 'తర్వాత కోళ్లను పొలంలోకి వదులుతాం. అవి సంతోషంగా తిరుగుతూ మేత ఏరుకుంటాయి.'],
    ['chicks', 'కోడిపిల్లల సందడి', 'కోడిపిల్లలు తల్లి కోడి వెనకాలే తిరుగుతూ సందడి చేస్తాయి.'],
    ['nest', 'గుడ్ల సేకరణ', 'పది గంటలకల్లా గూళ్లలో గుడ్లను జాగ్రత్తగా సేకరిస్తాం.'],
    ['eggs', 'ట్రేలలో సర్దడం', 'ప్రతి గుడ్డును చూసి, శుభ్రంగా ట్రేలలో సర్దుతాం.'],
    ['phone', 'వాట్సాప్ ఆర్డర్లు', 'మధ్యాహ్నం కస్టమర్ల ఆర్డర్లు చూసుకుంటాం.'],
    ['delivery', 'సాయంత్రం డెలివరీ', 'సాయంత్రానికి తాజా గుడ్లు మీ ఇంటికి బయలుదేరుతాయి.'],
    ['village', 'రోజు పూర్తి', 'సూర్యుడు అస్తమించే సరికి కోళ్లు తిరిగి గూటికి చేరుతాయి. ఇదే మా రోజు.']]);
  T('milk_ad', 'ad', ['milk'], 'స్వచ్ఛమైన పాలు', 'Pure milk', ['పాలు', 'milk', 'dairy'], [
    ['dairy', 'మా ఆవు, గేదెలు', 'మా ఫార్మ్ లో ఆవును, గేదెలను కుటుంబ సభ్యుల్లా చూసుకుంటాం.'],
    ['greens', 'పచ్చి మేత', 'వాటికి పచ్చి గడ్డి, శుభ్రమైన నీళ్లు, సహజమైన దాణా పెడతాం.'],
    ['milk', 'నీళ్లు కలపని పాలు', 'నీళ్లు కలపని, చిక్కటి, స్వచ్ఛమైన పాలు.'],
    ['ghee', 'పెరుగు, వెన్న, నెయ్యి', 'అదే పాలతో ఇంట్లోనే పెరుగు, వెన్న, నెయ్యి తయారు చేస్తాం.'],
    ['family', 'పిల్లలకు బలం', 'పిల్లల ఎదుగుదలకు, పెద్దల ఆరోగ్యానికి మంచి పాలు చాలా అవసరం.'],
    ['delivery', 'త్వరలో మీ ఇంటికి', 'త్వరలో {town} చుట్టుపక్కల ఇంటికే పాలు అందిస్తాం. ముందుగా పేరు నమోదు చేసుకోండి.']]);
  T('ghee_ad', 'ad', ['milk'], 'ఇంట్లో చేసిన నెయ్యి', 'Homemade ghee', ['నెయ్యి', 'వెన్న', 'పెరుగు', 'ghee', 'butter', 'curd'], [
    ['milk', 'స్వచ్ఛమైన పాలు', 'స్వచ్ఛమైన పాలను కాచి, తోడు పెట్టి పెరుగు చేస్తాం.'],
    ['ghee', 'చిలికిన వెన్న', 'పెరుగును చిలికి వెన్న తీసి, సన్నని మంట మీద కాచి నెయ్యి చేస్తాం.'],
    ['cooking', 'కమ్మటి వాసన', 'అమ్మమ్మల కాలం నాటి పద్ధతిలో చేసిన నెయ్యి వాసనే వేరు.'],
    ['family', 'వేడి అన్నంలో', 'వేడి వేడి అన్నంలో ఒక చెంచా నెయ్యి వేసుకుంటే ఆ రుచే వేరు.'],
    ['points', 'కల్తీ లేదు | రంగులు లేవు | ఇంటి పద్ధతి', 'కల్తీ లేదు, రంగులు లేవు, పూర్తిగా ఇంటి పద్ధతి.']]);
  T('veg_ad', 'ad', ['veg', 'greens'], 'సహజ కూరగాయలు', 'Natural vegetables', ['కూరగాయ', 'vegetable'], [
    ['veg', 'మా కూరగాయల తోట', 'మా తోటలో రసాయన ఎరువులు లేకుండా కూరగాయలు పండిస్తాం.'],
    ['soil', 'జీవామృతం, పశువుల ఎరువు', 'మట్టికి బలం కోసం జీవామృతం, పశువుల ఎరువు మాత్రమే వాడుతాం.'],
    ['greens', 'తాజా ఆకుకూరలు', 'తోటకూర, పాలకూర, గోంగూర వంటి ఆకుకూరలు రోజూ తాజాగా కోస్తాం.'],
    ['market', 'ఉదయం కోసి, సాయంత్రం మీకు', 'ఉదయం కోసిన కూరగాయలు అదే రోజు మీ ఇంటికి చేరుతాయి.'],
    ['cooking', 'అసలైన రుచి', 'సహజంగా పండిన కూరగాయల రుచి వంటలోనే తెలుస్తుంది.']]);
  T('millets_ad', 'ad', ['millets'], 'చిరుధాన్యాలు', 'Millets', ['చిరుధాన్య', 'millet'], [
    ['millets', 'రాగి, జొన్న, సజ్జ, కొర్ర', 'రాగి, జొన్న, సజ్జ, కొర్రలు. మన పెద్దలు తిన్న బలమైన ధాన్యాలు.'],
    ['rain', 'తక్కువ నీటితో పంట', 'చిరుధాన్యాలు తక్కువ నీటితో, రసాయనాలు లేకుండానే బాగా పండుతాయి.'],
    ['health', 'పీచు | ఖనిజాలు | శక్తి | బలం', 'వీటిలో పీచు పదార్థం ఎక్కువ. కడుపు నిండుగా ఉంటుంది.'],
    ['cooking', 'రాగి జావ, జొన్న రొట్టె', 'రాగి జావ, జొన్న రొట్టె, కొర్ర అన్నం. రుచిగా, సులువుగా చేసుకోవచ్చు.'],
    ['family', 'మళ్లీ మన భోజనం', 'మన పాత భోజనాన్ని మళ్లీ మన ఇంటికి తీసుకొద్దాం.']]);
  T('honey_ad', 'ad', ['honey'], 'సహజ తేనె', 'Natural honey', ['తేనె', 'honey'], [
    ['bees', 'పూల నుండి తేనె', 'తేనెటీగలు ఎన్నో పూల నుండి మకరందం సేకరించి తేనె తయారు చేస్తాయి.'],
    ['trees', 'రసాయనాలు లేని తోట', 'రసాయనాలు చల్లని మా తోటలో తేనెటీగల పెట్టెలు పెడతాం.'],
    ['points', 'చక్కెర కలపలేదు | వేడి చేయలేదు | సహజం', 'చక్కెర కలపని, వేడి చేయని, సహజమైన తేనె.'],
    ['family', 'ఇంట్లో అందరికీ', 'గోరువెచ్చని నీళ్లలో, రొట్టెతో, ఎలాగైనా తీసుకోవచ్చు.'],
    ['children', 'పసిపిల్లలకు వద్దు', 'ఒక సంవత్సరం లోపు పసిపిల్లలకు తేనె ఇవ్వకూడదని డాక్టర్లు చెబుతారు.']]);
  T('order_how', 'ad', ['all', 'eggs'], 'ఆర్డర్ చేయడం ఎలా?', 'How to order', ['ఆర్డర్', 'కొనడం', 'order', 'buy'], [
    ['phone', 'వాట్సాప్ లో మెసేజ్', 'మాకు వాట్సాప్ లో మీ పేరు, ఊరు, ఎన్ని ట్రేలు కావాలో పంపండి.'],
    ['points', 'పేరు | ఊరు | ఎన్ని కావాలి', 'పేరు, ఊరు, ఎన్ని కావాలో. అంతే చాలు.'],
    ['eggs', 'తాజాగా ప్యాక్', 'మీ ఆర్డర్ ను అదే రోజు తాజాగా ప్యాక్ చేస్తాం.'],
    ['delivery', 'ఇంటికే డెలివరీ', 'ఆంధ్రప్రదేశ్, తెలంగాణ లో ఎక్కడ ఉన్నా మీ ఇంటికే పంపిస్తాం.']]);

  T('jeevamrutham', 'tips', ['all', 'veg'], 'జీవామృతం తయారీ', 'How to make Jeevamrutham', ['జీవామృత', 'jeevamrut', 'jivamrut', 'జీవ'], [
    ['soil', 'మట్టికి ప్రాణం', 'జీవామృతం మట్టిలో మంచి సూక్ష్మజీవులను పెంచి, మట్టికి ప్రాణం పోస్తుంది.'],
    ['points', '200 లీ నీళ్లు | 10 కిలోల ఆవు పేడ | 5–10 లీ గోమూత్రం', 'ఒక ఎకరానికి, రెండు వందల లీటర్ల నీళ్లు, పది కిలోల నాటు ఆవు పేడ, ఐదు నుండి పది లీటర్ల గోమూత్రం తీసుకోండి.'],
    ['points', '2 కిలోల బెల్లం | 2 కిలోల శనగ పిండి | గుప్పెడు పొలం మట్టి', 'దానికి రెండు కిలోల బెల్లం, రెండు కిలోల శనగ పిండి, ఒక గుప్పెడు పొలం గట్టు మట్టి కలపండి.'],
    ['jeevamrutham', 'డ్రమ్ లో కలపండి', 'అన్నింటినీ ఒక డ్రమ్ లో వేసి, కర్రతో బాగా కలపండి.'],
    ['jeevamrutham', 'రోజుకు రెండుసార్లు తిప్పండి', 'డ్రమ్ ను నీడలో ఉంచి, గోనె సంచి కప్పండి. ఉదయం, సాయంత్రం కర్రతో తిప్పండి.'],
    ['number', '48 గంటలు', 'రెండు నుండి మూడు రోజుల్లో జీవామృతం సిద్ధం అవుతుంది.'],
    ['veg', 'సాగు నీటితో పొలానికి', 'తయారైన వారం రోజుల్లోపు, సాగు నీటితో కలిపి పొలానికి పారించండి.'],
    ['grow', 'పచ్చని పంట', 'కొన్ని నెలల్లోనే మట్టి మెత్తబడి, వానపాములు పెరిగి, పంట పచ్చగా ఉంటుంది.']]);
  T('hens_care', 'tips', ['eggs'], 'నాటు కోళ్ల పెంపకం చిట్కాలు', 'Country chicken care tips', ['పెంపకం', 'కోళ్ల పెంప', 'poultry', 'rearing', 'care'], [
    ['hens', 'ఆరుబయట తిరగనివ్వండి', 'కోళ్లను పగలు ఆరుబయట తిరగనివ్వండి. ఎండ, మట్టి, పురుగులు వాటికి మంచివి.'],
    ['rain', 'శుభ్రమైన నీళ్లు', 'రోజూ శుభ్రమైన, తాజా నీళ్లు పెట్టండి. నీటి పాత్రలు కడుగుతూ ఉండండి.'],
    ['millets', 'గింజలు, ఆకుకూరలు', 'నూకలు, జొన్నలు, సజ్జలు, ఆకుకూరలు, కూరగాయల తొక్కలు పెట్టొచ్చు.'],
    ['village', 'రాత్రికి భద్రమైన గూడు', 'రాత్రి పూట కుక్కలు, పాములు, పిల్లుల నుండి కాపాడే భద్రమైన గూడు ఉండాలి.'],
    ['nest', 'పొడిగా, శుభ్రంగా', 'గూడులో వరి పొట్టు లేదా గడ్డి పరిచి, పొడిగా, శుభ్రంగా ఉంచండి.'],
    ['farmer', 'పశువైద్యుని సలహా', 'మీ దగ్గరి పశువైద్యుని సలహాతో సమయానికి టీకాలు వేయించండి.'],
    ['chicks', 'కోడిపిల్లలకు వెచ్చదనం', 'చిన్న కోడిపిల్లలను మొదటి కొన్ని వారాలు వెచ్చగా, జాగ్రత్తగా చూసుకోండి.']]);
  T('neem_pest', 'tips', ['veg', 'greens'], 'వేప కషాయంతో పురుగుల నివారణ', 'Neem spray for pests', ['వేప', 'పురుగు', 'కషాయ', 'neem', 'pest', 'insect'], [
    ['veg', 'రసాయన మందులు వద్దు', 'కూరగాయలకు పురుగు పట్టిందా? రసాయన మందులు అవసరం లేదు.'],
    ['trees', 'వేప ఆకులు', 'ఐదు కిలోల వేప ఆకులను మెత్తగా నూరండి.'],
    ['jeevamrutham', 'నానబెట్టండి', 'వంద లీటర్ల నీళ్లలో ఈ ముద్దను, ఐదు లీటర్ల గోమూత్రం, రెండు కిలోల ఆవు పేడతో కలిపి, ఒకటి రెండు రోజులు నానబెట్టండి.'],
    ['points', 'వడకట్టండి | సాయంత్రం చల్లండి | ఆకుల కింద కూడా', 'బాగా వడకట్టి, సాయంత్రం పూట ఆకుల పైన, కింద కూడా చల్లండి.'],
    ['bees', 'రసాయనాల కంటే సురక్షితం', 'ఇది సహజమైనది కాబట్టి రసాయన మందుల కంటే మట్టికి, తేనెటీగలకు చాలా సురక్షితం.'],
    ['grow', 'ఆరోగ్యమైన మొక్కలు', 'వారానికి ఒకసారి చల్లితే మొక్కలు ఆరోగ్యంగా ఉంటాయి.']]);
  T('soil_health', 'tips', ['all'], 'మట్టి ఆరోగ్యం – వానపాములు', 'Healthy soil & earthworms', ['మట్టి', 'వానపాము', 'soil', 'earthworm'], [
    ['soil', 'వానపాము – రైతు మిత్రుడు', 'వానపామును రైతు మిత్రుడు అంటారు. ఎందుకో తెలుసా?'],
    ['soil', 'మట్టిని గుల్ల చేస్తాయి', 'వానపాములు మట్టిలో దారులు చేసి, గాలి, నీరు వేర్ల దాకా వెళ్లేలా చేస్తాయి.'],
    ['grow', 'సహజ ఎరువు', 'అవి ఎండు ఆకులు, చెత్త తిని, మొక్కలకు బలమైన ఎరువుగా మారుస్తాయి.'],
    ['chemical_no', 'రసాయనాలతో తగ్గిపోతాయి', 'రసాయన ఎరువులు, మందులు ఎక్కువైతే వానపాములు తగ్గిపోతాయి.'],
    ['points', 'ఆకులు కప్పండి | జీవామృతం వాడండి | రసాయనాలు తగ్గించండి', 'నేలపై ఎండు ఆకులు కప్పండి, జీవామృతం వాడండి, రసాయనాలు తగ్గించండి.'],
    ['veg', 'మట్టి బాగుంటే పంట బాగు', 'మట్టి బాగుంటే పంట బాగుంటుంది. పంట బాగుంటే మనం బాగుంటాం.']]);
  T('compost', 'tips', ['all', 'veg'], 'ఇంట్లోనే కంపోస్ట్ ఎరువు', 'Home compost', ['కంపోస్ట్', 'ఎరువు', 'compost', 'manure', 'fertiliser', 'fertilizer'], [
    ['cooking', 'వంటింటి వ్యర్థాలు', 'కూరగాయల తొక్కలు, మిగిలిన ఆకులు చెత్తలో పడేయకండి.'],
    ['soil', 'పొరలుగా వేయండి', 'ఒక గుంటలో లేదా డ్రమ్ లో, తడి చెత్త, ఎండు ఆకులు పొరలు పొరలుగా వేయండి.'],
    ['rain', 'కొద్దిగా తేమ', 'పైన కొంచెం మట్టి వేసి, కొద్దిగా నీళ్లు చల్లి తేమగా ఉంచండి.'],
    ['farmer', 'వారానికోసారి కలపండి', 'వారానికి ఒకసారి కర్రతో కలుపుతూ ఉండండి.'],
    ['number', '45 రోజులు', 'నలభై ఐదు నుండి అరవై రోజుల్లో నల్లటి, వాసన లేని కంపోస్ట్ ఎరువు సిద్ధం.'],
    ['veg', 'మొక్కలకు బలం', 'ఈ ఎరువు పెరటి మొక్కలకు, కుండీల మొక్కలకు చాలా బలం.']]);
  T('water_save', 'tips', ['all'], 'నీటి పొదుపు', 'Saving water', ['నీటి', 'నీరు', 'వర్ష', 'డ్రిప్', 'water', 'rain', 'drip'], [
    ['rain', 'ప్రతి చుక్క విలువైనది', 'వర్షపు ప్రతి చుక్కా రైతుకు బంగారం లాంటిది.'],
    ['farm', 'పొలంలో నీటి కుంట', 'పొలంలో చిన్న నీటి కుంట తవ్వితే, వర్షపు నీరు నిలిచి భూగర్భ జలం పెరుగుతుంది.'],
    ['grow', 'డ్రిప్ పద్ధతి', 'డ్రిప్ పద్ధతిలో నీరు నేరుగా వేర్లకే అందుతుంది. చాలా నీరు ఆదా అవుతుంది.'],
    ['soil', 'ఆకులతో కప్పండి', 'మొక్కల చుట్టూ ఎండు ఆకులు, గడ్డి కప్పితే తేమ త్వరగా ఆరిపోదు.'],
    ['sunrise', 'ఉదయం, సాయంత్రం నీళ్లు', 'మండే ఎండలో కాకుండా, ఉదయం లేదా సాయంత్రం నీళ్లు పెట్టండి.'],
    ['points', 'నీటి కుంట | డ్రిప్ | ఆకుల కప్పు', 'నీటి కుంట, డ్రిప్, ఆకుల కప్పు. ఈ మూడు పాటిస్తే నీటి కొరత తగ్గుతుంది.']]);
  T('millets_farming', 'tips', ['millets'], 'చిరుధాన్యాల సాగు', 'Growing millets', ['సాగు', 'పండించ', 'grow millet', 'cultivat'], [
    ['millets', 'కరువులోనూ పండే పంట', 'చిరుధాన్యాలు తక్కువ వర్షంలో, మెట్ట భూముల్లో కూడా బాగా పండుతాయి.'],
    ['number', '90 రోజులు', 'చాలా చిరుధాన్యాలు మూడు నుండి నాలుగు నెలల్లో కోతకు వస్తాయి.'],
    ['soil', 'ఎరువులు తక్కువ', 'వీటికి రసాయన ఎరువులు దాదాపు అవసరం లేదు. పశువుల ఎరువు చాలు.'],
    ['paddy', 'వరి కంటే తక్కువ నీరు', 'వరితో పోలిస్తే చాలా తక్కువ నీటితో పండుతాయి.'],
    ['market', 'మంచి గిరాకీ', 'ఇప్పుడు పట్టణాల్లో చిరుధాన్యాలకు మంచి గిరాకీ ఉంది.'],
    ['points', 'రాగి | కొర్ర | సామ | అరికలు', 'రాగి, కొర్ర, సామ, అరికలు. మీ నేలకు సరిపోయేది ఎంచుకోండి.']]);
  T('kitchen_garden', 'tips', ['veg', 'greens'], 'పెరట్లో కూరగాయల తోట', 'Kitchen garden', ['పెరట', 'మేడ', 'కుండీ', 'terrace', 'kitchen garden', 'balcony', 'home garden'], [
    ['veg', 'మీ పెరట్లోనే తోట', 'కొద్దిగా స్థలం ఉంటే చాలు, మీ పెరట్లోనో, మేడ మీదో కూరగాయలు పండించొచ్చు.'],
    ['sunrise', 'రోజుకు 5 గంటల ఎండ', 'రోజుకు కనీసం ఐదు గంటలు ఎండ పడే చోటు ఎంచుకోండి.'],
    ['soil', 'మట్టి, ఎరువు', 'మట్టిలో సగం కంపోస్ట్ ఎరువు కలిపి కుండీలు లేదా సంచులు నింపండి.'],
    ['points', 'టమాట | వంకాయ | మిరప | ఆకుకూరలు', 'టమాట, వంకాయ, మిరప, తోటకూర, పాలకూర వంటివి సులువుగా పెరుగుతాయి.'],
    ['rain', 'కొంచెం కొంచెం నీళ్లు', 'రోజూ కొంచెం కొంచెం నీళ్లు పోయండి. నీళ్లు నిలవకుండా చూడండి.'],
    ['greens', 'మీ చేత్తో పండించినవి', 'మీ చేత్తో పండించిన కూరగాయల రుచి, సంతోషం వేరు.']]);

  T('chem_vs_nat', 'aware', ['all'], 'రసాయనాలు వద్దు – సహజమే ముద్దు', 'Chemical vs natural farming', ['రసాయన', 'సేంద్రియ', 'సహజ వ్యవసాయ', 'chemical', 'pesticide', 'organic', 'natural farming'], [
    ['chemical_no', 'రసాయనాల భారం', 'ఎక్కువ దిగుబడి కోసం ఎక్కువ రసాయనాలు వాడటం ఇప్పుడు అలవాటైపోయింది.'],
    ['soil', 'అలసిపోతున్న మట్టి', 'దీని వల్ల మట్టిలో మంచి సూక్ష్మజీవులు, వానపాములు తగ్గిపోతున్నాయి.'],
    ['rain', 'నీటిలోకి కూడా', 'ఆ రసాయనాలు వర్షపు నీటితో చెరువుల్లోకి, బావుల్లోకి కూడా చేరుతాయి.'],
    ['compare', 'సహజ వ్యవసాయం | రసాయన వ్యవసాయం', 'సహజ వ్యవసాయంలో పేడ, జీవామృతం, వేప కషాయం వంటివే వాడుతారు.'],
    ['grow', 'ఖర్చు తక్కువ', 'మొదట్లో కొంచెం ఓపిక కావాలి, కానీ ఖర్చు తగ్గుతుంది, మట్టి బలపడుతుంది.'],
    ['family', 'మన పిల్లల కోసం', 'మన పిల్లలకు మంచి మట్టి, మంచి నీరు, మంచి ఆహారం ఇవ్వడం మన బాధ్యత.']]);
  T('identify_eggs', 'aware', ['eggs'], 'అసలైన నాటు కోడి గుడ్డు ఎలా గుర్తించాలి?', 'How to identify real country eggs', ['గుర్తించ', 'నకిలీ', 'అసలైన', 'identify', 'fake', 'real', 'original'], [
    ['eggs', 'అసలా, నకిలీనా?', 'నాటు కోడి గుడ్లు అని చెప్పి అమ్మేవన్నీ అసలైనవి కావు.'],
    ['points', 'చిన్న సైజు | లేత రంగు పెంకు | గట్టి పెంకు', 'నాటు కోడి గుడ్డు సాధారణంగా చిన్నగా, లేత గోధుమ లేదా తెలుపు రంగులో ఉంటుంది.'],
    ['cooking', 'పచ్చసొన రంగు', 'పగలగొడితే పచ్చసొన ముదురు రంగులో, తెల్లసొన చిక్కగా ఉంటుంది.'],
    ['chemical_no', 'రంగు పూసిన గుడ్లు జాగ్రత్త', 'కొందరు ఫారం గుడ్లకు టీ డికాషన్ రంగు పూసి అమ్ముతారు. తడి గుడ్డతో రుద్దితే రంగు పోతే అది అసలైనది కాదు.'],
    ['farmer', 'నమ్మకమైన రైతు', 'అన్నింటికంటే ముఖ్యం, మీకు తెలిసిన, నమ్మకమైన రైతు దగ్గర కొనడం.'],
    ['hens', 'వచ్చి చూడండి', 'వీలైతే ఫార్మ్ కి వచ్చి కోళ్లను మీ కళ్లతో చూడండి. మేము ఎప్పుడూ స్వాగతిస్తాం.']]);
  T('eat_local', 'aware', ['all', 'veg'], 'మన ఊరి ఆహారం – సీజన్ ఆహారం', 'Eat local & seasonal', ['స్థానిక', 'సీజన్', 'కాలానికి', 'local', 'seasonal'], [
    ['market', 'దూరం నుండి వచ్చేవి', 'వేల కిలోమీటర్ల దూరం నుండి వచ్చే ఆహారం అంత తాజాగా ఉండదు.'],
    ['veg', 'దగ్గరి రైతు పంట', 'మీ దగ్గరి రైతు పండించింది తాజాగా, రుచిగా ఉంటుంది.'],
    ['trees', 'కాలానికి తగిన పండ్లు', 'వేసవిలో మామిడి, వర్షాకాలంలో నేరేడు, చలికాలంలో జామ. ఏ కాలంలో పండేవి ఆ కాలంలో తిందాం.'],
    ['delivery', 'రైతు దగ్గర నేరుగా', 'రైతు దగ్గర నేరుగా కొంటే, రైతుకీ న్యాయమైన ధర, మీకూ తాజాదనం.'],
    ['family', 'మన ఊరి ఆహారం', 'మన ఊరి ఆహారం, మన ఆరోగ్యం.']]);
  T('food_waste', 'aware', ['all'], 'ఆహారం వృథా చేయకండి', 'Do not waste food', ['వృథా', 'waste', 'food waste'], [
    ['paddy', 'ఒక్కో గింజ వెనక శ్రమ', 'మన పళ్లెంలోని ఒక్కో అన్నం గింజ వెనక రైతు నెలల తరబడి కష్టం ఉంది.'],
    ['rain', 'నీరు, ఎండ, చెమట', 'నీరు, ఎండ, మట్టి, రైతు చెమట. అన్నీ కలిస్తేనే ఆహారం.'],
    ['family', 'కావాల్సినంతే వడ్డించుకోండి', 'కావాల్సినంతే వడ్డించుకుందాం. మిగిలితే పంచుకుందాం.'],
    ['soil', 'తొక్కలు ఎరువుగా', 'కూరగాయల తొక్కలను కంపోస్ట్ చేసి మళ్లీ మట్టికే ఇద్దాం.'],
    ['quote', 'అన్నం పరబ్రహ్మ స్వరూపం', 'అన్నం పరబ్రహ్మ స్వరూపం అని మన పెద్దలు ఊరికే అనలేదు.']]);

  T('hen_lifecycle', 'kids', ['eggs'], 'గుడ్డు నుండి కోడి వరకు', 'Egg to hen – life cycle', ['జీవిత చక్ర', 'పొదగ', 'life cycle', 'hatch'], [
    ['nest', 'కోడి గుడ్లు పెడుతుంది', 'పిల్లలూ, కోడి గూటిలో గుడ్లు పెడుతుంది.'],
    ['nest', 'పొదగడం', 'తర్వాత ఆ గుడ్ల మీద కూర్చుని, తన రెక్కలతో వెచ్చగా ఉంచుతుంది. దీన్నే పొదగడం అంటారు.'],
    ['number', '21 రోజులు', 'సుమారు ఇరవై ఒక్క రోజులు ఓపికగా పొదుగుతుంది.'],
    ['chicks', 'కోడిపిల్ల బయటకు', 'ఆ తర్వాత చిన్న కోడిపిల్ల తన ముక్కుతో పెంకు పగలగొట్టుకుని బయటకు వస్తుంది!'],
    ['chicks', 'అమ్మ వెనకాలే', 'కోడిపిల్లలు అమ్మ వెనకాలే తిరుగుతూ, గింజలు ఏరుకోవడం నేర్చుకుంటాయి.'],
    ['hens', 'పెద్ద కోడిగా', 'ఐదారు నెలల్లో అవి పెద్ద కోళ్లుగా పెరిగి, మళ్లీ గుడ్లు పెడతాయి.'],
    ['points', 'గుడ్డు | కోడిపిల్ల | కోడి', 'గుడ్డు, కోడిపిల్ల, కోడి. మళ్లీ గుడ్డు. ఇదే జీవిత చక్రం!']]);
  T('milk_journey', 'kids', ['milk'], 'పాలు మన ఇంటికి ఎలా వస్తాయి?', 'How milk reaches home', ['ఎలా వస్తా', 'journey', 'where milk'], [
    ['dairy', 'ఆవు గడ్డి తింటుంది', 'ఆవు, గేదె పచ్చి గడ్డి తిని, నీళ్లు తాగుతాయి.'],
    ['sunrise', 'తెల్లవారుజామున', 'తెల్లవారుజామునే రైతు శుభ్రంగా చేతులు కడుక్కుని పాలు పితుకుతాడు.'],
    ['milk', 'వడకట్టి, క్యాన్ లో', 'పాలను శుభ్రమైన గుడ్డతో వడకట్టి క్యాన్లలో నింపుతారు.'],
    ['delivery', 'మన ఇంటికి', 'అక్కడి నుండి పాలు మన ఇంటికి చేరుతాయి.'],
    ['cooking', 'కాచి తాగాలి', 'ఇంట్లో అమ్మ పాలను బాగా కాచి ఇస్తుంది. కాచిన పాలే తాగాలి.'],
    ['children', 'ఆవుకు, రైతుకు థాంక్స్', 'ప్రతి గ్లాసు పాల వెనక ఆవు, రైతు కష్టం ఉంది. వాళ్లకు థాంక్స్ చెబుదాం!']]);
  T('bees_matter', 'kids', ['honey', 'all'], 'తేనెటీగలు ఎందుకు ముఖ్యం?', 'Why bees matter', ['తేనెటీగ', 'పుప్పొడి', 'bee', 'pollinat'], [
    ['bees', 'చిన్న తేనెటీగ, పెద్ద పని', 'చిన్న తేనెటీగ చేసే పని చాలా పెద్దది, పిల్లలూ!'],
    ['bees', 'పుప్పొడి మోసుకెళ్తుంది', 'అది ఒక పువ్వు నుండి మరో పువ్వుకు పుప్పొడి మోసుకెళ్తుంది.'],
    ['trees', 'పువ్వు నుండి కాయ', 'అలా పుప్పొడి చేరితేనే పువ్వులు కాయలుగా, పండ్లుగా మారతాయి.'],
    ['veg', 'మన కూరగాయలు', 'మనం తినే చాలా పండ్లు, కూరగాయలు తేనెటీగల సహాయంతోనే పండుతాయి.'],
    ['chemical_no', 'మందులతో ప్రమాదం', 'రసాయన మందులు తేనెటీగలకు ప్రమాదం.'],
    ['children', 'పూల మొక్కలు నాటుదాం', 'మన ఇంటి దగ్గర పూల మొక్కలు నాటి, తేనెటీగలకు స్నేహితులవుదాం!']]);
  T('seed_to_rice', 'kids', ['all'], 'విత్తనం నుండి అన్నం వరకు', 'From seed to rice', ['వరి', 'బియ్యం', 'అన్నం ఎలా', 'rice', 'paddy'], [
    ['grow', 'నారు పోయడం', 'ముందుగా రైతు వడ్ల విత్తనాలతో నారు పోస్తాడు.'],
    ['paddy', 'నాట్లు', 'నారు పెరిగాక, నీళ్లు నిండిన పొలంలో నాట్లు వేస్తారు.'],
    ['rain', 'నీరు, ఎండ, శ్రమ', 'నీరు, ఎండ, రైతు శ్రమతో వరి పచ్చగా పెరుగుతుంది.'],
    ['number', '120 రోజులు', 'దాదాపు నాలుగు నెలలకు వరి కంకులు బంగారు రంగులోకి మారతాయి.'],
    ['paddy', 'కోత, నూర్పిడి', 'అప్పుడు కోసి, నూర్చి, వడ్లను బియ్యంగా మారుస్తారు.'],
    ['family', 'మన పళ్లెంలో అన్నం', 'అలా అన్నం మన పళ్లెంలోకి వస్తుంది. అందుకే ఒక్క గింజ కూడా వృథా చేయొద్దు!']]);

  T('little_hen', 'moral', ['all', 'eggs'], 'కష్టపడిన కోడి కథ', 'The little hen (folk tale)', ['కష్టపడ', 'కష్టం', 'hard work', 'little red hen'], [
    ['farm', 'ఒక ఊరిలో ఒక కోడి', 'ఒక ఊరిలో ఒక చిన్న కోడి ఉండేది. దానికి పిల్లి, కుక్క, బాతు స్నేహితులు.'],
    ['millets', 'కొన్ని వడ్ల గింజలు', 'ఒక రోజు కోడికి కొన్ని వడ్ల గింజలు దొరికాయి.'],
    ['hens', '"ఎవరు సాయం చేస్తారు?"', '"ఈ గింజలు నాటడానికి ఎవరు సాయం చేస్తారు?" అని అడిగింది. "నేను చేయను" అన్నాయి అందరూ.'],
    ['grow', 'ఒంటరిగా నాటింది', 'సరే అని కోడి ఒక్కటే గింజలు నాటి, రోజూ నీళ్లు పోసింది.'],
    ['paddy', 'పంట పండింది', 'పంట కోయడానికి, నూర్చడానికి కూడా ఎవరూ రాలేదు. కోడి ఒక్కటే కష్టపడింది.'],
    ['cooking', 'కమ్మటి అన్నం', 'చివరికి కోడి కమ్మటి అన్నం వండింది. ఆ వాసనకు అందరూ పరుగెత్తుకొచ్చారు.'],
    ['chicks', '"మేం తింటాం!"', '"మేం తింటాం!" అన్నారు. కోడి నవ్వి, "కష్టపడిన నేను, నా పిల్లలు తింటాం" అంది.'],
    ['quote', 'కష్టపడితేనే ఫలితం', 'నీతి: కష్టపడిన వారికే ఫలితం దక్కుతుంది.']]);
  T('golden_egg', 'moral', ['eggs'], 'బంగారు గుడ్డు కథ', 'The golden egg (Aesop)', ['బంగారు', 'అత్యాశ', 'golden', 'greed'], [
    ['village', 'ఒక పేద రైతు', 'ఒక ఊరిలో ఒక పేద రైతు ఉండేవాడు. అతని దగ్గర ఒక అద్భుతమైన కోడి ఉండేది.'],
    ['nest', 'రోజుకో బంగారు గుడ్డు', 'ఆ కోడి రోజుకు ఒక బంగారు గుడ్డు పెట్టేది. రైతు ధనవంతుడయ్యాడు.'],
    ['farmer', 'అత్యాశ పుట్టింది', 'కానీ రైతుకు అత్యాశ పుట్టింది. "కోడి లోపల ఎన్నో గుడ్లు ఉంటాయి, ఒకేసారి తీసుకుంటా" అనుకున్నాడు.'],
    ['chemical_no', 'తొందరపాటు', 'తొందరపడి కోడిని కోశాడు. కానీ లోపల ఒక్క గుడ్డు కూడా లేదు!'],
    ['rain', 'అన్నీ పోయాయి', 'రోజూ వచ్చే బంగారు గుడ్డు కూడా పోయింది. రైతు చాలా బాధపడ్డాడు.'],
    ['quote', 'అత్యాశ వద్దు', 'నీతి: అత్యాశ వద్దు. ఓపికతో వచ్చే లాభమే నిలుస్తుంది.'],
    ['hens', 'మేము కూడా ఓపికగా', 'మా ఫార్మ్ లో కూడా అంతే. తొందర కోసం అడ్డదారులు తొక్కం, కోళ్లను ఓపికగా, సహజంగా పెంచుతాం.']]);
  T('mango_tree', 'moral', ['all'], 'తాత నాటిన మామిడి మొక్క', 'The old man and the mango tree', ['మొక్క నాట', 'చెట్టు', 'తాత', 'tree', 'plant'], [
    ['trees', 'మొక్క నాటుతున్న తాత', 'ఒక తాత ఎండలో మామిడి మొక్క నాటుతున్నాడు.'],
    ['children', '"ఎందుకు తాతా?"', 'ఒక అబ్బాయి అడిగాడు: "తాతా, ఈ చెట్టు పెరిగేసరికి మీరు ఉంటారా? ఎందుకు నాటుతున్నారు?"'],
    ['farmer', 'తాత జవాబు', 'తాత నవ్వి అన్నాడు: "నేను తినే మామిడి పండ్లు మా తాత నాటిన చెట్టువి."'],
    ['trees', 'రేపటి తరం కోసం', '"ఈ మొక్క నా మనవళ్ల కోసం. మనం చేసే మంచి, రేపటి తరానికి నీడ అవుతుంది."'],
    ['quote', 'రేపటి కోసం ఈరోజే', 'నీతి: రేపటి తరం కోసం ఈరోజే మంచి పని మొదలుపెట్టాలి.'],
    ['soil', 'మట్టిని కాపాడుదాం', 'సహజ వ్యవసాయం కూడా అంతే. మన పిల్లల కోసం ఈరోజే మట్టిని కాపాడుదాం.']]);
  T('honest_milkman', 'moral', ['milk'], 'నిజాయితీ గల పాలవాడు', 'The honest milkman', ['నిజాయితీ', 'కల్తీ', 'honest', 'adulter'], [
    ['village', 'ఇద్దరు పాలవాళ్లు', 'ఒక ఊరిలో రాము, సోము అనే ఇద్దరు పాలవాళ్లు ఉండేవారు.'],
    ['milk', 'నీళ్లు కలిపిన సోము', 'ఎక్కువ డబ్బు కోసం సోము పాలలో నీళ్లు కలిపేవాడు.'],
    ['dairy', 'స్వచ్ఛమైన పాలు', 'రాము మాత్రం తన ఆవును బాగా చూసుకుని, స్వచ్ఛమైన పాలే ఇచ్చేవాడు.'],
    ['family', 'ప్రజలు గుర్తించారు', 'కొన్నాళ్లకు ప్రజలు తేడా గుర్తించారు. అందరూ రాము దగ్గరే పాలు కొనడం మొదలుపెట్టారు.'],
    ['market', 'నమ్మకమే ఆస్తి', 'సోము వ్యాపారం ఆగిపోయింది. రాము వ్యాపారం ఊరంతా పెరిగింది.'],
    ['quote', 'నిజాయితీయే అసలైన లాభం', 'నీతి: నిజాయితీయే అసలైన లాభం. నమ్మకం ఒక్కసారి పోతే తిరిగి రాదు.']]);

  T('egg_nutrition', 'health', ['eggs'], 'రోజుకో గుడ్డు – ఆరోగ్యానికి తోడు', 'An egg a day', ['ప్రోటీన్', 'పోషక', 'protein', 'nutrition'], [
    ['eggs', 'చిన్న గుడ్డు, పెద్ద బలం', 'చిన్న గుడ్డులో పెద్ద బలం ఉంది.'],
    ['number', '6 గ్రాముల ప్రోటీన్', 'ఒక గుడ్డులో సుమారు ఆరు గ్రాముల ప్రోటీన్ ఉంటుంది.'],
    ['health', 'ప్రోటీన్ | విటమిన్లు | ఖనిజాలు | శక్తి', 'ప్రోటీన్ తో పాటు విటమిన్లు, ఖనిజాలు కూడా ఉంటాయి.'],
    ['children', 'పిల్లల ఎదుగుదల', 'ఎదిగే పిల్లలకు, చదువుకునే విద్యార్థులకు గుడ్డు మంచి ఆహారం.'],
    ['farmer', 'కష్టపడే వారికి', 'రోజంతా కష్టపడే వారికి కూడా గుడ్డు మంచి బలం.'],
    ['cooking', 'బాగా ఉడికించి తినండి', 'గుడ్లను బాగా ఉడికించి లేదా వండి తినండి.'],
    ['points', 'ఆరోగ్య సమస్యలు ఉంటే | డాక్టర్ సలహా తీసుకోండి', 'ఏవైనా ఆరోగ్య సమస్యలు ఉంటే, మీ డాక్టర్ సలహా ప్రకారం తీసుకోండి.']]);
  T('millets_health', 'health', ['millets'], 'చిరుధాన్యాలతో ఆరోగ్యం', 'Millets for health', ['చిరుధాన్యాల ఆరోగ్య', 'millet benefit', 'millet health'], [
    ['millets', 'మన పెద్దల ఆహారం', 'మన తాతలు, అమ్మమ్మలు రోజూ తిన్నది చిరుధాన్యాలే.'],
    ['health', 'పీచు | ఇనుము | కాల్షియం | శక్తి', 'వీటిలో పీచు పదార్థం ఎక్కువ. రాగిలో కాల్షియం, సజ్జల్లో ఇనుము ఉంటాయి.'],
    ['family', 'కడుపు నిండుగా', 'నెమ్మదిగా అరుగుతాయి కాబట్టి ఎక్కువ సేపు కడుపు నిండుగా ఉంటుంది.'],
    ['cooking', 'రుచికరమైన వంటలు', 'రాగి సంగటి, జొన్న రొట్టె, కొర్ర ఉప్మా. రుచికి రుచి, బలానికి బలం.'],
    ['points', 'వారానికి కొన్ని రోజులు | అన్నానికి బదులుగా', 'వారానికి కొన్ని రోజులు, అన్నానికి బదులుగా చిరుధాన్యాలు తిని చూడండి.'],
    ['quote', 'ఆరోగ్యమే మహాభాగ్యం', 'ఆరోగ్యమే మహాభాగ్యం.']]);
  T('greens_health', 'health', ['greens'], 'ఆకుకూరలు – ఆరోగ్యానికి గని', 'Leafy greens', ['ఆకుకూర', 'greens', 'spinach', 'leafy'], [
    ['greens', 'రోజూ ఒక ఆకుకూర', 'పాలకూర, తోటకూర, మెంతికూర, గోంగూర. రోజూ ఏదో ఒక ఆకుకూర తినండి.'],
    ['health', 'ఇనుము | పీచు | విటమిన్లు | ఖనిజాలు', 'ఆకుకూరల్లో ఇనుము, పీచు, విటమిన్లు పుష్కలంగా ఉంటాయి.'],
    ['rain', 'బాగా కడగండి', 'వండే ముందు ఆకుకూరలను నీళ్లలో రెండు మూడు సార్లు బాగా కడగండి.'],
    ['cooking', 'మరీ ఉడికించొద్దు', 'మరీ ఎక్కువ సేపు ఉడికిస్తే పోషకాలు తగ్గుతాయి.'],
    ['children', 'పిల్లలకు అలవాటు', 'చిన్నప్పటి నుండే పిల్లలకు ఆకుకూరలు అలవాటు చేయండి.']]);

  T('sankranti', 'fest', ['all'], 'సంక్రాంతి శుభాకాంక్షలు', 'Sankranti', ['సంక్రాంతి', 'భోగి', 'sankranti', 'pongal'], [
    ['village', 'పల్లెకు పండుగ', 'సంక్రాంతి అంటే పల్లెటూరి పండుగ, రైతుల పండుగ.'],
    ['paddy', 'కొత్త పంట', 'కొత్త పంట ఇంటికి వచ్చిన ఆనందంలో అందరం కలిసి జరుపుకుంటాం.'],
    ['points', 'భోగి | సంక్రాంతి | కనుమ', 'భోగి మంటలు, సంక్రాంతి ముగ్గులు, కనుమ నాడు పశువుల పూజ.'],
    ['dairy', 'పశువులకు కృతజ్ఞత', 'మనకు అండగా ఉండే ఆవులు, ఎద్దులకు కృతజ్ఞత చెప్పే రోజు కనుమ.'],
    ['cooking', 'పిండి వంటలు', 'అరిసెలు, చక్కిలాలు, పొంగలి. ఇంటింటా పిండి వంటల ఘుమఘుమలు.'],
    ['family', 'సంక్రాంతి శుభాకాంక్షలు', '{farm} కుటుంబం తరఫున మీకు, మీ కుటుంబానికి సంక్రాంతి శుభాకాంక్షలు!']]);
  T('ugadi', 'fest', ['all'], 'ఉగాది శుభాకాంక్షలు', 'Ugadi', ['ఉగాది', 'ugadi', 'new year'], [
    ['sunrise', 'తెలుగు కొత్త సంవత్సరం', 'ఉగాది తెలుగు వారి కొత్త సంవత్సరం.'],
    ['trees', 'మామిడి తోరణాలు', 'మామిడి తోరణాలు, వేప పూత, కొత్త చిగుళ్లతో ప్రకృతి కళకళలాడుతుంది.'],
    ['points', 'తీపి | పులుపు | చేదు | కారం | ఉప్పు', 'ఉగాది పచ్చడిలో ఆరు రుచులు. తీపి, పులుపు, చేదు, కారం, ఉప్పు, వగరు.'],
    ['quote', 'అన్ని రుచుల జీవితం', 'జీవితంలో సుఖం, దుఃఖం అన్నింటినీ సమానంగా స్వీకరించాలని ఈ పచ్చడి చెబుతుంది.'],
    ['family', 'ఉగాది శుభాకాంక్షలు', '{farm} కుటుంబం తరఫున అందరికీ ఉగాది శుభాకాంక్షలు!']]);

  /* ---------- words that point to a kind, a product or a picture ---------- */
  const CATKW = { ad: ['ప్రకటన', 'అమ్మ', 'ఆఫర్', 'కొనండి', 'advert', ' ad ', 'sale', 'offer', 'promo', 'marketing', 'sell'], tips: ['చిట్కా', 'ఎలా', 'తయారీ', 'సాగు', 'పెంపకం', 'tip', 'how to', 'guide', 'make'], aware: ['అవగాహన', 'జాగ్రత్త', 'awareness', 'aware'], kids: ['పిల్ల', 'విద్యార్థ', 'నేర్చు', 'kid', 'child', 'school', 'student', 'learn'], moral: ['కథ', 'నీతి', 'story', 'moral', 'tale'], health: ['ఆరోగ్య', 'పోషక', 'health', 'benefit', 'nutrition'], fest: ['పండుగ', 'శుభాకాంక్ష', 'festival', 'wishes', 'greeting'] };
  const PRODKW = { eggs: ['గుడ్డు', 'గుడ్లు', 'కోడి', 'కోళ్ల', 'egg', 'hen', 'chicken', 'poultry'], milk: ['పాలు', 'పాల', 'ఆవు', 'గేదె', 'నెయ్యి', 'పెరుగు', 'వెన్న', 'milk', 'dairy', 'cow', 'buffalo', 'ghee', 'curd', 'butter'], veg: ['కూరగాయ', 'టమాట', 'వంకాయ', 'మిర్చి', 'మిరప', 'బెండ', 'vegetable', 'veggie', 'tomato', 'brinjal'], greens: ['ఆకుకూర', 'పాలకూర', 'తోటకూర', 'గోంగూర', 'మెంతి', 'greens', 'spinach', 'leafy'], millets: ['చిరుధాన్య', 'రాగి', 'జొన్న', 'సజ్జ', 'కొర్ర', 'సామ', 'అరిక', 'millet', 'ragi', 'jowar', 'bajra'], honey: ['తేనె', 'honey'] };
  const TAGKW = [['number', /(₹|రూపాయ|\brs\.?\s|rupee)/i], ['eggs', /గుడ్డు|గుడ్లు|ట్రే|\beggs?\b|tray/i], ['chicks', /కోడిపిల్ల|chick/i], ['hens', /కోడి|కోళ్ల|\bhens?\b|chicken/i], ['ghee', /నెయ్యి|పెరుగు|వెన్న|ghee|curd|butter/i], ['milk', /పాలు|పాల |milk/i], ['dairy', /ఆవు|గేదె|cow|buffalo/i], ['greens', /ఆకుకూర|పాలకూర|తోటకూర|గోంగూర|greens|spinach/i], ['veg', /కూరగాయ|టమాట|వంకాయ|vegetable|tomato/i], ['millets', /చిరుధాన్య|రాగి|జొన్న|సజ్జ|కొర్ర|millet|ragi|jowar/i], ['bees', /తేనె|honey|bee/i], ['delivery', /డెలివరీ|పంపి|పంపుతా|delivery|deliver|ship/i], ['phone', /ఆర్డర్|వాట్సాప్|కాల్|order|whatsapp|call/i], ['soil', /మట్టి|ఎరువు|soil|manure|compost/i], ['rain', /వర్ష|నీటి|నీరు|rain|water/i], ['family', /కుటుంబ|పిల్ల|అమ్మ|family|children|kids/i], ['market', /మార్కెట్|సంత|market/i], ['cooking', /వంట|కూర|cook|recipe/i], ['trees', /చెట్టు|మొక్క|tree|plant/i], ['paddy', /వరి|బియ్యం|rice|paddy/i]];
  const has = (s, list) => list.some(w => s.includes(w.toLowerCase()));
  function detect(p) {
    const s = ' ' + String(p || '').toLowerCase() + ' ', cats = [], prods = [], hits = {};
    Object.entries(CATKW).forEach(([k, l]) => { if (has(s, l)) cats.push(k); });
    Object.entries(PRODKW).forEach(([k, l]) => { if (has(s, l)) prods.push(k); });
    LIB.forEach(t => { const n = t.kw.filter(w => s.includes(w.toLowerCase())).length + (s.includes(t.n.toLowerCase()) ? 3 : 0); if (n) hits[t.id] = n; });
    return { cats, prods, hits };
  }
  const tagFor = s => { for (const [t, re] of TAGKW) if (re.test(s)) return t; return 'farm'; };
  const isRequest = s => /వీడియో|గురించి|చేయి|చేయండి|కావాలి|తయారు చేయ|నిమిష|సెకన|video|about|make|create|minute|second|reel/i.test(s);
  /* the family's own sentences become scenes too ("we now have honey, ₹600 a kilo") */
  async function ownBeats(p) {
    const out = [];
    const names = new Set(LIB.map(t => t.n.replace(/[?!.\s]+$/, '')));
    for (let s of String(p || '').split(/[.!?।\n]+/).map(q => q.trim()).filter(q => q.length >= 12 && !isRequest(q) && !names.has(q)).slice(0, 8)) {
      const orig = s, enWords = (s.match(/[A-Za-z]{2,}/g) || []).length;
      if (enWords && window.TeluguConvert) { let r = null; try { r = await TeluguConvert.convert(s); } catch (e) {} if (r && (r.how === 'online' || enWords < 4)) s = r.text; else { ownBeats.skipped = true; continue; } }
      const tag = tagFor(orig + ' ' + s); let cap = s.split(/\s+/).slice(0, 5).join(' ');
      if (tag === 'number') { const m = s.match(/(\d[\d,]*)/); cap = m ? `${m[1]} రూపాయలు` : cap; }
      if (cap.length > 32) cap = cap.slice(0, 30) + '…';
      out.push([tag, cap, /[.!?]$/.test(s) ? s : s + '.']);
    }
    return out;
  }

  /* ---------- the offline writer ---------- */
  const rnd = s => { let v = (s * 9301 + 49297) % 233280 || 7; return () => (v = (v * 9301 + 49297) % 233280) / 233280; };
  const X = s => (window.Studio && Studio.expand ? Studio.expand(s) : String(s || '').replace(/\{farm\}/g, D.farm || '').replace(/\{phone\}/g, SF.phFmt()).replace(/\{town\}/g, SF.town()).replace(/\{price\}/g, SF.priceLine()));
  const est = b => b[0] === 'title' ? 4.2 : Math.max(4, X(b[2]).length / 12 + 1.1);
  const ORD = ['మొదటిగా', 'రెండవది', 'మూడవది', 'నాల్గవది', 'ఐదవది', 'ఆరవది', 'ఏడవది', 'ఎనిమిదవది', 'తొమ్మిదవది', 'పదవది', 'పదకొండవది', 'పన్నెండవది', 'పదమూడవది', 'పద్నాలుగవది', 'పదిహేనవది', 'పదహారవది'];
  const INTRO = { ad: '{farm} నుండి మీకు నమస్కారం.', tips: 'నమస్కారం! ఈరోజు ఒక ఉపయోగకరమైన విషయం తెలుసుకుందాం.', aware: 'నమస్కారం! ఈరోజు ఒక ముఖ్యమైన విషయం గురించి మాట్లాడుకుందాం.', kids: 'పిల్లలూ, నమస్కారం! ఈరోజు ఒక కొత్త విషయం నేర్చుకుందాం.', moral: 'రండి, ఒక చక్కటి కథ విందాం.', health: 'నమస్కారం! ఆరోగ్యం గురించి కొన్ని మంచి మాటలు.', fest: '{farm} కుటుంబం నుండి మీకు పండుగ శుభాకాంక్షలు.' };
  const SHOW = { ad: '{farm} – సహజ ఉత్పత్తులు', tips: 'సహజ వ్యవసాయం – మంచి చిట్కాలు', aware: 'తెలుసుకుందాం – జాగ్రత్తపడదాం', kids: 'పిల్లల కోసం – పొలం పాఠాలు', moral: 'పల్లె నీతి కథలు', health: 'సహజ ఆహారం – ఆరోగ్యం', fest: 'పండుగ శుభాకాంక్షలు' };
  const CTA = c => c === 'ad' || c === 'health' || c === 'fest' || ((window.MoreScripts || {}).cats || {})[c] ? ['cta', 'ఇప్పుడే ఆర్డర్ చేయండి', 'ఆర్డర్ కోసం ఇప్పుడే కాల్ లేదా వాట్సాప్ చేయండి. {phone}.'] : ['cta', 'నచ్చితే షేర్ చేయండి', 'ఈ వీడియో నచ్చితే మీ వాళ్లకు షేర్ చేయండి. సహజ ఉత్పత్తుల కోసం {farm}, {phone}.'];
  const TAGS_TE = { ad: '#సహజఉత్పత్తులు #naturalproducts #farmfresh', tips: '#వ్యవసాయచిట్కాలు #naturalfarming #organicfarming #farmingtips', aware: '#అవగాహన #naturalfarming #healthyfood', kids: '#పిల్లలకోసం #kidslearning #farmlife', moral: '#నీతికథలు #telugustories #moralstories', health: '#ఆరోగ్యం #healthyliving #nutrition', fest: '#పండుగ #festival #telugu' };
  const PTAGS = { eggs: '#నాటుకోడిగుడ్లు #countryeggs #desieggs', milk: '#స్వచ్ఛమైనపాలు #puremilk #ghee', veg: '#సహజకూరగాయలు #organicvegetables', greens: '#ఆకుకూరలు #greens', millets: '#చిరుధాన్యాలు #millets', honey: '#తేనె #naturalhoney' };
  { const M = window.MoreScripts; if (M) { M.L.forEach(t => LIB.push(t)); Object.entries(M.cats).forEach(([k, v]) => { CATS[k] = v.c; CATKW[k] = v.kw; INTRO[k] = v.intro; SHOW[k] = v.show; TAGS_TE[k] = v.tags; MUSIC[k] = v.music; }); } }
  const dur = bs => bs.reduce((a, b) => a + est(b), 0);

  async function writeOffline(o) {
    const r = rnd(o.seed || 1), det = detect(o.prompt), forced = o.topic && LIB.find(t => t.id === o.topic);
    const cats = o.cat ? [o.cat] : det.cats, prods = o.prod && o.prod !== 'all' ? [o.prod] : det.prods;
    const score = t => (forced === t ? 100 : 0) + (det.hits[t.id] || 0) * 6 + (cats.includes(t.cat) ? 4 : 0) + (prods.some(p => t.prods.includes(p)) ? 3 : prods.length ? -1 : 0) + (!cats.length && !prods.length && t.cat === 'ad' ? 1 : 0) + r() * 1.6;
    const sorted = LIB.map(t => [score(t), t]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    ownBeats.skipped = false; const own = await ownBeats(o.prompt), target = o.len || 60;
    const top = sorted[0], cat = o.cat || (forced ? forced.cat : cats[0] || top.cat);
    let body = [], title = '', note = '', used = [];
    if (target <= 75) {
      used = [top]; body = [...own, ...top.b];
      if (!/moral|kids|tips|trailer|story|faq|recipe|fest|talk|comedy/.test(top.cat)) while (body.length > own.length + 3 && dur(body) + 10 > target) body.pop();
      else if (dur(body) + 10 > target + 15) note = 'పూర్తిగా చెప్పడానికి వీడియో కొంచెం పెద్దదైంది.';
      title = own.length && !forced ? (o.prompt.length <= 40 ? o.prompt : top.n) : top.n;
    } else {
      let tot = 10 + dur(own);
      for (const t of sorted) {
        if (tot >= target * 0.95) break;
        const d = 3.6 + dur(t.b); if (used.length && tot + d > target * 1.15 && tot >= target * 0.8) continue;
        used.push(t); tot += d;
      }
      if (cat === 'ad' && !used.some(t => t.id === 'order_how')) used.push(LIB.find(t => t.id === 'order_how'));
      body = [...own];
      used.forEach((t, i) => { body.push(['chapter', `${i + 1} · ${t.n}`, `${ORD[i] || (i + 1) + 'వ భాగం'}, ${t.n.replace(/[?!]$/, '')}.`]); body.push(...t.b); });
      const short = String(o.prompt || '').trim();
      title = short && short.length <= 40 && !/[.!?]/.test(short) && !isRequest(short) ? short : forced ? forced.n : SHOW[cat];
      if (dur(body) + 10 < target * 0.8) note = 'ఈ విషయం మీద ఫోన్ లో ఉన్న మాటలు ఇంతే – ఇంకా పెద్ద వీడియో కోసం Google AI వాడండి లేదా మీ మాటలు జోడించండి.';
    }
    if (ownBeats.skipped) note = (note ? note + ' ' : '') + 'మీ English మాటలను ఇంటర్నెట్ లేక తెలుగులోకి మార్చలేకపోయాం – తెలుగులో చెప్పండి, లేదా Google AI వాడండి.';
    const beats = [...(/trailer|daily|talk|comedy/.test(cat) && target <= 75 ? [] : [['title', title, INTRO[cat]]]), ...body, CTA(cat)], snap = cat === 'trailer' && target <= 75;
    const scenes = beats.map(([tag, cap, say, cine, vo]) => ({ tag, cap, say, pr: '', cine: cine || null, vo: vo || '', sec: snap && tag !== 'cta' ? 2.6 : 0 }));
    const pt = [...new Set(used.flatMap(t => t.prods).filter(p => PTAGS[p]))].slice(0, 2).map(p => PTAGS[p]).join(' ');
    return { title: X(title), cat, scenes, note, by: 'offline', yt: { title: `${X(title)} | ${D.farm}`, desc: `${scenes.slice(1, 6).map(s => X(s.say)).join('\n')}\n\n📞 ${SF.phFmt()}\n👉 ${SF.waLink()}\n📍 ${D.place || SF.town()}`, tags: `${TAGS_TE[cat]} ${pt} #telugu #andhrapradesh`.trim() } };
  }

  /* ---------- Google Gemini (optional, the family's own free key) ---------- */
  const GK = 'sf-gem-v1', GEM = 'https://generativelanguage.googleapis.com/v1beta/';
  const gget = () => LS.get(GK, {}), gset = v => LS.set(GK, Object.assign(gget(), v));
  async function gfetch(path, key, body, signal) {
    const r = await fetch(GEM + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ 'x-goog-api-key': key }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined, signal });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error((j.error && j.error.message) || 'HTTP ' + r.status); e.status = r.status; throw e; }
    return j;
  }
  async function pickModel(key) {
    const j = await gfetch('models?pageSize=200', key), ok = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, ''));
    const ver = n => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
    const stable = ok.filter(n => /^gemini-\d+(\.\d+)?-flash$/.test(n)).sort((a, b) => ver(b) - ver(a));
    return stable[0] || ok.find(n => /^gemini-flash-latest$/.test(n)) || ok.filter(n => /flash/.test(n) && !/image|tts|live|audio|embed|lite/.test(n)).sort((a, b) => ver(b) - ver(a))[0] || 'gemini-flash-latest';
  }
  const TAGLIST = () => GenArt.TAGS.filter(t => t !== 'chapter').map(t => `${t}: ${GenArt.en(t)}`).join('\n');
  const SCENE = () => ({ type: 'OBJECT', properties: { tag: { type: 'STRING', format: 'enum', enum: GenArt.TAGS }, text: { type: 'STRING' }, say: { type: 'STRING' }, voice: { type: 'STRING', format: 'enum', enum: ['any', 'woman', 'man'] }, prompt_en: { type: 'STRING' } }, required: ['tag', 'text', 'say', 'prompt_en'] });
  function sysText(o) {
    return `You write scripts for marketing and educational videos for a small family natural farm in Andhra Pradesh, India. The app animates each scene from a fixed library of illustrated visuals and reads the Telugu voice-over with text-to-speech.
Farm: ${D.farm} (${D.farmEn || 'Surya Farms'}). Owner: ${D.owner || ''}. Place: ${D.place || SF.town()}. Products now: ${D.product}${D.tray ? ', 1 tray (30 eggs) ₹' + D.tray : ''}. Plans: dairy (milk, curd, ghee), later vegetables, millets and other natural products. Orders by phone/WhatsApp ${SF.phFmt()}, delivery across Andhra Pradesh and Telangana.
Write every "say" and "text" in simple, warm, natural spoken Telugu (Telugu script only; no English words except very common ones like WhatsApp). Numbers may be digits.
Rules: never invent customer testimonials, reviews or quotes from real people; no medical cure claims (only modest, widely accepted nutrition facts, and suggest a doctor for health problems); no prices or offers other than the ones given; farming advice must be practical and correct; stories must be original or traditional folk tales.
Each scene has: "tag" = the best matching visual from this list:
${TAGLIST()}
"text" = 2 to 6 Telugu words shown big on screen. For points/compare/health give 2 to 4 short items separated by " | ". For number begin with the number, e.g. "21 రోజులు". For quote give a short wise saying.
"say" = 1 or 2 Telugu sentences (8 to 25 words, about 4 to 8 seconds spoken). Consecutive scenes must flow as one story.
"prompt_en" = an English prompt for a realistic AI video generator for this scene: subject, action, setting in rural Andhra Pradesh, lighting, camera move; 20 to 40 words; no on-screen text.
"voice" = "any" for a normal narrator. Only when the idea asks for a conversation or a small play, write the lines as what each person says and set "woman" or "man" for who speaks.
Use a variety of visuals; do not repeat the same tag more than twice in a row.`;
  }
  async function gen(key, model, sys, user, schema, signal) {
    const body = { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.9, maxOutputTokens: 16384 } };
    if (schema) body.generationConfig.responseSchema = schema;
    let j;
    try { j = await gfetch(`models/${model}:generateContent`, key, body, signal); }
    catch (e) { if (schema && e.status === 400 && /schema|enum|format/i.test(e.message)) return gen(key, model, sys, user, null, signal); if (e.status === 429 && !gen.waited) { gen.waited = true; await new Promise(r => setTimeout(r, 20000)); try { return await gen(key, model, sys, user, schema, signal); } finally { gen.waited = false; } } throw e; }
    const c = (j.candidates || [])[0], txt = c && c.content && (c.content.parts || []).map(p => p.text || '').join('');
    if (!txt) throw new Error(j.promptFeedback && j.promptFeedback.blockReason ? 'blocked' : 'empty');
    const s = txt.replace(/^\s*```(json)?/, '').replace(/```\s*$/, '').trim();
    try { return JSON.parse(s); } catch (e) { const a = s.indexOf('{'), b = s.lastIndexOf('}'); return JSON.parse(s.slice(a, b + 1)); }
  }
  const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const norm = arr => (arr || []).filter(s => s && (s.say || s.text)).map(s => ({ tag: GenArt.TAGS.includes(s.tag) ? s.tag : tagFor((s.say || '') + ' ' + (s.prompt_en || '')), cap: clip(s.text, 70), say: clip(s.say, 420), pr: clip(s.prompt_en, 400), vo: s.voice === 'woman' ? 'f' : s.voice === 'man' ? 'm' : '' }));
  async function writeGemini(o, onP, signal) {
    const { key } = gget(); if (!key) throw new Error('nokey');
    let model = gget().model; if (!model) { onP('Google AI మోడల్ చూస్తున్నాం…'); model = await pickModel(key); gset({ model }); }
    const N = Math.max(5, Math.min(110, Math.round(o.len / 6))), sys = sysText(o), cat = o.cat || detect(o.prompt).cats[0] || 'ad';
    const ask = `Video type: ${CATS[cat][2]}. Products: ${o.prod && o.prod !== 'all' ? PRODS[o.prod] : 'any of the farm products'}. Target length: about ${o.len} seconds.\nThe family's request (may be Telugu or English): """${o.prompt || CATS[cat][1]}"""`;
    const meta = { title: { type: 'STRING' }, description: { type: 'STRING' }, hashtags: { type: 'ARRAY', items: { type: 'STRING' } } };
    let out;
    if (N <= 16) {
      onP('Google AI స్క్రిప్ట్ రాస్తోంది…');
      out = await gen(key, model, sys, `${ask}\nWrite exactly ${N} scenes. Scene 1 uses tag "title" (text = video title). The last scene uses tag "cta" (${cat === 'ad' || cat === 'health' || cat === 'fest' ? 'ask to order by phone/WhatsApp' : 'ask to share and follow, mention the farm'}). Also give a YouTube title (Telugu + a few English words), a 3-line Telugu description and 8 hashtags.`, { type: 'OBJECT', properties: Object.assign({}, meta, { scenes: { type: 'ARRAY', items: SCENE() } }), required: ['title', 'scenes'] }, signal);
      out.scenes = norm(out.scenes);
    } else {
      const K = Math.ceil((N - 2) / 12);
      onP('Google AI వీడియో భాగాలు ప్లాన్ చేస్తోంది…');
      const plan = await gen(key, model, sys, `${ask}\nThis is a long video of about ${N} scenes. First plan it: give a title, a 3-line Telugu description, 8 hashtags and exactly ${K} chapters (Telugu title + one-line English summary each) that together tell a complete, interesting video.`, { type: 'OBJECT', properties: Object.assign({}, meta, { chapters: { type: 'ARRAY', items: { type: 'OBJECT', properties: { title: { type: 'STRING' }, summary: { type: 'STRING' } }, required: ['title', 'summary'] } } }), required: ['title', 'chapters'] }, signal);
      const ch = (plan.chapters || []).slice(0, K), per = Math.max(4, Math.round((N - 2) / Math.max(1, ch.length)));
      out = { title: plan.title, description: plan.description, hashtags: plan.hashtags, scenes: [{ tag: 'title', cap: clip(plan.title, 70), say: '', pr: '' }] };
      let prev = '';
      for (let i = 0; i < ch.length; i++) {
        onP(`Google AI రాస్తోంది… భాగం ${i + 1}/${ch.length}`);
        const part = await gen(key, model, sys, `${ask}\nVideo title: ${plan.title}\nChapters: ${ch.map((c, k) => `${k + 1}. ${c.title} – ${c.summary}`).join(' | ')}\nNow write chapter ${i + 1} "${ch[i].title}" only: exactly ${per} scenes, starting with one scene of tag "chapter" whose text is "${i + 1} · ${ch[i].title}".${i === 0 ? ' Before the chapter scene, add one scene of tag "title" that welcomes viewers and introduces the video.' : ''}${i === ch.length - 1 ? ' End with one scene of tag "cta".' : ''}${prev ? ' The previous chapter ended with: "' + prev + '". Continue smoothly; do not repeat it.' : ''}`, { type: 'OBJECT', properties: { scenes: { type: 'ARRAY', items: SCENE() } }, required: ['scenes'] }, signal);
        let sc = norm(part.scenes); if (i === 0 && sc[0] && sc[0].tag === 'title') { out.scenes[0].say = sc[0].say; out.scenes[0].pr = sc[0].pr; sc = sc.slice(1); }
        out.scenes.push(...sc); prev = sc.length ? sc[sc.length - 1].say : prev;
      }
      if (!out.scenes[0].say) out.scenes[0].say = INTRO[cat];
    }
    if (!out.scenes.length) throw new Error('empty');
    if (out.scenes[out.scenes.length - 1].tag !== 'cta') out.scenes.push((([tag, cap, say]) => ({ tag, cap, say, pr: '' }))(CTA(cat)));
    const tags = (out.hashtags || []).map(h => '#' + String(h).replace(/^#/, '').replace(/\s+/g, '')).join(' ');
    return { title: clip(out.title, 90) || out.scenes[0].cap, cat, scenes: out.scenes, note: '', by: 'gemini', yt: { title: clip(out.title, 95), desc: `${out.description || ''}\n\n📞 ${SF.phFmt()}\n👉 ${SF.waLink()}\n📍 ${D.place || SF.town()}`, tags: tags || TAGS_TE[cat] } };
  }

  /* ---------- prompts for real AI video tools (Gemini app / Veo, Meta AI…) ---------- */
  const PEN = { farm: 'Wide drone shot of a small green farm with free-range country hens walking near a village house', sunrise: 'Golden sunrise over paddy fields and palm trees in a South Indian village, birds flying', hens: 'Close-up of healthy brown country hens pecking grains on open ground, sunlight filtering through trees', chicks: 'Fluffy chicks following a mother hen through green grass', eggs: 'Fresh brown country eggs in a woven bamboo basket on a wooden table, soft morning light', nest: 'A country hen sitting on a straw nest full of eggs, warm light', dairy: 'A healthy cow and a buffalo grazing in a green field', milk: 'Fresh white milk poured from a steel can into a glass, slow motion', ghee: 'Clay pots of curd, butter and golden ghee on a banana leaf', veg: 'Organic vegetable garden with tomatoes, brinjal, chillies and okra, water drops on leaves', greens: 'Fresh bunches of spinach and gongura leaves with water droplets', millets: 'Ragi and jowar millet crops swaying in the wind, then grains in a clay bowl', paddy: 'Farmer in a white dhoti walking through golden paddy fields', grow: 'Time-lapse of a seed sprouting from dark soil into a green plant', rain: 'Rain falling on green fields, then sunshine breaking through the clouds', soil: 'Close-up of rich dark soil with earthworms, farmer hands holding soil', jeevamrutham: 'Farmer stirring a natural liquid fertiliser in a blue drum with a wooden stick', chemical_no: 'A pesticide sprayer left aside at the edge of a lush organic field', family: 'Happy Telugu family eating a healthy home meal together', cooking: 'An egg frying in a pan on a stove in an Indian home kitchen', delivery: 'Small delivery van driving on a village road lined with coconut trees', phone: 'Hands holding a phone and sending a WhatsApp order message', village: 'Evening in an Andhra village, tiled-roof houses, smoke rising from kitchens', children: 'Village school children learning happily in a classroom', bees: 'Honeybees collecting nectar from marigold and hibiscus flowers', trees: 'An old man planting a mango sapling with a curious child watching', farmer: 'Indian farmer working with a hoe in his field at sunrise', market: 'Colourful village market stall with fresh vegetables and baskets of eggs' };
  function pack(S, fmt) {
    const ar = fmt === 'wide' ? '16:9 horizontal' : fmt === 'square' ? '1:1 square' : '9:16 vertical';
    return S.scenes.map((s, i) => { const p = s.pr || PEN[s.tag]; return p && !(GenArt.textual(s.tag) && !s.pr) ? `${i + 1}. ${p}. Rural Andhra Pradesh, India. Photorealistic, cinematic, natural warm light, gentle camera movement, ${ar}, no text, no logos.` : `${i + 1}. (యాప్ కార్డు – AI వీడియో అక్కర్లేదు)`; }).join('\n\n');
  }

  /* ---------- UI ---------- */
  const ST = Object.assign({ cat: '', prod: 'all', len: 60, fmt: '', brain: 'offline', prompt: '', useClips: true }, LS.get('sf-aiv-v1', {}));
  const save = () => LS.set('sf-aiv-v1', ST);
  let el = null, cur = null, topic = '', seed = 1, playing = false, raf = 0, t0 = 0, busy = false, ctl = null;
  const fmtAuto = () => ST.fmt || (ST.len >= 120 ? 'wide' : 'story');
  const mm = s => { s = Math.round(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function css() {
    const s = document.createElement('style');
    s.textContent = `.aiv{position:fixed;inset:0;z-index:85;background:var(--bg);color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch}
.aivtop{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 12px;padding-top:max(10px,env(safe-area-inset-top));background:var(--bg);border-bottom:1px solid var(--line)}
.aivtop b{flex:1;font-family:var(--hf);font-size:20px;font-weight:400}
.aivx{width:44px;height:44px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-size:18px;flex:none}
.aivw{max-width:720px;margin:0 auto;padding:12px 14px 40px}
.aiv h4{margin:16px 0 8px;font-size:16px}
.aiv textarea{width:100%;min-height:96px;font-size:17px;padding:12px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-family:inherit;line-height:1.5;box-sizing:border-box}
.aivideas{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;scroll-snap-type:x proximity}
.aivideas button{flex:none;width:132px;min-height:74px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--ink);text-align:start;padding:8px 10px;font-weight:700;font-size:14px;line-height:1.3;scroll-snap-align:start}
.aivideas button i{display:block;font-style:normal;font-size:20px}
.aivideas button[aria-pressed=true]{border-color:var(--sun);background:light-dark(#fff0dc,#3a2713)}
.aivgo{width:100%;min-height:58px;font-size:18px;margin-top:16px}
.aivres{margin-top:18px;border-top:2px dashed var(--line);padding-top:14px}
.aivpv{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}
.aivcv{border-radius:14px;background:#000;max-height:52vh;max-width:100%;box-shadow:0 6px 24px rgba(0,0,0,.25)}
.aivmeta{flex:1 1 220px}
.aivmeta h3{margin:0 0 6px;font-family:var(--hf);font-weight:400;font-size:20px}
.aivlist{display:grid;gap:8px;margin-top:12px}
.aivsc{display:flex;gap:10px;align-items:center;background:var(--card);border-radius:12px;padding:6px}
.aivsc img{width:54px;height:54px;object-fit:cover;border-radius:8px;flex:none;background:#3a2a18}
.aivsc div{min-width:0;flex:1}.aivsc b{display:block;font-size:14px}.aivsc small{display:block;color:var(--mute);font-size:13px;line-height:1.35}
.aivsc em{font-style:normal;font-size:12px;color:var(--mute);flex:none}
.aivacts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.aivacts .b{flex:1 1 150px}
.aivnote{font-size:14px;color:var(--mute);line-height:1.5}
.aivkey{background:var(--card);border-radius:14px;padding:10px 12px;margin-top:8px}
.aivkey input{width:100%;min-height:46px;border-radius:10px;border:2px solid var(--line);padding:0 10px;font-size:15px;background:var(--bg);color:var(--ink);box-sizing:border-box}
.aivkey ol{margin:6px 0;padding-inline-start:20px;font-size:14px;line-height:1.6}
.aivclipb{display:flex;align-items:center;gap:10px;width:100%;text-align:start;border:2px dashed var(--line);background:var(--card);color:var(--ink);border-radius:14px;padding:10px 12px;margin:10px 0 0;font-size:14px;line-height:1.45;cursor:pointer}.aivclipb i{font-style:normal;font-size:26px;flex:none}.aivclipb b{display:block;font-size:15px}
.aivuc{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:15px;font-weight:700}.aivuc input{width:22px;height:22px;accent-color:var(--leaf)}
.aivsc img.clip{outline:3px solid var(--leaf)}
.aivbusy{display:flex;align-items:center;gap:10px;margin-top:12px;font-weight:700}.aivbusy .spin{width:26px;height:26px;border:3px solid var(--line);border-top-color:var(--sun);border-radius:50%;animation:aivs 1s linear infinite}@keyframes aivs{to{transform:rotate(360deg)}}`;
    document.head.append(s);
  }
  const chips = (items, cur, key) => items.map(([k, n, s]) => `<button data-${key}="${k}" aria-pressed="${k === cur}">${n}${s ? `<small>${s}</small>` : ''}</button>`).join('');
  function build() {
    css(); el = document.createElement('div'); el.className = 'aiv'; el.id = 'aiv'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'AI వీడియో మేకర్');
    el.innerHTML = `<div class="aivtop"><button class="aivx" id="aivx" aria-label="మూసేయి">✕</button><b>✨ AI వీడియో మేకర్</b></div>
    <div class="aivw">
      <p class="aivnote" style="margin-top:4px">మీ ఐడియా మాట్లాడండి లేదా రాయండి. యాప్ తెలుగు స్క్రిప్ట్ రాసి, ప్రతి సీన్ కి బొమ్మ ఎంచుకుని, గొంతు, సంగీతం, మాటలతో వీడియో చేస్తుంది.</p>
      <button class="aivclipb" id="aivclipb" type="button"></button>
      <h4>1. ఏం వీడియో కావాలి?</h4>
      <textarea id="aivp" placeholder="ఉదా: మా నాటు కోడి గుడ్ల గురించి ప్రకటన · జీవామృతం ఎలా చేయాలి · పిల్లలకు కోడి జీవిత చక్రం · మా దగ్గర ఇప్పుడు తేనె కూడా దొరుకుతుంది"></textarea>
      <p class="aivnote" style="margin:6px 0 4px">లేదా ఒక ఐడియా నొక్కండి:</p>
      <div class="aivideas" id="aivideas"></div>
      <h4>2. ఏ రకం వీడియో?</h4><div class="chipz" id="aivcat"></div>
      <h4>3. ఏ ఉత్పత్తి గురించి?</h4><div class="chipz" id="aivprod"></div>
      <h4>4. ఎంత పెద్ద వీడియో?</h4><div class="chipz" id="aivlen"></div>
      <h4>5. ఎక్కడ పెడతారు?</h4><div class="chipz" id="aivfmt"></div>
      <h4>6. స్క్రిప్ట్ ఎవరు రాయాలి?</h4><div class="chipz" id="aivbrain"></div>
      <div id="aivkeyw"></div>
      <button class="b pri aivgo" id="aivgo">✨ స్క్రిప్ట్ తయారు చేయండి</button>
      <div class="aivbusy" id="aivbusy" hidden><div class="spin"></div><span id="aivbusyt"></span><button class="b sm" id="aivstop">ఆపు</button></div>
      <p class="aivnote" id="aivmsg"></p>
      <div class="aivres" id="aivres" hidden>
        <div class="aivpv"><canvas class="aivcv" id="aivcv" aria-label="వీడియో ప్రివ్యూ"></canvas>
          <div class="aivmeta"><h3 id="aivtitle"></h3><p class="aivnote" id="aivinfo"></p>
            <label class="aivuc" id="aivucw"><input type="checkbox" id="aivuc"><span id="aivuct"></span></label>
            <div class="aivacts"><button class="b pri" id="aivuse">🎬 వీడియో స్టూడియోకి పంపండి</button><button class="b" id="aivplay">❚❚ ప్రివ్యూ ఆపు</button><button class="b" id="aivagain">🔁 ఇంకోలా రాయండి</button></div>
          </div></div>
        <div class="aivlist" id="aivlist"></div>
        <div class="aivacts"><button class="b" id="aivyt">📋 YouTube టైటిల్, వివరణ</button><button class="b" id="aivpk">📋 AI వీడియో ప్రాంప్ట్స్ (English)</button></div>
        <p class="aivnote">స్టూడియోలో ప్రతి సీన్ బొమ్మ మార్చొచ్చు, మీ సొంత ఫోటో / వీడియో పెట్టొచ్చు, మాటలు మార్చొచ్చు. "AI వీడియో ప్రాంప్ట్స్" ను Gemini యాప్ (Veo) లాంటి AI వీడియో టూల్స్ లో పెడితే నిజమైన దృశ్యాలు వస్తాయి – అవి సాధారణంగా డబ్బులు / సబ్‌స్క్రిప్షన్ అడుగుతాయి. వచ్చిన క్లిప్ ను స్టూడియోలో ఆ సీన్ కి పెట్టండి.</p>
      </div>
    </div>`;
    document.body.append(el);
    $('aivx').onclick = () => close();
    $('aivp').value = ST.prompt || '';
    $('aivp').addEventListener('input', () => { ST.prompt = $('aivp').value; topic = ''; save(); markIdeas(); });
    const pick = (id, key, after) => $(id).addEventListener('click', e => { const b = e.target.closest(`[data-${key}]`); if (!b) return; ST[key] = key === 'len' ? +b.dataset[key] : b.dataset[key]; save(); renderChips(); after && after(); });
    pick('aivcat', 'cat', () => { topic = ''; renderIdeas(); }); pick('aivprod', 'prod', () => renderIdeas()); pick('aivlen', 'len'); pick('aivfmt', 'fmt'); pick('aivbrain', 'brain', renderKey);
    $('aivideas').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = LIB.find(x => x.id === b.dataset.t); topic = t.id; $('aivp').value = ST.prompt = t.n; ST.cat = t.cat; ST.prod = t.prods[0]; save(); renderChips(); markIdeas(); });
    $('aivgo').onclick = () => make(false);
    $('aivagain').onclick = () => make(true);
    $('aivstop').onclick = () => { if (ctl) ctl.abort(); };
    $('aivuse').onclick = use;
    $('aivplay').onclick = () => { playing = !playing; $('aivplay').textContent = playing ? '❚❚ ప్రివ్యూ ఆపు' : '▶ ప్రివ్యూ'; if (playing) { t0 = performance.now() - (pvT() * 1000); loop(); } };
    $('aivyt').onclick = e => cur && SF.copy(`${cur.yt.title}\n\n${cur.yt.desc}\n\n${cur.yt.tags}`, e.currentTarget);
    $('aivpk').onclick = e => cur && SF.copy(pack(cur, fmtAuto()), e.currentTarget);
    $('aivcv').onclick = () => $('aivplay').click();
    $('aivclipb').onclick = () => window.ClipBank && ClipBank.open();
    $('aivuc').onchange = e => { ST.useClips = e.target.checked; save(); if (cur) show(true); };
    if (window.ClipBank) { ClipBank.onChange(() => { clipBanner(); if (cur && el && !el.hidden) show(true); }); ClipBank.ready.then(clipBanner); }
  }
  function clipBanner() {
    const b = $('aivclipb'); if (!b) return; if (!window.ClipBank) { b.hidden = true; return; }
    const n = ClipBank.list.length, kinds = new Set(ClipBank.list.map(m => m.tag)).size;
    b.innerHTML = n ? `<i>🎬</i><span><b>నా ఫార్మ్ క్లిప్స్: ${n} (${kinds} రకాల సీన్లు)</b>AI వీడియోలో ఆ సీన్లకు బొమ్మల బదులు మీ అసలైన వీడియోలు వస్తాయి. ఇంకా జోడించడానికి నొక్కండి.</span>` : `<i>🎬</i><span><b>మీ ఫార్మ్ వీడియోలతో ఇంకా నిజంగా</b>కోళ్లు, గుడ్లు, గూడు… ఒక్కసారి చిన్న వీడియోలు తీసి పెట్టండి. అప్పుడు AI వీడియోలో బొమ్మల బదులు మీ అసలైన దృశ్యాలు వస్తాయి.</span>`;
  }
  const clipImgs = new Map(), clipImg = m => { let im = clipImgs.get(m.id); if (!im) { im = new Image(); im.src = m.thumb; clipImgs.set(m.id, im); } return im; };
  const filmClips = S => { if (!(window.Studio && Studio.cine && Studio.cine() && window.FilmFX && CineLib.cthumb)) return S.scenes.map(() => null); const a = FilmFX.assign(S.scenes.map(s => FilmFX.can(s.tag) || s.cine ? '' : s.tag)); return S.scenes.map((s, i) => { const id = s.cine || (a[i] && a[i].id); return id ? { id: 'cine:' + id, thumb: CineLib.cthumb(id), cine: id } : null; }); };
  const clipsFor = S => { const own = ownClips(S), film = filmClips(S); return own.map((c, i) => c || film[i]); };
  const ownClips = S => ST.useClips && window.ClipBank && ClipBank.list.length ? ClipBank.assign(S.scenes.map(s => s.tag)).map(a => a && ClipBank.meta(a.id)) : S.scenes.map(() => null);
  function renderChips() {
    $('aivcat').innerHTML = chips([['', 'ఆటో', 'మీ మాట బట్టి'], ...Object.entries(CATS).map(([k, [e, n]]) => [k, e + ' ' + n])], ST.cat, 'cat');
    $('aivprod').innerHTML = chips(Object.entries(PRODS), ST.prod, 'prod');
    $('aivlen').innerHTML = chips(LENS.map(([v, n]) => [String(v), n, v >= 120 ? 'YouTube కి' : 'రీల్ / స్టేటస్']), String(ST.len), 'len');
    $('aivfmt').innerHTML = chips([['', 'ఆటో', fmtAuto() === 'wide' ? 'YouTube 16:9' : 'రీల్ 9:16'], ['story', 'రీల్ / స్టేటస్', '9:16'], ['square', 'పోస్ట్', '1:1'], ['wide', 'YouTube', '16:9']], ST.fmt, 'fmt');
    $('aivbrain').innerHTML = chips([['offline', 'ఫోన్ లోనే', 'ఉచితం · ఇంటర్నెట్ అక్కర్లేదు'], ['gemini', 'Google AI', gget().key ? 'కీ ఉంది ✓ · ఏ విషయమైనా' : 'ఉచిత కీ కావాలి']], ST.brain, 'brain');
  }
  function renderIdeas() {
    const list = LIB.filter(t => (!ST.cat || t.cat === ST.cat) && (ST.prod === 'all' || t.prods.includes(ST.prod) || t.prods.includes('all')));
    $('aivideas').innerHTML = (list.length ? list : LIB).map(t => `<button data-t="${t.id}" aria-pressed="${t.id === topic}"><i>${CATS[t.cat][0]}</i>${esc(t.n)}</button>`).join('');
  }
  const markIdeas = () => document.querySelectorAll('#aivideas [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === topic));
  function renderKey() {
    const w = $('aivkeyw'); if (ST.brain !== 'gemini') { w.innerHTML = ''; return; }
    const g = gget();
    w.innerHTML = `<div class="aivkey"><b>Google AI (Gemini) కీ</b>${g.key ? ` <span style="color:var(--leaf)">✓ సేవ్ అయింది${g.model ? ' · ' + esc(g.model) : ''}</span>` : ''}
      <ol><li>ఫోన్ లో <b>aistudio.google.com/apikey</b> తెరిచి Gmail తో లాగిన్ అవ్వండి.</li><li>"Create API key" నొక్కి, వచ్చిన కీ కాపీ చేయండి.</li><li>కింద పేస్ట్ చేసి "సేవ్" నొక్కండి.</li></ol>
      <input id="aivkey" type="password" autocomplete="off" placeholder="${g.key ? '•••••••• (మార్చాలంటే కొత్తది పేస్ట్ చేయండి)' : 'AIza… ఇక్కడ పేస్ట్ చేయండి'}" data-nomic>
      <div class="aivacts"><button class="b sm pri" id="aivksave">సేవ్ & చెక్</button>${g.key ? '<button class="b sm" id="aivkdel">కీ తీసేయి</button>' : ''}</div>
      <p class="aivnote">ఉచిత కీ కి రోజుకు పరిమితి ఉంటుంది. కీ ఈ ఫోన్ లోనే ఉంటుంది – ఎవరికీ పంపకండి. ${SF.inClaude ? '<b>ఈ లింక్ లో Google AI పనిచేయకపోవచ్చు – మీ GitHub వెబ్‌సైట్ లింక్ లో తెరవండి.</b>' : ''}</p></div>`;
    $('aivksave').onclick = async () => {
      const k = $('aivkey').value.trim(); if (!k && !g.key) { msg('ముందు కీ పేస్ట్ చేయండి.'); return; }
      const key = k || g.key; msg('కీ చెక్ చేస్తున్నాం…');
      try { const model = await pickModel(key); gset({ key, model }); msg(`కీ పనిచేస్తోంది ✓ (${model})`); renderKey(); renderChips(); }
      catch (e) { msg(e.status === 400 || e.status === 403 ? 'కీ తప్పుగా ఉంది. మళ్లీ కాపీ చేసి పేస్ట్ చేయండి.' : 'Google AI కి కనెక్ట్ కాలేదు. ఇంటర్నెట్ చూడండి.' + (SF.inClaude ? ' (ఈ లింక్ లో పనిచేయకపోవచ్చు – GitHub లింక్ లో తెరవండి.)' : '')); }
    };
    const del = $('aivkdel'); if (del) del.onclick = () => { LS.set(GK, {}); renderKey(); renderChips(); msg('కీ తీసేశాం.'); };
  }
  const msg = t => { $('aivmsg').textContent = t || ''; };
  function setBusy(b, t) { busy = b; $('aivbusy').hidden = !b; $('aivgo').disabled = b; $('aivagain').disabled = b; if (t) $('aivbusyt').textContent = t; }
  async function make(again) {
    if (busy) return; seed = again ? seed + 1 + Math.floor(Math.random() * 97) : seed;
    const o = { prompt: $('aivp').value.trim(), cat: ST.cat, prod: ST.prod, len: ST.len, seed, topic };
    if (!o.prompt && !o.cat && !topic) { msg('ముందు మీ ఐడియా చెప్పండి, లేదా ఒక ఐడియా / రకం ఎంచుకోండి.'); $('aivp').focus(); return; }
    msg(''); setBusy(true, 'స్క్రిప్ట్ రాస్తున్నాం…');
    try {
      if (ST.brain === 'gemini' && gget().key) {
        ctl = new AbortController();
        try { cur = await writeGemini(o, t => $('aivbusyt').textContent = t, ctl.signal); }
        catch (e) {
          if (e.name === 'AbortError') { msg('ఆపేశాం.'); return; }
          const why = e.status === 429 ? 'Google AI ఉచిత పరిమితి ఇప్పటికి అయిపోయింది.' : e.status === 400 || e.status === 403 ? 'Google AI కీ పనిచేయలేదు.' : e.message === 'blocked' ? 'Google AI ఈ విషయం రాయలేదు.' : 'Google AI కి కనెక్ట్ కాలేదు.';
          cur = await writeOffline(o); cur.note = why + ' అందుకే ఫోన్ లోని మాటలతో రాశాం.';
        }
      } else cur = await writeOffline(o);
      if (ST.brain === 'gemini' && !gget().key) cur.note = 'Google AI కీ లేదు, అందుకే ఫోన్ లోని మాటలతో రాశాం. పైన కీ జోడించవచ్చు.';
      show();
    } finally { setBusy(false); ctl = null; }
  }
  const sceneD = s => s.tag === 'title' ? 4.2 : Math.max(4, X(s.say).length / 12 + 1.1);
  function show(keep) {
    const S = cur, tot = S.scenes.reduce((a, s) => a + sceneD(s), 0); S.clips = clipsFor(S);
    const nc = S.clips.filter(c => c && !c.cine).length, hasBank = window.ClipBank && ClipBank.list.length;
    $('aivucw').hidden = !hasBank; $('aivuc').checked = !!ST.useClips; $('aivuct').textContent = ST.useClips ? `నా ఫార్మ్ క్లిప్స్ వాడు (${nc} సీన్లకు మీ వీడియోలు)` : 'నా ఫార్మ్ క్లిప్స్ వాడు';
    $('aivres').hidden = false; $('aivtitle').textContent = S.title;
    $('aivinfo').textContent = `${S.scenes.length} సీన్లు · సుమారు ${mm(tot)} నిమిషాలు · ${S.by === 'gemini' ? 'Google AI రాసింది' : 'ఫోన్ లోనే రాసింది'}${S.note ? ' · ' + S.note : ''}`;
    $('aivlist').innerHTML = S.scenes.map((s, i) => `<div class="aivsc"><img data-i="${i}" alt=""><div><b>${i + 1}. ${esc(X(s.cap))}</b><small>${esc(X(s.say))}</small></div><em>${{ f: '👩 ', f2: '👧 ', m: '👨 ', m2: '👴 ' }[s.vo] || ''}${esc(GenArt.name(s.tag))}</em></div>`).join('');
    let i = 0; const thumbs = () => { const end = Math.min(S.scenes.length, i + 6); for (; i < end; i++) { const im = el.querySelector(`.aivsc img[data-i="${i}"]`); if (im && cur === S) { const s = S.scenes[i], c = S.clips[i]; if (c) { im.src = c.thumb; im.className = 'clip'; } else im.src = GenArt.thumb(s.tag, 108, 108, GenArt.textual(s.tag) ? { text: X(s.cap) } : null); } } if (i < S.scenes.length && cur === S) setTimeout(thumbs, 30); }; setTimeout(thumbs, 50);
    const f = fmtAuto(), cv = $('aivcv'); [cv.width, cv.height] = f === 'wide' ? [640, 360] : f === 'square' ? [480, 480] : [360, 640];
    cv.style.width = f === 'wide' ? 'min(100%,480px)' : f === 'square' ? 'min(100%,300px)' : 'min(60vw,240px)';
    S.pv = S.scenes.map(s => Math.min(4.2, sceneD(s))); S.pvTot = S.pv.reduce((a, b) => a + b, 0);
    if (keep) { if (!playing) loop(); return; }
    playing = true; $('aivplay').textContent = '❚❚ ప్రివ్యూ ఆపు'; t0 = performance.now(); loop();
    setTimeout(() => $('aivres').scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  }
  const pvT = () => cur && cur.pvTot ? ((performance.now() - t0) / 1000) % cur.pvTot : 0;
  function loop() {
    cancelAnimationFrame(raf); if (!cur || !el || el.hidden) return;
    const cv = $('aivcv'), x = cv.getContext('2d'), W = cv.width, H = cv.height, S = cur; let t = pvT(), i = 0;
    while (i < S.pv.length - 1 && t >= S.pv[i]) { t -= S.pv[i]; i++; }
    const s = S.scenes[i], cap = X(s.cap);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    const c = S.clips && S.clips[i], im = c && clipImg(c);
    if (im && im.complete && im.naturalWidth) { const z = 1.04 + .08 * t / S.pv[i], k = Math.max(W / im.naturalWidth, H / im.naturalHeight) * z; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.drawImage(im, (W - im.naturalWidth * k) / 2, (H - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k); }
    else { let ok = false; if (window.FilmFX && window.Studio && Studio.cine && Studio.cine() && FilmFX.can(s.tag)) { x.save(); const k = Math.min(W, H) / 1080; x.scale(k, k); ok = FilmFX.card(x, W / k, H / k, s.tag, cap, t, S.pv[i], i); x.restore(); } if (!ok) GenArt.draw(s.tag, x, W, H, t, S.pv[i], i + 1, { text: cap }); }
    if (!GenArt.textual(s.tag) && cap) { const f = SF.fit(x, cap, SF.FH, 400, Math.min(W, H) * .085, W * .88, 2), bh = f.L.length * f.s * 1.25, y = H * .9 - bh; x.fillStyle = 'rgba(0,0,0,.42)'; x.fillRect(0, y - f.s * .5, W, bh + f.s); SF.lines(x, f.L, f.s, SF.FH, 400, W / 2, y, 1.25, '#ffffff', null, 1); }
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, H - 4, W, 4); x.fillStyle = '#ffc23a'; x.fillRect(0, H - 4, W * (S.pv.slice(0, i).reduce((a, b) => a + b, 0) + t) / S.pvTot, 4);
    if (playing) raf = requestAnimationFrame(loop);
  }
  function use() {
    if (!cur || !window.Studio || !Studio.loadAI) return;
    playing = false; const f = fmtAuto();
    Studio.loadAI({ title: cur.title, yt: cur.yt, cat: cur.cat, music: MUSIC[cur.cat] || 'village', fmt: f, scenes: cur.scenes, useClips: !!ST.useClips });
    close(true); try { if (history.state && history.state.aiv) history.replaceState(null, ''); } catch (e) {} SF.go('video'); window.Home && Home.track && Home.track('ai');
  }
  function open(preset) {
    if (!el) build();
    if (preset && preset.topic) { const t = LIB.find(x => x.id === preset.topic); if (t) { topic = t.id; ST.prompt = t.n; ST.cat = t.cat; ST.prod = t.prods[0]; $('aivp').value = t.n; } }
    if (preset && preset.prompt) { topic = null; ST.prompt = preset.prompt; if (preset.cat) ST.cat = preset.cat; $('aivp').value = preset.prompt; }
    renderChips(); renderIdeas(); renderKey(); clipBanner(); el.hidden = false; document.body.style.overflow = 'hidden';
    if (cur) { playing = true; loop(); }
    try { history.pushState({ aiv: 1 }, ''); } catch (e) {}
  }
  function close(fromBack) { if (!el || el.hidden) return; el.hidden = true; playing = false; cancelAnimationFrame(raf); document.body.style.overflow = ''; if (ctl) ctl.abort(); if (fromBack !== true && history.state && history.state.aiv) try { history.back(); } catch (e) {} }
  addEventListener('popstate', () => { if (el && !el.hidden && !(history.state && history.state.aiv)) close(true); });
  window.AIVideo = { open, close, LIB, CATS, writeOffline, detect, pack, _t: { cur: () => cur, writeGemini, pickModel, gset, gget } };
})();
