import gsap from 'gsap';

/**
 * Hero: línea de escaneo, entrada del contenido y parallax 3D de la placa.
 */
export function initHero() {
  const hero = document.querySelector('.hero');
  const copy = document.querySelector('.hero__copy');
  const scan = document.querySelector('.hero__scan');
  const plate = document.querySelector('[data-tilt]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) return;

  if (copy) {
    gsap.from(copy.children, {
      y: 26,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.09,
      delay: 0.1,
    });
  }

  if (scan) {
    gsap.fromTo(
      scan,
      { top: '6%' },
      { top: '94%', duration: 4.8, ease: 'sine.inOut', repeat: -1, yoyo: true },
    );
  }

  if (plate && hero && window.matchMedia('(pointer: fine)').matches) {
    const rotateX = gsap.quickTo(plate, 'rotationX', { duration: 0.9, ease: 'power3.out' });
    const rotateY = gsap.quickTo(plate, 'rotationY', { duration: 0.9, ease: 'power3.out' });

    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      rotateY(x * 16);
      rotateX(y * -12);
    });

    hero.addEventListener('pointerleave', () => {
      rotateX(0);
      rotateY(0);
    });
  }
}
