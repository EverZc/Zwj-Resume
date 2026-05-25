// ===== Constants =====
const SCROLL_THRESHOLD = 60;
const CAROUSEL_DELAY = 3500;
const COUNTER_DURATION = 1800;
const REVEAL_THRESHOLD = 0.15;
const REVEAL_MARGIN = '0px 0px -40px 0px';
const LIGHTBOX_FADE = 300;

// ===== Navigation =====
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

let navScrolled = false;
window.addEventListener('scroll', () => {
    requestAnimationFrame(() => {
        const scrolled = window.scrollY > SCROLL_THRESHOLD;
        if (scrolled !== navScrolled) {
            nav.classList.toggle('scrolled', scrolled);
            navScrolled = scrolled;
        }
    });
});

navToggle.addEventListener('click', () => {
    const expanded = navLinks.classList.toggle('active');
    navToggle.setAttribute('aria-expanded', expanded);
});

document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
    });
});

// ===== Hero Carousel =====
(function () {
    const track = document.getElementById('carouselTrack');
    const dotsContainer = document.getElementById('carouselDots');
    const slides = track.querySelectorAll('.carousel-slide');
    if (!slides.length) return;

    let current = 0;
    let interval;
    const dots = [];

    slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', '切换到第' + (i + 1) + '张图片');
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
        dots.push(dot);
    });

    function goTo(index) {
        slides[current].classList.remove('active');
        dots[current].classList.remove('active');
        dots[current].setAttribute('aria-selected', 'false');
        current = index;
        slides[current].classList.add('active');
        dots[current].classList.add('active');
        dots[current].setAttribute('aria-selected', 'true');
    }

    function next() {
        goTo((current + 1) % slides.length);
    }

    function startAuto() {
        stopAuto();
        interval = setInterval(next, CAROUSEL_DELAY);
    }

    function stopAuto() {
        if (interval) clearInterval(interval);
    }

    // Pause when tab hidden
    document.addEventListener('visibilitychange', () => {
        document.hidden ? stopAuto() : startAuto();
    });

    // Keyboard navigation
    track.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { goTo((current - 1 + slides.length) % slides.length); stopAuto(); startAuto(); }
        if (e.key === 'ArrowRight') { next(); stopAuto(); startAuto(); }
    });

    track.addEventListener('mouseenter', stopAuto);
    track.addEventListener('mouseleave', startAuto);
    startAuto();
})();

// ===== Counter Animation (single rAF loop) =====
function animateCounters() {
    const counters = document.querySelectorAll('.counter:not(.counted)');
    if (!counters.length) return;
    const duration = COUNTER_DURATION;
    const start = performance.now();
    counters.forEach(el => el.classList.add('counted'));

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counters.forEach(el => {
            el.textContent = Math.floor(eased * parseInt(el.dataset.target, 10));
        });
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            counters.forEach(el => { el.textContent = el.dataset.target; });
        }
    }
    requestAnimationFrame(update);
}

// ===== Scroll Reveal =====
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            if (entry.target.dataset.triggerCounter === 'true') {
                animateCounters();
            }
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: REVEAL_THRESHOLD, rootMargin: REVEAL_MARGIN });

// Observe elements to reveal (single combined query)
const revealSelectors = [
    '.section-title', '.about-certs', '.about-text', '.course-cat',
    '.gallery-item', '.client-card', '.exp-item', '.project-card',
    '.style-card', '.contact-card', '.stats-card', '.hero-stat'
];

document.querySelectorAll(revealSelectors.join(',')).forEach(el => {
    el.classList.add('reveal');
    // Tag counter-triggering elements
    if (el.closest('.stats-strip') || el.closest('.hero-stats')) {
        el.dataset.triggerCounter = 'true';
    }
    revealObserver.observe(el);
});

// ===== Lightbox =====
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');

function openLightbox(src, alt) {
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
    document.addEventListener('keydown', onLightboxKey);
}

function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onLightboxKey);
    setTimeout(() => { lightboxImg.src = ''; }, LIGHTBOX_FADE);
}

function onLightboxKey(e) {
    if (e.key === 'Escape') closeLightbox();
}

document.querySelectorAll('[data-lightbox]').forEach(el => {
    el.addEventListener('click', () => {
        const img = el.querySelector('img');
        const src = el.dataset.lightbox || (img ? img.src : '');
        const alt = img ? img.alt : '';
        if (src) openLightbox(src, alt);
    });
    // Keyboard accessibility for non-button lightbox triggers
    if (el.tagName !== 'BUTTON' && el.tagName !== 'A') {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                el.click();
            }
        });
    }
});

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
});