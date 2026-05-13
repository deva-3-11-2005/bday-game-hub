document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('scoreValue');
    const comboEl = document.getElementById('comboText');
    const winOverlay = document.getElementById('winOverlay');
    const continueBtn = document.getElementById('continueBtn');
    const exitBtn = document.getElementById('exitBtn');

    // Game Config
    let score = 0;
    let combo = 0;
    let isGameOver = false;
    let basket = { x: 0, y: 0, w: 100, h: 20 };
    let objects = [];
    let particles = [];
    const WIN_SCORE = 10;

    // Resize
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        basket.y = canvas.height - 80;
        basket.x = canvas.width / 2 - basket.w / 2;
    }
    window.addEventListener('resize', resize);
    resize();

    // Controls
    let mouseX = canvas.width / 2;
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
    });
    window.addEventListener('touchmove', (e) => {
        mouseX = e.touches[0].clientX;
    });

    // Keyboard Controls
    let keys = {};
    window.addEventListener('keydown', (e) => { keys[e.key] = true; });
    window.addEventListener('keyup', (e) => { keys[e.key] = false; });
    const KEY_SPEED = 15; // Smooth speed per frame

    // Object Classes
    const TYPES = {
        GOOD: ['💝', '⭐', '📸', '✨', '🍭'],
        BAD: ['💔', '☁️', '😢', '🌩️']
    };

    class GameObject {
        constructor() {
            this.init();
        }
        init() {
            this.type = Math.random() > 0.3 ? 'GOOD' : 'BAD';
            this.icon = TYPES[this.type][Math.floor(Math.random() * TYPES[this.type].length)];
            this.x = Math.random() * (canvas.width - 40) + 20;
            this.y = -50;
            this.speed = Math.random() * 3 + 2 + (score / 20);
            this.size = 30;
        }
        update() {
            this.y += this.speed;
            
            // Collision
            if (this.y + this.size > basket.y && 
                this.x + this.size > basket.x && 
                this.x < basket.x + basket.w &&
                this.y < basket.y + basket.h) {
                this.collect();
            }

            if (this.y > canvas.height) {
                this.init();
            }
        }
        collect() {
            if (this.type === 'GOOD') {
                score += 1;
                combo += 1;
                createParticles(this.x, this.y, '#d4af37');
                showFloatingText(`+1`, this.x, this.y);
                document.getElementById('collectSound').play().catch(() => {});
            } else {
                score = Math.max(0, score - 5);
                combo = 0;
                createParticles(this.x, this.y, '#ff0000');
                showFloatingText(`-5`, this.x, this.y, true);
                document.getElementById('hitSound').play().catch(() => {});
            }
            
            scoreEl.innerText = score.toString().padStart(2, '0');
            updateCombo();
            this.init();

            if (score >= WIN_SCORE && !isGameOver) {
                winGame();
            }
        }
        draw() {
            ctx.font = `${this.size}px Arial`;
            ctx.fillText(this.icon, this.x, this.y);
        }
    }

    // Initialize Game Objects
    for (let i = 0; i < 6; i++) {
        setTimeout(() => {
            objects.push(new GameObject());
        }, i * 1000);
    }

    function updateCombo() {
        if (combo > 5) {
            comboEl.innerText = `${combo}x COMBO!`;
            gsap.fromTo(comboEl, { scale: 1.5, opacity: 1 }, { scale: 1, duration: 0.5 });
        } else {
            comboEl.innerText = '';
        }
    }

    function createParticles(x, y, color) {
        for (let i = 0; i < 10; i++) {
            particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 1,
                color
            });
        }
    }

    function showFloatingText(text, x, y, isBad = false) {
        const el = document.createElement('div');
        el.className = 'floating-score';
        if (isBad) el.style.color = '#ff0000';
        el.innerText = text;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        document.body.appendChild(el);
        
        gsap.to(el, {
            y: y - 100,
            opacity: 0,
            duration: 1,
            onComplete: () => el.remove()
        });
    }

    function winGame() {
        isGameOver = true;
        const quotes = [
            "You are my favorite memory, the one I keep catching over and over.",
            "Every moment with you is a fragment of a beautiful dream.",
            "In the garden of my life, you are the most beautiful flower.",
            "You make every second feel like a lifetime of happiness.",
            "In every heartbeat, I find a memory of us."
        ];
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        const quoteEl = document.querySelector('.emotional-quote');
        if (quoteEl) quoteEl.innerText = `"${randomQuote}"`;

        winOverlay.classList.remove('hidden');
        gsap.from('.overlay-content', { scale: 0.8, opacity: 0, duration: 1, ease: "back.out" });
    }

    // Game Loop
    function loop() {
        if (isGameOver) return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Update Position from Keyboard
        if (keys['ArrowLeft']) mouseX = Math.max(basket.w / 2, mouseX - KEY_SPEED);
        if (keys['ArrowRight']) mouseX = Math.min(canvas.width - basket.w / 2, mouseX + KEY_SPEED);

        // Draw Basket
        basket.x += (mouseX - basket.w/2 - basket.x) * 0.2;
        ctx.fillStyle = 'rgba(212, 175, 55, 0.3)';
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(basket.x, basket.y, basket.w, basket.h, 10);
        ctx.fill();
        ctx.stroke();
        
        // Glow effect
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#d4af37';
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Update & Draw Objects
        objects.forEach(obj => {
            obj.update();
            obj.draw();
        });

        // Particles
        particles.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.02;
            if (p.life <= 0) particles.splice(i, 1);
            
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, 4, 4);
        });
        ctx.globalAlpha = 1;

        requestAnimationFrame(loop);
    }

    loop();

    // Buttons
    continueBtn.addEventListener('click', () => {
        window.location.href = 'game.html?win=catch-memories';
    });

    exitBtn.addEventListener('click', () => {
        window.location.href = 'game.html';
    });
});
