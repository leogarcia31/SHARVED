/* ============================================================
   DE TA PATTE — Main JavaScript
   ============================================================ */

/* ── NAVBAR ── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ── HAMBURGER MENU ── */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

function toggleMenu() {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
  document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
}

function closeMenu() {
  hamburger.classList.remove('open');
  mobileMenu.classList.remove('open');
  document.body.style.overflow = '';
}

/* ── FLOATING PAW PRINTS ── */
function createPawPrints() {
  const container = document.getElementById('pawBg');
  if (!container) return;
  const paws = ['🐾', '🐾', '🐾', '💛', '✨'];

  for (let i = 0; i < 18; i++) {
    const el = document.createElement('span');
    el.className = 'paw-item';
    el.textContent = paws[Math.floor(Math.random() * paws.length)];

    const size = 12 + Math.random() * 20;
    const x = Math.random() * 100;
    const delay = Math.random() * 8;
    const duration = 6 + Math.random() * 8;
    const rotation = Math.random() * 40 - 20;
    const opacity = 0.06 + Math.random() * 0.1;

    el.style.cssText = `
      --s: ${size}px;
      --d: ${duration}s;
      --delay: ${delay}s;
      --r: ${rotation}deg;
      --op: ${opacity};
      left: ${x}%;
      bottom: ${Math.random() * 20}%;
      animation-delay: ${delay}s;
    `;
    container.appendChild(el);
  }
}
createPawPrints();

/* ── SCROLL ANIMATIONS (Intersection Observer) ── */
const observerOpts = { threshold: 0.12, rootMargin: '0px 0px -60px 0px' };

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, observerOpts);

document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));

/* ── TESTIMONIALS SLIDER ── */
let currentSlide = 0;
const track = document.getElementById('testimonialsTrack');
let cards = [];
let totalSlides = 0;

function initSlider() {
  if (!track) return;
  cards = track.querySelectorAll('.testi-card');
  totalSlides = Math.ceil(cards.length / 2);

  const dotsContainer = document.getElementById('sliderDots');
  if (!dotsContainer) return;
  dotsContainer.innerHTML = '';

  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Aller au témoignage ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  }

  autoPlay();
}

function goToSlide(index) {
  currentSlide = (index + totalSlides) % totalSlides;
  const cardWidth = cards[0] ? cards[0].offsetWidth + 24 : 0;
  track.style.transform = `translateX(-${currentSlide * cardWidth * 2}px)`;

  document.querySelectorAll('.slider-dot').forEach((d, i) => {
    d.classList.toggle('active', i === currentSlide);
  });
}

function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }

let autoPlayTimer;
function autoPlay() {
  clearInterval(autoPlayTimer);
  autoPlayTimer = setInterval(() => goToSlide(currentSlide + 1), 5000);
}

document.getElementById('testimonialsTrack')?.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
document.getElementById('testimonialsTrack')?.addEventListener('mouseleave', autoPlay);

window.addEventListener('load', initSlider);
window.addEventListener('resize', () => {
  clearTimeout(window._resizeTimer);
  window._resizeTimer = setTimeout(initSlider, 150);
});

/* Touch swipe for testimonials */
let touchStartX = 0;
track?.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
track?.addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) diff > 0 ? nextSlide() : prevSlide();
});

/* ── MODAL ── */
const modalOverlay = document.getElementById('modalOverlay');
const petNameInput = document.getElementById('petName');
const formatInputs = document.querySelectorAll('input[name="format"]');
const submitText = document.getElementById('submitText');

function openModal(format = 'lettre') {
  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  const radio = document.querySelector(`input[name="format"][value="${format}"]`);
  if (radio) {
    radio.checked = true;
    updateSubmitPrice();
  }
  setTimeout(() => petNameInput?.focus(), 300);
}

function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

function closeModalOutside(e) {
  if (e.target === modalOverlay) closeModal();
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal();
    closeSuccess();
  }
});

/* Update price in submit button */
function updateSubmitPrice() {
  const checked = document.querySelector('input[name="format"]:checked');
  if (checked && submitText) {
    const price = checked.getAttribute('data-price');
    submitText.textContent = `Commander ma lettre pour ${price}€ →`;
  }
}

formatInputs.forEach(input => input.addEventListener('change', updateSubmitPrice));

/* Update modal title with pet name */
petNameInput?.addEventListener('input', () => {
  const display = document.getElementById('modalPetNameDisplay');
  if (display) display.textContent = petNameInput.value.trim() || 'ton animal';
});

/* ── FORM SUBMISSION ── */
function handleFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const submitBtn = document.getElementById('submitBtn');
  const loader = document.getElementById('submitLoader');
  const text = document.getElementById('submitText');

  submitBtn.disabled = true;
  text.style.display = 'none';
  loader.style.display = 'block';
  loader.textContent = `✨ ${getRandomLoadingText()}`;

  let progress = 0;
  const messages = [
    '✨ Analyse de la personnalité...',
    '💭 Composition de la lettre...',
    '🎨 Mise en forme du document...',
    '💌 Finalisation...'
  ];
  let msgIdx = 0;

  const msgTimer = setInterval(() => {
    msgIdx = (msgIdx + 1) % messages.length;
    loader.textContent = messages[msgIdx];
  }, 700);

  setTimeout(() => {
    clearInterval(msgTimer);

    const petName = form.petName.value.trim();
    const email = form.email.value.trim();

    closeModal();
    showSuccess(petName, email);

    submitBtn.disabled = false;
    text.style.display = 'block';
    loader.style.display = 'none';
    form.reset();
    const display = document.getElementById('modalPetNameDisplay');
    if (display) display.textContent = 'ton animal';
    updateSubmitPrice();
  }, 3200);
}

function getRandomLoadingText() {
  const texts = [
    'Écoute ce que ton animal ressent...',
    'Traduit les regards en mots...',
    'Capture chaque moment précieux...'
  ];
  return texts[Math.floor(Math.random() * texts.length)];
}

/* ── SUCCESS SCREEN ── */
function showSuccess(petName, email) {
  const overlay = document.getElementById('successOverlay');
  const petNameEl = document.getElementById('petNameSuccess');
  const emailEl = document.getElementById('emailSuccess');

  if (petNameEl) petNameEl.textContent = petName || 'ton animal';
  if (emailEl) emailEl.textContent = email;

  overlay.classList.add('show');
  document.body.style.overflow = 'hidden';
  launchConfetti();
}

function closeSuccess() {
  const overlay = document.getElementById('successOverlay');
  if (overlay) {
    overlay.classList.remove('show');
    document.body.style.overflow = '';
  }
}

/* ── CONFETTI ── */
function launchConfetti() {
  const container = document.body;
  const emojis = ['🐾', '💛', '✨', '💌', '🎉', '🐾'];
  const count = 30;

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.cssText = `
        position: fixed;
        top: -50px;
        left: ${Math.random() * 100}vw;
        font-size: ${16 + Math.random() * 20}px;
        z-index: 9999;
        pointer-events: none;
        animation: confettiFall ${2 + Math.random() * 2}s linear forwards;
        transform: rotate(${Math.random() * 360}deg);
      `;
      container.appendChild(el);
      setTimeout(() => el.remove(), 4500);
    }, i * 80);
  }
}

/* Inject confetti keyframe dynamically */
const confettiStyle = document.createElement('style');
confettiStyle.textContent = `
  @keyframes confettiFall {
    0% { transform: translateY(0) rotate(0deg); opacity: 1; }
    100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
  }
`;
document.head.appendChild(confettiStyle);

/* ── SMOOTH REVEAL on scroll ── */
function revealOnScroll() {
  const reveals = document.querySelectorAll('[data-animate]');
  reveals.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.88) {
      el.classList.add('visible');
    }
  });
}
window.addEventListener('scroll', revealOnScroll, { passive: true });
revealOnScroll();

/* ── LETTER PAPER REVEAL ANIMATION ── */
const letterPaper = document.getElementById('letterPaper');
if (letterPaper) {
  const letterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'letterSlideIn 0.7s cubic-bezier(0.22,1,0.36,1) both';
        letterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  const letterStyle = document.createElement('style');
  letterStyle.textContent = `
    @keyframes letterSlideIn {
      from { opacity: 0; transform: translateY(32px) rotate(-1deg); }
      to { opacity: 1; transform: translateY(0) rotate(0); }
    }
  `;
  document.head.appendChild(letterStyle);
  letterObserver.observe(letterPaper);
}

/* ── ACTIVE NAV LINK HIGHLIGHTING ── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    if (window.scrollY >= sectionTop - 120) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.style.color = '';
    if (link.getAttribute('href') === `#${current}`) {
      link.style.color = 'var(--terra)';
    }
  });
}, { passive: true });

/* ── NUMBER COUNT-UP ANIMATION ── */
function countUp(el, target, suffix = '') {
  let start = 0;
  const duration = 1500;
  const step = target / (duration / 16);

  const timer = setInterval(() => {
    start += step;
    if (start >= target) {
      el.textContent = target.toLocaleString('fr-FR') + suffix;
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(start).toLocaleString('fr-FR') + suffix;
    }
  }, 16);
}

/* Trigger count-up when proof section becomes visible */
const heroProof = document.querySelector('.hero-proof');
if (heroProof) {
  setTimeout(() => {
    const proofText = heroProof.querySelector('.proof-text');
    if (proofText) {
      proofText.innerHTML = proofText.innerHTML; // already set statically
    }
  }, 2000);
}
