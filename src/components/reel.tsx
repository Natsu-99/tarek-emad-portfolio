"use client";
import { useLayoutEffect, useRef } from "react";
import styles from "./reel.module.css";

// Each plate and the type attached to it follow the native scroller. No tween
// queue, scroll interception, snap points or time-based initial hiding.
export function Reel({ kind }: { kind: string }) {
  const plate = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const world = plate.current!, scroll = world.parentElement!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const items = Array.from(scroll.querySelectorAll<HTMLElement>("[data-reel]"));
    let frame = 0, px = 0, py = 0;
    const active = new Set<HTMLElement>();
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        const node = target as HTMLElement;
        if (isIntersecting) active.add(node);
        else { active.delete(node); node.style.removeProperty("translate"); node.style.removeProperty("scale"); node.style.removeProperty("opacity"); }
      }
      request();
    }, {root:scroll,rootMargin:"25% 0px"});
    const render = () => {
      frame = 0;
      if (document.hidden || motion.matches || scroll.closest('[data-idle=true]')) return;
      const box = scroll.getBoundingClientRect(), h = box.height, y = scroll.scrollTop;
      const positions = [...active].map(node => {
        const rect = node.getBoundingClientRect();
        const top = rect.top - box.top - (parseFloat(node.style.translate.split(" ")[1]) || 0) + (rect.height - node.offsetHeight) / 2;
        const start = Math.max(0, Math.min(1,(top/h - .66)/.41));
        const end = Math.max(0, Math.min(1,(.29 - (top+node.offsetHeight)/h)/.37));
        return {node, t:start*start-end*end};
      });
      const progress = y / Math.max(1,scroll.scrollHeight-h);
      world.style.transform = 'translate3d('+px+'px,'+(py-40*progress)+'px,0) rotate('+(progress*64)+'deg)';
      for (const {node,t} of positions) {
        const role = node.dataset.reel, image = role==='image', title = role==='title', rule=role==='line';
        const x = t*(title ? -64 : image ? 18 : rule ? -30 : 0), dy = t*(image ? 52 : title ? 30 : 16);
        if (image && node.firstElementChild instanceof HTMLElement) {
          node.firstElementChild.style.translate = '0 '+(-t * 22).toFixed(1)+'px';
        }
        node.style.translate = x.toFixed(1)+'px '+dy.toFixed(1)+'px';
        node.style.opacity = String(1-Math.abs(t)*(title||image ? .76 : .34));
        if (role!=='copy') node.style.scale = [1-Math.abs(t)*(rule ? .6 : image ? .074 : .11),1+Math.abs(t)*(title ? .19 : 0)].join(' ');
      }
    };
    function request() { if (!frame && !motion.matches && !document.hidden) frame=requestAnimationFrame(render); }
    const pointer = (event:PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      px = (event.clientX / innerWidth-.5)*48; py = (event.clientY/innerHeight-.5)*32; request();
    };
    const update = () => {
      observer.disconnect(); active.clear();
      for (const node of items) {
        if (motion.matches) { if (node.dataset.reel === "image" && node.firstElementChild instanceof HTMLElement) node.firstElementChild.style.removeProperty("translate"); node.style.removeProperty('scale'); node.style.removeProperty('translate'); node.style.removeProperty('opacity'); }
        else observer.observe(node);
      }
      if (motion.matches) world.style.removeProperty('transform');
      request();
    };
    update();
    scroll.addEventListener('scroll',request,{passive:true}); scroll.addEventListener('pointermove',pointer,{passive:true});
    window.addEventListener('resize',request); document.addEventListener('visibilitychange',request); motion.addEventListener('change',update);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); scroll.removeEventListener('scroll',request); scroll.removeEventListener('pointermove',pointer); window.removeEventListener('resize',request); document.removeEventListener('visibilitychange',request); motion.removeEventListener('change',update); };
  }, [kind]);
  return <div aria-hidden="true" className={styles.world} ref={plate} data-world={kind}>
    <div>{Array.from({length:9},(_,i)=><i key={i} style={{inset:(i*2.3)+'%',rotate:(i*6)+'deg'}} />)}</div>
  </div>;
}
