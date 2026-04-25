// CryptoVault - Main Animations
// Handles particles, cursor glow, scroll animations, and counter animations

(function() {
    'use strict';

    // ========== PARTICLES ==========
    function createParticles() {
        const container = document.getElementById('particles');
        if (!container) return;

        const particleCount = 30;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
            particle.style.animationDelay = (Math.random() * 10) + 's';
            particle.style.opacity = Math.random() * 0.5 + 0.2;
            const size = Math.random() * 3 + 1;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            container.appendChild(particle);
        }
    }

    // ========== CURSOR GLOW ==========
    function initCursorGlow() {
        const glow = document.querySelector('.cursor-glow');
        if (!glow || window.matchMedia('(pointer: coarse)').matches) {
            if (glow) glow.style.display = 'none';
            return;
        }

        let mouseX = 0, mouseY = 0;
        let currentX = 0, currentY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        function updateGlow() {
            currentX += (mouseX - currentX) * 0.1;
            currentY += (mouseY - currentY) * 0.1;
            glow.style.left = currentX + 'px';
            glow.style.top = currentY + 'px';
            requestAnimationFrame(updateGlow);
        }
        requestAnimationFrame(updateGlow);
    }

    // ========== COUNTER ANIMATION ==========
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number[data-count]');
        counters.forEach(counter => {
            const target = parseInt(counter.dataset.count);
            const duration = 2000;
            const start = performance.now();

            function update(currentTime) {
                const elapsed = currentTime - start;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = Math.floor(eased * target);
                counter.textContent = current.toLocaleString();

                if (progress < 1) {
                    requestAnimationFrame(update);
                }
            }
            requestAnimationFrame(update);
        });
    }

    // ========== SCROLL ANIMATIONS ==========
    function initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.algo-card, .category-card, .feature-item, .timeline-item').forEach(el => {
            el.classList.add('fade-in-scroll');
            observer.observe(el);
        });
    }

    // ========== ALGORITHM CARD HOVER GLOW ==========
    function initCardGlow() {
        document.querySelectorAll('.algo-card').forEach(card => {
            const color = card.dataset.color;
            if (color) {
                card.style.setProperty('--card-glow-color', color + '20');
                const icon = card.querySelector('.card-icon');
                if (icon) icon.style.setProperty('--card-color', color);
            }
        });
    }

    // ========== SMOOTH SCROLL FOR ANCHORS ==========
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (href === '#') return;
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }

    // ========== NAVBAR SCROLL EFFECT ==========
    function initNavbarScroll() {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;

        let lastScroll = 0;
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            if (currentScroll > 50) {
                navbar.style.background = 'rgba(10, 10, 15, 0.95)';
                navbar.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.3)';
            } else {
                navbar.style.background = 'rgba(10, 10, 15, 0.8)';
                navbar.style.boxShadow = 'none';
            }
            lastScroll = currentScroll;
        });
    }

    // ========== CATEGORY CARD HOVER ==========
    function initCategoryCards() {
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.borderColor = 'var(--accent-cyan)';
            });
            card.addEventListener('mouseleave', function() {
                this.style.borderColor = '';
            });
        });
    }

    // ========== INITIALIZE ==========
    document.addEventListener('DOMContentLoaded', () => {
        createParticles();
        initCursorGlow();
        animateCounters();
        initScrollAnimations();
        initCardGlow();
        initSmoothScroll();
        initNavbarScroll();
        initCategoryCards();
    });
})();
