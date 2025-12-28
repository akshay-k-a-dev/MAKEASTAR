const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
let stars = [];
let time = 0;

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

class Star {
    constructor(x, y, radius, color) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.points = 5;
        this.innerRadius = radius * 0.4;
        this.outerRadius = radius;
        this.rotation = 0;
        this.blinkSpeed = Math.random() * 0.05 + 0.02;
        this.blinkOffset = Math.random() * Math.PI * 2;
    }

    draw(ctx, angleOffset) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation + angleOffset);
        
        ctx.beginPath();
        for (let i = 0; i < this.points * 2; i++) {
            const r = (i % 2 === 0) ? this.outerRadius : this.innerRadius;
            const angle = (i * Math.PI) / this.points;
            ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
        }
        ctx.closePath();
        
        // Glow effect
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.rotation += 0.005;
    }
}

class Light {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.radius = Math.random() * 3 + 2;
        this.blinkSpeed = Math.random() * 0.1 + 0.05;
        this.offset = Math.random() * 100;
    }

    draw(ctx, time) {
        const opacity = (Math.sin(time * this.blinkSpeed + this.offset) + 1) / 2 * 0.8 + 0.2;
        
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class BackgroundStar {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2;
        this.blinkSpeed = Math.random() * 0.02 + 0.005;
        this.opacity = Math.random();
    }

    draw(ctx, time) {
        const currentOpacity = Math.abs(Math.sin(time * this.blinkSpeed + this.x));
        ctx.fillStyle = `rgba(255, 255, 255, ${currentOpacity * 0.5})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function init() {
    resize();
    
    // Background stars
    for(let i=0; i<200; i++) {
        stars.push(new BackgroundStar());
    }
}

function drawMainStar() {
    const cx = width / 2;
    const cy = height / 2;
    const maxRadius = Math.min(width, height) * 0.2;
    
    // Draw the main large star
    const mainStar = new Star(cx, cy, maxRadius, '#ffd700'); 
    // We create it every frame to keep it simple, or update a persistent one.
    // Let's use a persistent one if we want complex state, but updating drawing is fine.
    
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.2); // Slow rotation
    
    // Draw Star Shape
    ctx.beginPath();
    const points = 5;
    const outer = maxRadius;
    const inner = maxRadius * 0.4;
    
    for(let i=0; i<points*2; i++){
        const r = (i%2===0)? outer : inner;
        const a = (i * Math.PI) / points;
        ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r);
    }
    ctx.closePath();

    // Gradient fill for depth
    const grad = ctx.createRadialGradient(0, 0, inner*0.5, 0, 0, outer);
    grad.addColorStop(0, '#fffbe0');
    grad.addColorStop(0.4, '#ffd700');
    grad.addColorStop(1, '#ffa500');
    
    ctx.fillStyle = grad;
    ctx.shadowBlur = 50;
    ctx.shadowColor = '#ffd700';
    ctx.fill();

    // Decorative lights on the tips
    const lightColors = ['#ff0000', '#00ff00', '#0000ff', '#ee82ee'];
    
    for(let i=0; i<points; i++){
        const a = (i * 2 * Math.PI) / points;
        const lx = Math.cos(a) * (outer - 5);
        const ly = Math.sin(a) * (outer - 5);
        
        const col = lightColors[i % lightColors.length];
        
        ctx.save();
        ctx.translate(lx, ly);
        
        // Blink effect
        const blink = (Math.sin(time * 5 + i) + 1) / 2; 
        
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = 10 + blink * 10;
        ctx.beginPath();
        ctx.arc(0, 0, 5 + blink * 2, 0, Math.PI*2);
        ctx.fill();
        ctx.restore();
    }

    ctx.restore();
}

function animate() {
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, width, height);
    
    time += 0.01;
    
    // Draw background stars
    stars.forEach(s => s.draw(ctx, time));
    
    // Draw MAIN star
    drawMainStar();
    
    requestAnimationFrame(animate);
}

window.addEventListener('resize', resize);

init();
animate();
