import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

export function useMotion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    // Keep the scroll clock in real time even when WebGL initialization drops a frame.
    gsap.ticker.lagSmoothing(0)
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ anchors: true, duration: 0.85, stopInertiaOnNavigate: true })
      const tick = (seconds: number) => lenis.raf(seconds * 1000)
      lenis.on('scroll', ScrollTrigger.update)
      // A native jump (keyboard, focus, history) may precede its scroll event.
      // Refresh the origin before Lenis computes the distance to the anchor.
      function syncAnchor(event: MouseEvent) {
        if (event.target instanceof Element && event.target.closest('a[href^="#"]')) lenis.resize()
      }
      document.addEventListener('click', syncAnchor)
      gsap.ticker.add(tick)
      const walk = document.querySelector('.walk')
      if (walk) {
        gsap.fromTo(
          '.feed',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: walk, start: 'top 70%', end: 'bottom 65%', scrub: true },
          },
        )
        walk
          .querySelectorAll('li')
          .forEach((item) =>
            ScrollTrigger.create({
              trigger: item,
              start: 'top 68%',
              end: 'max',
              toggleClass: 'connected',
            }),
          )
        gsap.fromTo(
          '.catalog',
          { clipPath: 'inset(0 0 0 100%)' },
          {
            clipPath: 'inset(0 0 0 0%)',
            ease: 'none',
            scrollTrigger: { trigger: '.catalog', start: 'top 100%', end: 'top 85%', scrub: true },
          },
        )
      }
      return () => {
        document.removeEventListener('click', syncAnchor)
        gsap.ticker.remove(tick)
        lenis.destroy()
      }
    })
    return () => media.revert()
  }, [])
}
