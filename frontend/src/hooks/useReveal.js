import { useEffect } from 'react';

// Replicates the original vanilla-JS IntersectionObserver reveal-on-scroll
// effect for any element with the `.reveal` class rendered on the page.
export default function useReveal(deps = []) {
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('active');
        });
      },
      { root: null, threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
    );

    const els = document.querySelectorAll('.reveal');
    els.forEach((el) => obs.observe(el));

    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
