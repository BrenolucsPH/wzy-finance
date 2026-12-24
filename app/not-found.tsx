import type { Metadata } from "next";
import Link from "next/link";
import { HorseMark } from "./ui/brand";
export const metadata: Metadata = { title: "Página não encontrada | WZY" };
export default function NotFound() {
  return (
    <main className="recovery-page">
      <HorseMark size={52} />
      <h1>Esta página não existe.</h1>
      <p>
        O endereço pode ter mudado ou sido digitado com algum erro. Seus
        registros continuam no lugar.
      </p>
      <Link className="button primary" href="/">
        Ir para o início
      </Link>
    </main>
  );
}
