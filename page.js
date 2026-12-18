/* Secondary pages (accessibility, credits): language from ?lang / saved choice / browser; text per data-k. */
(function () {
  var L = ["he", "en", "ru", "ar"], h = document.documentElement;
  var q = new URLSearchParams(location.search).get("lang"), s = null;
  try { s = localStorage.getItem("siteLang"); } catch (e) {}
  var nav = (navigator.languages || [navigator.language || ""]).map(function (x) { x = String(x).slice(0, 2).toLowerCase(); return x === "iw" ? "he" : x; }).filter(function (x) { return L.indexOf(x) >= 0; })[0];
  var l = [q, s, nav, "en"].filter(function (x) { return L.indexOf(x) >= 0; })[0];
  h.lang = l; h.dir = (l === "he" || l === "ar") ? "rtl" : "ltr";
  var B = window.BRAND, name = B ? (B.name[l] || B.name.he) : "Miel";
  var T = {
    he: { skip: "דלג לתוכן", back: "חזרה לאתר", aTitle: "הצהרת נגישות",
      a1: "אנו רואים חשיבות בהנגשת האתר לכלל הגולשים, כולל אנשים עם מוגבלות, ופועלים לעמוד בתקן הישראלי ת״י 5568 ברמה AA (מבוסס WCAG 2.1).",
      a2h: "מה עשינו באתר", a2a: "ניווט מלא במקלדת, קישור ״דלג לתוכן״ ומיקוד נראה לעין.", a2b: "מבנה כותרות ואזורים (landmarks) תקני לקוראי מסך.", a2c: "ניגודיות צבעים לפי AA וטקסט שאפשר להגדיל עד 200%.", a2d: "כפתור אחד לעצירת כל התנועה: סרטונים, אנימציות והעוגה שנבנית בגלילה. כשהוא כבוי — העוגה מוצגת גמורה וכל השלבים כתובים.", a2e: "ארבע שפות: עברית, English, Русский, العربية, עם כיוון כתיבה מתאים.", a2f: "לסרטונים אין פס קול; התמונות דקורטיביות והמידע מופיע בטקסט.",
      a3h: "מגבלות ידועות", a3: "זהו אתר הדגמה. ייתכן שחלק מהתרגומים לרוסית ולערבית טרם עברו הגהה של דובר שפת אם.",
      a4h: "פנייה לרכז הנגישות", a4: "נתקלתם בקושי? כתבו לנו — הפרטים של רכז/ת הנגישות של {name} יופיעו כאן לפני העלייה לאוויר.", aDate: "ההצהרה עודכנה בדצמבר 2026.",
      cTitle: "קרדיטים לתמונות ולסרטונים", cVideo: "סרטונים: Mixkit (mixkit.co) ברישיון Mixkit Stock Video Free License — נערכו (חיתוך, מעברים, תיקון צבע) לאתר זה.", cPhoto: "תמונות המאפים: ויקישיתוף, לפי היוצרים והרישיונות שברשימה (CC BY, CC BY-SA, CC0 או נחלת הכלל). התמונות נחתכו.", cCake: "העוגה בשכבות, קולקציית הבית ושלוש תמונות מסע המאפים הן תמונות הדגמה שנוצרו לאתר זה בבינה מלאכותית (Higgsfield: Nano Banana 3, FLUX 3.1). העוגה נחתכה לשכבותיה בקוד; אנימציית הגלילה מקורית.", cDemo: "אתר הדגמה. לפני העלייה לאוויר יוחלפו התמונות בצילומים של העסק." },
    en: { skip: "Skip to content", back: "Back to the site", aTitle: "Accessibility statement",
      a1: "We want this site to work for everyone, including people with disabilities, and aim to meet Israeli Standard 5568 at level AA (based on WCAG 2.1).",
      a2h: "What we did", a2a: "Full keyboard navigation, a skip link and a visible focus ring.", a2b: "Proper heading structure and landmarks for screen readers.", a2c: "AA colour contrast and text that scales to 200%.", a2d: "One button stops all motion: videos, animations and the scroll-built cake. When off, the cake is shown finished and every step is written out.", a2e: "Four languages, Hebrew, English, Russian and Arabic, each with the right text direction.", a2f: "Videos have no soundtrack; images are decorative and the information is in the text.",
      a3h: "Known limitations", a3: "This is a demo site. Some Russian and Arabic translations have not yet been reviewed by a native speaker.",
      a4h: "Contact the accessibility coordinator", a4: "Had trouble? Tell us. The contact details of {name}'s accessibility coordinator will appear here before launch.", aDate: "Statement updated December 2026.",
      cTitle: "Photo and video credits", cVideo: "Videos: Mixkit (mixkit.co), Mixkit Stock Video Free License; edited (cut, cross-faded, colour-graded) for this site.", cPhoto: "Pastry photos: Wikimedia Commons, by the authors listed below under their licences (CC BY, CC BY-SA, CC0 or public domain). Images were cropped.", cCake: "The layered cake, the house collection and the three world-tour photos are demo images generated for this site with AI (Higgsfield: Nano Banana 3, FLUX 3.1). The cake was cut into its layers in code; the scroll animation is original.", cDemo: "Demo pitch site. Before launch, these images are replaced with the business's own photos." },
    ru: { skip: "Перейти к содержанию", back: "Назад на сайт", aTitle: "Заявление о доступности",
      a1: "Мы стремимся, чтобы сайт был удобен для всех, включая людей с инвалидностью, и соответствовал израильскому стандарту 5568 уровня AA (на основе WCAG 2.1).",
      a2h: "Что сделано", a2a: "Полная навигация с клавиатуры, ссылка «перейти к содержанию» и видимый фокус.", a2b: "Правильная структура заголовков и ориентиров для экранных чтецов.", a2c: "Контраст уровня AA и масштабирование текста до 200%.", a2d: "Одна кнопка останавливает всё движение: видео, анимации и торт, собирающийся при прокрутке. В выключенном режиме торт показан готовым, а все этапы описаны текстом.", a2e: "Четыре языка — иврит, английский, русский и арабский — с правильным направлением текста.", a2f: "У видео нет звука; изображения декоративные, информация дана текстом.",
      a3h: "Известные ограничения", a3: "Это демо-сайт. Часть переводов на русский и арабский ещё не проверена носителем языка.",
      a4h: "Связь с координатором доступности", a4: "Возникли трудности? Напишите нам — контакты координатора доступности {name} появятся здесь до запуска.", aDate: "Обновлено в декабре 2026 г.",
      cTitle: "Авторы фото и видео", cVideo: "Видео: Mixkit (mixkit.co), лицензия Mixkit Stock Video Free License; смонтировано для этого сайта.", cPhoto: "Фото выпечки: Wikimedia Commons, авторы и лицензии указаны ниже (CC BY, CC BY-SA, CC0 или общественное достояние). Изображения обрезаны.", cCake: "Многослойный торт, коллекция дома и три фото кондитерского путешествия — демонстрационные изображения, созданные для этого сайта с помощью ИИ (Higgsfield: Nano Banana 3, FLUX 3.1). Торт разрезан на слои в коде; анимация прокрутки оригинальная.", cDemo: "Демо-сайт. Перед запуском изображения заменяются собственными фото заведения." },
    ar: { skip: "تخطَّ إلى المحتوى", back: "العودة إلى الموقع", aTitle: "بيان إمكانية الوصول",
      a1: "نحرص على أن يكون الموقع متاحًا للجميع، بمن فيهم الأشخاص ذوو الإعاقة، ونسعى للالتزام بالمعيار الإسرائيلي 5568 بمستوى AA (المبني على WCAG 2.1).",
      a2h: "ما الذي قمنا به", a2a: "تصفح كامل بلوحة المفاتيح، رابط «تخطَّ إلى المحتوى» وإطار تركيز واضح.", a2b: "بنية عناوين ومعالم صحيحة لقارئات الشاشة.", a2c: "تباين ألوان بمستوى AA ونص قابل للتكبير حتى 200%.", a2d: "زر واحد يوقف كل الحركة: الفيديو والرسوم المتحركة والكعكة التي تُبنى مع التمرير. عند الإيقاف تظهر الكعكة مكتملة وتُكتب كل المراحل.", a2e: "أربع لغات: العبرية والإنجليزية والروسية والعربية مع اتجاه الكتابة المناسب.", a2f: "الفيديوهات بلا صوت؛ الصور زخرفية والمعلومات مكتوبة في النص.",
      a3h: "قيود معروفة", a3: "هذا موقع تجريبي. بعض الترجمات إلى الروسية والعربية لم يراجعها بعد متحدث أصلي.",
      a4h: "التواصل مع منسق إمكانية الوصول", a4: "واجهتم صعوبة؟ اكتبوا لنا. ستظهر هنا بيانات منسق إمكانية الوصول في {name} قبل الإطلاق.", aDate: "حُدّث البيان في كانون الأول 2026.",
      cTitle: "حقوق الصور والفيديو", cVideo: "الفيديو: Mixkit (mixkit.co) برخصة Mixkit Stock Video Free License، مع تحرير لهذا الموقع.", cPhoto: "صور المعجنات: ويكيميديا كومنز، بحسب المؤلفين والتراخيص المذكورة أدناه (CC BY وCC BY-SA وCC0 أو الملك العام). تم اقتصاص الصور.", cCake: "الكعكة متعددة الطبقات ومجموعة البيت وصور رحلة المعجنات الثلاث صور توضيحية أُنشئت لهذا الموقع بالذكاء الاصطناعي (Higgsfield: Nano Banana 3, FLUX 3.1). قُسّمت الكعكة إلى طبقاتها بالبرمجة، ورسوم التمرير أصلية.", cDemo: "موقع عرض تجريبي. قبل الإطلاق تُستبدل الصور بصور المحل نفسه." }
  };
  var D = T[l];
  document.querySelectorAll("[data-k]").forEach(function (el) { var v = D[el.dataset.k]; if (v) el.textContent = v.replace("{name}", name); });
  var t1 = document.querySelector("h1"); if (t1) document.title = t1.textContent + " · " + name;
  var shop = new URLSearchParams(location.search).get("shop");
  if (shop) document.querySelectorAll(".keep-shop").forEach(function (a) { a.href += "?shop=" + encodeURIComponent(shop); });
})();
