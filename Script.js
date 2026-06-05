/**
 * MOTEL BARBER — IMMERSIVE EXPERIENCE SCRIPT
 * Scroll-driven transitions, parallax, glass header, scroll-reveal.
 */

document.addEventListener('DOMContentLoaded', () => {
    console.log('Motel Barber — Script Loaded.');

    // ─────────────────────────────────────────
    // 1. GLASS HEADER ON SCROLL
    // ─────────────────────────────────────────
    const header = document.querySelector('.main-header');

    const updateHeader = () => {
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 60);
        }
    };

    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();

    // ─────────────────────────────────────────
    // 2. SCROLL REVEAL (IntersectionObserver)
    // ─────────────────────────────────────────
    const revealEls = document.querySelectorAll('.reveal');

    if (revealEls.length > 0) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });

        revealEls.forEach(el => revealObserver.observe(el));
    }

    // ─────────────────────────────────────────
    // 3. FLOATING IMAGES PARALLAX
    // ─────────────────────────────────────────
    const floatingImages = document.querySelectorAll('.floating-img');

    const updateParallax = () => {
        const scrollY = window.scrollY;

        floatingImages.forEach(img => {
            const speed = parseFloat(img.getAttribute('data-speed')) || 0;
            if (window.innerWidth > 900) {
                img.style.transform = `translateY(${scrollY * speed}px)`;
            } else {
                img.style.transform = 'none';
            }
        });

        // ── Hero section parallax ──
        if (scrollY < window.innerHeight) {
            const heroLogo  = document.querySelector('.hero-logo-container');
            const heroTitle = document.querySelector('.hero-title');
            const heroBg    = document.querySelector('.hero-bg');

            if (heroLogo)  heroLogo.style.transform  = `translateY(${scrollY * 0.18}px)`;
            if (heroTitle) heroTitle.style.transform  = `translateY(${scrollY * 0.12}px)`;
            if (heroBg)    heroBg.style.transform     = `scale(1.2) translateY(${scrollY * 0.08}px)`;
        }
    };

    window.addEventListener('scroll', updateParallax, { passive: true });
    window.addEventListener('resize', updateParallax, { passive: true });
    updateParallax();

    // ─────────────────────────────────────────
    // 4. IMMERSIVE VIDEO CARD (index.html only)
    // ─────────────────────────────────────────
    const visuelsSection  = document.getElementById('visuels');
    const bgVideo         = document.querySelector('.video-bg-blur');
    const fgVideo         = document.querySelector('.video-fg');
    const videoContainer  = document.querySelector('.video-bg-container');

    if (visuelsSection && bgVideo && fgVideo && videoContainer) {
        bgVideo.muted = true;
        fgVideo.muted = true;
        fgVideo.volume = 0;

        const forcePlay = () => {
            if (bgVideo.paused) bgVideo.play().catch(e => console.log('BG play deferred:', e));
            if (fgVideo.paused) fgVideo.play().catch(e => console.log('FG play deferred:', e));
        };
        forcePlay();

        let hasInteracted = false;
        const enableAudio = () => {
            if (hasInteracted) return;
            hasInteracted = true;
            fgVideo.muted = false;
            forcePlay();
            window.removeEventListener('click',      enableAudio);
            window.removeEventListener('touchstart', enableAudio);
            updateVideoScroll();
        };

        window.addEventListener('click',      enableAudio);
        window.addEventListener('touchstart', enableAudio, { passive: true });

        // Keep videos in sync
        setInterval(() => {
            if (!bgVideo.paused && !fgVideo.paused) {
                if (Math.abs(bgVideo.currentTime - fgVideo.currentTime) > 0.3) {
                    bgVideo.currentTime = fgVideo.currentTime;
                }
            }
        }, 1000);

        // Play/pause based on visibility
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) forcePlay();
            });
        }, { threshold: 0.05 });
        sectionObserver.observe(visuelsSection);

        // Scroll-driven opacity + scale
        const updateVideoScroll = () => {
            const rect         = visuelsSection.getBoundingClientRect();
            const vh           = window.innerHeight;

            let enterRatio = 1 - (rect.top / vh);
            enterRatio = Math.max(0, Math.min(1, enterRatio));

            let exitRatio = 1 + (rect.top / rect.height);
            exitRatio = Math.max(0, Math.min(1, exitRatio));

            const activeRatio  = Math.min(enterRatio, exitRatio);
            const smoothRatio  = Math.pow(activeRatio, 1.5);

            videoContainer.style.opacity = smoothRatio;

            if (!fgVideo.muted) fgVideo.volume = smoothRatio;

            const scale       = 0.92 + smoothRatio * 0.08;
            const cardSlide   = (1 - activeRatio) * 55;
            videoContainer.style.transform = `translate(-50%, calc(-50% + ${cardSlide}px)) scale(${scale})`;

            const bgSlide = (activeRatio - 1) * 25;
            bgVideo.style.transform = `scale(1.15) translateY(${bgSlide}px)`;
        };

        window.addEventListener('scroll', updateVideoScroll, { passive: true });
        window.addEventListener('resize', updateVideoScroll, { passive: true });
        updateVideoScroll();
    }
});
