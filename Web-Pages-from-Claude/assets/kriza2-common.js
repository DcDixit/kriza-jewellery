/* Kriza v2, shared config & utilities */
const KRIZA = {
 whatsapp: '919824567890',
 email: 'hello@kriza.in',
 waMessage: 'Hi Kriza! I have a question about your jewellery.',
 freeShippingThreshold: 999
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
 if(!email||!validateEmail(email)){input?.focus();if(input)input.style.borderColor='#b33';return}
 if(input)input.style.borderColor='';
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
function initFaqAccordion(){
 document.querySelectorAll('.faq-q').forEach(btn=>{
 const panel=btn.parentElement?.querySelector('.faq-a');
 if(panel&&!panel.id)panel.id='faq-panel-'+Math.random().toString(36).slice(2,9);
 btn.setAttribute('aria-expanded','false');
 if(panel)btn.setAttribute('aria-controls',panel.id);
 btn.addEventListener('click',()=>{
 const f=btn.parentElement,a=f?.querySelector('.faq-a'),open=f?.classList.contains('open');
 document.querySelectorAll('.faq').forEach(x=>{
 x.classList.remove('open');
 const p=x.querySelector('.faq-a');if(p)p.style.maxHeight=null;
 x.querySelector('.faq-q')?.setAttribute('aria-expanded','false');
 });
 if(!open&&f&&a){
 f.classList.add('open');
 a.style.maxHeight=a.scrollHeight+'px';
 btn.setAttribute('aria-expanded','true');
 }
 });
 });
}
function initReveal(){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'));
 return;
 }
 const io=new IntersectionObserver(es=>es.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
 }),{threshold:.12});
 document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}
function initHeaderScroll(){
 const hdr=document.getElementById('hdr');
 if(!hdr)return;
 addEventListener('scroll',()=>hdr.classList.toggle('scrolled',scrollY>40),{passive:true});
}
function initShippingBar(subtotalEl,barEl){
 if(!subtotalEl||!barEl)return;
 const threshold=KRIZA.freeShippingThreshold;
 function render(total){
 const remaining=Math.max(threshold-total,0);
 const pct=Math.min((total/threshold)*100,100);
 if(total>=threshold){
 barEl.className='ship-bar ship-bar--ok';
 barEl.innerHTML='You\'ve unlocked <strong>free shipping</strong> on this order.<div class="ship-bar__track"><div class="ship-bar__fill" style="width:100%"></div></div>';
 }else{
 barEl.className='ship-bar';
 barEl.innerHTML=`Add <strong>₹${remaining.toLocaleString('en-IN')}</strong> more for free shipping (orders over ₹${threshold.toLocaleString('en-IN')}).<div class="ship-bar__track"><div class="ship-bar__fill" style="width:${pct}%"></div></div>`;
 }
 }
 const obs=new MutationObserver(()=>{
 const n=parseInt(String(subtotalEl.textContent).replace(/[^\d]/g,''),10)||0;
 render(n);
 });
 obs.observe(subtotalEl,{childList:true,characterData:true,subtree:true});
 render(parseInt(String(subtotalEl.textContent).replace(/[^\d]/g,''),10)||0);
}
document.addEventListener('DOMContentLoaded',()=>{
 initMobileNav();initWhatsAppLinks();initNewsletterForm('.newsletter-form');initContactForm('.contact-form');initCheckoutValidation();initFaqAccordion();initReveal();initHeaderScroll();
});
