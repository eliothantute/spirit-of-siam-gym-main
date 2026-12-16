// Homepage behaviour, migrated verbatim from the original index.html <script>.
  const ham = document.getElementById('hamburger'), mob = document.getElementById('mobileMenu');
  ham.addEventListener('click', () => { ham.classList.toggle('open'); mob.classList.toggle('open'); });
  document.querySelectorAll('.mob-link, .mob-book').forEach(l => l.addEventListener('click', () => { ham.classList.remove('open'); mob.classList.remove('open'); }));

  window.addEventListener('scroll', () => {
    const p = Math.round((window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100);
    document.getElementById('sf').style.height = p + '%';
    document.getElementById('sp').textContent = p + '%';
  });

  const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } }), { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

  document.querySelectorAll('.faq-q').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.parentElement;
      document.querySelectorAll('.faq-item.open').forEach(o => { if (o !== item) o.classList.remove('open'); });
      item.classList.toggle('open');
    });
  });

  const iData = [
    { p:'1 Week', n:'Short Camp', s:'Training + Accommodation', a:'6,000', u:'~$170 USD', feat:false, fs:['Private room (max 2 guests)','Air conditioning, fridge, TV','Microwave & Wi-Fi included','All daily training sessions','Full equipment provided','Personal coaching by Marco'] },
    { p:'1 Month', n:'Fighter Camp', s:'Training + Accommodation', a:'23,000', u:'~$650 USD', feat:true, fs:['Everything in Short Camp','Personalised training plan','Fight preparation available','Priority scheduling','Progress tracking','WhatsApp support with Marco'] },
    { p:'3 Months', n:'Pro Camp', s:'Training + Accommodation', a:'64,000', u:'~$1,800 USD', feat:false, fs:['Everything in Fighter Camp','Full fight & competition prep','Advanced clinching seminars','Video analysis sessions','2 private sessions / month','Certificate of completion'] },
    { p:'6 Months', n:'Elite Camp', s:'Training + Accommodation', a:'120,000', u:'~$3,400 USD', feat:false, fs:['Everything in Pro Camp','Unlimited private sessions','Full fighter development program','Priority ring time','Sponsorship referral support','Lifetime alumni discount'] }
  ];
  const tData = [
    { p:'1 Week', n:'Short Camp', s:'Training Only', a:'4,500', u:'~$130 USD', feat:false, fs:['All daily training sessions','Full equipment provided','Personal coaching by Marco','Technique corrections','Morning & afternoon sessions'] },
    { p:'1 Month', n:'Fighter Camp', s:'Training Only', a:'16,000', u:'~$450 USD', feat:true, fs:['Everything in Short Camp','Personalised training plan','Fight preparation available','Priority scheduling','WhatsApp support with Marco'] },
    { p:'3 Months', n:'Pro Camp', s:'Training Only', a:'44,000', u:'~$1,250 USD', feat:false, fs:['Everything in Fighter Camp','Full fight & competition prep','Advanced clinching seminars','Video analysis sessions','2 private sessions / month','Certificate of completion'] },
    { p:'6 Months', n:'Elite Camp', s:'Training Only', a:'80,000', u:'~$2,250 USD', feat:false, fs:['Everything in Pro Camp','Unlimited private sessions','Full fighter development','Priority ring time','Sponsorship referral support','Lifetime alumni discount'] }
  ];
  function switchTab(type, btn) {
    document.querySelectorAll('.ptab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const data = type === 'inclusive' ? iData : tData;
    document.getElementById('pgrid').innerHTML = data.map(p => `
      <div class="pcard${p.feat?' feat':''}">
        ${p.feat?'<div class="pbadge">Most Popular</div>':''}
        <div class="pperiod">${p.p}</div><div class="pname">${p.n}</div>
        <div class="psub">${p.s}</div>
        <div class="pamount">฿<span>${p.a}</span></div>
        <div class="pcurrency">Thai Baht · ${p.u}</div>
        <ul class="pfeats">${p.fs.map(f=>`<li>${f}</li>`).join('')}</ul>
        <a href="https://wa.me/66989050686" target="_blank" class="${p.feat?'btn-green':'btn-gold'}" style="display:block;text-align:center;clip-path:none;padding:13px;text-decoration:none;">Book This Plan</a>
      </div>`).join('');
  }

  const navAs = document.querySelectorAll('.nav-links a');
  window.addEventListener('scroll', () => {
    let cur = '';
    document.querySelectorAll('section[id]').forEach(s => { if (window.scrollY >= s.offsetTop - 120) cur = s.id; });
    navAs.forEach(l => { l.style.color = l.getAttribute('href') === '#'+cur ? 'var(--gold)' : ''; });
  });

  // ── TRANSLATIONS ───────────────────────────────────────────────
  const translations = {
    en: {
      nav_coach:'Coach', nav_schedule:'Schedule', nav_gallery:'Gallery',
      nav_pricing:'Pricing', nav_faq:'FAQ', nav_blog:'Blog',
      nav_contact:'Contact', nav_book:'Book Now', mob_book:'Book Your Camp',
      nav_accommodation:'Accommodation', nav_online:'Online Training',
      hero_eyebrow:'Chiang Mai, Thailand · Est. by Marco Merlo',
      hero_sub:'Train under Marco Merlo — former professional fighter with 17+ years in Thailand and over 70 fights across the country\'s most prestigious stadiums. For beginners and professionals alike.',
      hero_btn1:'Start Training', hero_btn2:'Learn More', hero_reviews:'See Reviews →',
      stat_years:'Years in Thailand', stat_fights:'Pro Fights', stat_satisfaction:'Client Satisfaction',
      coach_tag:'The Coach',
      coach_p1:'I am a Muay Thai trainer, physical preparation expert and former professional fighter with more than 17 years of residence in Thailand. My history as a professional fighter, competing across Thailand, provides the foundation of my coaching approach.',
      coach_p2:'At Spirit of Siam, I strive to transmit not only the techniques and skills of Muay Thai, but also the ethical and philosophical values I have cultivated throughout my career. Discipline, perseverance and respect are the fundamental pillars.',
      coach_p3:'Join me and experience Muay Thai excellence like never before. Limited places available.',
      career1:'Professional fighter with over 70 bouts across Thailand',
      career2:'17+ years training and residing in Thailand',
      career3:'Competed at Thailand\'s most prestigious stadiums',
      career4:'Physical preparation expert and certified Muay Thai coach',
      career5:'Founder of Spirit of Siam Muay Thai Gym, Chiang Mai',
      coach_cite:'— Marco Merlo, Head Coach',
      sched_tag:'The Program',
      sched_sub:'Double sessions — approx. 3 hours each. Morning 7AM · Afternoon 3PM. Monday through Saturday. Sunday rest.',
      day_mon:'Monday', day_tue:'Tuesday', day_wed:'Wednesday', day_thu:'Thursday',
      day_fri:'Friday', day_sat:'Saturday', day_sun:'Sunday',
      day_sun_rest:'Full rest day — explore Chiang Mai, visit temples, enjoy the city 🛕',
      diff_tag:'What Sets Us Apart',
      diff1_title:'Personal Attention', diff1_text:'You will never feel like "just a number". Small groups managed directly by Marco. Your personal goals are his priority.',
      diff2_title:'Elite Fighters', diff2_text:'Train alongside some of Thailand\'s most talented active fighters. The level around you raises your own level every session.',
      diff3_title:'Full Equipment', diff3_text:'All training equipment provided. Just bring yourself — gloves, pads, bags, everything is ready at the gym.',
      diff4_title:'Community', diff4_text:'Students from all over the world united by a passion for Muay Thai. The diversity creates a uniquely powerful environment.',
      gallery_tag:'The Gym',
      accom_tag:'Accommodation', accom_sub:'Your home in Thailand is steps away from the gym. Rest well, train hard.',
      accom_title:'🏠 Kanlayakorn House',
      accom_text:'Private rooms for up to 2 guests, each with air conditioning, fridge, TV, microwave and Wi-Fi. Located right next to the gym — minutes from local temples, markets and restaurants.',
      online_tag:'Train From Anywhere',
      online_p1:'Can\'t make it to Thailand yet? Train with Marco from anywhere in the world. The same professional methodology and personalised attention as in-person sessions — delivered directly to you via video call.',
      online_p2:'Whether you\'re a complete beginner building your first foundations, or an experienced fighter sharpening your game, Marco adapts the programme to your level, goals and schedule.',
      online_btn:'Book Online Session via WhatsApp',
      thai_tag:'Plan Your Trip',
      thai_sub:'Chiang Mai is the cultural heart of northern Thailand — ancient temples, vibrant night markets, lush mountains and world-class Muay Thai. One of the most welcoming and affordable cities in Southeast Asia.',
      price_tag:'Packages &amp; Pricing', tab_inclusive:'All Inclusive', tab_training:'Training Only',
      private_sub:'Refine your skills with a professional fighter. All levels welcome — beginner to pro.',
      faq_tag:'Common Questions',
      rev_tag:'What Fighters Say', rev_count:'68 reviews on Google',
      rev_btn:'See All on Google Maps', rev_all:'★ Read All 68 Reviews on Google',
      blog_tag:'News &amp; Guides', blog_all:'View All Posts',
      cta_label:'Limited Places Available',
      cta_sub:'Join Marco Merlo in Chiang Mai and experience the most authentic, demanding, and rewarding Muay Thai training in Thailand.',
      cta_btn1:'Book Your Camp via WhatsApp', cta_btn2:'Find the Gym',
      foot_nav:'Navigate', foot_contact:'Contact',
      nav_shop:'Shop',
      shop_tag:'The Shop',
      shop_title:'Spirit of Siam <span class="ghost">Store</span>',
      shop_sub:'T-shirts, Muay Thai shorts and the varsity jacket \u2014 straight from the gym in Chiang Mai.', shop_btn:'Visit the shop',
      shop_free:'Free delivery in Thailand', shop_ship_from:'Worldwide tracked shipping', shop_days:'Pick up at the gym',
      shop_all:'All', shop_shirts:'T-Shirts', shop_books:'Books',
      shop_limited:'Limited', shop_soon:'Coming soon', shop_soon_note:'Available shortly',
      shop_chart:'Size chart', shop_order:'Order on WhatsApp',
      shop_d_shirt1:'Gym crest on the chest, fighter graphic across the back. Dri-fit polyester.',
      shop_d_shirt2:'Wai kru line art on the front, Thai flag and gym handles on the back.',
      shop_d_shirt3:'Two fighters mid-exchange on the front, Thai flag on the back.',
      shop_d_book1:'Air bike conditioning programming, written for fight camps. 22 pages.',
      shop_d_book2:'The Spanish edition of the air bike conditioning guide. 22 pages.',
      shop_d_book3:'Cutting weight for muay thai, step by step and safely. 16 pages.',
      shop_chart_title:'Size Chart', shop_chart_note:'Chest and length in inches.',
      shop_wa:'Hi! I would like to order the {p} ({c}). Which sizes do you have?',
      shop_wa_size:'Hi! I would like to order the {p} ({c}), size {s}.',
      promo_title:'Black and Green T-Shirt (Limited Edition)', promo_close:'Close',
      promo_btn:'Order on WhatsApp', promo_buy:'Buy now',
      promo_wa:'Hi! I would like to order the Spirit of Siam Limited Edition T-shirt ($24.99). Could you tell me which sizes are available?',
      promo_wa_black:'Hi! I would like to order the Spirit Black T-shirt ($19.99). Could you tell me which sizes are available?',
      promo_wa_red:'Hi! I would like to order the Spirit Red T-shirt ($19.99). Could you tell me which sizes are available?',
      promo_prev:'Previous shirt', promo_next:'Next shirt',
    },
    es: {
      nav_coach:'Entrenador', nav_schedule:'Horario', nav_gallery:'Galería',
      nav_pricing:'Precios', nav_faq:'FAQ', nav_blog:'Blog',
      nav_contact:'Contacto', nav_book:'Reservar', mob_book:'Reserva tu Camp',
      nav_accommodation:'Alojamiento', nav_online:'Entrenamiento Online',
      hero_eyebrow:'Chiang Mai, Tailandia · Fund. por Marco Merlo',
      hero_sub:'Entrena con Marco Merlo — ex luchador profesional con más de 17 años en Tailandia y más de 70 combates en los estadios más prestigiosos del país. Para principiantes y profesionales por igual.',
      hero_btn1:'Empieza a Entrenar', hero_btn2:'Saber Más', hero_reviews:'Ver Reseñas →',
      stat_years:'Años en Tailandia', stat_fights:'Combates Pro', stat_satisfaction:'Satisfacción del Cliente',
      coach_tag:'El Entrenador',
      coach_p1:'Soy entrenador de Muay Thai, experto en preparación física y ex luchador profesional con más de 17 años de residencia en Tailandia. Mi trayectoria como luchador profesional compitiendo en todo el país es la base de mi enfoque como entrenador.',
      coach_p2:'En Spirit of Siam, me esfuerzo por transmitir no solo las técnicas y habilidades del Muay Thai, sino también los valores éticos y filosóficos que he cultivado a lo largo de mi carrera. La disciplina, la perseverancia y el respeto son los pilares fundamentales.',
      coach_p3:'Únete a mí y vive la excelencia del Muay Thai como nunca antes. Plazas limitadas disponibles.',
      career1:'Luchador profesional con más de 70 combates en Tailandia',
      career2:'Más de 17 años entrenando y viviendo en Tailandia',
      career3:'Compitió en los estadios más prestigiosos de Tailandia',
      career4:'Experto en preparación física y entrenador certificado de Muay Thai',
      career5:'Fundador del Spirit of Siam Muay Thai Gym, Chiang Mai',
      coach_cite:'— Marco Merlo, Entrenador Principal',
      sched_tag:'El Programa',
      sched_sub:'Doble sesión — aprox. 3 horas cada una. Mañana 7AM · Tarde 3PM. Lunes a sábado. Domingo descanso.',
      day_mon:'Lunes', day_tue:'Martes', day_wed:'Miércoles', day_thu:'Jueves',
      day_fri:'Viernes', day_sat:'Sábado', day_sun:'Domingo',
      day_sun_rest:'Día de descanso total — explora Chiang Mai, visita templos, disfruta la ciudad 🛕',
      diff_tag:'Lo Que Nos Diferencia',
      diff1_title:'Atención Personal', diff1_text:'Nunca te sentirás "un número más". Grupos pequeños gestionados directamente por Marco. Tus objetivos personales son su prioridad.',
      diff2_title:'Luchadores de Élite', diff2_text:'Entrena junto a algunos de los luchadores activos más talentosos de Tailandia. El nivel que te rodea eleva el tuyo en cada sesión.',
      diff3_title:'Equipamiento Completo', diff3_text:'Todo el equipo de entrenamiento incluido. Solo tráete a ti mismo — guantes, almohadillas, sacos, todo está listo en el gimnasio.',
      diff4_title:'Comunidad', diff4_text:'Estudiantes de todo el mundo unidos por la pasión por el Muay Thai. La diversidad crea un entorno único y poderoso.',
      gallery_tag:'El Gimnasio',
      accom_tag:'Alojamiento', accom_sub:'Tu hogar en Tailandia está a pasos del gimnasio. Descansa bien, entrena duro.',
      accom_title:'🏠 Kanlayakorn House',
      accom_text:'Habitaciones privadas para hasta 2 personas, cada una con aire acondicionado, nevera, TV, microondas y Wi-Fi. Situada justo al lado del gimnasio — a minutos de templos, mercados y restaurantes.',
      online_tag:'Entrena Desde Cualquier Lugar',
      online_p1:'¿Aún no puedes venir a Tailandia? Entrena con Marco desde cualquier parte del mundo. La misma metodología profesional y atención personalizada que en las sesiones presenciales — directamente a ti por videollamada.',
      online_p2:'Tanto si eres un principiante construyendo tus primeras bases como un luchador experimentado afinando tu juego, Marco adapta el programa a tu nivel, objetivos y horario.',
      online_btn:'Reservar Sesión Online por WhatsApp',
      thai_tag:'Planifica tu Viaje',
      thai_sub:'Chiang Mai es el corazón cultural del norte de Tailandia — templos antiguos, mercados nocturnos vibrantes, montañas exuberantes y Muay Thai de clase mundial. Una de las ciudades más acogedoras y asequibles del Sudeste Asiático.',
      price_tag:'Paquetes y Precios', tab_inclusive:'Todo Incluido', tab_training:'Solo Entrenamiento',
      private_sub:'Perfecciona tus habilidades con un luchador profesional. Todos los niveles bienvenidos — principiante a pro.',
      faq_tag:'Preguntas Frecuentes',
      rev_tag:'Lo Que Dicen los Luchadores', rev_count:'68 reseñas en Google',
      rev_btn:'Ver Todas en Google Maps', rev_all:'★ Leer las 68 Reseñas en Google',
      blog_tag:'Noticias y Guías', blog_all:'Ver Todos los Posts',
      cta_label:'Plazas Limitadas Disponibles',
      cta_sub:'Únete a Marco Merlo en Chiang Mai y vive el entrenamiento de Muay Thai más auténtico, exigente y gratificante de Tailandia.',
      cta_btn1:'Reserva tu Camp por WhatsApp', cta_btn2:'Encontrar el Gimnasio',
      foot_nav:'Navegación', foot_contact:'Contacto',
      nav_shop:'Tienda',
      shop_tag:'La Tienda',
      shop_title:'Tienda <span class="ghost">Spirit of Siam</span>',
      shop_sub:'Camisetas, shorts de Muay Thai y la chaqueta varsity, directo del gimnasio en Chiang Mai.', shop_btn:'Ver la tienda',
      shop_free:'Env\u00edo gratis en Tailandia', shop_ship_from:'Env\u00edo internacional con seguimiento', shop_days:'Recogida en el gimnasio',
      shop_all:'Todo', shop_shirts:'Camisetas', shop_books:'Libros',
      shop_limited:'Limitada', shop_soon:'Muy pronto', shop_soon_note:'Disponible en breve',
      shop_chart:'Gu\u00eda de tallas', shop_order:'Pedir por WhatsApp',
      shop_d_shirt1:'Escudo del gimnasio en el pecho, gráfico de luchador en la espalda. Poliéster dri-fit.',
      shop_d_shirt2:'Wai kru a línea en el frente, bandera tailandesa y redes del gimnasio detrás.',
      shop_d_shirt3:'Dos luchadores en pleno intercambio al frente, bandera tailandesa detrás.',
      shop_d_book1:'Programación de acondicionamiento en air bike para campamentos. 22 páginas.',
      shop_d_book2:'La edición en español de la guía de air bike. 22 páginas.',
      shop_d_book3:'Cómo cortar peso en muay thai, paso a paso y con seguridad. 16 páginas.',
      shop_chart_title:'Gu\u00eda de Tallas', shop_chart_note:'Pecho y largo en pulgadas.',
      shop_wa:'\u00a1Hola! Me gustar\u00eda pedir {p} ({c}). \u00bfQu\u00e9 tallas ten\u00e9is?',
      shop_wa_size:'\u00a1Hola! Me gustar\u00eda pedir {p} ({c}), talla {s}.',
      promo_title:'Black and Green T-Shirt (Limited Edition)', promo_close:'Cerrar',
      promo_btn:'Pedir por WhatsApp', promo_buy:'Comprar ahora',
      promo_wa:'¡Hola! Me gustaría pedir la camiseta Spirit of Siam Edición Limitada ($24.99). ¿Me puedes decir qué tallas hay disponibles?',
      promo_wa_black:'¡Hola! Me gustaría pedir la camiseta Spirit Black ($19.99). ¿Me puedes decir qué tallas hay disponibles?',
      promo_wa_red:'¡Hola! Me gustaría pedir la camiseta Spirit Red ($19.99). ¿Me puedes decir qué tallas hay disponibles?',
      promo_prev:'Camiseta anterior', promo_next:'Camiseta siguiente',
    }
  };

  let currentLang = 'en';
  function switchLang(lang) {
    currentLang = lang;
    const t = translations[lang];
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (t[key] !== undefined) el.innerHTML = t[key];
    });
    document.querySelectorAll('.lang-btn, .mob-lang-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-lang') === lang);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      const key = el.getAttribute('data-i18n-aria');
      if (t[key] !== undefined) el.setAttribute('aria-label', t[key]);
    });
    if (typeof promoSyncWa === 'function') promoSyncWa();
    if (typeof syncBookLinks === 'function') syncBookLinks();
    document.documentElement.lang = lang;
    if (typeof shopRender === 'function') shopRender();
    try { localStorage.setItem('sos_lang', lang); } catch (e) {}
  }

  // Remember the visitor's language between visits (was resetting to English before).
  (function () {
    let saved = 'en';
    try { saved = localStorage.getItem('sos_lang') || 'en'; } catch (e) {}
    switchLang(translations[saved] ? saved : 'en');
  })();

  // ── PROMO POP-UP ──────────────────────────────
  (function () {
    const overlay  = document.getElementById('promoOverlay');
    const video    = document.getElementById('promoVideo');
    const closeBtn = document.getElementById('promoClose');
    if (!overlay || !closeBtn) return;
    let lastFocused = null;

    function openPromo() {
      lastFocused = document.activeElement;
      overlay.classList.add('open');
      if (video) { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
    }
    function closePromo() {
      overlay.classList.remove('open');
      if (video) video.pause();
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    }

    closeBtn.addEventListener('click', closePromo);
    document.addEventListener('keydown', e => {
      if ((e.key === 'Escape' || e.key === 'Esc') && overlay.classList.contains('open')) closePromo();
    });
    // "Buy now" → the shop page of the shirt on screen (data-href on each slide).
    const buyBtn = document.getElementById('promoBuy');

    // ── slides: endless loop. The shirt on screen always sits in the middle of the track,
    //    with the previous shirt on its left and the next one on its right, so arrows,
    //    keys and swipes always move forward or back one shirt, never rewind. ──
    const track  = document.getElementById('promoTrack');
    const slides = track ? Array.from(track.children) : [];   // logical order: Limited, Black, Red
    const dots   = Array.from(document.querySelectorAll('#promoDots .promo-dot'));
    const prev   = document.getElementById('promoPrev');
    const next   = document.getElementById('promoNext');
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const N = slides.length;
    const wrap = i => ((i % N) + N) % N;
    let current = 0, busy = false, busyTimer = 0, settleTimer = 0, touching = false;

    // Kept under its old name: switchLang() calls promoSyncWa().
    window.promoSyncWa = function () {
      if (!buyBtn) return;
      buyBtn.href = (slides[current] && slides[current].dataset.href) || '/shop';
    };

    function playIfShown() {
      if (!video) return;
      if (current === 0 && overlay.classList.contains('open')) { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
      else video.pause();
    }
    function setCurrent(i) {
      current = i;
      dots.forEach((d, n) => d.setAttribute('aria-current', n === i ? 'true' : 'false'));
      playIfShown();
      promoSyncWa();
    }
    // put [previous, current, next] in the track and show the middle one without animation
    function arrange() {
      if (!track || N < 3 || !slides[current]) return;
      const mid = slides[current];
      track.insertBefore(slides[wrap(current - 1)], mid);   // the slide on screen is never moved,
      track.appendChild(slides[wrap(current + 1)]);          // so the video keeps playing
      track.style.scrollSnapType = 'none';
      track.scrollLeft = track.clientWidth;
      track.style.scrollSnapType = '';
      playIfShown();
    }
    function step(dir) {   // dir: +1 next, -1 previous
      if (!track || busy) return;
      busy = true;
      clearTimeout(busyTimer);
      busyTimer = setTimeout(settle, 1000);   // safety net if no scroll event arrives
      setCurrent(wrap(current + dir));
      track.scrollTo({ left: (1 + dir) * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
      if (!smooth) settle();
    }
    function settle() {
      clearTimeout(busyTimer);
      busy = false;
      arrange();
    }
    function goTo(i) {
      if (i === current) return;
      step(i === wrap(current + 1) ? 1 : -1);
    }

    if (track) {
      track.addEventListener('scroll', () => {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => {
          if (touching) return;
          const w = track.clientWidth, pos = track.scrollLeft / w;
          if (!w) return;                                         // pop-up closed: nothing to measure
          if (Math.abs(pos - Math.round(pos)) > 0.02) return;   // still between slides
          const at = Math.round(pos);
          if (busy) { if (at !== 1) settle(); return; }
          if (at !== 1) { setCurrent(wrap(current + at - 1)); arrange(); }   // finished a swipe
        }, 120);
      }, { passive: true });
      track.addEventListener('touchstart', () => { touching = true; }, { passive: true });
      track.addEventListener('touchend', () => { touching = false; track.dispatchEvent(new Event('scroll')); }, { passive: true });
      // keep the open slide in place if the window is resized or the phone is rotated
      window.addEventListener('resize', arrange);
    }
    if (prev) prev.addEventListener('click', () => step(-1));
    if (next) next.addEventListener('click', () => step(1));
    dots.forEach((d, n) => d.addEventListener('click', () => goTo(n)));
    // Clicking the shirt opens its shop page (same target as "Buy now").
    slides.forEach(s => { if (s.dataset.href) s.addEventListener('click', () => { location.href = s.dataset.href; }); });
    document.addEventListener('keydown', e => {
      if (!overlay.classList.contains('open') || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); step(-1); }
    });
    promoSyncWa();

    openPromo();   // shows on every visit, immediately on load
    arrange();     // needs the pop-up visible to measure the slide width
  })();
  // ── BOOK BY PRICE ──────────────────────────────────────────────
  // Every price with data-book="Section|Item|Option" opens WhatsApp to Marco
  // with that package already typed, in the visitor's language.
  (function () {
    var WA = 'https://wa.me/66989050686?text=';
    var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
    var WORDS = {
      en: { 'Training Camp': 'Training Camp (Training + Accommodation)' },
      es: {
        'Drop-In': 'Clases sueltas', 'Single Class': 'Clase suelta', '2 Classes (Same Day)': '2 clases (mismo día)',
        '10 Group Classes': '10 clases grupales', 'Training Package': 'Paquete de entrenamiento',
        'Training Camp': 'Training Camp (entrenamiento + alojamiento)', 'Accommodation': 'Alojamiento',
        '1 Week': '1 semana', '1 Month': '1 mes', '3 Months': '3 meses', '6 Months': '6 meses', '12 Months': '12 meses',
        '1 Class / Day': '1 clase al día', 'Unlimited Classes': 'clases ilimitadas', 'Daily': 'por día', 'Monthly': 'mensual',
        'Private Session': 'Sesión privada', 'Single Session': 'sesión individual', '10-Session Package': 'paquete de 10 sesiones',
        'Gear Package': 'Paquete de equipo', '/ day': '/ día', '/ month': '/ mes'
      }
    };
    var TEXT = {
      en: { tip: 'Book now', hi: "Hi Marco! I'd like to book: ", pay: 'How do I pay?', aria: 'Book on WhatsApp: ',
            ask: { start: 'My start date: ', stay: 'Check-in date: \nHow long: ', gear: 'My sizes (T-shirt / shorts / gloves): ' } },
      es: { tip: 'Reservar ahora', hi: '¡Hola Marco! Quiero reservar: ', pay: '¿Cómo puedo pagar?', aria: 'Reservar por WhatsApp: ',
            ask: { start: 'Fecha de inicio: ', stay: 'Fecha de llegada: \nDuración: ', gear: 'Mis tallas (camiseta / pantalón / guantes): ' } }
    };
    function lang() { return TEXT[currentLang] ? currentLang : 'en'; }
    function word(w) { var m = WORDS[lang()]; return (m && m[w]) || w; }
    function what(el) { return el.dataset.book.split('|').map(word).join(' – '); }
    function price(el) { return el.dataset.price.replace(/\/ (day|month)/, function (u) { return word(u); }); }
    function link(el) {
      var t = TEXT[lang()];
      var msg = t.hi + what(el) + ' (' + price(el) + ')\n' + t.ask[el.dataset.ask || 'start'] + '\n' + t.pay;
      return WA + encodeURIComponent(msg);
    }
    var cells = [];
    document.querySelectorAll('[data-book]').forEach(function (el) {
      if (!el.dataset.price) el.dataset.price = el.textContent.trim();
      var a = document.createElement('a');
      a.className = 'book-link'; a.target = '_blank'; a.rel = 'noopener';
      while (el.firstChild) a.appendChild(el.firstChild);
      a.insertAdjacentHTML('beforeend', ICON);
      el.appendChild(a);
      a.addEventListener('click', function () {
        a.href = link(el);
        if (typeof gtag === 'function') gtag('event', 'book_click', { item: el.dataset.book.replace(/\|/g, ' – '), price: el.dataset.price });
      });
      cells.push(el);
    });
    window.syncBookLinks = function () {
      cells.forEach(function (el) {
        var a = el.querySelector('.book-link');
        a.href = link(el);
        a.dataset.tip = TEXT[lang()].tip;
        a.setAttribute('aria-label', TEXT[lang()].aria + what(el) + ', ' + price(el));
      });
    };
    syncBookLinks();
  })();
  // ── GLOVE PUNCH ────────────────────────────────────────────────
  // Cartoon punch sound, synthesised with the Web Audio API (no audio file).
  // Same recipe as src/lib/punchSound.ts (shop) — keep them in sync.
  var punchCtx = null, punchNoise = null;
  function playPunch() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!punchCtx) punchCtx = new AC();
      var ctx = punchCtx, t = ctx.currentTime;
      if (ctx.state === 'suspended') ctx.resume();
      var out = ctx.createGain(); out.gain.value = 0.35; out.connect(ctx.destination);
      // 1. bonk: falling sine
      var bonk = ctx.createOscillator(), bg = ctx.createGain();
      bonk.type = 'sine'; bonk.frequency.setValueAtTime(220, t); bonk.frequency.exponentialRampToValueAtTime(45, t + 0.14);
      bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(1, t + 0.005); bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      bonk.connect(bg); bg.connect(out); bonk.start(t); bonk.stop(t + 0.24);
      // 2. slap: band-passed noise burst
      if (!punchNoise) {
        var len = Math.floor(ctx.sampleRate * 0.09); punchNoise = ctx.createBuffer(1, len, ctx.sampleRate);
        var d = punchNoise.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      }
      var slap = ctx.createBufferSource(), band = ctx.createBiquadFilter(), sg = ctx.createGain();
      slap.buffer = punchNoise; band.type = 'bandpass'; band.frequency.value = 1600; band.Q.value = 0.9; sg.gain.value = 0.9;
      slap.connect(band); band.connect(sg); sg.connect(out); slap.start(t);
      // 3. pow: tiny triangle chirp
      var pow = ctx.createOscillator(), pg = ctx.createGain();
      pow.type = 'triangle'; pow.frequency.setValueAtTime(1300, t); pow.frequency.exponentialRampToValueAtTime(380, t + 0.07);
      pg.gain.setValueAtTime(0.25, t); pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      pow.connect(pg); pg.connect(out); pow.start(t); pow.stop(t + 0.09);
    } catch (err) { /* audio is a bonus: never break a click */ }
  }

  // Any mouse click: the glove cursor itself punches (the real cursor
  // hides for 0.3s while an identical glove in the same spot pulls back and jabs) and a
  // burst pops under it.
  (function () {
    var fine = matchMedia('(hover: hover) and (pointer: fine)');
    var calm = matchMedia('(prefers-reduced-motion: reduce)');
    var CLICKABLE = ':is(a[href], button:not(:disabled), [role="button"], [onclick], .gitem:not(.blank), .faq-q, .promo-slide[data-href]):not(.soon)';
    ['glove-80.png', 'burst.png'].forEach(function (f) { new Image().src = 'images/cursor/' + f; });
    var live = 0;
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;   // every click punches
      playPunch();
      if (!fine.matches || calm.matches) return;
      var fx = document.createElement('div');
      fx.className = 'punch-fx';
      fx.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      fx.innerHTML = '<img class="burst" src="images/cursor/burst.png" alt=""><img class="fist" src="images/cursor/glove-80.png" alt="">';
      document.body.appendChild(fx);
      live++;
      document.documentElement.classList.add('punching');
      setTimeout(function () {
        fx.querySelector('.fist').remove();
        if (--live === 0) document.documentElement.classList.remove('punching');
      }, 300);
      setTimeout(function () { fx.remove(); }, 600);
    }, true);

    // Phones and tablets have no cursor, so the glove appears where the finger taps.
    // It runs on click, not on touch, so scrolling the page never throws a punch.
    var lastType = 'mouse';
    document.addEventListener('pointerdown', function (e) { lastType = e.pointerType || 'mouse'; }, true);
    document.addEventListener('click', function (e) {
      if (lastType === 'mouse' || e.detail === 0) return;
      playPunch();
      if (calm.matches) return;
      var el = e.target.closest && e.target.closest(CLICKABLE);   // may be null: every tap punches
      var fx = document.createElement('div');
      fx.className = 'punch-fx tap';
      fx.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      fx.innerHTML = '<img class="burst" src="images/cursor/burst.png" alt=""><img class="fist" src="images/cursor/glove-80.png" alt="">';
      document.body.appendChild(fx);
      setTimeout(function () { fx.remove(); }, 650);
      // A link that leaves the page (WhatsApp, Google Maps...) waits 0.3s so the punch is seen first.
      var a = el && el.closest('a[href]');
      if (!a || e.defaultPrevented || a.getAttribute('href').charAt(0) === '#') return;
      e.preventDefault();
      var href = a.href, newTab = a.target === '_blank';
      setTimeout(function () {
        if (newTab) {
          var w = window.open(href, '_blank');
          if (w) { try { w.opener = null; } catch (err) {} return; }
        }
        location.href = href;   // same tab, or the browser blocked the new tab
      }, 300);
    });
  })();
  // ── SHOP ───────────────────────────────────────────────────────
  var SHOP_WA = 'https://wa.me/66989050686?text=';
  var SHOP_SIZES = ['SS','S','M','L','XL','2XL','3XL'];
  var SHOP = [
    { id:'shirt1', desc:'shop_d_shirt1', type:'shirt', img:'images/shop/shirt1.png', badge:'limited',
      name:'Limited Edition', now:'24.99', was:'34.99', sizes:SHOP_SIZES, soldOut:[] },
    { id:'shirt2', desc:'shop_d_shirt2', type:'shirt', img:'images/shop/shirt2.png', badge:'',
      name:'Spirit Black', now:'19.99', was:'24.99', sizes:SHOP_SIZES, soldOut:[] },
    { id:'shirt3', desc:'shop_d_shirt3', type:'shirt', img:'images/shop/shirt3.png', badge:'',
      name:'Spirit Red', now:'19.99', was:'24.99', sizes:SHOP_SIZES, soldOut:[] },
    { id:'book1', desc:'shop_d_book1', type:'book', img:'images/shop/book1.jpg', badge:'soon',
      name:'Air Bike Conditioning For Fighters', now:'19.99', was:'24.99', lang:'English' },
    { id:'book2', desc:'shop_d_book2', type:'book', img:'images/shop/book2.jpg', badge:'soon',
      name:'Air Bike — Acondicionamiento para peleadores', now:'19.99', was:'24.99', lang:'Español' },
    { id:'book3', desc:'shop_d_book3', type:'book', img:'images/shop/book3.jpg', badge:'soon',
      name:'Cortes de peso para peleadores de muay thai', now:'14.99', was:'19.99', lang:'Español' }
  ];

  function shopRender() {
    // switchLang() runs before this block's data is initialised on first load,
    // so bail out until SHOP exists rather than throwing and killing the script.
    if (typeof SHOP === 'undefined' || !SHOP) return;
    var t = translations[currentLang] || translations.en;
    var grid = document.getElementById('shopGrid');
    if (!grid) return;
    grid.innerHTML = SHOP.map(function (p) {
      var isBook = p.type === 'book';
      var badge = '';
      if (p.badge === 'limited') badge = '<span class="sp-badge">' + t.shop_limited + '</span>';
      else if (p.badge === 'soon') badge = '<span class="sp-badge soon">' + t.shop_soon + '</span>';

      var mid = '';
      if (isBook) {
        mid = '<div class="sp-meta"><span>PDF · ' + p.lang + '</span></div>';
      } else {
        mid = '<div class="sp-sizes">' + p.sizes.map(function (s) {
          var out = p.soldOut.indexOf(s) !== -1;
          return '<button type="button" class="sp-sz" data-size="' + s + '" aria-pressed="false"' +
                 (out ? ' disabled' : '') + '>' + s + '</button>';
        }).join('') + '</div>' +
        '<div class="sp-meta"><button type="button" class="sp-chartbtn">' + t.shop_chart + '</button>' +
        '<span>' + t.shop_free + '</span></div>';
      }

      var cta = isBook
        ? '<button type="button" class="sp-btn soon" disabled>' + t.shop_soon + '</button>'
        : '<a class="sp-btn" target="_blank" rel="noopener" href="' + SHOP_WA +
          encodeURIComponent(t.shop_wa.replace('{p}', p.name).replace('{c}', '$' + p.now)) + '">' +
          '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-1 1.2-.4.2-.7.1a8.2 8.2 0 0 1-2.4-1.5 9 9 0 0 1-1.7-2.1c-.2-.3 0-.5.1-.6l.5-.6.3-.5a.6.6 0 0 0 0-.6L8.9 6.8c-.2-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4A3.6 3.6 0 0 0 5.6 9.4c0 1.6 1.1 3.1 1.3 3.3a12.4 12.4 0 0 0 4.8 4.2 12 12 0 0 0 1.6.6 3.9 3.9 0 0 0 1.8.1 2.9 2.9 0 0 0 1.9-1.3 2.4 2.4 0 0 0 .2-1.3c-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2z"/></svg>' +
          t.shop_order + '</a>';

      return '<article class="sp-card" data-id="' + p.id + '" data-t="' + p.type + '">' +
        '<div class="sp-shot' + (isBook ? ' book' : '') + '">' +
          '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy">' + badge + '</div>' +
        '<div class="sp-body">' +
          '<h3 class="sp-name">' + p.name + '</h3>' +
          (t[p.desc] ? '<p class="sp-desc">' + t[p.desc] + '</p>' : '') +
          '<div class="sp-price"><span class="sp-now">$' + p.now + '</span>' +
            (p.was ? '<span class="sp-was">$' + p.was + '</span>' : '') + '</div>' +
          mid +
          '<div class="sp-buy">' + cta + '</div>' +
        '</div></article>';
    }).join('');
    // keep whichever filter tab was active before the re-render
    var active = document.querySelector('.sp-tab.on');
    var f = active ? active.getAttribute('data-f') : 'all';
    if (f !== 'all') {
      grid.querySelectorAll('.sp-card').forEach(function (c) {
        c.hidden = c.getAttribute('data-t') !== f;
      });
    }
  }

  (function () {
    var grid = document.getElementById('shopGrid');
    if (!grid) return;
    shopRender();

    grid.addEventListener('click', function (e) {
      var sz = e.target.closest('.sp-sz');
      if (sz) {
        var row = sz.parentElement;
        row.querySelectorAll('.sp-sz').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        sz.setAttribute('aria-pressed', 'true');
        var card = sz.closest('.sp-card');
        var p = SHOP.filter(function (x) { return x.id === card.getAttribute('data-id'); })[0];
        var t = translations[currentLang] || translations.en;
        var msg = t.shop_wa_size.replace('{p}', p.name).replace('{c}', '$' + p.now).replace('{s}', sz.getAttribute('data-size'));
        card.querySelector('.sp-btn').href = SHOP_WA + encodeURIComponent(msg);
        return;
      }
      if (e.target.closest('.sp-chartbtn')) {
        document.getElementById('shopChart').classList.add('open');
        document.getElementById('shopChartX').focus();
      }
    });

    document.querySelectorAll('.sp-tab').forEach(function (tb) {
      tb.addEventListener('click', function () {
        document.querySelectorAll('.sp-tab').forEach(function (o) {
          o.classList.remove('on'); o.setAttribute('aria-selected', 'false');
        });
        tb.classList.add('on'); tb.setAttribute('aria-selected', 'true');
        var f = tb.getAttribute('data-f');
        grid.querySelectorAll('.sp-card').forEach(function (c) {
          c.hidden = !(f === 'all' || c.getAttribute('data-t') === f);
        });
      });
    });

    var chart = document.getElementById('shopChart');
    function closeChart() { chart.classList.remove('open'); }
    document.getElementById('shopChartX').addEventListener('click', closeChart);
    chart.addEventListener('click', function (e) { if (e.target === chart) closeChart(); });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && chart.classList.contains('open')) closeChart();
    });
  })();
