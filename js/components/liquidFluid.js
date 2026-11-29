/**
 * js/components/liquidFluid.js
 * Continuous Organic Iridescent Liquid Fluid & Metaball Canvas.
 * Inspired by high-end studio 3D web experiences (Thrillhikers, Active Theory, A1.gallery).
 * Simulates refractive chromatic dispersion, organic fluid bubbling, and cursor-reactive optics.
 */

let canvas = null;
let ctx = null;
let animationFrameId = null;
let orbs = [];
let mouse = { x: -1000, y: -1000, targetX: -1000, targetY: -1000, radius: 240 };
let scrollVelocity = 0;
let lastScrollY = 0;
let isVisible = true;

class LiquidOrb {
    constructor(w, h, index) {
        this.w = w;
        this.h = h;
        this.index = index;
        this.reset(true);
    }

    reset(initial = false) {
        this.baseRadius = 140 + Math.random() * 180;
        this.radius = this.baseRadius;
        this.x = Math.random() * this.w;
        this.y = initial ? Math.random() * this.h : (Math.random() > 0.5 ? -this.radius : this.h + this.radius);
        
        // Float velocities
        this.vx = (Math.random() - 0.5) * 0.8;
        this.vy = (Math.random() - 0.5) * 0.8;
        
        // Morphing phase
        this.phase = Math.random() * Math.PI * 2;
        this.phaseSpeed = 0.012 + Math.random() * 0.018;
        this.eccentricity = 0.15 + Math.random() * 0.2;

        // Chromatic Color Palettes (Ref: Iridescent Cyan, Magenta, Deep Violet, Electric Amber)
        const palettes = [
            { r: 0, g: 240, b: 255, a: 0.14 },    // Cyan
            { r: 255, g: 0, b: 127, a: 0.13 },    // Magenta
            { r: 112, g: 0, b: 255, a: 0.15 },    // Violet
            { r: 255, g: 153, b: 0, a: 0.10 },    // Amber
            { r: 0, g: 255, b: 163, a: 0.12 }     // Emerald
        ];
        this.color = palettes[this.index % palettes.length];
        this.accent = palettes[(this.index + 2) % palettes.length];
    }

    update(scrollOffset) {
        this.phase += this.phaseSpeed;

        // Mouse avoidance / attraction fluid physics
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouse.radius && dist > 0) {
            const force = (1 - dist / mouse.radius) * 3.5;
            this.x -= (dx / dist) * force;
            this.y -= (dy / dist) * force;
        }

        // Apply scroll momentum
        this.y += this.vy + (scrollOffset * 0.15);
        this.x += this.vx;

        // Wrap boundaries
        const padding = this.radius * 1.5;
        if (this.x < -padding) this.x = this.w + padding;
        if (this.x > this.w + padding) this.x = -padding;
        if (this.y < -padding) this.y = this.h + padding;
        if (this.y > this.h + padding) this.y = -padding;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        // Deform with organic breathing motion
        const scaleX = 1 + Math.sin(this.phase) * this.eccentricity;
        const scaleY = 1 + Math.cos(this.phase * 1.2) * this.eccentricity;
        ctx.scale(scaleX, scaleY);

        // 3D Spherical Specular Liquid Gradient
        const grad = ctx.createRadialGradient(
            -this.radius * 0.28, -this.radius * 0.28, this.radius * 0.05,
            0, 0, this.radius
        );

        grad.addColorStop(0, `rgba(255, 255, 255, ${this.color.a * 2.8})`);
        grad.addColorStop(0.35, `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.color.a * 1.8})`);
        grad.addColorStop(0.7, `rgba(${this.accent.r}, ${this.accent.g}, ${this.accent.b}, ${this.color.a})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

export function initLiquidFluidCanvas() {
    canvas = document.getElementById('liquid-fluid-canvas');
    if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'liquid-fluid-canvas';
        canvas.className = 'liquid-fluid-canvas';
        document.body.prepend(canvas);
    }

    ctx = canvas.getContext('2d', { alpha: true });

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;
        ctx.scale(dpr, dpr);

        initOrbs(window.innerWidth, window.innerHeight);
    }

    window.addEventListener('resize', resize);
    resize();

    // Mouse tracker with lerping
    window.addEventListener('mousemove', (e) => {
        mouse.targetX = e.clientX;
        mouse.targetY = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.targetX = -1000;
        mouse.targetY = -1000;
    });

    // Scroll velocity tracking
    window.addEventListener('scroll', () => {
        const currentY = window.scrollY;
        scrollVelocity = (currentY - lastScrollY) * 0.35;
        lastScrollY = currentY;
    }, { passive: true });

    // Page visibility check for 60fps power saving
    document.addEventListener('visibilitychange', () => {
        isVisible = !document.hidden;
        if (isVisible && !animationFrameId) {
            renderLoop();
        }
    });

    renderLoop();
}

function initOrbs(w, h) {
    orbs = [];
    const count = window.innerWidth < 768 ? 5 : 8;
    for (let i = 0; i < count; i++) {
        orbs.push(new LiquidOrb(w, h, i));
    }
}

function renderLoop() {
    if (!isVisible) {
        animationFrameId = null;
        return;
    }

    // Smooth mouse lerp
    mouse.x += (mouse.targetX - mouse.x) * 0.12;
    mouse.y += (mouse.targetY - mouse.y) * 0.12;

    // Decay scroll velocity
    scrollVelocity *= 0.92;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    // Draw ambient overlay blur composite
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < orbs.length; i++) {
        orbs[i].update(scrollVelocity);
        orbs[i].draw(ctx);
    }
    ctx.globalCompositeOperation = 'source-over';

    animationFrameId = requestAnimationFrame(renderLoop);
}
