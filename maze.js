document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('mazeCanvas');
    const ctx = canvas.getContext('2d');
    const progressEl = document.getElementById('soulProgress');
    const dialogueBox = document.getElementById('dialogueBox');
    const dialogueText = document.getElementById('dialogueText');
    const winOverlay = document.getElementById('winOverlay');
    const ambience = document.getElementById('mazeAmbience');

    // Maze Config
    const GRID_SIZE = 17; // Slightly larger for better exploration
    let cellSize;
    let player = { x: 1, y: 1 };
    let goal = { x: GRID_SIZE - 2, y: GRID_SIZE - 2 };
    let maze = [];
    let trail = [];
    let isGameOver = false;
    const VISION_RADIUS = 3; // How many cells the player can see

    const DIALOGUES = [
        { x: 3, y: 3, text: "I remember the first time I saw you..." },
        { x: 8, y: 2, text: "Your laughter is my favorite sound." },
        { x: 12, y: 8, text: "No matter the distance, my heart finds you." },
        { x: 5, y: 14, text: "The journey is long, but you are the destination." },
        { x: 14, y: 12, text: "Almost home, where your heart is." }
    ];

    function initMaze() {
        // Generate Maze using Recursive Backtracker
        maze = Array(GRID_SIZE).fill().map(() => Array(GRID_SIZE).fill(1));
        
        function carve(x, y) {
            maze[y][x] = 0;
            const dirs = [[0, 2], [0, -2], [2, 0], [-2, 0]].sort(() => Math.random() - 0.5);
            for (let [dx, dy] of dirs) {
                let nx = x + dx, ny = y + dy;
                if (nx > 0 && nx < GRID_SIZE - 1 && ny > 0 && ny < GRID_SIZE - 1 && maze[ny][nx] === 1) {
                    maze[y + dy/2][x + dx/2] = 0;
                    carve(nx, ny);
                }
            }
        }
        carve(1, 1);
        
        // Clear paths to goal if needed
        maze[goal.y][goal.x] = 0;
        maze[goal.y-1][goal.x] = 0;
        maze[goal.y][goal.x-1] = 0;

        resize();
        ambience.play().catch(() => {});
        loop();
    }

    function resize() {
        const size = Math.min(window.innerWidth * 0.9, window.innerHeight * 0.7);
        canvas.width = size;
        canvas.height = size;
        cellSize = size / GRID_SIZE;
    }

    window.addEventListener('resize', resize);

    // Input Handling
    window.addEventListener('keydown', (e) => {
        if (isGameOver) return;
        let nx = player.x, ny = player.y;
        
        if (e.key === 'ArrowUp' || e.key === 'w') ny--;
        else if (e.key === 'ArrowDown' || e.key === 's') ny++;
        else if (e.key === 'ArrowLeft' || e.key === 'a') nx--;
        else if (e.key === 'ArrowRight' || e.key === 'd') nx++;
        else return;

        if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE && maze[ny][nx] === 0) {
            player.x = nx;
            player.y = ny;
            trail.push({ x: player.x, y: player.y, opacity: 1, color: '#00f2ff' });
            checkTriggers();
            updateProgress();
        }
    });

    function checkTriggers() {
        const dialogue = DIALOGUES.find(d => d.x === player.x && d.y === player.y);
        if (dialogue) {
            dialogueText.innerText = dialogue.text;
            dialogueBox.classList.remove('hidden');
            gsap.fromTo(dialogueBox, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 });
            setTimeout(() => {
                gsap.to(dialogueBox, { opacity: 0, y: 20, duration: 0.5, onComplete: () => dialogueBox.classList.add('hidden') });
            }, 3000);
        }

        if (player.x === goal.x && player.y === goal.y) {
            winGame();
        }
    }

    function updateProgress() {
        const dist = Math.abs(player.x - goal.x) + Math.abs(player.y - goal.y);
        const maxDist = (GRID_SIZE * 2) - 4;
        const progress = Math.max(0, 100 - (dist / maxDist) * 100);
        progressEl.style.width = `${progress}%`;
    }

    function winGame() {
        isGameOver = true;
        
        const quotes = [
            "In the maze of life, you are the only path I ever want to follow.",
            "No matter how lost I feel, your love is the light that leads me home.",
            "Every wrong turn was worth it, because it eventually led me to you.",
            "The maze was long, but finding you at the end made it a beautiful journey.",
            "My heart is a compass that always points directly to you."
        ];
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        const quoteEl = document.querySelector('.emotional-quote');
        if (quoteEl) quoteEl.innerText = `"${randomQuote}"`;

        winOverlay.classList.remove('hidden');
        gsap.from('.overlay-content', { scale: 0.8, opacity: 0, duration: 1, ease: "back.out" });
    }

    function loop() {
        if (isGameOver) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw Visible Area only (Visibility Mask)
        for (let y = 0; y < GRID_SIZE; y++) {
            for (let x = 0; x < GRID_SIZE; x++) {
                const dist = Math.sqrt(Math.pow(x - player.x, 2) + Math.pow(y - player.y, 2));
                
                // If within vision radius, draw normally
                if (dist < VISION_RADIUS + 1) {
                    const alpha = Math.max(0, 1 - (dist / (VISION_RADIUS + 1)));
                    
                    if (maze[y][x] === 1) {
                        ctx.fillStyle = `rgba(0, 242, 255, ${alpha * 0.15})`;
                        ctx.fillRect(x * cellSize + 2, y * cellSize + 2, cellSize - 4, cellSize - 4);
                        
                        // Small glowing core for walls
                        ctx.fillStyle = `rgba(0, 242, 255, ${alpha * 0.3})`;
                        ctx.fillRect(x * cellSize + cellSize/2 - 2, y * cellSize + cellSize/2 - 2, 4, 4);
                    } else {
                        // Subtle floor pattern
                        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.02})`;
                        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
                    }
                }
            }
        }

        // Draw Goal (always visible but faint if far)
        const distToGoal = Math.sqrt(Math.pow(goal.x - player.x, 2) + Math.pow(goal.y - player.y, 2));
        const goalAlpha = distToGoal < 5 ? 1 : 0.3;
        
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#d4af37';
        ctx.fillStyle = `rgba(212, 175, 55, ${goalAlpha})`;
        ctx.beginPath();
        ctx.arc(goal.x * cellSize + cellSize/2, goal.y * cellSize + cellSize/2, cellSize/3, 0, Math.PI * 2);
        ctx.fill();

        // Draw Trail
        for (let i = trail.length - 1; i >= 0; i--) {
            const t = trail[i];
            t.opacity -= 0.01;
            if (t.opacity <= 0) {
                trail.splice(i, 1);
                continue;
            }
            
            const distToTrail = Math.sqrt(Math.pow(t.x - player.x, 2) + Math.pow(t.y - player.y, 2));
            if (distToTrail < VISION_RADIUS) {
                ctx.fillStyle = `rgba(0, 242, 255, ${t.opacity * 0.4})`;
                ctx.beginPath();
                ctx.arc(t.x * cellSize + cellSize/2, t.y * cellSize + cellSize/2, cellSize/6, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Draw Player
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#00f2ff';
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(player.x * cellSize + cellSize/2, player.y * cellSize + cellSize/2, cellSize/2.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner Glow
        ctx.fillStyle = '#00f2ff';
        ctx.beginPath();
        ctx.arc(player.x * cellSize + cellSize/2, player.y * cellSize + cellSize/2, cellSize/5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;

        requestAnimationFrame(loop);
    }

    initMaze();

    document.getElementById('continueBtn').addEventListener('click', () => {
        window.location.href = 'game.html?win=maze';
    });
    document.getElementById('exitBtn').addEventListener('click', () => {
        window.location.href = 'game.html';
    });
});
