document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial State Check
    const defaultState = {
        fragments: 0,
        completedGames: [],
        unlockedGames: ['catch-memories', 'universes', 'rhythm', 'maze']
    };

    let state = JSON.parse(localStorage.getItem('birthdayGameState')) || defaultState;
    
    // Ensure all games are unlocked as requested
    const allGames = ['catch-memories', 'universes', 'rhythm', 'maze'];
    allGames.forEach(game => {
        if (!state.unlockedGames.includes(game)) {
            state.unlockedGames.push(game);
        }
    });

    function saveState() {
        localStorage.setItem('birthdayGameState', JSON.stringify(state));
    }

    // 2. Update UI based on State
    function updateUI() {
        // Overall Progress
        const progressFill = document.getElementById('overallProgress');
        const progressText = document.getElementById('progressText');
        const progressPercent = (state.fragments / 4) * 100;
        
        progressFill.style.width = `${progressPercent}%`;
        progressText.innerText = `${state.fragments}/4 Fragments Unlocked`;

        // Card States
        const cards = document.querySelectorAll('.game-card');
        cards.forEach(card => {
            const gameId = card.getAttribute('data-game');
            
            // Handle Completion
            if (state.completedGames.includes(gameId)) {
                card.classList.add('completed');
                card.classList.remove('locked');
            } else if (state.unlockedGames.includes(gameId)) {
                card.classList.remove('locked');
                const lockStatus = card.querySelector('.lock-status');
                if (lockStatus) {
                    lockStatus.innerHTML = '<span class="status-icon">🔓</span><span class="status-text">Available</span>';
                }
            } else {
                card.classList.add('locked');
            }
        });
    }

    updateUI();

    // 3. Galaxy Background Animation
    const canvas = document.getElementById('galaxyCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let stars = [];

        function initGalaxy() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            stars = [];
            for (let i = 0; i < 200; i++) {
                stars.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    size: Math.random() * 2,
                    speed: Math.random() * 0.5 + 0.1,
                    opacity: Math.random(),
                    hue: Math.random() * 60 + 200 // Blueish/Pinkish
                });
            }
        }

        function animateGalaxy() {
            ctx.fillStyle = '#050508';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            stars.forEach(s => {
                s.y -= s.speed;
                if (s.y < 0) s.y = canvas.height;
                
                ctx.fillStyle = `hsla(${s.hue}, 70%, 70%, ${s.opacity})`;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
                ctx.fill();
            });
            requestAnimationFrame(animateGalaxy);
        }

        initGalaxy();
        animateGalaxy();
        window.addEventListener('resize', initGalaxy);
    }

    // 4. Navigation & Transitions
    const cards = document.querySelectorAll('.game-card');
    const overlay = document.querySelector('.page-transition-overlay');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            const gameId = card.getAttribute('data-game');
            
            // If locked, show a simple "shake" or feedback
            if (card.classList.contains('locked')) {
                gsap.fromTo(card, { x: -5 }, { x: 5, duration: 0.1, repeat: 5, yoyo: true });
                return;
            }

            // If completed, maybe allow replaying or just return
            if (card.classList.contains('completed')) {
                // For now, allow replaying
            }

            // Fade out and transition
            if (overlay) {
                overlay.style.pointerEvents = 'auto'; // Block further clicks
                gsap.to(overlay, {
                    opacity: 1,
                    duration: 0.8,
                    onComplete: () => {
                        window.location.href = `${gameId}.html`;
                    }
                });
            } else {
                // Fallback if overlay is missing
                window.location.href = `${gameId}.html`;
            }
        });
    });

    // Handle incoming win from mini-games
    const urlParams = new URLSearchParams(window.location.search);
    const winGameId = urlParams.get('win');
    
    if (winGameId) {
        if (!state.completedGames.includes(winGameId)) {
            state.completedGames.push(winGameId);
            state.fragments += 1;
            
            // Unlock sequence
            const sequence = ['catch-memories', 'universes', 'rhythm', 'maze'];
            const currentIndex = sequence.indexOf(winGameId);
            if (currentIndex !== -1 && currentIndex < sequence.length - 1) {
                const nextGame = sequence[currentIndex + 1];
                if (!state.unlockedGames.includes(nextGame)) {
                    state.unlockedGames.push(nextGame);
                }
            }
            
            saveState();
            updateUI();
            
            // If all 4 fragments collected, trigger portal reveal
            if (state.fragments >= 4) {
                setTimeout(triggerFinalReveal, 2000);
            }
        }
    }

    function triggerFinalReveal() {
        gsap.to('.hub-container', { opacity: 0, duration: 1 });
        overlay.style.display = 'block';
        gsap.to(overlay, {
            opacity: 1,
            backgroundColor: '#fff',
            duration: 2,
            onComplete: () => {
                window.location.href = 'final.html';
            }
        });
    }
});
