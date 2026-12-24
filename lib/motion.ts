export const EASE = "cubic-bezier(.2,.8,.2,1)";

export function reducedMotion() {
  return (
    typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Valor em centavos exibido em um instante da contagem. Termina exato. */
export function countFrame(from: number, to: number, progress: number) {
  if (progress >= 1) return to;
  if (progress <= 0) return from;
  return Math.round(from + (to - from) * (1 - (1 - progress) ** 4));
}

/**
 * Compara duas versões de uma lista. Só há movimento quando parte dos itens
 * continua na tela; trocar de mês ou de filtro não faz as linhas viajarem.
 */
export function listChanges(before: string[], after: string[]) {
  const old = new Set(before),
    kept = after.filter((id) => old.has(id));
  if (!kept.length) return { kept: [], added: [] };
  return { kept, added: after.filter((id) => !old.has(id)) };
}

/** Aplica uma mudança visual da página inteira com transição, se houver suporte. */
export function crossfade(update: () => void) {
  if (reducedMotion() || !("startViewTransition" in document)) {
    update();
    return;
  }
  const transition = document.startViewTransition(update);
  // Uma transição interrompida por outra rejeita estas promessas; não é erro.
  transition.ready.catch(() => {});
  transition.finished.catch(() => {});
}

/** Retira da tela os elementos de um registro que o servidor já excluiu. */
export async function leave(id: string) {
  if (reducedMotion() || document.hidden) return;
  const nodes = document.querySelectorAll<HTMLElement>(
    `[data-record="${CSS.escape(id)}"]`,
  );
  if (!nodes.length) return;
  await Promise.race([
    Promise.allSettled(
      Array.from(
        nodes,
        (node) =>
          node.animate(
            { opacity: [1, 0], transform: ["none", "translateX(-14px)"] },
            { duration: 190, easing: "ease-in", fill: "forwards" },
          ).finished,
      ),
    ),
    new Promise((resolve) => setTimeout(resolve, 260)),
  ]);
}
