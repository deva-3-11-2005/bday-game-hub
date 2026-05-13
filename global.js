// Shared Global Logic for Birthday Surprise Website
document.addEventListener('DOMContentLoaded', () => {
    // 1. Mouse Glow Effect
    const mouseGlow = document.getElementById('mouseGlow');
    if (mouseGlow) {
        // Initial setup for perfect centering
        gsap.set(mouseGlow, { xPercent: -50, yPercent: -50 });

        window.addEventListener('mousemove', (e) => {
            gsap.to(mouseGlow, {
                x: e.clientX,
                y: e.clientY,
                duration: 0.3,
                ease: "power2.out"
            });
        });

        // Hover Effect for Interactive Elements
        const hoverables = document.querySelectorAll('.glass-btn, .game-card, button, a');
        hoverables.forEach(el => {
            el.addEventListener('mouseenter', () => {
                gsap.to(mouseGlow, {
                    width: 60,
                    height: 60,
                    backgroundColor: 'rgba(212, 175, 55, 0.2)',
                    duration: 0.3
                });
            });
            el.addEventListener('mouseleave', () => {
                gsap.to(mouseGlow, {
                    width: 20,
                    height: 20,
                    backgroundColor: '#fff',
                    duration: 0.3
                });
            });
        });
    }

    // 2. Global Button Hover Sound Logic (Optional)
    const btns = document.querySelectorAll('.glass-btn, .game-card');
    btns.forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            // Optional: Subtle hover sound
        });
    });
});
