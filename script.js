/**
 * RR2 Aceleradora - Main JavaScript
 * Landing page interactions and animations
 */

// Mobile menu toggle
let mobileMenuOpen = false;

function toggleMobileMenu() {
  const mobileMenu = document.getElementById('mobile-menu');
  mobileMenuOpen = !mobileMenuOpen;
  
  if (mobileMenuOpen) {
    mobileMenu.style.display = 'block';
  } else {
    mobileMenu.style.display = 'none';
  }
}

// Smooth scroll to section
function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId);
  if (element) {
    const offsetTop = element.offsetTop - 80; // Account for fixed navbar
    window.scrollTo({
      top: offsetTop,
      behavior: 'smooth'
    });
  }
  // Close mobile menu if open
  if (mobileMenuOpen) {
    toggleMobileMenu();
  }
}

// Ripple effect for CTA buttons
function handleRippleEffect(event) {
  const button = event.currentTarget;
  const ripple = document.createElement('span');
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;
  
  ripple.style.cssText = `
    position: absolute;
    width: ${size}px;
    height: ${size}px;
    left: ${x}px;
    top: ${y}px;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    transform: scale(0);
    animation: ripple 0.6s ease-out;
    pointer-events: none;
  `;
  
  button.appendChild(ripple);
  
  setTimeout(() => {
    ripple.remove();
  }, 600);
}

// FAQ Toggle
function toggleFAQ(index) {
  const faqItems = document.querySelectorAll('.faq-item');
  const currentItem = faqItems[index];
  const question = currentItem.querySelector('.faq-question');
  const answer = currentItem.querySelector('.faq-answer');
  
  const isActive = answer.classList.contains('active');
  
  // Close all FAQ items
  faqItems.forEach(item => {
    const q = item.querySelector('.faq-question');
    const a = item.querySelector('.faq-answer');
    q.classList.remove('active');
    a.classList.remove('active');
  });
  
  // If this item wasn't active, open it
  if (!isActive) {
    question.classList.add('active');
    answer.classList.add('active');
  }
}

// GSAP Animations
function initGSAPAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    console.log('GSAP not loaded, skipping animations');
    return;
  }
  
  gsap.registerPlugin(ScrollTrigger);
  
  // Hero animations
  gsap.from('.hero-content', {
    duration: 1.2,
    y: 50,
    opacity: 0,
    ease: 'power3.out',
    delay: 0.3
  });
  
  // Section fade-ins
  gsap.utils.toArray('section:not(#hero)').forEach((section) => {
    gsap.from(section, {
      scrollTrigger: {
        trigger: section,
        start: 'top 80%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse'
      },
      duration: 0.8,
      y: 30,
      opacity: 0,
      ease: 'power2.out'
    });
  });
  
  // Benefit cards animation
  gsap.utils.toArray('.benefit-card').forEach((card, index) => {
    gsap.from(card, {
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      },
      duration: 0.6,
      y: 40,
      opacity: 0,
      delay: index * 0.1,
      ease: 'power2.out'
    });
  });
  
  // Timeline steps animation
  gsap.utils.toArray('.step-content').forEach((step, index) => {
    gsap.from(step, {
      scrollTrigger: {
        trigger: step,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      },
      duration: 0.8,
      x: index % 2 === 0 ? -50 : 50,
      opacity: 0,
      delay: index * 0.2,
      ease: 'power2.out'
    });
  });
  
  // Stats animation
  gsap.utils.toArray('.stat-number').forEach((stat, index) => {
    gsap.from(stat, {
      scrollTrigger: {
        trigger: stat,
        start: 'top 90%',
        toggleActions: 'play none none reverse'
      },
      duration: 1,
      scale: 0.5,
      opacity: 0,
      delay: index * 0.1,
      ease: 'back.out(1.7)'
    });
  });
  
  // FAQ items animation
  gsap.utils.toArray('.faq-item').forEach((item, index) => {
    gsap.from(item, {
      scrollTrigger: {
        trigger: item,
        start: 'top 90%',
        toggleActions: 'play none none reverse'
      },
      duration: 0.5,
      y: 20,
      opacity: 0,
      delay: index * 0.1,
      ease: 'power2.out'
    });
  });
  
  // Final CTA animation
  gsap.from('.cta-card', {
    scrollTrigger: {
      trigger: '.cta-card',
      start: 'top 80%',
      toggleActions: 'play none none reverse'
    },
    duration: 1,
    scale: 0.9,
    opacity: 0,
    ease: 'back.out(1.7)'
  });
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  // Initialize GSAP animations with a small delay
  setTimeout(initGSAPAnimations, 100);
  
  // Navbar scroll effect
  let lastScrollY = window.scrollY;
  
  window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    const currentScrollY = window.scrollY;
    
    if (currentScrollY > 100) {
      navbar.style.background = 'rgba(11, 11, 12, 0.95)';
    } else {
      navbar.style.background = 'rgba(11, 11, 12, 0.8)';
    }
    
    lastScrollY = currentScrollY;
  }, { passive: true });
  
  // Close mobile menu when clicking outside
  document.addEventListener('click', (e) => {
    const navbar = document.getElementById('navbar');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuOpen && !navbar.contains(e.target)) {
      toggleMobileMenu();
    }
  });
  
  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const offsetTop = target.offsetTop - 80;
        window.scrollTo({
          top: offsetTop,
          behavior: 'smooth'
        });
      }
    });
  });
  
  // Add hover effects for benefit cards
  document.querySelectorAll('.benefit-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      if (window.gsap) {
        gsap.to(card.querySelector('.benefit-icon'), {
          scale: 1.1,
          duration: 0.3,
          ease: 'power2.out'
        });
      }
    });
    
    card.addEventListener('mouseleave', () => {
      if (window.gsap) {
        gsap.to(card.querySelector('.benefit-icon'), {
          scale: 1,
          duration: 0.3,
          ease: 'power2.out'
        });
      }
    });
  });
  
  // Add intersection observer for animations fallback
  if ('IntersectionObserver' in window && typeof gsap === 'undefined') {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.benefit-card, .step, .stat-card, .faq-item').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });
  }
  
  console.log('RR2 Aceleradora - Landing page loaded successfully!');
});