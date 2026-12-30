# École Mistral: every text in French, English, Arabic
TEL, TELH, MAIL = '04 65 71 20 26', '+33465712026', 'bonjour@ecole-mistral.example'
DEPT = dict(
 graphisme=dict(bg='citron', fg='encre', sh='gull', shc='bleu', n=('Graphisme','Graphic design','جرافيك'),
  line=('Affiches, caractères, images qui bougent.','Posters, typefaces and pictures that move.','ملصقات وخطوط وصور متحركة.'),
  intro=('On commence aux ciseaux, sans écran. Puis viennent la lettre, l’affiche, le livre et l’animation.','You start with scissors, no screen. Then come letters, posters, books and animation.','تبدأ بالمقص، من دون شاشة. ثم يأتي الحرف والملصق والكتاب والتحريك.'),
  y=[(('Couper','Cut','نقصّ'),('Couleur, forme, lettre dessinée à la main.','Colour, shape, letters drawn by hand.','اللون والشكل والحرف المرسوم باليد.')),(('Imprimer','Print','نطبع'),('Sérigraphie, risographie, animation image par image.','Screen print, risograph, frame-by-frame animation.','طباعة حريرية وريزوغراف وتحريك صورة بصورة.')),(('Signer','Sign','نوقّع'),('Une commande réelle, un diplôme, une exposition publique.','A real commission, a diploma, a public show.','عمل لعميل حقيقي، ومشروع تخرج، ومعرض مفتوح للناس.'))],
  img='serigraphie', room=('L’atelier de sérigraphie : quatre tables, deux presses et un séchoir toujours plein.','The screen-print studio: four tables, two presses and a drying rack that is always full.','ورشة الطباعة الحريرية: أربع طاولات ومكبسان وحامل تجفيف لا يفرغ.'),
  jobs=[('Graphisme d’édition','Book and magazine design','تصميم الكتب والمجلات'),('Dessin de caractères','Type design','تصميم الخطوط'),('Illustration','Illustration','الرسم التوضيحي'),('Animation','Animation','التحريك')]),
 architecture=dict(bg='rose', fg='encre', sh='stairs', shc='corail', n=('Architecture','Architecture','عمارة'),
  line=('Des lieux, de la maquette aux murs peints.','Places, from cardboard model to painted wall.','أماكن، من الماكيت إلى الجدار الملوّن.'),
  intro=('On apprend l’espace avec les mains : carton, bois, lumière. Le logiciel vient après la maquette.','You learn space with your hands: cardboard, wood, light. Software comes after the model.','تتعلم المكان بيديك: كرتون وخشب وضوء. أما البرامج فتأتي بعد الماكيت.'),
  y=[(('Mesurer','Measure','نقيس'),('Relevés, plans, maquettes en carton au 1/50.','Surveys, plans, cardboard models at 1:50.','رفع قياسات ومساقط وماكيتات كرتون بمقياس 1:50.')),(('Habiter','Live in it','نسكن'),('Appartements, boutiques, décors, matières et couleurs.','Flats, shops, sets, materials and colour.','شقق ومتاجر وديكورات وخامات وألوان.')),(('Construire','Build','نبني'),('Un aménagement réel pour une école ou un quartier, de l’esquisse au chantier.','A real space for a school or a neighbourhood, from sketch to site.','مساحة حقيقية لمدرسة أو حي، من الرسم الأول إلى التنفيذ.'))],
  img='maquette', room=('L’atelier maquette : scies, découpe laser et beaucoup de carton.','The model shop: saws, a laser cutter and a lot of cardboard.','ورشة الماكيت: مناشير وقاطعة ليزر وكثير من الكرتون.'),
  jobs=[('Architecture intérieure','Interior architecture','العمارة الداخلية'),('Scénographie','Exhibition design','تصميم المعارض'),('Décor de cinéma','Film sets','ديكور السينما'),('Design d’espace public','Public space design','تصميم الأماكن العامة')]),
 mode=dict(bg='pin', fg='papier', sh='shirt', shc='rose', n=('Mode','Fashion','أزياء'),
  line=('Des vêtements, du fil à la coupe.','Clothes, from thread to cut.','ملابس، من الخيط إلى القَصّة.'),
  intro=('On part de la fibre : filer, tisser, teindre. Ensuite on coupe, et le vêtement tient debout.','You begin with the fibre: spin, weave, dye. Then you cut, and the garment stands up.','نبدأ من الخيط: غزل ونسج وصباغة. ثم نقصّ، فيقف الثوب وحده.'),
  y=[(('Tisser','Weave','ننسج'),('Fibres, teinture, métier à tisser, premiers volumes sur mannequin.','Fibres, dye, loom, first shapes on the dress form.','ألياف وصباغة ونول وأول تشكيل على المانيكان.')),(('Tailler','Tailor','نفصّل'),('Patronage, maille, tailleur : une silhouette complète.','Patterns, knit, tailoring: one complete look.','باترونات وتريكو وتفصيل: إطلالة كاملة.')),(('Défiler','Show','نعرض'),('Six silhouettes, montrées sur le port en juin.','Six looks, shown on the harbour in June.','ست إطلالات تُعرض على الميناء في يونيو.'))],
  img='couture', room=('L’atelier couture : vingt postes, six métiers à tisser, une teinturerie.','The sewing studio: twenty stations, six looms and a dye room.','ورشة الخياطة: عشرون مكانًا وستة أنوال وغرفة صباغة.'),
  jobs=[('Stylisme','Fashion design','تصميم الأزياء'),('Modélisme','Pattern cutting','عمل الباترون'),('Création textile','Textile design','تصميم النسيج'),('Costume de scène','Stage costume','أزياء المسرح')]),
 image=dict(bg='bleu', fg='papier', sh='eye', shc='citron', n=('Image','Image','صورة'),
  line=('Photo et cinéma, de la prise de vue au montage.','Photography and film, from shoot to edit.','تصوير وسينما، من اللقطة إلى المونتاج.'),
  intro=('On regarde longtemps avant de déclencher. Photo argentique, numérique, puis le film, du scénario à la salle.','You look for a long time before you press the button. Film, digital, then cinema, from script to screening.','ننظر طويلًا قبل أن نضغط الزر. فيلم ثم رقمي ثم سينما، من السيناريو إلى قاعة العرض.'),
  y=[(('Regarder','Look','ننظر'),('Argentique, laboratoire, lumière naturelle.','Film cameras, darkroom, natural light.','كاميرات فيلم وغرفة مظلمة وضوء طبيعي.')),(('Raconter','Tell','نحكي'),('Série photo, documentaire court, son, montage.','Photo series, short documentary, sound, editing.','سلسلة صور وفيلم تسجيلي قصير وصوت ومونتاج.')),(('Projeter','Screen','نعرض'),('Un film ou une exposition, vus par un vrai public.','A film or an exhibition, seen by a real audience.','فيلم أو معرض أمام جمهور حقيقي.'))],
  img='camera', room=('Le labo et le plateau : douze agrandisseurs et un studio de 90 m².','The darkroom and the stage: twelve enlargers and a 90 m² studio.','المعمل والبلاتوه: اثنا عشر جهاز تكبير واستوديو 90 مترًا.'),
  jobs=[('Photographie','Photography','التصوير'),('Réalisation','Directing','الإخراج'),('Image de cinéma','Cinematography','التصوير السينمائي'),('Montage','Editing','المونتاج')]))
AFF, MAQ = ('Affiche, sérigraphie','Poster, screen print','ملصق، طباعة حريرية'), ('Maquette au 1/50','Model at 1:50','ماكيت بمقياس 1:50')
# file, width, height, department, year, title, medium
WORK = [
 ('affiche-sardine.svg',900,1200,'graphisme',2,('La sardine','The sardine','السردينة'),AFF),
 ('gradins.webp',900,1200,'architecture',3,('Gradins pour lire','Steps for reading','مدرّج للقراءة'),('Bois peint, bibliothèque de quartier','Painted wood, local library','خشب ملوّن، مكتبة الحي')),
 ('pantalon.webp',900,1200,'mode',2,('Pantalon corail','Coral trousers','بنطلون مرجاني'),('Laine froide, coupe droite','Cool wool, straight cut','صوف خفيف، قَصّة مستقيمة')),
 ('angle.webp',900,900,'image',2,('Bleu, jaune, rouge','Blue, yellow, red','أزرق، أصفر، أحمر'),('Photographie','Photograph','صورة فوتوغرافية')),
 ('vol.svg',900,1200,'graphisme',1,('Goéland','Gull','نورس'),('Papier découpé animé, huit images','Animated cut paper, eight frames','ورق مقصوص متحرك، ثماني صور')),
 ('boutons.webp',900,1200,'mode',3,('Tous les boutons','Every button','كل الأزرار'),('Cuir verni, bonnet de boutons','Patent leather, button cap','جلد لامع وقبعة من الأزرار')),
 ('affiche-bal.svg',900,1200,'graphisme',2,('Bal des pompiers','Firemen’s ball','حفل رجال الإطفاء'),AFF),
 ('penchee.webp',1100,734,'architecture',2,('Maison penchée','Leaning house','بيت مائل'),MAQ),
 ('plage.webp',900,1200,'image',1,('La plage, un mardi','The beach, a Tuesday','الشاطئ يوم ثلاثاء'),('Photographie','Photograph','صورة فوتوغرافية')),
 ('affiche-vent.svg',900,1200,'graphisme',3,('110 km/h','110 km/h','110 كم في الساعة'),AFF),
 ('escalier.webp',900,1200,'architecture',3,('Monter en couleur','Colour on the way up','صعود ملوّن'),('Béton peint, escalier public','Painted concrete, public stairs','خرسانة ملوّنة، سلّم عام')),
 ('tissage.webp',1100,734,'mode',1,('Chaîne et trame','Warp and weft','سداة ولُحمة'),('Coton et laine teints','Dyed cotton and wool','قطن وصوف مصبوغان')),
 ('plateau.webp',900,1200,'image',3,('Nuit sur le plateau','Night on set','ليل في موقع التصوير'),('Image de film, 12 minutes','Film still, 12 minutes','لقطة من فيلم، 12 دقيقة')),
 ('affiche-citron.svg',900,1200,'graphisme',3,('Citron pressé','Squeezed lemon','ليمون معصور'),('Couverture de revue','Magazine cover','غلاف مجلة')),
 ('manches.webp',900,1200,'mode',3,('Manches ballon','Balloon sleeves','أكمام منفوخة'),('Popeline de coton','Cotton poplin','بوبلين قطن')),
 ('pilotis.webp',900,1200,'architecture',1,('Logements sur pilotis','Homes on stilts','بيوت على أعمدة'),MAQ)]
YEAR = {1:('1re année','First year','السنة الأولى'),2:('2e année','Second year','السنة الثانية'),3:('3e année','Third year','السنة الثالثة')}
