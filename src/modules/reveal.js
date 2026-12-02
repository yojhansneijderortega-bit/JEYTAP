import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Revela los bloques marcados con [data-reveal] al entrar en pantalla. */
export function initReveals() {
  const items = gsap.utils.toArray('[data-reveal]');
  if (!items.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.set(items, { opacity: 1, y: 0 });
    return;
  }

  items.forEach((item) => {
    gsap.to(item, {
      opacity: 1,
      y: 0,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: { trigger: item, start: 'top 88%', once: true },
    });
  });
}
