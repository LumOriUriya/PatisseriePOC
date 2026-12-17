/* Everything brand-specific lives here. To pitch another patisserie: add an entry and open ?shop=<id>.
   Demo brand "miel" is an original placeholder: name, address and phone are not a real business. */
window.BRANDS = {
  miel: {
    id: "miel",
    logo: { text: "MIEL", sub: { he: "פטיסרי", en: "Pâtisserie", ru: "Патиссери", ar: "باتيسري" } },
    name: { he: "מיאל פטיסרי", en: "Miel Pâtisserie", ru: "Патиссери Miel", ar: "باتيسري ميال" },
    address: { he: "רחוב הדוגמה 12, רעננה", en: "12 Example St., Ra'anana", ru: "ул. Примерная 12, Раанана", ar: "شارع المثال 12، رعنانا" },
    phone: "",            // e.g. "09-000-0000"; empty in the demo
    whatsapp: "",         // e.g. "972500000000"; empty = WhatsApp opens without a recipient
    maps: "Raanana",
    hours: [
      { d: { he: "א׳–ה׳", en: "Sun–Thu", ru: "Вс–Чт", ar: "الأحد–الخميس" }, h: "07:00–19:00" },
      { d: { he: "ו׳ וערבי חג", en: "Fri & holiday eves", ru: "Пт и канун праздников", ar: "الجمعة وعشية الأعياد" }, h: "06:30–14:30" },
      { d: { he: "שבת", en: "Saturday", ru: "Суббота", ar: "السبت" }, h: { he: "סגור", en: "Closed", ru: "Закрыто", ar: "مغلق" } }
    ],
    hero: { desktop: "video/hero-desktop.mp4", mobile: "video/hero-mobile.mp4", posterD: "video/hero-desktop.jpg", posterM: "video/hero-mobile.jpg" },
    signature: { price: 245 }
  }
};

/* the vitrine: id, category, image, price (ILS, incl. VAT), name and line per language */
window.PRODUCTS = [
  { id: "croissant", cat: "morning", img: "img/croissant.jpg", price: 14,
    name: { he: "קרואסון חמאה", en: "Butter croissant", ru: "Круассан на сливочном масле", ar: "كرواسون بالزبدة" },
    desc: { he: "27 שכבות, חמאה צרפתית AOP, 48 שעות התססה.", en: "27 layers, French AOP butter, 48-hour proof.", ru: "27 слоёв, французское масло AOP, 48 часов расстойки.", ar: "27 طبقة، زبدة فرنسية AOP، تخمير 48 ساعة." } },
  { id: "pain-au-chocolat", cat: "morning", img: "img/pain-au-chocolat.jpg", price: 16,
    name: { he: "פן או שוקולה", en: "Pain au chocolat", ru: "Пэн-о-шоколя", ar: "بان أو شوكولا" },
    desc: { he: "שני מקלות שוקולד מריר בבצק עלים שמרים.", en: "Two dark-chocolate batons in laminated dough.", ru: "Две палочки тёмного шоколада в слоёном тесте.", ar: "عودان من الشوكولاتة الداكنة في عجينة مورّقة." } },
  { id: "kanelbulle", cat: "morning", img: "img/kanelbulle.jpg", price: 15,
    name: { he: "קנלבולה קינמון והל", en: "Cinnamon-cardamom bun", ru: "Булочка с корицей и кардамоном", ar: "كعكة القرفة والهيل" },
    desc: { he: "קליעה שוודית, סוכר פנינים.", en: "Swedish knot, pearl sugar.", ru: "Шведский узел, жемчужный сахар.", ar: "عقدة سويدية مع سكر اللؤلؤ." } },
  { id: "canele", cat: "small", img: "img/canele.jpg", price: 12,
    name: { he: "קאנלה בורדו", en: "Canelé de Bordeaux", ru: "Канеле из Бордо", ar: "كانيليه بوردو" },
    desc: { he: "קרום קרמל, לב רך של וניל ורום.", en: "Caramel crust, soft vanilla-rum heart.", ru: "Карамельная корочка, нежная середина с ванилью и ромом.", ar: "قشرة كراميل وقلب طري بالفانيليا والروم." } },
  { id: "macarons", cat: "small", img: "img/macarons.jpg", price: 68,
    name: { he: "קופסת מקרונים · 8", en: "Macaron box · 8", ru: "Коробка макарон · 8", ar: "علبة ماكرون · 8" },
    desc: { he: "פטל, ורד, תות ווניל.", en: "Raspberry, rose, strawberry and vanilla.", ru: "Малина, роза, клубника и ваниль.", ar: "توت العليق، ورد، فراولة وفانيليا." } },
  { id: "financier", cat: "small", img: "img/financier.jpg", price: 11,
    name: { he: "פיננסייה חמאה חומה", en: "Brown-butter financier", ru: "Финансье с ореховым маслом", ar: "فينانسييه بالزبدة البنية" },
    desc: { he: "שקדים, חמאה שחומה עד ריח של אגוזים.", en: "Almond, butter browned to a nutty finish.", ru: "Миндаль и масло, обжаренное до орехового аромата.", ar: "لوز وزبدة محمّرة بنكهة البندق." } },
  { id: "religieuse", cat: "single", img: "img/religieuse.jpg", price: 26,
    name: { he: "רליז׳יז שוקולד", en: "Chocolate religieuse", ru: "Религьёз шоколадный", ar: "ريليجيوز بالشوكولاتة" },
    desc: { he: "שני פחזניות, קרם פטיסייר שוקולד, פונדן.", en: "Two choux, chocolate pastry cream, fondant.", ru: "Два заварных шарика, шоколадный крем, помадка.", ar: "كرتان من الشو، كريمة شوكولاتة، فوندان." } },
  { id: "paris-brest", cat: "single", img: "img/paris-brest.jpg", price: 28,
    name: { he: "פריז־ברסט", en: "Paris-Brest", ru: "Пари-Брест", ar: "باريس بريست" },
    desc: { he: "טבעת שו, קרם פרלינה אגוזי לוז.", en: "Choux ring, hazelnut praliné cream.", ru: "Заварное кольцо, крем пралине из фундука.", ar: "حلقة شو مع كريمة برالين البندق." } },
  { id: "mille-feuille", cat: "single", img: "img/mille-feuille.jpg", price: 27,
    name: { he: "מילפיי וניל", en: "Vanilla mille-feuille", ru: "Мильфей ванильный", ar: "ميل فوي بالفانيليا" },
    desc: { he: "בצק עלים מקורמל, קרם דיפלומט.", en: "Caramelised puff pastry, diplomat cream.", ru: "Карамелизованное слоёное тесто, крем дипломат.", ar: "عجين مورّق مكرمل وكريمة ديبلومات." } },
  { id: "lemon-tart", cat: "single", img: "img/lemon-tart.jpg", price: 24,
    name: { he: "טארט לימון והדרים", en: "Lemon & citrus tart", ru: "Лимонный тарт", ar: "تارت الليمون والحمضيات" },
    desc: { he: "קרם לימון, קליפות הדרים מסוכרות.", en: "Lemon cream, candied citrus peel.", ru: "Лимонный крем, цукаты из цедры.", ar: "كريمة ليمون وقشر حمضيات مسكّر." } },
  { id: "opera", cat: "cakes", img: "img/opera.jpg", price: 210,
    name: { he: "עוגת אופרה", en: "Opéra cake", ru: "Торт «Опера»", ar: "كعكة أوبرا" },
    desc: { he: "ז׳וקונד, סירופ קפה, גנאש, באטרקרים. 8 מנות.", en: "Joconde, coffee syrup, ganache, buttercream. Serves 8.", ru: "Жоконд, кофейный сироп, ганаш, масляный крем. 8 порций.", ar: "جوكوند، شراب قهوة، غاناش، كريمة زبدة. 8 حصص." } },
  { id: "fraisier", cat: "cakes", img: "img/fraisier.jpg", price: 230,
    name: { he: "פרזייה תותים", en: "Strawberry fraisier", ru: "Фрезье с клубникой", ar: "فريزييه بالفراولة" },
    desc: { he: "תותים טריים, קרם מוסלין, ז׳לה פטל. 8 מנות.", en: "Fresh strawberries, mousseline, raspberry gelée. Serves 8.", ru: "Свежая клубника, муслин, малиновое желе. 8 порций.", ar: "فراولة طازجة، موسلين، جيلي توت. 8 حصص." } },
  { id: "basque", cat: "cakes", img: "img/basque-cheesecake.jpg", price: 190,
    name: { he: "עוגת גבינה באסקית", en: "Basque cheesecake", ru: "Баскский чизкейк", ar: "تشيزكيك باسكي" },
    desc: { he: "שרופה מלמעלה, קרמית בפנים. 10 מנות.", en: "Burnt top, creamy inside. Serves 10.", ru: "Обожжённый верх, кремовая середина. 10 порций.", ar: "سطح محروق وقلب كريمي. 10 حصص." } },
  { id: "babka", cat: "cakes", img: "img/babka.jpg", price: 72,
    name: { he: "באבקה שוקולד", en: "Chocolate babka", ru: "Шоколадная бабка", ar: "بابكا بالشوكولاتة" },
    desc: { he: "קליעה עשירה, שוקולד מריר וחמאה.", en: "Rich braid, dark chocolate and butter.", ru: "Сдобная плетёнка, тёмный шоколад и масло.", ar: "جديلة غنية بالشوكولاتة الداكنة والزبدة." } },
  { id: "sufganiyot", cat: "morning", img: "img/sufganiyot.jpg", price: 14, seasonal: true,
    name: { he: "סופגניית ריבת פטל", en: "Raspberry sufganiyah", ru: "Суфгания с малиной", ar: "سوفغانية بمربى التوت" },
    desc: { he: "לחנוכה בלבד: בריוש, ריבת פטל ביתית.", en: "Hanukkah only: brioche, house raspberry jam.", ru: "Только на Хануку: бриошь, домашний малиновый джем.", ar: "للحانوكا فقط: بريوش ومربى توت منزلي." } }
];

/* the house collection: six entremets on the pedestal photo (labels on img/collection.webp, card photo img/house/<id>.webp) */
window.HOUSE = [
  { id: "miel", fr: "Miel", img: "img/house/miel.webp", price: 245,
    name: { he: "דבש ומשמש", en: "Honey & apricot", ru: "Мёд и абрикос", ar: "عسل ومشمش" },
    desc: { he: "אנטרמה החתימה: מוס וניל ודבש, לב משמש ופסיפלורה, דקואז שקדים. 8 מנות.", en: "The signature entremet: vanilla-honey mousse, apricot-passion heart, almond dacquoise. Serves 8.", ru: "Фирменный антреме: мусс ваниль-мёд, сердце из абрикоса и маракуйи, миндальный дакуаз. 8 порций.", ar: "كعكة البيت المميزة: موس الفانيليا والعسل، قلب المشمش وفاكهة الآلام، داكواز اللوز. 8 حصص." } },
  { id: "citron", fr: "Citron", img: "img/house/citron.webp", price: 225,
    name: { he: "לימון וטימין", en: "Lemon & thyme", ru: "Лимон и тимьян", ar: "ليمون وزعتر" },
    desc: { he: "קרם לימון, טימין טרי ומרנג קלוי. 8 מנות.", en: "Lemon cream, fresh thyme, toasted meringue. Serves 8.", ru: "Лимонный крем, свежий тимьян, подрумяненная меренга. 8 порций.", ar: "كريمة ليمون، زعتر طازج وميرينغ محمّص. 8 حصص." } },
  { id: "noisette", fr: "Noisette", img: "img/house/noisette.webp", price: 240,
    name: { he: "שוקולד ואגוז לוז", en: "Chocolate & hazelnut", ru: "Шоколад и фундук", ar: "شوكولاتة وبندق" },
    desc: { he: "מוס שוקולד מריר, פרלינה אגוזי לוז, ציפוי מראה. 8 מנות.", en: "Dark chocolate mousse, hazelnut praliné, mirror glaze. Serves 8.", ru: "Мусс из тёмного шоколада, пралине из фундука, зеркальная глазурь. 8 порций.", ar: "موس شوكولاتة داكنة، برالين البندق، طبقة لامعة. 8 حصص." } },
  { id: "framboise", fr: "Framboise", img: "img/house/framboise.webp", price: 235,
    name: { he: "פטל וליצ׳י", en: "Raspberry & lychee", ru: "Малина и личи", ar: "توت وليتشي" },
    desc: { he: "מוס ליצ׳י וורד, לב פטל, פטל טרי. 8 מנות.", en: "Lychee-rose mousse, raspberry heart, fresh raspberries. Serves 8.", ru: "Мусс личи с розой, малиновое сердце, свежая малина. 8 порций.", ar: "موس الليتشي والورد، قلب التوت، توت طازج. 8 حصص." } },
  { id: "vanille", fr: "Vanille", img: "img/house/vanille.webp", price: 220,
    name: { he: "וניל וקרמל", en: "Vanilla & caramel", ru: "Ваниль и карамель", ar: "فانيليا وكراميل" },
    desc: { he: "מוס וניל מדגסקר, קרמל מלוח, בסיס שקדים. 8 מנות.", en: "Madagascar vanilla mousse, salted caramel, almond base. Serves 8.", ru: "Мусс из мадагаскарской ванили, солёная карамель, миндальная основа. 8 порций.", ar: "موس فانيليا مدغشقر، كراميل مملح، قاعدة لوز. 8 حصص." } },
  { id: "cafe", fr: "Café", img: "img/house/cafe.webp", price: 230,
    name: { he: "קפה והל", en: "Coffee & cardamom", ru: "Кофе и кардамон", ar: "قهوة وهيل" },
    desc: { he: "מוס אספרסו, גנאש הל, דיסק שוקולד. 8 מנות.", en: "Espresso mousse, cardamom ganache, chocolate disc. Serves 8.", ru: "Мусс эспрессо, ганаш с кардамоном, шоколадный диск. 8 порций.", ar: "موس إسبريسو، غاناش الهيل، قرص شوكولاتة. 8 حصص." } }
];

/* the world tour: pastries that inspire the kitchen */
window.WORLD = [
  { img: "img/croissant.jpg", c: { he: "צרפת · פריז", en: "France · Paris", ru: "Франция · Париж", ar: "فرنسا · باريس" }, n: { he: "קרואסון", en: "Croissant", ru: "Круассан", ar: "كرواسون" }, l: { he: "בצק עלים שמרים שנולד מהקיפרל הווינאי.", en: "Laminated yeast dough, born from the Viennese kipferl.", ru: "Слоёное дрожжевое тесто, потомок венского кипферля.", ar: "عجينة مورّقة بالخميرة وُلدت من الكيبفرل الفييني." } },
  { img: "img/pastel-de-nata.jpg", c: { he: "פורטוגל · ליסבון", en: "Portugal · Lisbon", ru: "Португалия · Лиссабон", ar: "البرتغال · لشبونة" }, n: { he: "פשטל דה נאטה", en: "Pastel de nata", ru: "Паштел-де-ната", ar: "باستيل دي ناتا" }, l: { he: "קרם ביצים בבצק פריך, נשרף קלות בתנור לוהט.", en: "Egg custard in crisp pastry, scorched in a blazing oven.", ru: "Заварной крем в хрустящем тесте, подпалённый в жаркой печи.", ar: "كاسترد البيض في عجين مقرمش محمّص في فرن حار." } },
  { img: "img/cannoli.jpg", c: { he: "איטליה · סיציליה", en: "Italy · Sicily", ru: "Италия · Сицилия", ar: "إيطاليا · صقلية" }, n: { he: "קנולי", en: "Cannoli", ru: "Канноли", ar: "كانولي" }, l: { he: "צינור מטוגן פריך, מילוי ריקוטה מתוקה.", en: "Crisp fried shell, sweet ricotta filling.", ru: "Хрустящая трубочка со сладкой рикоттой.", ar: "أنبوب مقلي مقرمش بحشوة ريكوتا حلوة." } },
  { img: "img/tiramisu.jpg", c: { he: "איטליה · ונטו", en: "Italy · Veneto", ru: "Италия · Венето", ar: "إيطاليا · فينيتو" }, n: { he: "טירמיסו", en: "Tiramisù", ru: "Тирамису", ar: "تيراميسو" }, l: { he: "מסקרפונה, אספרסו ובישקוטים — ״הרם אותי״.", en: "Mascarpone, espresso, ladyfingers: 'pick me up'.", ru: "Маскарпоне, эспрессо и савоярди: «подними меня».", ar: "ماسكاربوني وإسبريسو وبسكويت: «ارفعني»." } },
  { img: "img/basque-cheesecake.jpg", c: { he: "ספרד · סן סבסטיאן", en: "Spain · San Sebastián", ru: "Испания · Сан-Себастьян", ar: "إسبانيا · سان سيباستيان" }, n: { he: "עוגת גבינה באסקית", en: "Basque cheesecake", ru: "Баскский чизкейк", ar: "تشيزكيك باسكي" }, l: { he: "נאפית בחום גבוה עד שהחלק העליון משחים.", en: "Baked hot until the top turns almost black.", ru: "Выпекается при высокой температуре до тёмной корочки.", ar: "تُخبز بحرارة عالية حتى يسودّ سطحها." } },
  { img: "img/strudel.jpg", c: { he: "אוסטריה · וינה", en: "Austria · Vienna", ru: "Австрия · Вена", ar: "النمسا · فيينا" }, n: { he: "שטרודל תפוחים", en: "Apfelstrudel", ru: "Яблочный штрудель", ar: "شترودل التفاح" }, l: { he: "בצק נמתח עד שאפשר לקרוא דרכו עיתון.", en: "Dough stretched thin enough to read through.", ru: "Тесто растягивают так тонко, что сквозь него читают.", ar: "عجين يُمدّ حتى تُقرأ الجريدة من خلاله." } },
  { img: "img/kanelbulle.jpg", c: { he: "שוודיה · שטוקהולם", en: "Sweden · Stockholm", ru: "Швеция · Стокгольм", ar: "السويد · ستوكهولم" }, n: { he: "קנלבולה", en: "Kanelbulle", ru: "Канельбулле", ar: "كانيلبوله" }, l: { he: "לחמניית קינמון והל של הפיקה השוודית.", en: "The cinnamon-cardamom bun of Swedish fika.", ru: "Булочка с корицей и кардамоном для шведской фики.", ar: "كعكة القرفة والهيل في استراحة الفيكا السويدية." } },
  { img: "img/baklava.jpg", c: { he: "טורקיה · גזיאנטפ", en: "Türkiye · Gaziantep", ru: "Турция · Газиантеп", ar: "تركيا · غازي عنتاب" }, n: { he: "בקלאווה", en: "Baklava", ru: "Пахлава", ar: "بقلاوة" }, l: { he: "עשרות שכבות פילו, פיסטוק וסירופ.", en: "Dozens of filo layers, pistachio and syrup.", ru: "Десятки слоёв фило, фисташки и сироп.", ar: "عشرات طبقات الفيلو مع الفستق والقطر." } },
  { img: "img/knafeh.jpg", c: { he: "הלבנט · שכם", en: "Levant · Nablus", ru: "Левант · Наблус", ar: "بلاد الشام · نابلس" }, n: { he: "כנאפה", en: "Knafeh", ru: "Кнафе", ar: "كنافة" }, l: { he: "גבינה נמתחת תחת קדאיף פריך וסירופ ורדים.", en: "Stretchy cheese under crisp kadaif and rose syrup.", ru: "Тянущийся сыр под хрустящим кадаифом и розовым сиропом.", ar: "جبنة مطاطية تحت كنافة مقرمشة وقطر الورد." } },
  { img: "img/rugelach.jpg", c: { he: "ישראל · ירושלים", en: "Israel · Jerusalem", ru: "Израиль · Иерусалим", ar: "إسرائيل · القدس" }, n: { he: "רוגלך", en: "Rugelach", ru: "Ругелах", ar: "روغلاخ" }, l: { he: "שמרים, שוקולד וסירופ — מהשוק ישר לקופסה.", en: "Yeast dough, chocolate, syrup: market to box.", ru: "Дрожжевое тесто, шоколад и сироп прямо с рынка.", ar: "عجين خميرة وشوكولاتة وقطر، من السوق إلى العلبة." } },
  { img: "img/dorayaki.jpg", c: { he: "יפן · טוקיו", en: "Japan · Tokyo", ru: "Япония · Токио", ar: "اليابان · طوكيو" }, n: { he: "דוראיאקי", en: "Dorayaki", ru: "Дораяки", ar: "دوراياكي" }, l: { he: "שני פנקייקים רכים וממרח אזוקי.", en: "Two soft pancakes and sweet azuki paste.", ru: "Два мягких панкейка и сладкая паста адзуки.", ar: "فطيرتان طريتان ومعجون الأزوكي الحلو." } },
  { img: "img/lamington.jpg", c: { he: "אוסטרליה · בריסביין", en: "Australia · Brisbane", ru: "Австралия · Брисбен", ar: "أستراليا · بريزبن" }, n: { he: "למינגטון", en: "Lamington", ru: "Ламингтон", ar: "لامينغتون" }, l: { he: "קוביית ספוג בשוקולד וקוקוס.", en: "Sponge cube in chocolate and coconut.", ru: "Бисквитный кубик в шоколаде и кокосе.", ar: "مكعب إسفنجي بالشوكولاتة وجوز الهند." } },
  { img: "img/brigadeiro.jpg", c: { he: "ברזיל · ריו", en: "Brazil · Rio", ru: "Бразилия · Рио", ar: "البرازيل · ريو" }, n: { he: "בריגדיירו", en: "Brigadeiro", ru: "Бригадейро", ar: "بريغاديرو" }, l: { he: "כדור קקאו וחלב מרוכז בסוכריות שוקולד.", en: "Cocoa and condensed milk rolled in sprinkles.", ru: "Какао со сгущёнкой в шоколадной посыпке.", ar: "كرة كاكاو وحليب مكثف مغطاة بالشوكولاتة." } }
];

(function () {
  var id = new URLSearchParams(location.search).get("shop");
  window.BRAND = window.BRANDS[id] || window.BRANDS[Object.keys(window.BRANDS)[0]];
})();
