// Builds the multi-page site (Hebrew at /, English at /en/) from src/index.html (single-page source).
// Usage: NODE_PATH=$(npm root -g) node tools/build.js [--index]   (--index removes the noindex tag, for go-live)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const ROOT=path.resolve(__dirname,'..');const SITE='https://www.fert-res.com/';const INDEX=process.argv.includes('--index');
const PAGES={home:'',capabilities:'capabilities/',projects:'projects/',labs:'about/',contact:'contact/',access:'accessibility/'};
const META={
 home:{he:['מחקר דשנים | מו״פ יישומי לדשנים, חומצות ומינרלים','צוות מו״פ משולב עם עשרות שנות ניסיון בכיר בתעשייה הכימית ובמעבדה. אנחנו מלווים תהליכים בכל שלב, עד קנה מידה תעשייתי, ומשלבים ידע מעמיק מהמפעל עם פיתוח מדעי קפדני.'],
  en:['Fertilizer Research | Applied R&D for fertilizers, acids and minerals','An integrated R&D team with decades of senior experience in the chemical industry and the laboratory. We support processes at every stage, up to full industrial scale, combining deep plant know-how with rigorous scientific development.']},
 capabilities:{he:['יכולות: פיתוח תהליכים, העשרת פוספט ואשלג, גמלון | מחקר דשנים','13 תחומי מומחיות: ייצור דשנים וחומצות, העשרת פוספט ואשלג, גמלון וגמדון, אופטימיזציה ושיפור תפוקה, גיבוש, חילוף יונים, טיפול בפסולת וסקרי סיכונים.'],
  en:['Capabilities: fertilizer process development, phosphate and potash beneficiation, scale-up | Fertilizer Research','Our expertise: fertilizer and acid production, phosphate and potash beneficiation, scale-up, process optimization and debottlenecking, crystallization, ion exchange, extraction, risk assessment.']},
 projects:{he:['פרויקטים נבחרים בדשנים, חומצות ומינרלים | מחקר דשנים','פרויקטים נבחרים מהמעבדה ועד המפעל: חומצה זרחתית וגופריתית, MAP ו־SOP, העשרת אשלג וקוורץ, ליתיום, פוספוגבס ופסולת תעשייתית, בישראל ובעולם.'],
  en:['Selected projects in fertilizers, acids and minerals | Fertilizer Research','Selected projects from lab to plant: phosphoric and sulfuric acid, MAP and SOP, potash and quartz beneficiation, lithium, phosphogypsum and industrial waste, in Israel and abroad.']},
 labs:{he:['מי אנחנו: מעבדות וצוות מו״פ לתעשייה הכימית | מחקר דשנים','צוות של מהנדסים, כימאים וחוקרים עם עשרות שנות ניסיון בתעשייה הכימית, ומעבדות משלנו עם מערכות לניסויים מנתיים, חצי מנתיים ורציפים.'],
  en:['About us: our labs and R&D team for the chemical industry | Fertilizer Research','A team of engineers, chemists and researchers with decades of chemical-industry experience, and our own labs with batch, semi-batch and continuous systems.']},
 contact:{he:['צור קשר | מחקר דשנים','ספרו לנו על האתגר שלכם בתהליך, במפעל או במעבדה. מחקר דשנים, FR-office@fert-res.com.'],
  en:['Contact | Fertilizer Research','Tell us about your process, plant or lab challenge. Fertilizer Research, FR-office@fert-res.com.']},
 access:{he:['הצהרת נגישות | מחקר דשנים','הצהרת הנגישות של אתר מחקר דשנים: התאמות הנגישות באתר, נגישות המשרדים ופרטי רכזת הנגישות.'],
  en:['Accessibility statement | Fertilizer Research','Accessibility statement of the Fertilizer Research website: accessibility features, office accessibility and the accessibility coordinator.']}};
const url=(l,p)=>(l==='en'?'en/':'')+PAGES[p];
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
(async()=>{
 const tmp=path.join(ROOT,'.build-src.html');fs.copyFileSync(path.join(ROOT,'src/index.html'),tmp);
 const b=await chromium.launch();const errs=[];
 for(const l of ['he','en'])for(const p of Object.keys(PAGES)){
  const ctx=await b.newContext();await ctx.addInitScript(l=>{try{localStorage.setItem('lang',l)}catch(x){}},l);
  const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(l+'/'+p+': '+e.message));
  await pg.goto('file://'+tmp+'#'+p);await pg.waitForTimeout(400);
  const rel=url(l,p);const depth=rel.split('/').filter(Boolean).length;const base=depth?'../'.repeat(depth):'./';
  const [title,desc]=META[p][l];const other=l==='he'?'en':'he';
  const head='<meta name="google-site-verification" content="HWhIL0Qm_chRt_U2hWPxnkE3AgIh_EDH3GcqL5Vos_c">'+(INDEX?'':'<meta name="robots" content="noindex,nofollow">')+
   `<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><base href="${base}">`+
   `<link rel="canonical" href="${SITE+rel}"><link rel="alternate" hreflang="he" href="${SITE+url('he',p)}"><link rel="alternate" hreflang="en" href="${SITE+url('en',p)}"><link rel="alternate" hreflang="x-default" href="${SITE+url('he',p)}">`+
   `<meta property="og:type" content="website"><meta property="og:site_name" content="${l==='he'?'מחקר דשנים':'Fertilizer Research'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE+rel}"><meta property="og:image" content="${SITE}media/og.jpg"><meta property="og:locale" content="${l==='he'?'he_IL':'en_US'}">`+
   `<link rel="icon" href="media/logo-color.png">`;
  const html=await pg.evaluate(({p,l,alt,PAGES,head})=>{
   const r=document.documentElement;r.dataset.page=p;r.dataset.lang=l;r.dataset.alt=alt;
   document.querySelectorAll('.page').forEach(s=>{if(s.id!=='p-'+p)s.remove();else s.classList.add('on')});
   document.querySelectorAll('a[href^="#"]').forEach(a=>{const k=a.getAttribute('href').slice(1);if(k in PAGES){a.dataset.p=k;a.setAttribute('href',(l==='en'?'en/':'')+PAGES[k]||'./')}});
   document.querySelectorAll('a[href="en/"]').forEach(a=>a.setAttribute('href','en/'));
   document.querySelectorAll('a[href=""]').forEach(a=>a.setAttribute('href','./'));
   document.querySelectorAll('title').forEach(t=>t.remove());
   document.querySelector('head meta[charset]').insertAdjacentHTML('afterend',head);
   return '<!doctype html>\n'+r.outerHTML;},{p,l,alt:url(other,p)||'./',PAGES,head});
  const out=path.join(ROOT,rel,'index.html');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);
  await ctx.close();
 }
 await b.close();fs.unlinkSync(tmp);
 const d=new Date().toISOString().slice(0,10);
 fs.writeFileSync(path.join(ROOT,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+
  ['he','en'].flatMap(l=>Object.keys(PAGES).map(p=>`<url><loc>${SITE+url(l,p)}</loc><lastmod>${d}</lastmod><xhtml:link rel="alternate" hreflang="he" href="${SITE+url('he',p)}"/><xhtml:link rel="alternate" hreflang="en" href="${SITE+url('en',p)}"/></url>`)).join('\n')+'\n</urlset>\n');
 if(errs.length){console.error(errs.join('\n'));process.exit(1)}console.log('built 12 pages + sitemap.xml');
})();
