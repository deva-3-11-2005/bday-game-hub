window.addEventListener('DOMContentLoaded', () => {
    // 1. Loader Logic
    const loader = document.querySelector('.loader-overlay');
    window.onload = () => {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => loader.remove(), 1000);
            startIntroAnimation();
        }, 500);
    };

    // 2. GSAP Intro Animation
    function startIntroAnimation() {
        const tl = gsap.timeline();
        
        tl.to('.cinematic-text .line', {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 1.5,
            stagger: 0.8,
            ease: "power3.out"
        })
        .to('.button-container', {
            opacity: 1,
            scale: 1,
            duration: 1,
            ease: "back.out(1.7)"
        }, "-=0.5");
    }

    // 3. Particle Background (Canvas)
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            this.init();
        }
        init() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.color = `rgba(212, 175, 55, ${Math.random() * 0.3 + 0.1})`;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            if (this.x > canvas.width) this.x = 0;
            if (this.x < 0) this.x = canvas.width;
            if (this.y > canvas.height) this.y = 0;
            if (this.y < 0) this.y = canvas.height;
        }
        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        const particleCount = Math.floor((canvas.width * canvas.height) / 15000);
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // 4. Mouse Glow handled by global.js


    // 5. Audio Control Logic
    const musicToggle = document.getElementById('musicToggle');
    const bgMusic = document.getElementById('bgMusic');
    const heartbeat = document.getElementById('heartbeat');
    const musicOnIcon = document.getElementById('musicOn');
    const musicOffIcon = document.getElementById('musicOff');
    let isMusicPlaying = false;

    musicToggle.addEventListener('click', () => {
        if (!isMusicPlaying) {
            bgMusic.play().catch(e => console.log("Autoplay prevented"));
            heartbeat.play().catch(e => console.log("Autoplay prevented"));
            musicOnIcon.classList.add('hidden');
            musicOffIcon.classList.remove('hidden');
        } else {
            bgMusic.pause();
            heartbeat.pause();
            musicOnIcon.classList.remove('hidden');
            musicOffIcon.classList.add('hidden');
        }
        isMusicPlaying = !isMusicPlaying;
    });

    // 6. Portal/Glitch Transition
    const startBtn = document.getElementById('startBtn');
    const portalOverlay = document.getElementById('portalOverlay');

    startBtn.addEventListener('click', () => {
        portalOverlay.style.display = 'block';
        
        // Glitch Animation Sequence
        const tl = gsap.timeline();
        
        tl.fromTo(portalOverlay, { opacity: 0 }, { opacity: 1, duration: 0.5 })
        .to('.glitch-layer', {
            x: () => (Math.random() - 0.5) * 100,
            y: () => (Math.random() - 0.5) * 100,
            scale: () => 1 + Math.random(),
            opacity: () => Math.random(),
            duration: 0.1,
            repeat: 10,
            ease: "none"
        })
        .to(portalOverlay, {
            backgroundColor: '#fff',
            duration: 0.3,
            onComplete: () => {
                // Redirect to the game page
                window.location.href = 'game.html'; 
            }
        });

        // Speed up music/heartbeat for intensity
        bgMusic.playbackRate = 1.5;
        heartbeat.playbackRate = 2.0;
    });
});
