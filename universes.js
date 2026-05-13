document.addEventListener('DOMContentLoaded', () => {
    const charContainer = document.getElementById('charContainer');
    const bgLayer = document.getElementById('bgLayer');
    const universeName = document.getElementById('currentUniverse');
    const levelCounter = document.getElementById('levelCounter');
    const winOverlay = document.getElementById('winOverlay');
    const hintText = document.getElementById('hintText');
    const exitBtn = document.getElementById('exitBtn');
    const continueBtn = document.getElementById('continueBtn');

    const UNIVERSES = [
        {
            name: 'Cyberpunk 2077',
            class: 'universe-cyberpunk',
            hint: 'Find the Rebel Soul',
            target: { char: '👩‍🎤', label: 'Neon Heart' },
            decoys: [
                { char: '🤖', label: 'Android' },
                { char: '🕵️‍♀️', label: 'Agent' },
                { char: '🦾', label: 'Cyborg' }
            ]
        },
        {
            name: 'Anime World',
            class: 'universe-anime',
            hint: 'Find the Magical Princess',
            target: { char: '👸', label: 'Soulmate' },
            decoys: [
                { char: '👧', label: 'Student' },
                { char: '🧑‍🎓', label: 'Scholar' },
                { char: '🥷', label: 'Shinobi' }
            ]
        },
        {
            name: 'Royal Kingdom',
            class: 'universe-royal',
            hint: 'Find the Eternal Queen',
            target: { char: '👑', label: 'Your Majesty' },
            decoys: [
                { char: '💂‍♀️', label: 'Guard' },
                { char: '🎭', label: 'Jester' },
                { char: '🏰', label: 'Knight' }
            ]
        },
        {
            name: 'Deep Galaxy',
            class: 'universe-galaxy',
            hint: 'Find the Star Traveler',
            target: { char: '👩‍🚀', label: 'My Universe' },
            decoys: [
                { char: '👽', label: 'Alien' },
                { char: '☄️', label: 'Comet' },
                { char: '🛰️', label: 'Probe' }
            ]
        }
    ];

    let currentLevel = 0;
    let isTransitioning = false;

    function initLevel() {
        if (currentLevel >= UNIVERSES.length) {
            winGame();
            return;
        }

        const universe = UNIVERSES[currentLevel];
        
        // Update UI
        universeName.innerText = universe.name;
        hintText.innerText = universe.hint;
        levelCounter.innerText = `Level ${currentLevel + 1} / ${UNIVERSES.length}`;
        bgLayer.className = `universe-background ${universe.class}`;

        // Clear and Generate Characters
        charContainer.innerHTML = '';
        const choices = [universe.target, ...universe.decoys].sort(() => Math.random() - 0.5);

        choices.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = 'char-card';
            card.innerHTML = `
                <div class="char-avatar">${item.char}</div>
                <div class="char-name">${item.label}</div>
            `;
            
            card.addEventListener('click', () => handleSelection(card, item === universe.target));
            charContainer.appendChild(card);
            
            gsap.from(card, {
                opacity: 0,
                y: 50,
                rotateY: 90,
                duration: 0.8,
                delay: index * 0.1 + 0.2,
                ease: "back.out(1.7)"
            });
        });
        
        isTransitioning = false;
    }

    function handleSelection(card, isCorrect) {
        if (isTransitioning) return;

        if (isCorrect) {
            isTransitioning = true;
            card.classList.add('correct');
            document.getElementById('successSound').play().catch(() => {});
            
            // Celebration effect
            gsap.to(card, {
                scale: 1.2,
                duration: 0.5,
                yoyo: true,
                repeat: 1,
                onComplete: () => {
                    currentLevel++;
                    gsap.to(charContainer, {
                        opacity: 0,
                        x: -50,
                        duration: 0.4,
                        onComplete: () => {
                            gsap.set(charContainer, { x: 50 }); // Prepare for slide in
                            initLevel();
                            gsap.to(charContainer, {
                                opacity: 1,
                                x: 0,
                                duration: 0.4
                            });
                        }
                    });
                }
            });
        } else {
            card.classList.add('wrong');
            document.getElementById('wrongSound').play().catch(() => {});
            gsap.to(card, {
                x: 0, 
                duration: 0.5, 
                onComplete: () => card.classList.remove('wrong')
            });
        }
    }

    function winGame() {
        winOverlay.classList.remove('hidden');
        gsap.from('.overlay-content', { scale: 0.8, opacity: 0, duration: 1, ease: "back.out" });
    }

    initLevel();

    continueBtn.addEventListener('click', () => {
        window.location.href = 'game.html?win=universes';
    });

    exitBtn.addEventListener('click', () => {
        window.location.href = 'game.html';
    });
});
