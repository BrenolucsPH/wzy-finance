"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { countFrame, reducedMotion } from "../../lib/motion";
import { money } from "../../lib/finance";
const useBrowserLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;
/** Marca que desliza até o item ativo do elemento em que está. */
export function Indicator() {
  const ref = useRef<HTMLSpanElement>(null);
  const place = useRef(() => {}),
    last = useRef<HTMLElement | null>(null);
  useBrowserLayoutEffect(() => {
    place.current = () => {
      const mark = ref.current,
        box = mark?.parentElement;
      if (!mark || !box) return;
      const active = box.querySelector<HTMLElement>(
        "[aria-current=page],[aria-selected=true],.selected",
      );
      if (!active) {
        mark.style.opacity = "0";
        delete mark.dataset.placed;
        return;
      }
      if (last.current !== active) {
        // Mantém o item ativo à vista em abas e menus que rolam.
        last.current = active;
        if (box.scrollWidth > box.clientWidth)
          box.scrollLeft =
            active.offsetLeft - (box.clientWidth - active.offsetWidth) / 2;
        if (
          active.offsetTop < box.scrollTop ||
          active.offsetTop + active.offsetHeight >
            box.scrollTop + box.clientHeight - 24
        )
          box.scrollTop = active.offsetTop - box.clientHeight / 2;
      }
      mark.style.opacity = "1";
      mark.style.width = active.offsetWidth + "px";
      mark.style.height = active.offsetHeight + "px";
      mark.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
      if (!mark.dataset.placed) {
        // Abrir a página não é um movimento: a marca só desliza depois que a
        // pessoa interage.
        if (navigator.userActivation?.hasBeenActive === false) return;
        void mark.offsetWidth;
        mark.dataset.placed = "true";
      }
    };
    place.current();
  });
  useEffect(() => {
    const box = ref.current?.parentElement;
    if (!box) return;
    const observer = new ResizeObserver(() => place.current());
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  return <span className="indicator" ref={ref} aria-hidden="true" />;
}
/** Valor que conta até o novo total quando muda; a primeira exibição é direta. */
export function Money({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null),
    shown = useRef(value);
  useBrowserLayoutEffect(() => {
    const text = ref.current?.firstChild,
      from = shown.current;
    if (!text || from === value) return;
    if (reducedMotion()) {
      shown.current = value;
      return;
    }
    let frame = 0;
    const start = performance.now(),
      step = (now: number) => {
        const progress = Math.max(0, (now - start) / 650);
        shown.current = countFrame(from, value, progress);
        text.nodeValue = money(shown.current);
        if (progress < 1) frame = requestAnimationFrame(step);
      };
    text.nodeValue = money(from);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span ref={ref}>{money(value)}</span>;
}
