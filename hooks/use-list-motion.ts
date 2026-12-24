"use client";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { EASE, listChanges, reducedMotion } from "../lib/motion";
type Snapshot = { ids: string[]; width: number; places: Map<string, DOMRect> };
/** Move as linhas que ficaram e destaca as que chegaram quando a lista muda. */
export function useListMotion(ref: RefObject<HTMLElement | null>) {
  const previous = useRef<Snapshot | null>(null);
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) {
      previous.current = null;
      return;
    }
    const origin = box.getBoundingClientRect(),
      nodes = Array.from(
        box.querySelectorAll<HTMLElement>(":scope > [data-record]"),
      ),
      ids = nodes.map((node) => node.dataset.record!),
      places = new Map(
        nodes.map((node, i) => [
          ids[i],
          new DOMRect(
            node.offsetLeft - box.offsetLeft,
            node.offsetTop - box.offsetTop,
          ),
        ]),
      ),
      old = previous.current;
    previous.current = { ids, width: origin.width, places };
    if (
      !old ||
      old.width !== origin.width ||
      old.ids.join() === ids.join() ||
      reducedMotion()
    )
      return;
    const { kept, added } = listChanges(old.ids, ids);
    nodes.forEach((node, i) => {
      const id = ids[i];
      if (added.includes(id))
        node.animate(
          { opacity: [0, 1], transform: ["translateY(-10px)", "none"] },
          { duration: 420, easing: EASE },
        );
      else if (kept.includes(id)) {
        const from = old.places.get(id)!,
          to = places.get(id)!,
          x = from.x - to.x,
          y = from.y - to.y;
        if (x || y)
          node.animate(
            { transform: [`translate(${x}px, ${y}px)`, "none"] },
            { duration: 420, easing: EASE },
          );
      }
    });
  });
}
