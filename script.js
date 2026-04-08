/* ================================================
   TEACHER TRIBUTE — ENHANCED SCRIPT
   ================================================ */

// ---- PARTICLE BACKGROUND ----
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

class Particle {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.opacity = Math.random() * 0.4 + 0.1;
        this.color = Math.random() > 0.5
            ? `rgba(232, 201, 122, ${this.opacity})`
            : `rgba(155, 109, 255, ${this.opacity})`;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > canvas.width ||
            this.y < 0 || this.y > canvas.height) this.reset();
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = this.color;
        ctx.fill();
    }
}

function initParticles(count = 110) {
    particles = Array.from({ length: count }, () => new Particle());
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

// ---- MUSIC & HERO BUTTON ----
function startExperience() {
    const music = document.getElementById('bgMusic');
    const btn = document.getElementById('enterBtn');

    music.play().catch(() => { });
    btn.innerHTML = `<span>♪ Playing</span>`;
    btn.style.pointerEvents = 'none';
    btn.style.opacity = '0.7';

    // Scroll to the tutor question section
    document.getElementById('tutorSection').scrollIntoView({ behavior: 'smooth' });
}

// ---- SCROLL-REVEAL (letter card & footer & new sections) ----
function initScrollReveal() {
    const elementsToReveal = [
        document.querySelector('.deepa-letter-card'),
        document.querySelector('.footer'),
        document.querySelector('#notesSection'),
        ...document.querySelectorAll('.glass-note-card'),
        document.querySelector('#recordingsSection'),
        ...document.querySelectorAll('.recording-card'),
        document.querySelector('#quizSection'),
        document.querySelector('#carouselSection'),
        ...document.querySelectorAll('.award-card')
    ];

    elementsToReveal.forEach(el => { if (el) el.classList.add('reveal'); });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    elementsToReveal.forEach(el => { if (el) observer.observe(el); });
}

function initAudioPlayers() {
    const audios = document.querySelectorAll('audio.custom-audio');
    audios.forEach(audio => {
        audio.addEventListener('play', () => {
            audios.forEach(otherAudio => {
                if (otherAudio !== audio) {
                    otherAudio.pause();
                }
            });
        });
    });
}

// ================================================
//  YES / NO TUTOR SECTION LOGIC
// ================================================
let noClickCount = 0;

const BASE_FONT = 17;
const BASE_PAD_V = 18;
const BASE_PAD_H = 44;
const GROW_STEP = 4;

function handleYes() {
    const buttons = document.getElementById('tutorButtons');
    const plead = document.getElementById('pleadMsg');
    const celeb = document.getElementById('yesCelebration');

    buttons.style.transition = 'opacity 0.4s ease';
    buttons.style.opacity = '0';
    plead.classList.remove('visible');

    setTimeout(() => {
        buttons.style.display = 'none';
        plead.style.display = 'none';
        celeb.classList.add('active');
    }, 420);
}

function revealSite() {
    const locked = document.getElementById('lockedContent');
    locked.classList.add('unlocked');

    // Force reflow so the CSS transition fires
    locked.getBoundingClientRect();
    locked.classList.add('animated');

    // Boot scroll-reveal observer for new sections
    initScrollReveal();
    initAudioPlayers();

    // Smooth scroll into the letter section
    setTimeout(() => {
        document.getElementById('deepaLetterSection').scrollIntoView({ behavior: 'smooth' });
    }, 500);
}

function handleNo() {
    noClickCount++;

    const btnYes = document.getElementById('btnYes');
    const btnNo = document.getElementById('btnNo');
    const plead = document.getElementById('pleadMsg');

    // ---- Grow the Yes button ----
    const newFont = BASE_FONT + noClickCount * GROW_STEP;
    const newPadV = BASE_PAD_V + noClickCount * GROW_STEP * 0.75;
    const newPadH = BASE_PAD_H + noClickCount * GROW_STEP * 1.5;

    btnYes.style.fontSize = `${newFont}px`;
    btnYes.style.padding = `${newPadV}px ${newPadH}px`;
    btnYes.style.boxShadow = `0 ${8 + noClickCount * 5}px ${32 + noClickCount * 10}px rgba(232,201,122,${Math.min(0.35 + noClickCount * 0.08, 0.75)})`;

    // ---- Shrink & fade out No button gradually ----
    const shrink = Math.min(noClickCount, 4);
    btnNo.style.opacity = `${Math.max(1 - shrink * 0.18, 0.28)}`;
    btnNo.style.fontSize = `${Math.max(15 - shrink * 1.5, 9)}px`;
    btnNo.style.padding = `${Math.max(14 - shrink, 7)}px ${Math.max(32 - shrink * 3, 12)}px`;

    // ---- Nudge No button away ----
    nudgeNoButton(btnNo);

    // ---- Show pleading message after 3 clicks ----
    if (noClickCount >= 3) {
        plead.classList.add('visible');
    }
}

function nudgeNoButton(btn) {
    const maxNudge = Math.min(noClickCount * 12, 100);
    const dx = Math.max(-80, Math.min(80, (Math.random() - 0.5) * maxNudge * 2));
    const dy = Math.max(-40, Math.min(40, (Math.random() - 0.5) * maxNudge));

    btn.style.transition = 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease, font-size 0.4s ease, padding 0.4s ease';
    btn.style.transform = `translate(${dx}px, ${dy}px)`;
}

// ================================================
//  THEME TOGGLE LOGIC
// ================================================
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
        themeBtn.innerHTML = newTheme === 'light' ? '<span class="theme-icon">🌙</span>' : '<span class="theme-icon">☀️</span>';
    }
}

// Initialize theme on load
(function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
        // Wait for DOM to be ready for the button
        window.addEventListener('DOMContentLoaded', () => {
            const themeBtn = document.getElementById('themeToggleBtn');
            if (themeBtn) themeBtn.innerHTML = '<span class="theme-icon">🌙</span>';
        });
    }
})();

// ================================================
//  PREMIUM QUIZ LOGIC
// ================================================
const quizQuestions = [
    { question: "Who is always late to class?", options: ["Yamuna", "Naveena", "Priyanka", "Lavanya"], correctIndex: 2 },
    { question: "Who studies only before exams?", options: ["Varishma", "Sharmiya", "Dhana Lakshmi", "Wholeclass"], correctIndex: 3 },
    { question: "Who has the most doubts?", options: ["Krishnika", "Sandhiya (1st)", "Neeraja", "Siva Sankari"], correctIndex: 0 },
    { question: "Who gets caught talking every time?", options: ["Naveena & Jeffrina ", "Swathi L & Sandhiya (2nd )", "Priya dharshini M", "Both A and B"], correctIndex: 3 },
    { question: "Who laughs at everything?", options: ["Varishma", "Sadha", "No One ", "Bargath Nisha"], correctIndex: 0 },
    { question: "Who respects you the most?", options: ["Everyone ❤️", "Only toppers", "Only front bench", "No one"], correctIndex: 0 },
    { question: "Who is the best teacher?", options: ["You", "You ", "You ", "Obviously You "], correctIndex: [0, 1, 2, 3] }
];

let currentQIndex = 0;
let quizScore = 0;
let optionSelected = false;

function loadQuiz() {
    if (currentQIndex > quizQuestions.length - 1) return;
    const q = quizQuestions[currentQIndex];
    document.getElementById('quizProgress').innerText = `Question ${currentQIndex + 1}/${quizQuestions.length}`;
    document.getElementById('quizScoreDisplay').innerText = `Score: ${quizScore}`;

    document.getElementById('quizQuestionText').innerText = q.question;

    const optionsContainer = document.getElementById('quizOptionsContainer');
    optionsContainer.innerHTML = '';

    q.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option-btn';
        btn.innerText = opt;
        btn.onclick = () => selectQuizOption(index, btn);
        optionsContainer.appendChild(btn);
    });

    document.getElementById('quizNextBtn').classList.add('hidden');
    optionSelected = false;

    const quizBody = document.getElementById('quizBody');
    quizBody.classList.remove('fade-out');
}

function selectQuizOption(selectedIndex, btnElement) {
    if (optionSelected) return;
    optionSelected = true;

    const q = quizQuestions[currentQIndex];
    // Support either a single correct index or an array of correct indices
    const isCorrect = Array.isArray(q.correctIndex) 
        ? q.correctIndex.includes(selectedIndex) 
        : selectedIndex === q.correctIndex;

    if (isCorrect) {
        btnElement.classList.add('correct');
        quizScore++;
        document.getElementById('quizScoreDisplay').innerText = `Score: ${quizScore}`;
    } else {
        btnElement.classList.add('incorrect');
        // highlight correct one(s)
        const buttons = document.getElementById('quizOptionsContainer').children;
        if (Array.isArray(q.correctIndex)) {
            q.correctIndex.forEach(idx => {
                if (buttons[idx]) buttons[idx].classList.add('correct');
            });
        } else {
            if (buttons[q.correctIndex]) buttons[q.correctIndex].classList.add('correct');
        }
    }

    // disable all other buttons
    const allBtns = document.getElementById('quizOptionsContainer').children;
    for (let i = 0; i < allBtns.length; i++) {
        const isThisCorrect = Array.isArray(q.correctIndex) 
            ? q.correctIndex.includes(i) 
            : i === q.correctIndex;
            
        if (i !== selectedIndex && !isThisCorrect) {
            allBtns[i].classList.add('dimmed');
        }
    }

    document.getElementById('quizNextBtn').classList.remove('hidden');
}

function nextQuestion() {
    const quizBody = document.getElementById('quizBody');
    quizBody.classList.add('fade-out');

    setTimeout(() => {
        currentQIndex++;
        if (currentQIndex < quizQuestions.length) {
            loadQuiz();
        } else {
            showQuizResults();
        }
    }, 400); // Wait for transition
}

function showQuizResults() {
    document.getElementById('quizBody').classList.add('hidden');
    document.getElementById('quizNextBtn').classList.add('hidden');
    document.querySelector('.quiz-header').classList.add('hidden');

    const resultContainer = document.getElementById('quizResultContainer');
    resultContainer.classList.remove('hidden');

    document.getElementById('quizFinalScore').innerText = `${quizScore} / ${quizQuestions.length}`;

    let msg = "";
    if (quizScore <= 2) msg = "Even the best teachers can’t know everything about their students 😄💛";
    else if (quizScore <= 4) msg = "Well played Mam… but there’s still more to discover about us 💛✨";
    else if (quizScore <= 6) msg = "Impressive Mam! You really understand your students well 😎💫";
    else msg = "No surprise Mam… you know us better than we know ourselves 💛👑";

    document.getElementById('quizResultMessage').innerText = msg;

    if (quizScore === quizQuestions.length) {
        triggerConfettiCSS();
    }
}

function triggerConfettiCSS() {
    const scoreEl = document.getElementById('quizFinalScore');
    scoreEl.classList.add('celebration-glow');
}

window.addEventListener('DOMContentLoaded', () => {
    loadQuiz();
});

/* ================================================
   ULTIMATE EXTRA FEATURES LOGIC
   ================================================ */

// 1. 3D CSS ENVELOPE
function openEnvelope() {
    const wrap = document.getElementById('envelopeWrapper');
    if (wrap && !wrap.classList.contains('open')) {
        wrap.classList.add('open');
    }
}

// 2. AWARDS CONFETTI
function popAwardConfetti(card) {
    for (let i = 0; i < 15; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'award-confetti';

        const angle = Math.random() * Math.PI * 2;
        const velocity = 60 + Math.random() * 60;
        const tx = Math.cos(angle) * velocity + 'px';
        const ty = Math.sin(angle) * velocity + 'px';

        confetti.style.setProperty('--tx', tx);
        confetti.style.setProperty('--ty', ty);

        const colors = ['#e8c97a', '#ff9a9e', '#9b6dff'];
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];

        confetti.style.left = '50%';
        confetti.style.top = '50%';

        card.appendChild(confetti);

        setTimeout(() => confetti.remove(), 1000);
    }
}

// 3. LIVE REACTION HEARTS
function spawnReactionHeart() {
    const heart = document.createElement('div');
    heart.className = 'reaction-heart';

    // Choose random heart/sparkle emoji
    const emojis = ['❤️', '✨', '💛', '💖', '🥰', '💫'];
    heart.innerText = emojis[Math.floor(Math.random() * emojis.length)];

    document.body.appendChild(heart);

    setTimeout(() => {
        heart.remove();
    }, 3000);
}

// ================================================
//  4. POLAROID CAROUSEL — DRAG TO SPIN
// ================================================
(function initCarouselDrag() {
    window.addEventListener('DOMContentLoaded', () => {
        const carousel = document.getElementById('mainCarousel');
        if (!carousel) return;

        let isDragging = false;
        let startX = 0;
        let currentAngle = 0;
        let animFrameId = null;

        // Pause CSS animation and take over with JS rotation
        function pauseAnim() {
            const computed = getComputedStyle(carousel).transform;
            // Extract current rotation from matrix to preserve position
            if (computed && computed !== 'none') {
                const matrix = new DOMMatrix(computed);
                // atan2 gives the approx Y rotation as a rough continuity anchor
                currentAngle = Math.atan2(matrix.m13, matrix.m33) * (180 / Math.PI);
            }
            carousel.style.animation = 'none';
            carousel.style.transform = `rotateY(${currentAngle}deg)`;
        }

        function resumeAnim() {
            carousel.style.animation = '';
            carousel.style.transform = '';
        }

        carousel.closest('.carousel-container')?.addEventListener('mousedown', (e) => {
            pauseAnim();
            isDragging = true;
            startX = e.clientX;
            e.preventDefault();
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const delta = e.clientX - startX;
            startX = e.clientX;
            currentAngle += delta * 0.4;
            carousel.style.transform = `rotateY(${currentAngle}deg)`;
        });

        window.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            // Resume auto-spin after 2s of inactivity
            clearTimeout(animFrameId);
            animFrameId = setTimeout(resumeAnim, 2000);
        });

        // Touch support
        carousel.closest('.carousel-container')?.addEventListener('touchstart', (e) => {
            pauseAnim();
            isDragging = true;
            startX = e.touches[0].clientX;
        }, { passive: true });

        window.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            const delta = e.touches[0].clientX - startX;
            startX = e.touches[0].clientX;
            currentAngle += delta * 0.4;
            carousel.style.transform = `rotateY(${currentAngle}deg)`;
        }, { passive: true });

        window.addEventListener('touchend', () => {
            if (!isDragging) return;
            isDragging = false;
            clearTimeout(animFrameId);
            animFrameId = setTimeout(resumeAnim, 2000);
        });
    });
})();

// ================================================
//  RESPONSIVE NAVBAR LOGIC
// ================================================
function toggleMenu() {
    const navLinks = document.getElementById('navLinks');
    const hamburger = document.getElementById('hamburger');
    navLinks.classList.toggle('active');
    hamburger.classList.toggle('active');
}

function closeMenu() {
    const navLinks = document.getElementById('navLinks');
    const hamburger = document.getElementById('hamburger');
    if(navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
        hamburger.classList.remove('active');
    }
}
