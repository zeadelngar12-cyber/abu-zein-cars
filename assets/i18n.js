/* =========================================================
   أوتو أبو زين للعربيات — طبقة اللغة (عربي / إنجليزي)
   ---------------------------------------------------------
   الموقع بيشتغل بالعربي زي ما هو. الطبقة دي بتترجم نصوص الواجهة
   للإنجليزي من غير ما تلمس أي بيانات (أسماء العربيات، الأسعار،
   بنود الفحص… كلها بتفضل زي ما صاحب المعرض كتبها).

   الافتراضي: إنجليزي في صفحات الموقع العام (index / car)،
   وعربي في لوحة التحكم. الاختيار بيتحفظ في المتصفح، وبيتغيّر
   بـ ?lang=en أو ?lang=ar في اللينك.
   ========================================================= */
window.AZ_I18N = (function () {
  "use strict";

  var KEY = "az_lang";
  var AR = "ar", EN = "en";

  function pageDefault() {
    var p = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    return /^admin\.html$/.test(p) ? AR : EN;
  }
  function fromUrl() {
    try {
      var v = new URLSearchParams(location.search).get("lang");
      return v === EN || v === AR ? v : null;
    } catch (e) { return null; }
  }
  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }

  var LANG = fromUrl() || stored() || pageDefault();
  if (fromUrl()) save(LANG);

  /* ---------- القاموس: النص العربي زي ما هو في الصفحة ← الإنجليزي ---------- */
  var D = {
    /* --- الهوية واللوجو --- */
    "أوتو أبو زين": "Auto Abu Zein",
    "أوتو أبو": "Auto Abu",
    "زين للعربيات": "Zein Cars",
    "زين": "Zein",
    "للعربيات": "Cars",
    "أبو زين للعربيات": "Auto Abu Zein Cars",
    "أوتو أبو زين للعربيات": "Auto Abu Zein Cars",
    "أوتو أبو زين للعربيات | معرض عربيات مستعملة موثّقة": "Auto Abu Zein Cars | Used cars, inspected and documented",
    "أوتو أبو زين للعربيات | عربيات مستعملة موثّقة": "Auto Abu Zein Cars | Used cars, inspected and documented",
    "معرض أوتو أبو زين للعربيات: عربيات مستعملة مع تقرير فحص وتوثيق كامل، وتقييم شخصي لكل عربية، وأسعار واضحة.":
      "Auto Abu Zein Cars: used cars with a full inspection and paperwork report, the owner's own rating for every car, and clear prices.",
    "أوتو أبو زين للعربيات — الصفحة الرئيسية": "Auto Abu Zein Cars — home",
    "أوتو أبو زين للعربيات — لوحة التحكم": "Auto Abu Zein Cars — dashboard",
    "تفاصيل العربية | أوتو أبو زين للعربيات": "Car details | Auto Abu Zein Cars",
    "لوحة المعرض | أوتو أبو زين للعربيات": "Dashboard | Auto Abu Zein Cars",

    /* --- نصوص جاية من بيانات المعرض (عرض بس) --- */
    "عربيات مستعملة موثّقة": "Inspected used cars",
    "كل يوم من 10 الصبح لـ 9 بالليل — الجمعة من 2 العصر": "Every day 10 am to 9 pm — Friday from 2 pm",
    "في أوتو أبو زين للعربيات كل عربية بنعرضها معاها تقرير فحص كامل وتوثيق للأوراق، وتقييم شخصي مني لحالتها وسعرها. بص على العربيات هنا، وكلّمنا على واتساب تحجز معاينة وتشوفها بنفسك في المعرض.":
      "At Auto Abu Zein Cars every car comes with a full inspection report, its paperwork, and my own rating of its condition and price. Browse the cars here, then message us on WhatsApp to book a viewing and see it for yourself at the showroom.",

    /* --- النسخة التجريبية --- */
    "نسخة تجريبية": "Demo version",
    "العربيات والأسعار والصور اللي في الصفحة دي أمثلة للتوضيح، مش مخزون حقيقي للبيع.":
      "The cars, prices and photos on this page are examples for illustration, not real stock for sale.",

    /* --- الصفحة الرئيسية --- */
    "اتصل بينا": "Call us",
    "عربيات": "Cars that are",
    "مفحوصة وموثّقة": "inspected and documented",
    "وتقييم صريح لكل عربية": " with an honest rating on every one",
    "تقرير فحص كامل": "Full inspection report",
    "توثيق وأوراق مراجعة": "Paperwork checked",
    "تقييم شخصي من صاحب المعرض": "The owner's own rating",
    "معاينة في المعرض": "Viewing at the showroom",
    "كلّمنا على واتساب": "Message us on WhatsApp",
    "شوف العربيات": "See the cars",
    "العربيات المتاحة": "Cars available",
    "دوّر بالماركة أو الموديل أو السنة…": "Search by brand, model or year…",
    "بحث في العربيات": "Search cars",
    "حالة العربية": "Car condition",
    "فلتر الماركة": "Brand filter",
    "فلتر متقدم": "Advanced filter",
    "إخفاء الفلتر": "Hide filter",
    "ترتيب": "Sort",
    "الأحدث": "Newest",
    "الأرخص": "Cheapest",
    "الأغلى": "Most expensive",
    "الأقدم": "Oldest",
    "من سنة": "Year from",
    "لسنة": "Year to",
    "أقل سعر": "Min price",
    "أعلى سعر": "Max price",
    "الفتيس": "Transmission",
    "الوقود": "Fuel",
    "الكل": "All",
    "تعالى شوف العربية بنفسك": "Come and see the car yourself",
    "المعرض مفتوح، والعربيات كلها معروضة. كلّمنا الأول تحجز معاينة.":
      "The showroom is open and every car is on display. Message us first to book a viewing.",
    "الأسعار والمواصفات بتتحدّث من المعرض. لو حابب تتأكد من أي تفصيلة، كلّمنا على واتساب.":
      "Prices and specs are updated by the showroom. If you want to check any detail, message us on WhatsApp.",
    "مفيش عربيات معروضة حاليًا. كلّمنا على واتساب تعرف المتاح.":
      "No cars listed right now. Message us on WhatsApp to hear what is available.",
    "مفيش عربية مطابقة للفلتر ده.": "No car matches this filter.",
    "امسح الفلتر": "Clear filter",
    "مفيش عربية بالرقم ده.": "No car with that id.",
    "ارجع لكل العربيات": "Back to all cars",
    "← رجوع لكل العربيات": "← Back to all cars",
    "مستند": "Document",
    "صور الأوراق والتوثيق الخاص بالعربية، معروضة بموافقة صاحب المعرض.":
      "The car's paperwork, shown with the showroom owner's approval.",
    "التقييم ده رأيي الشخصي بعد فحص العربية، مش تقييم تجاري.":
      "This rating is my own opinion after inspecting the car, not a market valuation.",
    "شوف العربية نفسها، مش صور بس.": "See the car itself, not just photos.",
    "فيديو العربية": "Car video",
    "بيانات العربية": "Car details",
    "الموديل": "Model",
    "السنة": "Year",
    "الكيلومترات": "Mileage",
    "اللون": "Colour",
    "تقييمي للعربية": "My rating",
    "تقرير الفحص والتوثيق": "Inspection and paperwork",
    "مستندات وتوثيق": "Documents",
    "كلمني عن العربية دي": "Ask me about this car",
    "اتصل": "Call",
    "حدّث الصفحة": "Reload",
    "مش قادرين نحمّل بيانات العربيات دلوقتي.": "We can't load the car data right now.",
    "مش قادرين نحمّل بيانات العربية دلوقتي.": "We can't load this car's data right now.",
    "يمكن النت قطع، أو الموقع بيحدّث البيانات. جرّب تحدّث الصفحة بعد شوية، أو كلّمنا على واتساب ونقولك المتاح.":
      "The connection may have dropped, or the site is updating its data. Try reloading in a moment, or message us on WhatsApp and we'll tell you what is available.",
    "العنوان": "Address",
    "الموبايل": "Mobile",
    "مواعيد العمل": "Opening hours",
    "هيتكتب هنا عنوان المعرض": "The showroom address will appear here",
    "افتح الموقع على الخريطة": "Open in Maps",
    "لينك الخريطة هيظهر هنا بعد ما نضيف عنوان المعرض.":
      "The map link appears here once the showroom address is added.",
    "كلّمنا على واتساب تعرف المتاح": "Message us on WhatsApp",
    "اتصل بالمعرض": "Call the showroom",

    /* --- قيم العربية (عرض بس، البيانات نفسها ما بتتغيّرش) --- */
    "أوتوماتيك": "Automatic",
    "مانيوال": "Manual",
    "بنزين": "Petrol",
    "ديزل": "Diesel",
    "متاحة": "Available",
    "مستعملة": "Used",
    "جديدة": "New",
    "سليم": "OK",
    "ملاحظة": "Note",
    "محتاج تصليح": "Needs repair",
    "غير محدد": "Not specified",
    "رمادي": "Grey",
    "أبيض": "White",
    "أسود": "Black",
    "فضي": "Silver",
    "أحمر": "Red",
    "أزرق": "Blue",
    "بيج": "Beige",

    /* --- روابط التواصل --- */
    "واتساب": "WhatsApp",
    "فيسبوك": "Facebook",
    "ماسنجر": "Messenger",
    "إنستجرام": "Instagram",
    "إكس (تويتر)": "X (Twitter)",
    "تيك توك": "TikTok",
    "يوتيوب": "YouTube"
  };

  /* ---------- قاموس لوحة التحكم ---------- */
  var D_ADMIN = {
    "لوحة التحكم": "Dashboard",
    "الموقع": "Site",
    "خروج": "Log out",
    "دخول صاحب المعرض": "Owner sign-in",
    "اكتب الإيميل والباسورد اللي اتفقنا عليهم. الدخول ده لصاحب المعرض بس.":
      "Sign in with the email and password we agreed on. This dashboard is for the showroom owner only.",
    "الإيميل": "Email",
    "الباسورد": "Password",
    "دخول": "Log in",
    "بيدخل...": "Signing in…",
    "الإيميل أو الباسورد مش مظبوط. جرّب تاني.": "Wrong email or password. Try again.",
    "العربيات": "Cars",
    "إعدادات المعرض": "Showroom settings",
    "بيانات المعرض": "Showroom details",
    "العربيات في المعرض": "Cars in the showroom",
    "+ أضف عربية": "+ Add car",
    "إجمالي العربيات": "Total cars",
    "جديدة (اتضافت آخر 7 أيام)": "New (added in the last 7 days)",
    "فيها ملاحظات (بند مش سليم)": "Has notes (item not OK)",
    "دوس تشوف كل العربيات": "Tap to see every car",
    "دوس تشوف العربيات اللي اتضافت آخر 7 أيام": "Tap to see the cars added in the last 7 days",
    "دوس تشوف العربيات اللي فيها بند فحص مش سليم": "Tap to see the cars with an inspection item that is not OK",
    "مفيش عربيات لسه. دوس \"أضف عربية\" وابدأ.": "No cars yet. Tap \"Add car\" to start.",
    "مفيش عربيات في التصنيف ده. دوس على نفس الكارت تاني عشان ترجع لكل العربيات.":
      "No cars in this group. Tap the same card again to go back to all cars.",
    "مخفية": "Hidden",
    "تعديل": "Edit",
    "إظهار": "Show",
    "إخفاء": "Hide",
    "حذف": "Delete",
    "العربية بقت ظاهرة في الموقع": "The car is visible on the site again",
    "العربية اتخفت من الموقع": "The car is hidden from the site",
    "العربية اتحذفت": "The car was deleted",
    "متأكد إنك عايز تحذف العربية دي نهائي؟": "Delete this car for good?",
    "عربية جديدة": "New car",
    "الماركة": "Brand",
    "مثال: تويوتا": "e.g. Toyota",
    "اسم العربية": "Car name",
    "مثال: تويوتا كورولا": "e.g. Toyota Corolla",
    "السعر (جنيه)": "Price (EGP)",
    "العربية جديدة ولا مستعملة": "New or used",
    "الحالة": "Status",
    "صور العربية": "Car photos",
    "أول صورة هي اللي بتظهر في الكارت. تقدر ترفع أكتر من صورة مرة واحدة.":
      "The first photo is the one shown on the card. You can upload several at once.",
    "+ أضف صور": "+ Add photos",
    "فيديوهات العربية (اختياري)": "Car videos (optional)",
    "ارفع فيديو أو اتنين للعربية، بيظهروا في صفحة العربية جنب الصور. الأحسن من 10 لـ 20 ثانية، بدون صوت، وحجمه 5 ميجا أو أقل (أقصى حجم 10 ميجا).":
      "Upload one or two videos for the car; they appear on the car page beside the photos. Best is 10 to 20 seconds, no sound, 5 MB or less (10 MB maximum).",
    "+ أضف فيديو": "+ Add video",
    "مستندات وتوثيق (اختياري)": "Documents (optional)",
    "لو فيه ورق أو توثيق للعربية، ارفع صورته هنا. المستندات مش بتظهر للزوار غير لما تعلّم على الخيار اللي تحت.":
      "If the car has paperwork, upload photos of it here. Documents are not shown to visitors until you tick the option below.",
    "+ أضف مستندات": "+ Add documents",
    "إظهار صور المستندات للزوار في صفحة العربية": "Show document images to visitors on the car page",
    "قبل ما ترفع أي ورقة: غطّي أو امسح أي حاجة خاصة (رقم اللوحة، رقم الشاسيه، اسم أو رقم المالك، التوقيع). أي حاجة باينة في الصورة هتبقى مرئية لأي حد لو الخيار ده اتفعّل.":
      "Before uploading any document: cover or erase anything private (plate number, chassis number, the owner's name or number, signatures). Anything visible in the image becomes visible to anyone once this option is on.",
    "تقرير الفحص": "Inspection report",
    "ملخص الفحص": "Inspection summary",
    "مثال: فحص كامل في مركز معتمد": "e.g. Full inspection at an approved centre",
    "تاريخ الفحص": "Inspection date",
    "مثال: ديسمبر 2026": "e.g. December 2026",
    "+ أضف بند فحص": "+ Add inspection item",
    "تقييمك للعربية": "Your rating",
    "التقييم من 5": "Rating out of 5",
    "رأيك في العربية (سطر واحد)": "Your take on the car (one line)",
    "مثال: عربية نضيفة وسعرها منطقي": "e.g. Clean car at a fair price",
    "+ أضف بند تقييم فرعي": "+ Add sub-rating",
    "حفظ العربية": "Save car",
    "إلغاء": "Cancel",
    "لسه مفيش فيديو للعربية دي.": "No video for this car yet.",
    "إيه اللي يظهر كبير في أول صفحة العربية؟": "What shows large at the top of the car page?",
    "الصورة الأولى (زي دلوقتي)": "First photo (as now)",
    "الفيديو ده بقى هو اللي يظهر كبير في أول صفحة العربية": "This video now shows large at the top of the car page",
    "الصورة الأولى هي اللي هتظهر كبيرة": "The first photo will show large",
    "أقصى حاجة فيديوهين للعربية. امسح واحد الأول لو عايز تبدله.": "Two videos per car at most. Remove one first to swap it.",
    "بيرفع الفيديو... ممكن ياخد شوية": "Uploading the video… this can take a moment",
    "الفيديو اترفع ✓ دوس \"حفظ العربية\" عشان يتثبت": "Video uploaded ✓ Tap \"Save car\" to keep it",
    "مش قادر أعرض الصورة": "Can't show this image",
    "اسم البند (مثال: الموتور)": "Item name (e.g. Engine)",
    "ملاحظة (اختياري)": "Note (optional)",
    "حذف البند": "Remove item",
    "اسم البند (مثال: الحالة الميكانيكية)": "Item name (e.g. Mechanical condition)",
    "من 5": "out of 5",
    "اكتب اسم العربية الأول": "Enter the car name first",
    "اكتب ماركة العربية الأول (مثال: تويوتا) — الفلتر بيعتمد عليها.":
      "Enter the car brand first (e.g. Toyota) — the filter depends on it.",
    "العربية اتحفظت ✓": "Car saved ✓",
    "اسم المعرض": "Showroom name",
    "الوصف القصير": "Short description",
    "واتساب (20 + الرقم بدون 0)": "WhatsApp (20 + the number without the leading 0)",
    "لينك الموقع على الخريطة": "Map link",
    "مقدمة الصفحة الرئيسية": "Home page intro",
    "لوجو المعرض": "Showroom logo",
    "+ ارفع اللوجو": "+ Upload logo",
    "صورة المعرض": "Showroom photo",
    "صورة للمعرض أو واجهة المحل، بتظهر خلفية في أول الصفحة الرئيسية.":
      "A photo of the showroom or shop front, shown as the background at the top of the home page.",
    "+ ارفع صورة المعرض": "+ Upload showroom photo",
    "فيديو أول الصفحة (اختياري)": "Home hero video (optional)",
    "ارفع فيديو قصير يشتغل خلفية في أول الصفحة الرئيسية. الأحسن من 6 لـ 10 ثواني، بدون صوت، وحجمه 5 ميجا أو أقل. أقصى حجم مسموح 10 ميجا، وأي فيديو أكبر من كده مش هينفع يترفع.":
      "Upload a short video that plays behind the top of the home page. Best is 6 to 10 seconds, no sound, 5 MB or less. The maximum is 10 MB; anything larger cannot be uploaded.",
    "+ ارفع فيديو": "+ Upload video",
    "صورة الفيديو (اختياري)": "Video poster (optional)",
    "صورة تظهر مكان الفيديو لحد ما يبدأ يشتغل، ولو النت بطيء أو الفيديو مش موجود. لو سبتها فاضية بنستخدم صورة المعرض.":
      "An image shown in place of the video until it starts, and if the connection is slow or the video is missing. If you leave it empty we use the showroom photo.",
    "+ ارفع صورة الفيديو": "+ Upload poster",
    "لينكات التواصل": "Social links",
    "حط اللينك كامل زي ما هو في المتصفح، مثل https://facebook.com/abuzeincars . أي خانة تسيبها فاضية، الأيقونة بتاعتها مش هتظهر على الموقع خالص.":
      "Paste the full link as it appears in the browser, for example https://facebook.com/abuzeincars . Any field you leave empty means its icon never appears on the site.",
    "لينك فيسبوك": "Facebook link",
    "لينك إنستجرام": "Instagram link",
    "لينك ماسنجر": "Messenger link",
    "لينك إكس (تويتر)": "X (Twitter) link",
    "لينك تيك توك": "TikTok link",
    "لينك يوتيوب": "YouTube link",
    "لينك واتساب (اختياري)": "WhatsApp link (optional)",
    "خانة واتساب لو سبتها فاضية، أيقونة واتساب بتاخد نفس رقم الواتساب اللي فوق تلقائي.":
      "If you leave the WhatsApp field empty, the WhatsApp icon uses the number above automatically.",
    "حفظ البيانات": "Save details",
    "بيانات المعرض اتحفظت ✓": "Showroom details saved ✓",
    "باسورد الدخول": "Login password",
    "من هنا تغيّر الباسورد اللي بتدخل بيه على اللوحة. مفيد وقت ما تسلّم الموقع لصاحب المعرض.":
      "Change the password you sign in with here. Useful when you hand the site over to the showroom owner.",
    "الباسورد الحالي": "Current password",
    "الباسورد الجديد": "New password",
    "تأكيد الباسورد الجديد": "Confirm new password",
    "حفظ الباسورد": "Save password",
    "اللوجو اترفع": "Logo uploaded",
    "صورة المعرض اترفعت": "Showroom photo uploaded",
    "صورة الفيديو اترفعت": "Poster uploaded",
    "الصور اترفعت": "Photos uploaded",
    "بيرفع الصور...": "Uploading photos…",
    "المستندات اترفعت": "Documents uploaded",
    "بيرفع المستندات...": "Uploading documents…",
    "اكتب الباسورد الحالي والجديد.": "Enter the current and the new password.",
    "الباسورد الجديد لازم 6 حروف أو أرقام على الأقل.": "The new password needs at least 6 letters or digits.",
    "تأكيد الباسورد مش مطابق للباسورد الجديد.": "The confirmation does not match the new password.",
    "مفيش جلسة دخول. اعمل خروج وادخل تاني.": "No active session. Log out and sign in again.",
    "الباسورد الحالي مش صح.": "The current password is wrong.",
    "تم تغيير الباسورد ✓ استخدم الباسورد الجديد في الدخول الجاي.":
      "Password changed ✓ Use the new password next time you sign in.",
    "لسه مفيش فيديو. من غير فيديو، أول الصفحة بتظهر بصورة المعرض والحركة 3D زي دلوقتي.":
      "No video yet. Without one, the top of the page shows the showroom photo and the 3D motion as it does now.",
    "دوس \"حفظ البيانات\" عشان الفيديو يتثبت على الموقع.": "Tap \"Save details\" to keep the video on the site.",
    "لسه مفيش صورة.": "No image yet."
  };

  /* ---------- أنماط للنصوص اللي فيها أرقام أو بيانات متغيّرة ---------- */
  var P = [
    [/^([\d,\.]+) ج\.م$/, "$1 EGP"],
    [/^([\d,\.]+) كم$/, "$1 km"],
    [/^الكل \((\d+)\)$/, "All ($1)"],
    [/^(\d+) عربية مطابقة من أصل (\d+) عربية$/, "$1 of $2 cars match"],
    [/^(\d+) عربية متاحة دلوقتي — دوس على أي عربية تشوف تقرير فحصها وتقييمها\.$/,
      "$1 cars available now — tap any car to see its inspection report and rating."],
    [/^الأسعار المتاحة دلوقتي من (.+) لـ (.+)$/, "Prices now from $1 to $2"],
    [/^التقييم ([\d\.]+) من 5$/, "Rated $1 out of 5"],
    [/^([\d\.]+) من 5$/, "$1 out of 5"],
    [/^صورة (\d+)$/, "Photo $1"],
    [/^فيديو (\d+) للعربية$/, "Video $1 of the car"],
    [/^فيديو (\d+)$/, "Video $1"],
    [/^(.+) — آخر فحص: (.+)$/, "$1 — last inspected: $2"],
    [/^(.+) — معاينة في المعرض$/, function (m, a) { var v = lookupCore(a); return (v == null ? a : v) + " — viewing at the showroom"; }],
    [/^مستعملة \((\d+)\)$/, "Used ($1)"],
    [/^جديدة \((\d+)\)$/, "New ($1)"],
    [/^منهم ([\d,]+) مخفية عن الموقع\.$/, "$1 of them are hidden from the site."],
    [/^صور: (\d+)$/, "Photos: $1"],
    [/^مستندات: (\d+) \(مخفية عن الزوار\)$/, "Documents: $1 (hidden from visitors)"],
    [/^مستندات: (\d+) \(ظاهرة للزوار\)$/, "Documents: $1 (shown to visitors)"],
    [/^تعديل: (.+)$/, "Edit: $1"],
    [/^مش عارف أغيّر الحالة: (.*)$/, "Could not change visibility: $1"],
    [/^مش عارف أحذف: (.*)$/, "Could not delete: $1"],
    [/^مش عارف أحفظ: (.*)$/, "Could not save: $1"],
    [/^مش عارف أغيّر الباسورد: (.*)$/, "Could not change the password: $1"],
    [/^مشكلة في تحميل العربيات: (.*)$/, "Could not load the cars: $1"],
    [/^مشكلة في تحميل بيانات المعرض: (.*)$/, "Could not load the showroom details: $1"],
    [/^مشكلة في رفع اللوجو: (.*)$/, "Could not upload the logo: $1"],
    [/^مشكلة في رفع الصورة: (.*)$/, "Could not upload the photo: $1"],
    [/^مشكلة في رفع الصور: (.*)$/, "Could not upload the photos: $1"],
    [/^مشكلة في رفع المستندات: (.*)$/, "Could not upload the documents: $1"],
    [/^مشكلة في رفع الفيديو: (.*)$/, "Could not upload the video: $1"],
    [/^الفيديو كبير \((.*) ميجا\)\. أقصى حجم 10 ميجا — اضغط الفيديو الأول وارفع تاني\.$/,
      "The video is large ($1 MB). The maximum is 10 MB — compress it and upload again."],
    [/^الفيديو (.*) ميجا، شغال بس الأحسن تحت 5 ميجا\.$/, "The video is $1 MB. It works, but under 5 MB is better."],
    /* رسائل واتساب الجاهزة */
    [/^السلام عليكم، عايز أستفسر عن العربيات المتاحة عندكم في (.*)$/,
      function (m, name) { var v = lookupCore(name); return "Hello, I'd like to ask about the cars you have available at " + (v == null ? name : v); }],
    [/^السلام عليكم، أنا شفت (.*) على موقع (.*) وعايز أعرف تفاصيل أكتر عنها\.$/,
      function (m, car, name) { var v = lookupCore(name); return "Hello, I saw " + car + " on the " + (v == null ? name : v) + " site and I'd like to know more about it."; }],
  ];

  var SEG = /\s·\s/;   // سطر مواصفات العربية في اللوحة: بيتقسّم ويتترجم كل جزء لوحده

  function lookupCore(core) {
    if (!core) return null;
    // الوحدات اللي جوه جملة (السعر/العداد) بتتغيّر الأول، وبعدها نترجم الباقي
    var norm = core
      .replace(/([\d,\.]+)\s*ج\.م/g, "$1 EGP")
      .replace(/([\d,\.]+)\s*كم/g, "$1 km");
    if (norm !== core) {
      var r2 = lookupCore(norm);
      return r2 == null ? norm : r2;
    }
    if (Object.prototype.hasOwnProperty.call(D, core)) return D[core];
    if (Object.prototype.hasOwnProperty.call(D_ADMIN, core)) return D_ADMIN[core];
    for (var i = 0; i < P.length; i++) {
      if (P[i][0].test(core)) return core.replace(P[i][0], P[i][1]);
    }
    if (SEG.test(core)) {
      var parts = core.split(SEG).map(function (p) {
        var v = lookupCore(p.trim());
        return v == null ? p.trim() : v;
      });
      return parts.join(" · ");
    }
    if (core.indexOf(" | ") !== -1) {
      var sides = core.split(" | ").map(function (p) {
        var v = lookupCore(p.trim());
        return v == null ? p.trim() : v;
      });
      return sides.join(" | ");
    }
    return null;
  }

  /* النص الإنجليزي لأي نص عربي، أو نفس النص لو مالوش ترجمة */
  function s(str) {
    if (LANG !== EN) return str;
    var v = lookupCore(String(str == null ? "" : str).trim());
    return v == null ? str : v;
  }

  /* ---------- استبدال النصوص في الصفحة ---------- */
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1 };
  var ATTRS = ["placeholder", "title", "aria-label", "alt"];
  var originals = [];          // {node, text} أو {el, attr, text}
  var attrOriginals = [];

  function skipNode(node) {
    var el = node.nodeType === 1 ? node : node.parentElement;
    while (el) {
      if (SKIP[el.tagName]) return true;
      if (el.hasAttribute && (el.hasAttribute("data-no-i18n") || el.hasAttribute("data-lang-toggle"))) return true;
      el = el.parentElement;
    }
    return false;
  }

  function translateText(node) {
    var raw = node.nodeValue;
    if (!raw) return;
    var core = raw.trim();
    if (!core) return;
    var en = lookupCore(core);
    if (en == null || en === core) return;
    originals.push({ node: node, text: raw });
    node.nodeValue = raw.replace(core, en);
  }

  function translateAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!el.hasAttribute || !el.hasAttribute(a)) continue;
      var raw = el.getAttribute(a);
      if (!raw) continue;
      var en = lookupCore(raw.trim());
      if (en == null || en === raw) continue;
      attrOriginals.push({ el: el, attr: a, text: raw });
      el.setAttribute(a, en);
    }
    if (el.tagName === "META" && el.getAttribute("name") === "description") {
      var c = el.getAttribute("content");
      var ec = c ? lookupCore(c.trim()) : null;
      if (ec) { attrOriginals.push({ el: el, attr: "content", text: c }); el.setAttribute("content", ec); }
    }
  }

  function walk(root) {
    if (!root || skipNode(root)) return;
    if (root.nodeType === 3) { translateText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: function (n) { return skipNode(n) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; }
    });
    var n = walker.currentNode;
    while (n) {
      if (n.nodeType === 3) translateText(n);
      else if (n.nodeType === 1) translateAttrs(n);
      n = walker.nextNode();
    }
    if (root.nodeType === 1) translateAttrs(root);
  }

  function restoreAll() {
    originals.forEach(function (o) { o.node.nodeValue = o.text; });
    attrOriginals.forEach(function (o) { o.el.setAttribute(o.attr, o.text); });
    originals = []; attrOriginals = [];
  }

  /* ---------- التبديل بين اللغتين ---------- */
  function updateToggles() {
    document.querySelectorAll("[data-lang-toggle]").forEach(function (b) {
      b.textContent = LANG === AR ? "English" : "عربي";
      b.setAttribute("aria-label", LANG === AR ? "التبديل للإنجليزي" : "Switch to Arabic");
      b.setAttribute("title", LANG === AR ? "التبديل للإنجليزي" : "Switch to Arabic");
      b.setAttribute("lang", LANG === AR ? "en" : "ar");
    });
  }

  function applyDir() {
    var html = document.documentElement;
    html.lang = LANG === AR ? "ar" : "en";
    html.dir = LANG === AR ? "rtl" : "ltr";
    if (LANG === EN) html.classList.add("lang-en"); else html.classList.remove("lang-en");
    html.classList.remove("i18n-wait");
  }

  function setLang(v, opts) {
    if (v !== AR && v !== EN) return;
    LANG = v;
    save(v);
    applyDir();
    if (LANG === EN) { restoreAll(); walk(document.body); walk(document.head); }
    else { restoreAll(); }
    updateToggles();
    if (!opts || !opts.silent) {
      try { document.dispatchEvent(new Event("az:lang")); } catch (e) {}
    }
  }

  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("[data-lang-toggle]") : null;
    if (!b) return;
    ev.preventDefault();
    setLang(LANG === AR ? EN : AR);
  });

  /* ---------- متابعة أي محتوى جديد بيتحط في الصفحة ---------- */
  function startObserver() {
    if (!window.MutationObserver) return;
    var obs = new MutationObserver(function (muts) {
      if (LANG !== EN) return;
      muts.forEach(function (m) {
        if (m.type === "childList") {
          m.addedNodes.forEach(function (n) {
            if (n.nodeType === 3) translateText(n);
            else if (n.nodeType === 1) walk(n);
          });
        } else if (m.type === "characterData") {
          translateText(m.target);
        }
      });
    });
    obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    applyDir();
    if (LANG === EN) { walk(document.body); walk(document.head); }
    updateToggles();
    startObserver();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  return {
    lang: function () { return LANG; },
    set: setLang,
    s: s,
    toggle: function () { setLang(LANG === AR ? EN : AR); }
  };
})();
