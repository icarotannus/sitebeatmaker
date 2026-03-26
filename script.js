// Gestão de Tema
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

if (localStorage.getItem('theme') === 'light') {
    body.classList.add('light-mode');
}

themeToggle.addEventListener('click', () => {
    body.classList.toggle('light-mode');
    localStorage.setItem('theme', body.classList.contains('light-mode') ? 'light' : 'dark');
});

// Navegação Suave
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});

// Navbar Interativa e Menu Mobile
const navbar = document.querySelector('.navbar');
const menuToggle = document.querySelector('#mobile-menu');
const navLinksContainer = document.querySelector('.nav-links');
const navItems = document.querySelectorAll('.nav-links a');

// Encolher Navbar ao rolar
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Lógica do Menu Mobile (Abrir/Fechar)
menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('is-active');
    navLinksContainer.classList.toggle('active');
});

// Fechar o menu mobile ao clicar em um link
navItems.forEach(item => {
    item.addEventListener('click', () => {
        menuToggle.classList.remove('is-active');
        navLinksContainer.classList.remove('active');
    });
});

// Indicador de Leitura (Scroll Spy com Intersection Observer)
const sections = document.querySelectorAll('section, header');

const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px', 
    threshold: 0
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            navItems.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href').substring(1) === entry.target.id) {
                    link.classList.add('active');
                }
            });
        }
    });
}, observerOptions);

sections.forEach(section => {
    observer.observe(section);
});

// Carrossel de Serviços
const servicesTrack = document.getElementById('servicesCarouselTrack');
const serviceNextBtn = document.getElementById('serviceNextBtn');
const servicePrevBtn = document.getElementById('servicePrevBtn');
let serviceIndex = 0;

function moveServicesCarousel() {
    const cards = servicesTrack.querySelectorAll('.service-card');
    if (cards.length === 0) return;
    const cardWidth = cards[0].offsetWidth;
    servicesTrack.style.transform = `translateX(-${serviceIndex * cardWidth}px)`;
}

serviceNextBtn.addEventListener('click', () => {
    const cards = servicesTrack.querySelectorAll('.service-card');
    if (serviceIndex < cards.length - 1) {
        serviceIndex++;
        moveServicesCarousel();
    }
});

servicePrevBtn.addEventListener('click', () => {
    if (serviceIndex > 0) {
        serviceIndex--;
        moveServicesCarousel();
    }
});

// Carrossel de Beats
const track = document.getElementById('carouselTrack');
const nextBtn = document.getElementById('nextBtn');
const prevBtn = document.getElementById('prevBtn');
let currentIndex = 0;

function moveCarousel() {
    const items = document.querySelectorAll('#carouselTrack .beat-item');
    if (items.length === 0) return;
    const itemWidth = items[0].offsetWidth + 20; 
    track.style.transform = `translateX(-${currentIndex * itemWidth}px)`;
}

nextBtn.addEventListener('click', () => {
    const items = document.querySelectorAll('#carouselTrack .beat-item');
    const visibleCount = window.innerWidth > 900 ? 3 : (window.innerWidth > 600 ? 2 : 1);
    if (currentIndex < items.length - visibleCount) {
        currentIndex++;
        moveCarousel();
    }
});

prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
        currentIndex--;
        moveCarousel();
    }
});

window.addEventListener('resize', () => {
    currentIndex = 0;
    moveCarousel();
    serviceIndex = 0;
    moveServicesCarousel();
});

// Player com progresso e tempo
let currentAudio = null;
let currentCard = null;

function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

function playBeat(btn) {
    const card = btn.closest('.beat-item');
    const src = card.dataset.src;
    const fill = card.querySelector('.beat-progress-fill');
    const currentTime = card.querySelector('.beat-time.current');
    const durationEl = card.querySelector('.beat-time.duration');
    const icon = card.querySelector('.play-icon');

    // Se clicou no card que já está tocando — pausar/retomar
    if (currentAudio && currentCard === card) {
        if (currentAudio.paused) {
            currentAudio.play();
            icon.textContent = '❚❚';
            card.classList.add('is-playing');
        } else {
            currentAudio.pause();
            icon.textContent = '▶';
            card.classList.remove('is-playing');
        }
        return;
    }

    // Parar o card anterior
    if (currentAudio) {
        currentAudio.pause();
        currentCard.querySelector('.play-icon').textContent = '▶';
        currentCard.querySelector('.beat-progress-fill').style.width = '0%';
        currentCard.querySelector('.beat-time.current').textContent = '0:00';
        currentCard.classList.remove('is-playing');
    }

    currentAudio = new Audio(src);
    currentCard = card;

    currentAudio.addEventListener('loadedmetadata', () => {
        durationEl.textContent = formatTime(currentAudio.duration);
    });

    currentAudio.addEventListener('timeupdate', () => {
        if (!currentAudio.duration) return;
        const pct = (currentAudio.currentTime / currentAudio.duration) * 100;
        fill.style.width = pct + '%';
        currentTime.textContent = formatTime(currentAudio.currentTime);
    });

    currentAudio.addEventListener('ended', () => {
        icon.textContent = '▶';
        fill.style.width = '0%';
        currentTime.textContent = '0:00';
        card.classList.remove('is-playing');
        currentAudio = null;
        currentCard = null;
    });

    // Clique na barra de progresso para seek
    card.querySelector('.beat-progress-bar').addEventListener('click', (e) => {
        if (!currentAudio || currentCard !== card) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const pct = (e.clientX - rect.left) / rect.width;
        currentAudio.currentTime = pct * currentAudio.duration;
    });

    icon.textContent = '❚❚';
    card.classList.add('is-playing');
    currentAudio.play();
}

// Botão Topo
const backToTopBtn = document.getElementById('backToTop');
window.onscroll = function() {
    backToTopBtn.style.display = (window.scrollY > 500) ? "block" : "none";
};
backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));