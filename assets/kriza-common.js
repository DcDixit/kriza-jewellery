const KRIZA = {
  whatsapp: '919824567890',
  email: 'hello@kriza.in',
  waMessage: 'Hi Kriza! I have a question about your jewellery.'
};
const KRIZA_IMAGES = {
  hero: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1200&q=80',
  product: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80',
  product2: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80',
  product3: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80',
  product4: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80',
  craft: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=900&q=80',
  about: 'https://images.unsplash.com/photo-1617032219428-7f0b1737a6b8?w=900&q=80',
  ig: 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=400&q=80'
};
function krizaWaUrl(msg){return 'https://wa.me/'+KRIZA.whatsapp+'?text='+encodeURIComponent(msg||KRIZA.waMessage)}
function initMobileNav(){
  const burger=document.querySelector('.burger'),drawer=document.getElementById('navDrawer'),overlay=document.getElementById('navOverlay'),closeBtn=document.getElementById('navClose');
  if(!burger||!drawer)return;
  function open(){drawer.classList.add('open');overlay?.classList.add('show');document.body.classList.add('nav-open');burger.setAttribute('aria-expanded','true');drawer.setAttribute('aria-hidden','false');closeBtn?.focus()}
  function shut(){drawer.classList.remove('open');overlay?.classList.remove('show');document.body.classList.remove('nav-open');burger.setAttribute('aria-expanded','false');drawer.setAttribute('aria-hidden','true');burger.focus()}
  burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label','Open menu');
  drawer.setAttribute('aria-hidden','true');drawer.setAttribute('aria-label','Main navigation');
  burger.addEventListener('click',()=>drawer.classList.contains('open')?shut():open());
  closeBtn?.addEventListener('click',shut);
  overlay?.addEventListener('click',shut);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.classList.contains('open'))shut()});
  drawer.querySelectorAll('a').forEach(a=>a.addEventListener('click',shut));
}
function initWhatsAppLinks(){
  document.querySelectorAll('[data-wa]').forEach(el=>{
    el.href=krizaWaUrl(el.dataset.wa||undefined);
    if(el.tagName==='A'){el.target='_blank';el.rel='noopener noreferrer'}
  });
}
function validateEmail(v){return/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)}
function validatePhone(v){return/^[\d\s+\-()]{10,15}$/.test(v.replace(/\s/g,''))}
function initNewsletterForm(sel){
  const form=document.querySelector(sel);if(!form)return;
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const input=form.querySelector('input[type=email]');
    const email=input?.value.trim();
    if(!email||!validateEmail(email)){input?.focus();input&&(input.style.borderColor='#b33');return}
    input&&(input.style.borderColor='');
    const ok=document.createElement('div');ok.className='form-success';ok.innerHTML='<strong>You\'re on the list!</strong>Check your inbox for your 10% welcome code.';
    form.replaceWith(ok);
  });
}
function initContactForm(sel){
  const form=document.querySelector(sel);if(!form)return;
  form.addEventListener('submit',e=>{
    e.preventDefault();let valid=true;
    form.querySelectorAll('[required]').forEach(f=>{
      const fld=f.closest('.fld');fld?.classList.remove('error');
      if(!f.value.trim()){fld?.classList.add('error');valid=false}
      if(f.type==='email'&&f.value.trim()&&!validateEmail(f.value.trim())){fld?.classList.add('error');valid=false}
    });
    if(!valid)return;
    const ok=document.createElement('div');ok.className='form-success';ok.innerHTML='<strong>Message sent!</strong>We\'ll reply within a few hours on weekdays.';
    form.replaceWith(ok);
  });
}
function initCheckoutValidation(){
  const btn=document.getElementById('placeOrder');if(!btn)return;
  btn.addEventListener('click',e=>{
    const form=document.getElementById('checkoutView');if(!form?.classList.contains('show'))return;
    let valid=true;
    form.querySelectorAll('.co-form input[required],.co-form input[type=email],.co-form input[type=tel]').forEach(f=>{
      const fld=f.closest('.fld');fld?.classList.remove('error');
      const req=f.hasAttribute('required')||f.type==='email'||f.type==='tel';
      if(req&&!f.value.trim()){fld?.classList.add('error');valid=false}
      if(f.type==='email'&&f.value.trim()&&!validateEmail(f.value.trim())){fld?.classList.add('error');valid=false}
      if(f.type==='tel'&&f.value.trim()&&!validatePhone(f.value.trim())){fld?.classList.add('error');valid=false}
    });
    if(!valid){e.stopImmediatePropagation();e.preventDefault()}
  },true);
}
document.addEventListener('DOMContentLoaded',()=>{
  initMobileNav();initWhatsAppLinks();initNewsletterForm('.newsletter-form');initContactForm('.contact-form');initCheckoutValidation();
});
