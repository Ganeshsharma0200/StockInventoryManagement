export const initializeAnimations = () => {
  // Page transitions
  const pageTransition = {
    enter(el) {
      gsap.from(el, {
        opacity: 0,
        y: 20,
        duration: 0.3,
        ease: 'power2.out'
      });
    },
    leave(el, done) {
      gsap.to(el, {
        opacity: 0,
        y: -20,
        duration: 0.3,
        ease: 'power2.in',
        onComplete: done
      });
    }
  };

  // Element animations
  const animateElements = () => {
    gsap.utils.toArray('.animate-on-scroll').forEach(element => {
      gsap.from(element, {
        scrollTrigger: {
          trigger: element,
          start: 'top bottom-=100',
          toggleActions: 'play none none reverse'
        },
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: 'power2.out'
      });
    });
  };

  return { pageTransition, animateElements };
};
