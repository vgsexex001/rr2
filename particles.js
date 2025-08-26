/**
 * RR2 Aceleradora - Particle System
 * Subtle space-inspired background particles
 */

class ParticleSystem {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.animationId = null;
    this.isRunning = false;
    this.mouse = { x: 0, y: 0 };
    this.lastShootingStar = 0;
    this.initialized = false;
    this.scrollOffset = 0;
    
    // Particle arrays for 3 layers
    this.backgroundStars = [];
    this.cosmicDust = [];
    this.shootingStars = [];
    
    // Configuration
    this.config = {
      backgroundStarCount: 60,
      cosmicDustCount: 30,
      maxShootingStars: 1,
      
      colors: {
        violetStart: { h: 243, s: 50, l: 40 },
        violetEnd: { h: 249, s: 50, l: 45 },
        neonGreen: { h: 156, s: 60, l: 35 },
        white: { h: 0, s: 0, l: 60 }
      },
      
      backgroundSpeed: 0.1,
      dustSpeed: 0.3,
      shootingSpeed: 2,
      
      parallaxIntensity: 0.02,
      glowIntensity: 5,
      shootingStarInterval: 15000,
      
      respectMotionPreference: true
    };
    
    this.motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    // Bind methods
    this.animate = this.animate.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleResize = this.handleResize.bind(this);
    this.handleScroll = this.handleScroll.bind(this);
  }
  
  init() {
    if (this.initialized) return;
    
    this.canvas = document.getElementById('bg-canvas');
    if (!this.canvas) {
      this.createCanvas();
    }
    
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    this.createParticles();
    this.setupEventListeners();
    
    this.initialized = true;
    this.start();
  }
  
  createCanvas() {
    this.canvas = document.createElement('canvas');
    this.canvas.id = 'bg-canvas';
    this.canvas.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: -10;
      pointer-events: none;
    `;
    document.body.insertBefore(this.canvas, document.body.firstChild);
  }
  
  createParticles() {
    this.backgroundStars = this.createBackgroundStars();
    this.cosmicDust = this.createCosmicDust();
    this.shootingStars = [];
  }
  
  createBackgroundStars() {
    const stars = [];
    for (let i = 0; i < this.config.backgroundStarCount; i++) {
      stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 1.5 + 0.5,
        originalSize: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.3 + 0.1,
        twinkleSpeed: Math.random() * 0.03 + 0.02,
        twinkleOffset: Math.random() * Math.PI * 2,
        color: this.getRandomColor(['white', 'violetStart', 'violetEnd']),
        velY: Math.random() * this.config.backgroundSpeed + 0.2
      });
    }
    return stars;
  }
  
  createCosmicDust() {
    const dust = [];
    for (let i = 0; i < this.config.cosmicDustCount; i++) {
      dust.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2 + 1,
        alpha: Math.random() * 0.2 + 0.1,
        velY: Math.random() * this.config.dustSpeed + 0.8,
        velX: (Math.random() - 0.5) * 1.2,
        color: this.getRandomColor(['violetStart', 'violetEnd', 'neonGreen']),
        glowSize: Math.random() * 4 + 2
      });
    }
    return dust;
  }
  
  createShootingStar() {
    const side = Math.random() < 0.5 ? 'top' : 'right';
    return {
      x: side === 'top' ? Math.random() * this.canvas.width : this.canvas.width,
      y: side === 'top' ? 0 : Math.random() * this.canvas.height * 0.5,
      size: Math.random() * 3 + 1,
      velX: -(Math.random() * 4 + 3),
      velY: Math.random() * 3 + 1.5,
      alpha: 1,
      life: 1,
      trail: [],
      color: this.getRandomColor(['neonGreen', 'white', 'violetEnd'])
    };
  }
  
  getRandomColor(colorNames) {
    const colorName = colorNames[Math.floor(Math.random() * colorNames.length)];
    return this.config.colors[colorName];
  }
  
  setupEventListeners() {
    window.addEventListener('mousemove', this.handleMouseMove, { passive: true });
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('scroll', this.handleScroll, { passive: true });
  }
  
  handleMouseMove(event) {
    if (this.motionReduced) return;
    this.mouse.x = event.clientX;
    this.mouse.y = event.clientY;
  }
  
  handleScroll() {
    if (this.motionReduced) return;
    const scrollY = window.scrollY;
    this.scrollOffset = scrollY * 0.15;
  }
  
  handleResize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.createParticles();
  }
  
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }
  
  start() {
    if (!this.isRunning && this.initialized) {
      this.isRunning = true;
      this.animate();
    }
  }
  
  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
  
  animate(currentTime = 0) {
    if (!this.isRunning) return;
    
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Create shooting stars occasionally
    if (currentTime - this.lastShootingStar > this.config.shootingStarInterval && 
        this.shootingStars.length < this.config.maxShootingStars) {
      this.shootingStars.push(this.createShootingStar());
      this.lastShootingStar = currentTime;
    }
    
    // Draw layers
    this.drawBackgroundStars(currentTime);
    this.drawCosmicDust(currentTime);
    this.drawShootingStars(currentTime);
    
    this.animationId = requestAnimationFrame(this.animate);
  }
  
  drawBackgroundStars(currentTime) {
    this.backgroundStars.forEach(star => {
      const parallaxX = this.motionReduced ? 0 : (this.mouse.x - window.innerWidth / 2) * this.config.parallaxIntensity * 0.3;
      const parallaxY = this.motionReduced ? 0 : (this.mouse.y - window.innerHeight / 2) * this.config.parallaxIntensity * 0.3 + this.scrollOffset * 0.2;
      
      star.y += star.velY * (this.motionReduced ? 0.2 : 1);
      
      if (star.y > this.canvas.height + 10) {
        star.y = -10;
        star.x = Math.random() * this.canvas.width;
      }
      
      const twinkle = Math.sin(currentTime * star.twinkleSpeed + star.twinkleOffset) * 0.4 + 0.6;
      star.size = star.originalSize * twinkle;
      
      this.drawGlowingParticle(
        star.x + parallaxX,
        star.y + parallaxY,
        star.size,
        star.color,
        star.alpha * twinkle,
        3
      );
    });
  }
  
  drawCosmicDust(currentTime) {
    this.cosmicDust.forEach(dust => {
      const parallaxX = this.motionReduced ? 0 : (this.mouse.x - window.innerWidth / 2) * this.config.parallaxIntensity * 0.6;
      const parallaxY = this.motionReduced ? 0 : (this.mouse.y - window.innerHeight / 2) * this.config.parallaxIntensity * 0.6 + this.scrollOffset * 0.5;
      
      dust.y += dust.velY * (this.motionReduced ? 0.4 : 1);
      dust.x += dust.velX * (this.motionReduced ? 0.4 : 1);
      
      if (dust.y > this.canvas.height + 20) {
        dust.y = -20;
        dust.x = Math.random() * this.canvas.width;
      }
      if (dust.x < -20 || dust.x > this.canvas.width + 20) {
        dust.x = Math.random() * this.canvas.width;
        dust.y = -20;
      }
      
      this.drawGlowingParticle(
        dust.x + parallaxX,
        dust.y + parallaxY,
        dust.size,
        dust.color,
        dust.alpha,
        dust.glowSize
      );
    });
  }
  
  drawShootingStars(currentTime) {
    this.shootingStars = this.shootingStars.filter(star => {
      const parallaxX = this.motionReduced ? 0 : (this.mouse.x - window.innerWidth / 2) * this.config.parallaxIntensity;
      const parallaxY = this.motionReduced ? 0 : (this.mouse.y - window.innerHeight / 2) * this.config.parallaxIntensity + this.scrollOffset;
      
      star.x += star.velX * (this.motionReduced ? 0.6 : this.config.shootingSpeed);
      star.y += star.velY * (this.motionReduced ? 0.6 : this.config.shootingSpeed);
      
      star.trail.push({ x: star.x, y: star.y, alpha: star.alpha });
      if (star.trail.length > 20) {
        star.trail.shift();
      }
      
      star.life -= 0.008;
      star.alpha = star.life;
      
      // Draw trail
      star.trail.forEach((point, index) => {
        const trailAlpha = (index / star.trail.length) * star.alpha * 0.6;
        const trailSize = star.size * (index / star.trail.length) * 0.9;
        
        this.drawGlowingParticle(
          point.x + parallaxX,
          point.y + parallaxY,
          trailSize,
          star.color,
          trailAlpha,
          10
        );
      });
      
      // Draw main star
      this.drawGlowingParticle(
        star.x + parallaxX,
        star.y + parallaxY,
        star.size,
        star.color,
        star.alpha,
        18
      );
      
      return star.life > 0 && star.x > -100 && star.y < this.canvas.height + 100;
    });
  }
  
  drawGlowingParticle(x, y, size, color, alpha, glowSize = 3) {
    const ctx = this.ctx;
    
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    
    // Subtle glow
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, glowSize);
    gradient.addColorStop(0, `hsla(${color.h}, ${color.s}%, ${color.l}%, ${alpha * 0.6})`);
    gradient.addColorStop(0.7, `hsla(${color.h}, ${color.s}%, ${color.l}%, ${alpha * 0.2})`);
    gradient.addColorStop(1, `hsla(${color.h}, ${color.s}%, ${color.l}%, 0)`);
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, glowSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Core particle
    ctx.fillStyle = `hsla(${color.h}, ${color.s}%, ${color.l}%, ${alpha * 0.8})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }
  
  boostGlowAround(element, duration = 500) {
    if (!element || this.motionReduced) return;
    
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const radius = Math.max(rect.width, rect.height) * 1.8;
    
    [...this.cosmicDust, ...this.backgroundStars].forEach(particle => {
      const distance = Math.sqrt(
        Math.pow(particle.x - centerX, 2) + 
        Math.pow(particle.y - centerY, 2)
      );
      
      if (distance < radius) {
        const originalAlpha = particle.alpha;
        const originalSize = particle.size;
        
        if (window.gsap) {
          window.gsap.to(particle, {
            alpha: Math.min(originalAlpha * 2.2, 1),
            size: originalSize * 1.5,
            duration: duration / 1000,
            ease: "power2.out",
            yoyo: true,
            repeat: 1
          });
        }
      }
    });
  }
  
  destroy() {
    this.stop();
    
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('scroll', this.handleScroll);
    
    this.initialized = false;
    this.backgroundStars = [];
    this.cosmicDust = [];
    this.shootingStars = [];
  }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initParticleSystem);
} else {
  initParticleSystem();
}

function initParticleSystem() {
  window.particleSystem = new ParticleSystem();
  window.particleSystem.init();
}

// Global functions
window.startParticles = () => {
  if (window.particleSystem) {
    window.particleSystem.start();
  }
};

window.stopParticles = () => {
  if (window.particleSystem) {
    window.particleSystem.stop();
  }
};

window.boostParticleGlow = (element, duration) => {
  if (window.particleSystem) {
    window.particleSystem.boostGlowAround(element, duration);
  }
};