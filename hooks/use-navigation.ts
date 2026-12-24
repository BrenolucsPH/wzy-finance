"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { navigationLabels } from "../lib/navigation";
function fromUrl() {
  if (typeof location === "undefined") return "Visão geral";
  const selected = new URLSearchParams(location.search).get("page");
  return selected &&
    (navigationLabels.includes(selected as never) ||
      selected === "Configurações")
    ? selected
    : "Visão geral";
}
export function useNavigation() {
  const [{ page, visit }, setView] = useState({
      page: "Visão geral",
      visit: 0,
    }),
    toTop = useRef(false);
  useEffect(() => {
    const read = () => setView((v) => ({ ...v, page: fromUrl() })),
      initial = setTimeout(read, 0);
    window.addEventListener("popstate", read);
    return () => {
      clearTimeout(initial);
      window.removeEventListener("popstate", read);
    };
  }, []);
  // Roda depois que o menu do celular devolve a posição anterior da página.
  useEffect(() => {
    if (!toTop.current) return;
    toTop.current = false;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [visit]);
  const navigate = useCallback((next: string) => {
    const url = new URL(location.href);
    url.searchParams.set("page", next);
    url.searchParams.delete("reset");
    url.searchParams.delete("section");
    history.pushState(null, "", url.pathname + url.search);
    toTop.current = true;
    setView((v) => ({ page: next, visit: v.visit + 1 }));
  }, []);
  return { page, navigate };
}
