document.addEventListener('DOMContentLoaded', () => {
    const notesLane = document.getElementById('notesLane');
    const hitZone = document.getElementById('hitZone');
    const scoreEl = document.getElementById('scoreValue');
    const comboEl = document.getElementById('comboText');
    const winOverlay = document.getElementById('winOverlay');
    const track = document.getElementById('rhythmTrack');
    const visualizer = document.getElementById('visualizerCanvas');
    const pulseEffect = document.getElementById('pulseEffect');
    const startHint = document.getElementById('startHint');
    const ctx = visualizer.getContext('2d');

    let score = 0;
    let combo = 0;
    let isPlaying = false;
    let notes = [];
    let nextNoteTime = 0;
    const WIN_SCORE = 500; // Lowered for better experience
    const NOTE_SPEED = 6;
    const HIT_X = 150; // Aligned with CSS

    // Start Game
    function startGame() {
        if (!isPlaying) {
            isPlaying = true;
            gsap.to(startHint, { opacity: 0, duration: 0.5, onComplete: () => startHint.remove() });
            track.play().catch(() => {});
            gameLoop();
        }
    }

    document.addEventListener('click', startGame, { once: true });
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space') startGame();
    }, { once: true });

    function createNote() {
        const note = document.createElement('div');
        const isGold = Math.random() > 0.9;
        note.className = 'note' + (isGold ? ' gold' : '');
        note.style.left = `${window.innerWidth}px`;
        notesLane.appendChild(note);
        
        notes.push({
            el: note,
            x: window.innerWidth,
            hit: false,
            isGold: isGold
        });
    }

    function gameLoop() {
        if (!isPlaying) return;

        // Spawn notes with rhythmic variance
        if (Date.now() > nextNoteTime) {
            createNote();
            // Faster spawning as score increases
            const delay = Math.max(400, 1000 - (score / 10));
            nextNoteTime = Date.now() + delay;
        }

        // Update notes
        for (let i = notes.length - 1; i >= 0; i--) {
            const note = notes[i];
            note.x -= NOTE_SPEED;
            note.el.style.left = `${note.x}px`;

            // Missed note
            if (note.x < -100) {
                note.el.remove();
                notes.splice(i, 1);
                if (!note.hit) {
                    combo = 0;
                    updateUI();
                }
            }
        }

        drawVisualizer();
        requestAnimationFrame(gameLoop);
    }

    // Input Handling
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.code === 'KeyF' || e.code === 'KeyJ') {
            checkHit();
        }
    });
    
    hitZone.addEventListener('mousedown', (e) => {
        e.preventDefault();
        checkHit();
    });

    function checkHit() {
        hitZone.classList.add('active');
        setTimeout(() => hitZone.classList.remove('active'), 100);

        // Find closest un-hit note in range
        const targetNote = notes.find(n => !n.hit && Math.abs(n.x - HIT_X) < 80);
        
        if (targetNote) {
            targetNote.hit = true;
            const diff = Math.abs(targetNote.x - HIT_X);
            
            let feedback = "GOOD";
            let points = 50;
            
            if (diff < 20) {
                feedback = "PERFECT";
                points = 100;
            } else if (diff < 40) {
                feedback = "GREAT";
                points = 75;
            }

            if (targetNote.isGold) points *= 2;
            
            score += points;
            combo += 1;
            
            showFeedback(feedback, targetNote.x);
            triggerPulse();
            
            gsap.to(targetNote.el, { 
                scale: 2, 
                opacity: 0, 
                y: -50, 
                duration: 0.3, 
                onComplete: () => targetNote.el.remove() 
            });
            
            updateUI();
            
            if (score >= WIN_SCORE) {
                winGame();
            }
        } else {
            combo = 0;
            updateUI();
        }
    }

    function showFeedback(text, x) {
        const el = document.createElement('div');
        el.className = 'floating-feedback';
        el.innerText = text;
        el.style.left = `${HIT_X}px`;
        el.style.top = `50%`;
        el.style.transform = `translate(-50%, -100px)`;
        document.body.appendChild(el);
        
        gsap.to(el, {
            y: -150,
            opacity: 0,
            duration: 0.8,
            onComplete: () => el.remove()
        });
    }

    function triggerPulse() {
        gsap.fromTo(pulseEffect, { opacity: 0.8, scale: 0.8 }, { opacity: 0, scale: 1.2, duration: 0.5 });
    }

    function updateUI() {
        const syncRate = Math.min(100, Math.floor((score / WIN_SCORE) * 100));
        scoreEl.innerText = `${syncRate}%`;
        
        if (combo > 3) {
            comboEl.innerText = `${combo}x COMBO`;
            gsap.fromTo(comboEl, { scale: 1.3, color: '#fff' }, { scale: 1, color: 'var(--neon-pink)', duration: 0.2 });
        } else {
            comboEl.innerText = '';
        }
    }

    function winGame() {
        isPlaying = false;
        track.pause();

        const quotes = [
            "My heart beats only for you, in a rhythm only we can understand.",
            "In every heartbeat, I find a reason to love you more.",
            "Our hearts are perfectly synced, today and forever.",
            "You are the melody to my heartbeat's rhythm.",
            "If my heart had a voice, it would only say your name with every beat."
        ];
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        const quoteEl = document.querySelector('.emotional-quote');
        if (quoteEl) quoteEl.innerText = `"${randomQuote}"`;

        winOverlay.classList.remove('hidden');
        gsap.from('.overlay-content', { scale: 0.8, opacity: 0, duration: 1, ease: "back.out" });
    }

    function drawVisualizer() {
        visualizer.width = window.innerWidth;
        ctx.clearRect(0, 0, visualizer.width, visualizer.height);
        
        // Background ECG line
        ctx.strokeStyle = 'rgba(255, 0, 234, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, visualizer.height / 2);
        ctx.lineTo(visualizer.width, visualizer.height / 2);
        ctx.stroke();

        // Animated ECG pulse
        ctx.strokeStyle = 'var(--neon-pink)';
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        
        const time = Date.now() * 0.005;
        const centerY = visualizer.height / 2;
        
        for (let x = 0; x < visualizer.width; x += 5) {
            let y = centerY;
            
            // Generate periodic heartbeats
            const beatFreq = 2.0; // Pulse every 2 seconds
            const pos = (x / visualizer.width + time * beatFreq) % 1;
            
            if (pos < 0.1) {
                // The P-Q-R-S-T complex
                if (pos < 0.02) y -= 10; // P wave
                else if (pos < 0.04) y += 5; // PR interval
                else if (pos < 0.05) y -= 60; // R peak
                else if (pos < 0.07) y += 30; // S wave
                else if (pos < 0.1) y -= 15; // T wave
            }

            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        
        ctx.stroke();
        
        // Add glow to the line
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'var(--neon-pink)';
        ctx.stroke();
        ctx.shadowBlur = 0;
    }
    
    // Resize handler
    window.addEventListener('resize', () => {
        visualizer.width = window.innerWidth;
    });

    // Buttons
    document.getElementById('continueBtn').addEventListener('click', () => {
        window.location.href = 'game.html?win=rhythm';
    });
    document.getElementById('exitBtn').addEventListener('click', () => {
        window.location.href = 'game.html';
    });
});
