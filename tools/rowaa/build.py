#!/usr/bin/env python3
"""Writes the hospital site into rowaa/. Run: python3 tools/rowaa/build.py
Every string exists twice in the page; style.css shows the one that matches <html lang>."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from content import *
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'rowaa')
def T(a, e=None):
    if e is None: a, e = a
    return f'<span lang="ar">{a}</span><span lang="en" dir="ltr">{e}</span>'
def li(xs): return ''.join(f'<li>{T(x)}</li>' for x in xs)
SP = {s['id']: s for s in SPEC}; DR = {d['id']: d for d in DOC}
NAV = [('emergency', 'الطوارئ', 'Emergency'), ('specialties', 'التخصصات', 'Specialties'), ('doctors', 'الأطباء', 'Doctors'), ('results', 'النتائج', 'Results'), ('prices', 'التأمين والأسعار', 'Insurance and prices'), ('guide', 'دليل المريض والزائر', 'Patients and visitors'), ('contact', 'تواصل معنا', 'Contact')]
MARK = '<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M15 2h10v13h13v10H25v13c-6 0-10-4-10-10v-3h-3C6 25 2 21 2 15h13z"/></svg>'
CALL = f'<a class="btn red" href="tel:{TEL_ER}">{T("اتصل بالطوارئ","Call emergency")} <bdi dir="ltr">{PHONE_ER}</bdi></a>'
def spname(d): return T('الطوارئ', 'Emergency') if d['sp'] == 'er' else T(SP[d['sp']]['name'])

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); from finish import finish
def page(name, title, desc, body, active='', js=(), pre=False):
    nav = ''.join(f'<a href="{k}.html"{" class=er" if k=="emergency" else ""}{" aria-current=page" if k==active else ""}>{T(a,e)}</a>' for k, a, e in NAV)
    loader = f'''<div id="pre" role="progressbar" aria-label="رُواء" aria-valuemin="0" aria-valuemax="100"><div class="pw">{MARK}<b>{T("رُواء","Rowaa")}</b><i><s></s></i><p>{T("الطوارئ","Emergency")} <a href="tel:{TEL_ER}"><bdi dir="ltr">{PHONE_ER}</bdi></a></p><span data-p></span><button hidden>{T("ادخل الآن","Open now")}</button></div></div>
<script>window.PRE={{out:500,draw:(p,e)=>e.style.setProperty('--p',p)}}</script><script src="../shared/js/preload.js"></script>
''' if pre else ''
    html = f'''<!doctype html>
<html lang="ar" dir="rtl" data-ar="{title[0]}" data-en="{title[1]}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title[0]}</title><meta name="description" content="{desc}"><meta name="theme-color" content="#ffffff"><meta name="format-detection" content="telephone=no">
<script>(d=>{{let l;try{{l=new URLSearchParams(location.search).get('lang')||localStorage.rowaaLang}}catch(e){{}}if(l=='en'){{d.lang='en';d.dir='ltr';document.title=d.dataset.en}}}})(document.documentElement)</script>
<link rel="preload" href="assets/rubik-ar.woff2" as="font" type="font/woff2" crossorigin><link rel="icon" href="assets/icon.svg"><link rel="stylesheet" href="style.css">
<script type="speculationrules">{{"prefetch":[{{"where":{{"selector_matches":"a[href$='.html'],a[href*='.html?']"}},"eagerness":"moderate"}}]}}</script>
</head>
<body class="p-{name.split('-')[0]}">
{loader}<a class="skip" href="#main">{T("إلى المحتوى","Skip to content")}</a>
<header class="top"><div class="w">
<a class="logo" href="index.html">{MARK}<b>{T("رُواء","Rowaa")}</b></a>
<nav id="nav" class="nav">{nav}</nav>
<button class="lang" type="button" data-lang><span lang="ar" dir="ltr">English</span><span lang="en" dir="rtl">العربية</span></button>
<a class="btn small" href="booking.html">{T("احجز موعدًا","Book a visit")}</a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav"><span class="o">{T("القائمة","Menu")}</span><span class="c">{T("إغلاق","Close")}</span></button>
</div></header>
<main id="main">
{body}
</main>
<footer class="foot"><div class="w">
<div class="f1"><p>{T("الطوارئ، على مدار الساعة","Emergency, day and night")}</p><a class="big" href="tel:{TEL_ER}"><bdi dir="ltr">{PHONE_ER}</bdi></a><p>{T("الحجز والاستفسار، من 8 صباحًا إلى 10 مساءً","Bookings and questions, 8 am to 10 pm")}<br><a href="tel:{TEL}"><bdi dir="ltr">{PHONE}</bdi></a></p></div>
<nav aria-label="footer">{nav}</nav>
<address>{T("مستشفى رُواء<br>شارع الياسمين، التجمع الخامس<br>القاهرة الجديدة","Rowaa Hospital<br>Yasmin Street, Fifth Settlement<br>New Cairo")}<br><a href="mailto:{MAIL}">{MAIL}</a></address>
</div></footer>
<nav class="dock" aria-label="اختصارات"><a class="red" href="tel:{TEL_ER}">{T("اتصل بالطوارئ","Call emergency")}</a><a href="emergency.html#route">{T("الطريق","Directions")}</a><a href="booking.html">{T("احجز","Book")}</a></nav>
<script src="data.js" defer></script><script src="base.js" defer></script>{"".join(f'<script src="{j}" defer></script>' for j in js)}
</body>
</html>
'''
    open(os.path.join(OUT, name + '.html'), 'w').write(finish(html, OUT, 'rowaa', name, title[0]))

def face(d, size='(max-width:700px) 45vw, 300px'):
    return f'<a class="face" href="dr-{d["id"]}.html"><img src="assets/dr-{d["id"]}.webp" width="640" height="800" alt="" loading="lazy"><b>{T(d["name"])}</b><span class="r">{T(d["role"])}</span></a>'
ROUTE = f'''<ol class="route"><li>{T("شارع الياسمين","Yasmin Street")}</li><li>{T("بوابة 2","Gate 2")}</li><li>{T("باب الطوارئ","Emergency door")}</li></ol>'''

# ---------------------------------------------------------------- home
quick = [('booking', 'احجز موعدًا مع طبيب', 'Book a visit with a doctor'), ('results', 'اطّلع على نتيجتك', 'See your results'), ('prices', 'اعرف التكلفة قبل أن تأتي', 'Check the cost before you come'), ('guide', 'زيارة مريض', 'Visit someone in hospital')]
page('index', ('مستشفى رُواء', 'Rowaa Hospital'), 'مستشفى عام في القاهرة الجديدة. طوارئ على مدار الساعة وحجز ونتائج أونلاين.', f'''
<section class="hero"><div class="ht">
<h1>{T("الطوارئ مفتوحة الآن","Emergency is open now")}</h1>
<p>{T("اتصل ونحن نستعد لاستقبالك. الدخول من بوابة 2، وطبيب الفرز يراك عند الباب.","Call and we will be ready for you. Come in through Gate 2, where a triage doctor sees you at the door.")}</p>
<p class="acts">{CALL}<a class="btn line" href="emergency.html#route">{T("الطريق إلينا","Get directions")}</a></p>
{ROUTE}</div>
<div class="hp"><img src="assets/pair.webp" width="1500" height="1253" alt="" fetchpriority="high"></div></section>

<section class="ask"><div class="w">
<h2>{T("ليست حالة طارئة؟","Not an emergency?")}</h2>
<div class="find" role="search"><label for="q">{T("اكتب ما تشعر به، أو اسم الطبيب، أو التخصص","Type what you feel, a doctor’s name or a specialty")}</label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg><input id="q" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="ql" enterkeyhint="search"><ul id="ql" role="listbox" hidden></ul></div>
<p class="eg">{T("مثلًا:","For example:")} <button type="button" data-q="ألم في الركبة|knee">{T("ألم في الركبة","knee pain")}</button> <button type="button" data-q="متابعة حمل|pregnancy">{T("متابعة حمل","pregnancy")}</button> <button type="button" data-q="سكر|diabetes">{T("السكر","diabetes")}</button></p>
<ul class="quick">{''.join(f'<li><a href="{k}.html">{T(a,e)}</a></li>' for k,a,e in quick)}</ul>
</div></section>

<section class="w specs"><h2>{T("كل التخصصات في مبنى واحد","Every specialty in one building")}</h2>
<ul>{''.join(f'<li><a href="specialty-{s["id"]}.html"><b>{T(s["name"])}</b><span class="r">{T(s["line"])}</span></a></li>' for s in SPEC)}</ul></section>

<section class="wide"><img src="assets/child.webp" width="1800" height="1013" alt="" loading="lazy"><div class="w"><h2>{T("الطبيب يشرح، وأنت تقرر","The doctor explains, you decide")}</h2><p>{T("نحجز 30 دقيقة لكل كشف، وتخرج ومعك ملخص مكتوب بما اتفقتما عليه.","Every visit is booked for 30 minutes, and you leave with a written summary of what you agreed.")}</p></div></section>

<section class="w docs"><div class="hd"><h2>{T("أطباء ستقابلهم","Doctors you will meet")}</h2><a class="more" href="doctors.html">{T("كل الأطباء","All doctors")}</a></div>
<div class="faces">{''.join(face(DR[k]) for k in ('mariam','karim','salma','fouad'))}</div></section>

<section class="plain"><div class="w"><div><h2>{T("نتيجتك بكلام مفهوم","Your results in plain words")}</h2><p>{T("كل تحليل معه موضعه من المعدل الطبيعي وما يعنيه لك، وملاحظة طبيبك.","Each test shows where you sit in the normal range, what that means for you, and your doctor’s note.")}</p><a class="more" href="results.html">{T("افتح نتائجك","Open your results")}</a></div>
<div class="one" data-demo></div></div></section>

<section class="w visit"><img src="assets/ward.webp" width="1500" height="1000" alt="" loading="lazy"><div><h2 data-visit>{T("الزيارة من 4 إلى 8 مساءً","Visiting is from 4 to 8 pm")}</h2><p>{T("زائران لكل مريض في الوقت نفسه. للعناية المركزة والولادة مواعيد أخرى.","Two visitors per patient at a time. Intensive care and maternity have their own hours.")}</p><a class="more" href="guide.html">{T("المواعيد وخريطة المبنى","Hours and building map")}</a></div></section>
''', js=('results.js',), pre=True)

# ---------------------------------------------------------------- emergency
signs = [('ألم أو ضغط في الصدر','Chest pain or pressure'),('صعوبة في التنفس','Trouble breathing'),('ضعف مفاجئ في الوجه أو الذراع، أو صعوبة في الكلام','Sudden weakness in the face or an arm, or trouble speaking'),('نزيف لا يتوقف','Bleeding that will not stop'),('فقدان الوعي، ولو لدقائق','Passing out, even for a few minutes'),('تشنج لأول مرة، أو لأكثر من 5 دقائق','A first seizure, or one longer than 5 minutes'),('حساسية مع تورم في الوجه أو اللسان','An allergic reaction with a swollen face or tongue'),('حرارة 38 أو أكثر لرضيع أقل من 3 أشهر','38°C or more in a baby under 3 months')]
triage = [('إنعاش','Resuscitation','فورًا','At once','خطر على الحياة الآن','Life in danger now'),('عاجل جدًا','Very urgent','خلال 10 دقائق','Within 10 minutes','مثل ألم صدر أو اشتباه سكتة','Such as chest pain or a possible stroke'),('عاجل','Urgent','خلال ساعة','Within 1 hour','مثل كسر أو ألم شديد مستقر','Such as a break or strong but steady pain'),('عادي','Standard','خلال ساعتين','Within 2 hours','مثل جرح يحتاج غرزًا','Such as a cut that needs stitches'),('غير عاجل','Not urgent','خلال 4 ساعات','Within 4 hours','يمكن علاجها في العيادة','Could be treated in a clinic')]
plan = f'''<svg class="plan" viewBox="0 0 640 560" role="img" aria-label="Site plan">
<rect width="640" height="560" fill="#EAF1EE"/><path d="M500-10V570M-10 480H650" stroke="#fff" stroke-width="66" fill="none"/><path d="M500 190H400" stroke="#fff" stroke-width="40"/><path d="M230 480V400" stroke="#fff" stroke-width="40"/>
<path d="M70 70H400V400H70Z" fill="#fff"/><path d="M84 84H386V300H250V386H84Z" fill="#0B5D51"/><path d="M262 150H386V232H262Z" fill="#C8102E"/>
<rect x="270" y="318" width="116" height="68" rx="6" fill="#DDE9E4"/>
<g class="pt" text-anchor="middle"><g fill="#fff"><text x="173" y="200" class="b" lang="ar">مستشفى رُواء</text><text x="173" y="188" class="b" lang="en">Rowaa</text><text x="173" y="216" class="b" lang="en">Hospital</text><text x="318" y="198" lang="ar">الطوارئ</text><text x="318" y="198" lang="en">Emergency</text></g>
<text x="328" y="359" lang="ar">انتظار سيارات</text><text x="328" y="359" lang="en">Parking</text><text x="230" y="436" lang="ar">بوابة 1</text><text x="230" y="436" lang="en">Gate 1</text><text x="434" y="160" class="b" lang="ar">بوابة 2</text><text x="434" y="160" class="b" lang="en">Gate 2</text>
<text x="110" y="488" lang="ar">طريق الواحة</text><text x="110" y="488" lang="en">Waha Road</text><text transform="translate(507 372) rotate(-90)" lang="ar">شارع الياسمين</text><text transform="translate(507 372) rotate(-90)" lang="en">Yasmin Street</text></g>
<path class="rt n" pathLength="1" d="M480 0V174Q480 190 464 190H396"/><path class="rt s" pathLength="1" d="M0 498H502Q520 498 520 480V208Q520 190 502 190H396"/><circle cx="392" cy="190" r="11" fill="#fff" stroke="#C8102E" stroke-width="7"/></svg>'''
page('emergency', ('الطوارئ | مستشفى رُواء', 'Emergency | Rowaa Hospital'), 'طوارئ مستشفى رُواء مفتوحة على مدار الساعة. رقم الاتصال والطريق ومتى تأتي فورًا.', f'''
<section class="er1"><div class="w"><h1>{T("الطوارئ مفتوحة الآن","Emergency is open now")}</h1>
<a class="num" href="tel:{TEL_ER}"><bdi dir="ltr">{PHONE_ER}</bdi></a>
<p>{T("إن كانت الحياة في خطر ولا تستطيع الحركة، اطلب الإسعاف على <a href='tel:123'>123</a>.","If a life is at risk and you cannot move the person, call an ambulance on <a href='tel:123'>123</a>.")}</p>
<p class="acts">{CALL}<a class="btn line" href="#route">{T("الطريق إلينا","Get directions")}</a></p></div></section>

<section class="w signs"><h2>{T("تعال فورًا إذا ظهر أي من هذا","Come at once with any of these")}</h2><ul>{li(signs)}</ul></section>

<section class="aid"><div class="w"><h2>{T("ماذا تفعل حتى تصل المساعدة","What to do until help arrives")}</h2>
<div class="tabs" role="tablist">{''.join(f'<button role="tab" type="button" id="t-{a["id"]}" aria-controls="a-{a["id"]}" aria-selected="{"true" if i==0 else "false"}"{"" if i==0 else " tabindex=-1"}>{T(a["q"])}</button>' for i,a in enumerate(AID))}</div>
{''.join(f'<div role="tabpanel" id="a-{a["id"]}" aria-labelledby="t-{a["id"]}"{"" if i==0 else " hidden"}><ol class="steps">{li(a["s"])}</ol></div>' for i,a in enumerate(AID))}
<p class="src">{T("بحسب إرشادات الإسعافات الأولية من هيئة الصحة البريطانية NHS والصليب الأحمر البريطاني. لا تغني عن الاتصال.","Based on first-aid advice from the NHS and the British Red Cross. It does not replace calling us.")}</p></div></section>

<section class="w way" id="route"><div><h2>{T("الطريق إلى بوابة 2","The way to Gate 2")}</h2>
<div class="tabs" role="group"><button type="button" data-way="n" aria-pressed="true">{T("من شارع الياسمين","From Yasmin Street")}</button><button type="button" data-way="s" aria-pressed="false">{T("من طريق الواحة","From Waha Road")}</button></div>
<ol class="steps" data-w="n">{li([("انزل في شارع الياسمين باتجاه الجنوب.","Drive south down Yasmin Street."),("بوابة 2 على يمينك، ولافتتها حمراء.","Gate 2 is on your right, under a red sign."),("قف أمام الباب مباشرة. الأمن يتولى السيارة.","Stop right at the door. Security will take the car.")])}</ol>
<ol class="steps" data-w="s" hidden>{li([("من طريق الواحة، انعطف يسارًا إلى شارع الياسمين.","From Waha Road, turn left into Yasmin Street."),("تجاوز موقف السيارات. بوابة 2 على يسارك.","Pass the car park. Gate 2 is on your left."),("قف أمام الباب مباشرة. الأمن يتولى السيارة.","Stop right at the door. Security will take the car.")])}</ol>
<a class="btn line" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=Fifth+Settlement+New+Cairo">{T("افتح في خرائط جوجل","Open in Google Maps")}</a></div>{plan}</section>

<section class="w tri"><h2>{T("لماذا قد يدخل غيرك قبلك","Why someone may go in before you")}</h2><p class="lead">{T("نرتب الدخول بحسب الخطورة لا بحسب وقت الوصول. طبيب الفرز يحدد درجتك خلال الدقائق الأولى، ويعيد تقييمك إن تغيّر شيء.","We see people by how serious it is, not by who came first. A triage doctor gives you a level in the first few minutes, and checks again if anything changes.")}</p>
<table><thead><tr><th>{T("الدرجة","Level")}</th><th>{T("يراك الطبيب","A doctor sees you")}</th><th>{T("مثال","Example")}</th></tr></thead><tbody>{''.join(f'<tr class="l{i}"><th scope="row">{T(r[0],r[1])}</th><td>{T(r[2],r[3])}</td><td>{T(r[4],r[5])}</td></tr>' for i,r in enumerate(triage))}</tbody></table></section>

<section class="w bring"><div><h2>{T("أحضر معك إن استطعت","Bring these if you can")}</h2><ul class="tick">{li([("بطاقة الرقم القومي أو جواز السفر","ID card or passport"),("بطاقة التأمين","Insurance card"),("أدوية المريض، أو صورة لها","The patient’s medicines, or a photo of them"),("تقارير سابقة إن وُجدت","Any earlier reports")])}</ul><p>{T("نبدأ العلاج أولًا. الأوراق والدفع بعد استقرار الحالة.","Treatment comes first. Paperwork and payment wait until the patient is stable.")}</p></div>{face(DR["hadeer"])}</section>
''', 'emergency', js=('emergency.js',))

# ---------------------------------------------------------------- specialties
page('specialties', ('التخصصات | مستشفى رُواء', 'Specialties | Rowaa Hospital'), 'ثمانية تخصصات في مستشفى رُواء، وما نعالجه في كل منها.', f'''
<section class="w head"><h1>{T("التخصصات","Specialties")}</h1><p class="lead">{T("لست متأكدًا من التخصص المناسب؟ ابدأ بالباطنة، ونحن نوجّهك.","Not sure which one you need? Start with internal medicine and we will point you the right way.")}</p></section>
<section class="w spl">{''.join(f'<a href="specialty-{s["id"]}.html"><h2>{T(s["name"])}</h2><p>{T(s["intro"])}</p></a>' for s in SPEC)}</section>
''', 'specialties')
for s in SPEC:
    docs = [d for d in DOC if d['sp'] == s['id']]
    page('specialty-' + s['id'], (f'{s["name"][0]} | مستشفى رُواء', f'{s["name"][1]} | Rowaa Hospital'), s['intro'][0], f'''
<section class="w head"><p class="back"><a href="specialties.html">{T("كل التخصصات","All specialties")}</a></p><h1>{T(s["name"])}</h1><p class="lead">{T(s["intro"])}</p><a class="btn" href="booking.html?sp={s["id"]}">{T("احجز موعدًا","Book a visit")}</a></section>
<section class="w two"><div><h2>{T("ما نعالجه","What we treat")}</h2><ul class="tick">{li(s["treat"])}</ul></div>
<div class="urg"><h2>{T("لا تنتظر موعدًا إذا حدث هذا","Do not wait for a visit if this happens")}</h2><ul>{li(s["urgent"])}</ul>{CALL}</div></section>
<section class="w docs"><h2>{T("أطباء القسم","Doctors in this department")}</h2><div class="faces n{len(docs)}">{''.join(face(d) for d in docs)}<div class="firstv"><h3>{T("قبل زيارتك الأولى","Before your first visit")}</h3><p>{T(s["bring"])}</p><p>{T("احضر قبل الموعد بعشر دقائق. إن كان لديك تأمين، أحضر البطاقة.","Come ten minutes early. If you are insured, bring the card.")}</p></div></div></section>
''', 'specialties')

# ---------------------------------------------------------------- doctors
page('doctors', ('الأطباء | مستشفى رُواء', 'Doctors | Rowaa Hospital'), 'أطباء مستشفى رُواء ومواعيدهم.', f'''
<section class="w head"><h1>{T("الأطباء","Doctors")}</h1><div class="filter"><label>{T("التخصص","Specialty")}<select id="fs"><option value="" data-ar="كل التخصصات" data-en="All specialties">كل التخصصات</option>{''.join(f'<option value="{s["id"]}" data-ar="{s["name"][0]}" data-en="{s["name"][1]}">{s["name"][0]}</option>' for s in SPEC)}</select></label><label>{T("يوم الكشف","Day")}<select id="fd"><option value="" data-ar="أي يوم" data-en="Any day">أي يوم</option>{''.join(f'<option value="{i}" data-ar="{a}" data-en="{e}">{a}</option>' for i,a,e in [(6,"السبت","Saturday"),(0,"الأحد","Sunday"),(1,"الاثنين","Monday"),(2,"الثلاثاء","Tuesday"),(3,"الأربعاء","Wednesday"),(4,"الخميس","Thursday")])}</select></label></div></section>
<section class="w faces all" id="list">{''.join(face(d).replace('class="face"', f'class="face" data-sp="{d["sp"]}" data-days="{"".join(map(str,d["days"]))}"') for d in DOC)}</section>
<p class="w none" id="none" hidden>{T("لا يوجد طبيب بهذا الاختيار. جرّب يومًا آخر.","No doctor matches that choice. Try another day.")}</p>
''', 'doctors', js=('doctors.js',))
for d in DOC:
    er = d['sp'] == 'er'
    side = f'<h2>{T("في الطوارئ لا تحتاج إلى موعد","No appointment needed in emergency")}</h2><p>{T("فريق د. هدير موجود على مدار الساعة.","Dr Hadeer’s team is here day and night.")}</p>{CALL}' if er else f'<h2>{T("أقرب المواعيد","Next free times")}</h2><div data-next="{d["id"]}"></div><p class="fee">{T("سعر الكشف","Consultation fee")} <b>{d["fee"]} {T("جنيه","EGP")}</b></p>'
    page('dr-' + d['id'], (f'{d["name"][0]} | مستشفى رُواء', f'{d["name"][1]} | Rowaa Hospital'), d['role'][0], f'''
<section class="w dr"><img src="assets/dr-{d["id"]}.webp" width="640" height="800" alt="{d["name"][0]}">
<div class="di"><p class="back"><a href="doctors.html">{T("كل الأطباء","All doctors")}</a></p><h1>{T(d["name"])}</h1><p class="lead">{T(d["role"])}</p><p>{T(d["bio"])}</p>
<h2>{T("يعالج غالبًا" if d["id"] in ("karim","yassin","omar","fouad","tarek") else "تعالج غالبًا","Often treats")}</h2><ul class="tick">{li(d["focus"])}</ul>
<dl><div><dt>{T("القسم","Department")}</dt><dd><a href="{"emergency" if er else "specialty-"+d["sp"]}.html">{spname(d)}</a></dd></div><div><dt>{T("الخبرة","Experience")}</dt><dd>{T(f'{d["years"]} {"سنوات" if d["years"]<11 else "سنة"}',f'{d["years"]} years')}</dd></div><div><dt>{T("اللغات","Languages")}</dt><dd>{T(d["langs"])}</dd></div></dl></div>
<aside>{side}</aside></section>
''', 'doctors', js=() if er else ('slots.js',))

# ---------------------------------------------------------------- booking, results
page('booking', ('احجز موعدًا | مستشفى رُواء', 'Book a visit | Rowaa Hospital'), 'احجز موعدًا مع طبيب في مستشفى رُواء.', f'''
<section class="w bk"><h1>{T("احجز موعدًا","Book a visit")}</h1><p class="erline">{T("لا تحجز لحالة طارئة. اتصل على","Do not book for an emergency. Call")} <a href="tel:{TEL_ER}"><bdi dir="ltr">{PHONE_ER}</bdi></a></p><div id="bk" aria-live="polite"></div>
<noscript><p>{T("احجز بالهاتف على","Book by phone on")} {PHONE}</p></noscript></section>
''', 'booking', js=('slots.js', 'booking.js'))
page('results', ('نتائجك | مستشفى رُواء', 'Your results | Rowaa Hospital'), 'اطّلع على نتائج التحاليل والأشعة بكلام مفهوم.', f'''
<section class="w login" id="login"><div><h1>{T("نتائج التحاليل والأشعة","Lab and scan results")}</h1><p class="lead">{T("تصلك رسالة عندما تجهز النتيجة. أغلب التحاليل في اليوم نفسه، والأشعة خلال 24 ساعة.","We text you when a result is ready. Most blood tests are back the same day, scans within 24 hours.")}</p></div>
<form id="lf" novalidate><label>{T("رقم الملف","File number")}<small>{T("ستة أرقام، تجدها أعلى الإيصال","Six digits, at the top of your receipt")}</small><input name="file" inputmode="numeric" autocomplete="off" maxlength="6" dir="ltr"></label><label>{T("سنة الميلاد","Year of birth")}<input name="year" inputmode="numeric" autocomplete="bday-year" maxlength="4" dir="ltr"></label><p class="err" role="alert" hidden></p><button class="btn">{T("افتح النتائج","Open results")}</button><button class="more" type="button" data-sample>{T("شاهد شكل النتيجة أولًا","See what a result looks like first")}</button></form></section>
<section class="w rep" id="rep" hidden tabindex="-1"></section>
''', 'results', js=('results.js',))

# ---------------------------------------------------------------- prices
PR = [('visit','كشف أخصائي','Visit with a specialist',400,450),('cons','كشف استشاري','Visit with a consultant',500,650),('prof','كشف أستاذ','Visit with a professor',800,800),('blood','تحاليل الفحص الشامل','Full check blood tests',900,1400),('xray','أشعة عادية','X-ray',300,450),('echo','إيكو على القلب','Heart echo',900,1200),('us','سونار','Ultrasound',500,800),('mri','رنين مغناطيسي','MRI scan',2800,4200),('birth','ولادة طبيعية','Natural birth',22000,30000),('cs','ولادة قيصرية','Caesarean birth',32000,45000),('gall','استئصال المرارة بالمنظار','Keyhole gallbladder removal',38000,52000),('room','ليلة إقامة في غرفة فردية','One night in a single room',3500,4500)]
page('prices', ('التأمين والأسعار | مستشفى رُواء', 'Insurance and prices | Rowaa Hospital'), 'احسب تكلفة الخدمة وما ستدفعه مع التأمين.', f'''
<section class="w head"><h1>{T("اعرف التكلفة قبل أن تأتي","Know the cost before you come")}</h1></section>
<section class="w est"><form id="ef"><label>{T("الخدمة","Service")}<select name="s">{''.join(f'<option value="{k}" data-ar="{a}" data-en="{e}" data-lo="{lo}" data-hi="{hi}">{a}</option>' for k,a,e,lo,hi in PR)}</select></label>
<fieldset><legend>{T("من يدفع؟","Who pays?")}</legend><label class="rad"><input type="radio" name="p" value="me" checked> {T("على حسابي","I pay myself")}</label><label class="rad"><input type="radio" name="p" value="ins"> {T("لديّ تأمين","I have insurance")}</label></fieldset>
<label class="cov" hidden>{T("نسبة تحمّلك","Your share")} <output name="o">20%</output><input type="range" name="c" min="0" max="50" step="5" value="20"><small>{T("مكتوبة على بطاقة التأمين","It is printed on your insurance card")}</small></label></form>
<div class="out" aria-live="polite"><p>{T("ستدفع تقريبًا","You would pay about")}</p><strong id="sum"></strong><p id="note"></p><a class="btn" href="booking.html">{T("احجز موعدًا","Book a visit")}</a></div></section>
<section class="w two"><div><h2>{T("مع التأمين","With insurance")}</h2><ol class="steps">{li([("أرسل صورة البطاقة عند الحجز، ونراجع التغطية عنك.","Send a photo of your card when you book and we check your cover for you."),("للأشعة والعمليات نطلب الموافقة من شركتك، وتستغرق يومًا أو يومين.","For scans and operations we ask your insurer for approval, which takes a day or two."),("تدفع نسبتك فقط عند الخروج.","You only pay your share when you leave.")])}</ol></div>
<div><h2>{T("على حسابك","Paying yourself")}</h2><ul class="tick">{li([("سعر العملية مكتوب قبل الدخول، ويشمل الجراح والتخدير والغرفة.","You get the price of an operation in writing before you are admitted. It includes the surgeon, anaesthetic and room."),("الاستشارة خلال 14 يومًا من الكشف بلا رسوم.","A follow-up within 14 days of a visit is free."),("يمكن تقسيط العمليات على 6 أو 12 شهرًا.","Operations can be paid over 6 or 12 months.")])}</ul></div></section>
<section class="w tri"><h2>{T("قائمة الأسعار","Price list")}</h2><table class="pl"><thead><tr><th>{T("الخدمة","Service")}</th><th>{T("السعر بالجنيه","Price in EGP")}</th></tr></thead><tbody>{''.join(f'<tr><th scope="row">{T(a,e)}</th><td>{f"{lo:,}" if lo==hi else T(f"{lo:,} إلى {hi:,}",f"{lo:,} to {hi:,}")}</td></tr>' for k,a,e,lo,hi in PR)}</tbody></table></section>
''', 'prices', js=('prices.js',))

# ---------------------------------------------------------------- guide
FL = [('4','الرابع','4th',[('rooms','غرف الإقامة','Patient rooms'),('icu','العناية المركزة','Intensive care')]),('3','الثالث','3rd',[('birth','الولادة','Maternity'),('women','عيادات النساء','Women’s clinics'),('kids','الأطفال','Children'),('nicu','الحضّانات','Newborn unit')]),('2','الثاني','2nd',[('ops','العمليات','Operating rooms'),('bones','العظام','Bones'),('physio','العلاج الطبيعي','Physiotherapy'),('brain','المخ والأعصاب','Brain')]),('1','الأول','1st',[('heart','القلب','Heart'),('internal','الباطنة والسكر','Internal medicine'),('skin','الجلدية','Skin'),('lab','المعمل','Laboratory')]),('G','الأرضي','Ground',[('desk','الاستقبال','Reception'),('scan','الأشعة','Scans'),('pharm','الصيدلية','Pharmacy'),('cafe','الكافتيريا','Café'),('pray','المصلى','Prayer room')])]
hrs = [('w','غرف الإقامة','Patient rooms','4 – 8 مساءً','4 – 8 pm',16,20),('i','العناية المركزة','Intensive care','1 – 2 ظهرًا','1 – 2 pm',13,14),('m','الولادة','Maternity','11 صباحًا – 9 مساءً','11 am – 9 pm',11,21),('n','الحضّانات','Newborn unit','للوالدين في أي وقت','Parents, any time',0,24)]
page('guide', ('دليل المريض والزائر | مستشفى رُواء', 'Patients and visitors | Rowaa Hospital'), 'مواعيد الزيارة وخريطة المبنى والاستعداد للعملية.', f'''
<section class="w head"><h1>{T("دليل المريض والزائر","Patients and visitors")}</h1><p class="jump"><a href="#hours">{T("مواعيد الزيارة","Visiting hours")}</a><a href="#map">{T("خريطة المبنى","Building map")}</a><a href="#op">{T("الاستعداد للعملية","Getting ready for an operation")}</a></p></section>
<section class="w tri" id="hours"><h2>{T("مواعيد الزيارة اليوم","Visiting hours today")}</h2><table class="hr"><tbody>{''.join(f'<tr data-o="{o}" data-c="{c}"><th scope="row">{T(a,e)}</th><td>{T(x,y)}</td><td class="st"></td></tr>' for k,a,e,x,y,o,c in hrs)}</tbody></table><p>{T("زائران لكل مريض في الوقت نفسه. اغسل يديك عند الدخول والخروج، ولا تأتِ إن كانت لديك حرارة أو رشح.","Two visitors per patient at a time. Wash your hands on the way in and out, and please stay home if you have a fever or a cold.")}</p></section>
<section class="mapw" id="map"><div class="w"><h2>{T("إلى أين تذهب؟","Where are you going?")}</h2><p class="lead">{T("اضغط على القسم لترى الطريق من بوابة 1.","Tap a department to see the way from Gate 1.")}</p>
<div class="bld"><svg aria-hidden="true"><path pathLength="1"/><circle r="7"/></svg>{''.join(f'<div class="fl" data-f="{f}"><span class="fn">{T(a,e)}</span><i class="lift"></i><div class="rm">{"".join(f"<button type=button data-r={k} aria-pressed=false>{T(x,y)}</button>" for k,x,y in rs)}</div></div>' for f,a,e,rs in FL)}<p class="gate">{T("بوابة 1","Gate 1")}</p></div><p class="dir" id="dir" aria-live="polite"></p></div></section>
<section class="w op" id="op"><h2>{T("الاستعداد للعملية","Getting ready for an operation")}</h2><ol>
<li><h3>{T("قبلها بأسبوع","A week before")}</h3><p>{T("راجع أدويتك مع طبيبك، خصوصًا السيولة والسكر. لا توقف دواءً من نفسك.","Go over your medicines with your doctor, blood thinners and diabetes medicines above all. Do not stop anything on your own.")}</p></li>
<li><h3>{T("الليلة السابقة","The night before")}</h3><p>{T("آخر وجبة قبل العملية بثماني ساعات. الماء مسموح حتى ساعتين قبلها، ما لم يخبرك طبيب التخدير بغير ذلك.","Your last meal is eight hours before the operation. Water is fine until two hours before, unless your anaesthetist tells you otherwise.")}</p></li>
<li><h3>{T("صباح العملية","That morning")}</h3><p>{T("استحم، واترك المجوهرات وطلاء الأظافر والعدسات في البيت. تعال قبل الموعد بساعتين.","Take a shower and leave jewellery, nail polish and contact lenses at home. Arrive two hours early.")}</p></li>
<li><h3>{T("عند الخروج","Going home")}</h3><p>{T("رتّب من يوصلك ويبقى معك أول ليلة. نتصل بك في اليوم التالي.","Arrange for someone to drive you and stay the first night. We call you the next day.")}</p></li></ol>
<img src="assets/corridor.webp" width="1500" height="1000" alt="" loading="lazy"></section>
''', 'guide', js=('guide.js',))

# ---------------------------------------------------------------- contact
page('contact', ('تواصل معنا | مستشفى رُواء', 'Contact | Rowaa Hospital'), 'أرقام مستشفى رُواء وعنوانها.', f'''
<section class="w head"><h1>{T("تواصل معنا","Contact us")}</h1></section>
<section class="w two con"><div><table class="pl"><tbody>
<tr class="r"><th scope="row">{T("الطوارئ","Emergency")}</th><td><a href="tel:{TEL_ER}"><bdi dir="ltr">{PHONE_ER}</bdi></a></td><td>{T("على مدار الساعة","Day and night")}</td></tr>
<tr><th scope="row">{T("الحجز","Bookings")}</th><td><a href="tel:{TEL}"><bdi dir="ltr">{PHONE}</bdi></a></td><td>{T("8 صباحًا – 10 مساءً","8 am – 10 pm")}</td></tr>
<tr><th scope="row">{T("المعمل والأشعة","Lab and scans")}</th><td><a href="tel:+20200000300"><bdi dir="ltr">02 0000 0300</bdi></a></td><td>{T("7 صباحًا – 11 مساءً","7 am – 11 pm")}</td></tr>
<tr><th scope="row">{T("التأمين والفواتير","Insurance and bills")}</th><td><a href="tel:+20200000400"><bdi dir="ltr">02 0000 0400</bdi></a></td><td>{T("9 صباحًا – 5 مساءً","9 am – 5 pm")}</td></tr>
</tbody></table><h2>{T("العنوان","Address")}</h2><p>{T("شارع الياسمين، التجمع الخامس، القاهرة الجديدة. بوابة 1 للعيادات والزيارة، وبوابة 2 للطوارئ. الانتظار مجاني أول ساعتين.","Yasmin Street, Fifth Settlement, New Cairo. Gate 1 for clinics and visitors, Gate 2 for emergency. Parking is free for the first two hours.")}</p>{plan.replace('class="plan"','class="plan still"')}</div>
<form id="cf" novalidate><h2>{T("اكتب لنا","Write to us")}</h2><p>{T("نرد خلال يوم عمل. لا تستعمل هذا النموذج لحالة طارئة.","We answer within one working day. Please do not use this form for an emergency.")}</p>
<label>{T("الموضوع","About")}<select name="t">{''.join(f'<option data-ar="{a}" data-en="{e}">{a}</option>' for a,e in [("استفسار عن خدمة","A question about a service"),("شكوى","A complaint"),("شكر لفريق","Thanks to a team"),("طلب تقرير طبي","A medical report")])}</select></label>
<label>{T("الاسم","Name")}<input name="n" autocomplete="name"></label><label>{T("رقم الهاتف","Phone number")}<input name="p" type="tel" autocomplete="tel" inputmode="tel" dir="ltr"></label><label>{T("رسالتك","Your message")}<textarea name="m" rows="5"></textarea></label><p class="err" role="alert" hidden></p><button class="btn">{T("أرسل الرسالة","Send message")}</button></form></section>
''', 'contact', js=('contact.js',))

data = dict(tel=[PHONE_ER, TEL_ER], spec=[dict(id=s['id'], n=s['name']) for s in SPEC], doc=[dict(id=d['id'], sp=d['sp'], n=d['name'], r=d['role'], days=d['days'], h=d['hours'], fee=d['fee']) for d in DOC], find=[dict(k=k, to=t) for k, t in FIND])
open(os.path.join(OUT, 'data.js'), 'w').write('window.RW=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
open(os.path.join(OUT, 'assets', 'icon.svg'), 'w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 52 52"><rect x="-6" y="-6" width="52" height="52" rx="11" fill="#0B5D51"/><path fill="#fff" d="M15 2h10v13h13v10H25v13c-6 0-10-4-10-10v-3h-3C6 25 2 21 2 15h13z"/></svg>')
print(len([f for f in os.listdir(OUT) if f.endswith('.html')]), 'pages')
