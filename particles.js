// Simple Particles.js - Lightweight particle system for battle effects

class SimpleParticles {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.running = false;
        
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        if (this.canvas) {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }
    }
    
    addParticle(x, y, options = {}) {
        const particle = {
            x: x,
            y: y,
            size: options.size || Math.random() * 3 + 1,
            speedX: (options.speedX || (Math.random() - 0.5) * 4),
            speedY: (options.speedY || (Math.random() - 0.5) * 4),
            color: options.color || '#ffffff',
            alpha: 1,
            decay: options.decay || Math.random() * 0.02 + 0.01,
            life: options.life || 100
        };
        this.particles.push(particle);
        
        if (!this.running) {
            this.running = true;
            this.animate();
        }
    }
    
    createExplosion(x, y, count = 20, color = '#ff6b6b') {
        for (let i = 0; i < count; i++) {
            this.addParticle(x, y, {
                speedX: (Math.random() - 0.5) * 8,
                speedY: (Math.random() - 0.5) * 8,
                color: color,
                size: Math.random() * 4 + 2,
                decay: Math.random() * 0.03 + 0.015
            });
        }
    }
    
    createTrail(startX, startY, endX, endY, steps = 10, color = '#4ecdc4') {
        for (let i = 0; i <= steps; i++) {
            const x = startX + (endX - startX) * (i / steps);
            const y = startY + (endY - startY) * (i / steps);
            setTimeout(() => {
                this.addParticle(x, y, {
                    speedX: (Math.random() - 0.5) * 2,
                    speedY: (Math.random() - 0.5) * 2,
                    color: color,
                    size: Math.random() * 2 + 1,
                    decay: 0.02
                });
            }, i * 50);
        }
    }
    
    animate() {
        if (!this.canvas) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            p.x += p.speedX;
            p.y += p.speedY;
            p.alpha -= p.decay;
            p.life--;
            
            if (p.alpha <= 0 || p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            
            this.ctx.save();
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }
        
        if (this.particles.length > 0) {
            requestAnimationFrame(() => this.animate());
        } else {
            this.running = false;
        }
    }
}

// Global function to initialize particles
function initParticles(canvasId) {
    return new SimpleParticles(canvasId);
}