document.addEventListener('DOMContentLoaded', () => {
    const mergerScene = document.getElementById('mergerScene');
    const revealContent = document.getElementById('revealContent');
    const music = document.getElementById('climaxMusic');
    const fragments = document.querySelectorAll('.fragment');
    const portalCore = document.querySelector('.portal-core');

    // 1. Firefly Canvas
    const canvas = document.getElementById('fireflyCanvas');
    const ctx = canvas.getContext('2d');
    let fireflies = [];

    function initFireflies() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        fireflies = [];
        for (let i = 0; i < 50; i++) {
            fireflies.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                s: Math.random() * 2,
                vx: (Math.random() - 0.5) * 1,
                vy: (Math.random() - 0.5) * 1,
                a: Math.random()
            });
        }
    }

    function drawFireflies() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        fireflies.forEach(f => {
            f.x += f.vx;
            f.y += f.vy;
            f.a += 0.02;
            if (f.x < 0 || f.x > canvas.width) f.vx *= -1;
            if (f.y < 0 || f.y > canvas.height) f.vy *= -1;
            
            ctx.fillStyle = `rgba(212, 175, 55, ${Math.abs(Math.sin(f.a))})`;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.s, 0, Math.PI * 2);
            ctx.fill();
        });
        requestAnimationFrame(drawFireflies);
    }

    initFireflies();
    drawFireflies();

    // 2. Fragment Merger Animation
    function startMerger() {
        const tl = gsap.timeline();
        
        // Scatter fragments
        fragments.forEach((f, i) => {
            const angle = (i / 4) * Math.PI * 2;
            gsap.set(f, {
                x: Math.cos(angle) * 300,
                y: Math.sin(angle) * 300,
                opacity: 0
            });
        });

        tl.to(fragments, { opacity: 1, duration: 1, stagger: 0.3 })
          .to(fragments, {
              x: 0,
              y: 0,
              duration: 2,
              ease: "power4.inOut",
              rotate: 360,
              stagger: 0.1
          })
          .to(portalCore, { opacity: 1, scale: 200, duration: 1.5, ease: "power2.in" })
          .to(mergerScene, { opacity: 0, duration: 1, onComplete: showFinale });
    }

    function showFinale() {
        mergerScene.style.display = 'none';
        revealContent.classList.remove('hidden');
        music.play().catch(() => {});
        
        const tl = gsap.timeline();
        tl.from('.elegant-title', { opacity: 0, y: 50, duration: 1.5, ease: "power3.out" })
          .from('.sub-title', { opacity: 0, letterSpacing: '0px', duration: 1 }, "-=0.5")
          .to('.fade-text', { opacity: 1, y: 0, duration: 1, stagger: 1.5 }, "+=0.5")
          .from('.slideshow-container', { opacity: 0, scale: 0.9, duration: 2 }, "-=1")
          .from('.final-actions', { opacity: 0, duration: 1 });

        startSlideshow();
    }

    // 3. Slideshow Logic
    function startSlideshow() {
        const slides = document.querySelectorAll('.slide');
        let currentSlide = 0;
        setInterval(() => {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }, 5000);
    }

    // 4. Interactive Elements
    const voiceBtn = document.getElementById('voiceNoteBtn');
    const voiceNote = document.getElementById('voiceNote');
    voiceBtn.addEventListener('click', () => {
        if (voiceNote.paused) {
            voiceNote.play();
            voiceBtn.querySelector('span').innerText = 'Pause Voice Note';
        } else {
            voiceNote.pause();
            voiceBtn.querySelector('span').innerText = 'Play Voice Note';
        }
    });

    const giftBtn = document.getElementById('giftBtn');
    const giftOverlay = document.getElementById('giftOverlay');
    const closeGift = document.getElementById('closeGift');

    giftBtn.addEventListener('click', () => {
        giftOverlay.classList.remove('hidden');
        gsap.from('.gift-card', { scale: 0.5, opacity: 0, duration: 0.8, ease: "back.out" });
    });

    closeGift.addEventListener('click', () => {
        giftOverlay.classList.add('hidden');
    });

    // Start everything
    setTimeout(startMerger, 1000);
});
