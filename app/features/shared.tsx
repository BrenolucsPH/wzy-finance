"use client";
import { useRef, useState, type CSSProperties } from "react";
import { CellWall } from "../ui/brand";
import { Money } from "../ui/motion";
import { useListMotion } from "../../hooks/use-list-motion";
import { FinancialHistory } from "./transactions/history";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  CalendarDays,
  Check,
  Download,
  Eye,
  EyeOff,
  History as HistoryIcon,
  Music,
  Play,
  Trash2,
  Pencil,
  Users,
} from "lucide-react";
import { money, split, totals, balance, type Entry } from "../../lib/finance";
import { Empty } from "../components";
export type Actions = {
  authenticated?: boolean;
  refresh?: () => Promise<void>;
  entries: Entry[];
  month: string;
  edit: (kind: Entry["kind"], e?: Entry) => void;
  save: (e: Entry) => Promise<void>;
  remove: (e: Entry) => void;
  pay: (e: Entry) => void;
  navigate: (s: string) => void;
  notify: (s: string) => void;
};
export const isPaid = (e: Entry, entries: Entry[], month: string) =>
  !!e.paidMonths?.includes(month) ||
  !!e._paidMonths?.includes(month) ||
  entries.some(
    (t) =>
      t.sourceId === e.id && t.sourceMonth === month && t.status === "paid",
  );
export function debtProgress(e: Entry, entries: Entry[]) {
  const n =
    (e.paidInstallments || 0) +
    (e._paidCount ??
      entries.filter((t) => t.sourceId === e.id && t.status === "paid").length);
  const parts = split(e.amount, e.installments || 1);
  return {
    count: n,
    remaining: parts.slice(n).reduce((a, b) => a + b, 0),
    next: parts[n] || 0,
  };
}
export function CashChart({
  entries,
  month,
}: {
  entries: Entry[];
  month: string;
}) {
  const count = new Date(
    Number(month.slice(0, 4)),
    Number(month.slice(5, 7)),
    0,
  ).getDate();
  let inc = 0,
    exp = 0;
  const daily = entries.find((e) => e._summary)?._summary?.daily;
  const points = Array.from({ length: count }, (_, i) => {
    (daily
      ? daily.map((d) => ({
          kind: "transaction",
          status: "paid",
          type: d.type,
          date: d.date,
          amount: Number(d.total),
        }))
      : entries
    )
      .filter(
        (e) =>
          e.kind === "transaction" &&
          e.status === "paid" &&
          e.type !== "transfer" &&
          e.date === `${month}-${String(i + 1).padStart(2, "0")}`,
      )
      .forEach((e) =>
        e.type === "income" ? (inc += e.amount) : (exp += e.amount),
      );
    return { inc, exp };
  });
  const max = Math.max(inc, exp, 10000) * 1.12;
  const [day, setDay] = useState<number | null>(null);
  const place = (i: number) => (i / (count - 1)) * 100,
    level = (value: number) => 100 - (value / max) * 100;
  const path = (key: "inc" | "exp") =>
    points
      .map((p, i) => `${i ? "L" : "M"}${place(i)},${level(p[key])}`)
      .join(" ");
  const income = path("inc"),
    active = day === null ? null : points[day],
    monthName = new Date(month + "-02T12:00:00")
      .toLocaleString("pt-BR", { month: "short" })
      .replace(".", "");
  return (
    <div className="chart">
      <div className="chart-labels">
        {[1, 0.75, 0.5, 0.25, 0].map((x) => (
          <span key={x}>
            {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
              notation: "compact",
              maximumFractionDigits: 0,
            }).format((max * x) / 100)}
          </span>
        ))}
      </div>
      <div className="chart-canvas">
        <div
          className="chart-plot"
          role="group"
          tabIndex={0}
          aria-label="Gráfico do mês. Use as setas para ver cada dia."
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            setDay(
              Math.min(
                count - 1,
                Math.max(
                  0,
                  Math.round(
                    ((e.clientX - box.left) / box.width) * (count - 1),
                  ),
                ),
              ),
            );
          }}
          onPointerLeave={() => setDay(null)}
          onBlur={() => setDay(null)}
          onKeyDown={(e) => {
            const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!step) return;
            e.preventDefault();
            setDay((d) =>
              Math.min(
                count - 1,
                Math.max(0, d === null ? (step > 0 ? 0 : count - 1) : d + step),
              ),
            );
          }}
        >
          <div className="chart-grid" />
          <svg
            key={month}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            role="img"
            aria-label={`Receitas acumuladas ${money(inc)} e despesas acumuladas ${money(exp)}`}
          >
            <path className="chart-area" d={`${income} L100,100 L0,100 Z`} />
            <path className="chart-expense" d={path("exp")} />
            <path className="chart-income" d={income} />
          </svg>
          {active && day !== null && (
            <>
              <i className="chart-cursor" style={{ left: place(day) + "%" }} />
              <i
                className="chart-dot income-dot"
                style={{ left: place(day) + "%", top: level(active.inc) + "%" }}
              />
              <i
                className="chart-dot expense-dot"
                style={{ left: place(day) + "%", top: level(active.exp) + "%" }}
              />
              <div
                className="chart-tip"
                role="status"
                style={
                  day > count / 2
                    ? { right: 100 - place(day) + "%" }
                    : { left: place(day) + "%" }
                }
              >
                <small>
                  Até {String(day + 1).padStart(2, "0")} {monthName}
                </small>
                <span>
                  <i className="income-dot" />
                  <b>{money(active.inc)}</b> receitas
                </span>
                <span>
                  <i className="expense-dot" />
                  <b>{money(active.exp)}</b> despesas
                </span>
              </div>
            </>
          )}
        </div>
        <div className="chart-x" aria-hidden="true">
          {[1, 5, 10, 15, 20, 25, count].map((d) => (
            <span key={d} style={{ left: place(d - 1) + "%" }}>
              {String(d).padStart(2, "0")} {monthName}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
export function Metrics({ entries, month }: Actions) {
  const [hidden, setHidden] = useState(false);
  const t = totals(entries, month);
  const accounts = entries.filter((e) => e.kind === "account");
  const unpaid = entries.filter(
    (e) =>
      ["recurring", "debt"].includes(e.kind) &&
      !isPaid(e, entries, month) &&
      (e.kind !== "debt" || debtProgress(e, entries).remaining > 0),
  );
  const pending =
    t.pending +
    unpaid.reduce(
      (a, e) =>
        a + (e.kind === "debt" ? debtProgress(e, entries).next : e.amount),
      0,
    );
  const display = (v: number) => (hidden ? "••••••" : <Money value={v} />),
    available = accounts.reduce((n, a) => n + balance(a, entries), 0);
  return (
    <div className="metrics">
      <section className="metric balance-card">
        <CellWall name="saldo" />
        <div className="metric-label">
          Saldo disponível{" "}
          <button
            onClick={() => setHidden(!hidden)}
            aria-label={hidden ? "Mostrar valores" : "Ocultar valores"}
          >
            {hidden ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <div className="balance-value">
          <strong
            style={{ "--digits": money(available).length } as CSSProperties}
          >
            {display(available)}
          </strong>
          <p>
            Em {accounts.length} {accounts.length === 1 ? "conta" : "contas"}
          </p>
        </div>
      </section>
      <section className="metric">
        <span className="icon-box green">
          <ArrowDownLeft size={20} />
        </span>
        <div className="metric-label">Receitas do mês</div>
        <strong>{display(t.income)}</strong>
        <p>Recebidas neste mês</p>
      </section>
      <section className="metric">
        <span className="icon-box orange">
          <ArrowUpRight size={20} />
        </span>
        <div className="metric-label">Despesas do mês</div>
        <strong>{display(t.expense)}</strong>
        <p>Pagamentos concluídos</p>
      </section>
      <section className="metric">
        <span className="icon-box blue">
          <CalendarDays size={20} />
        </span>
        <div className="metric-label">A pagar</div>
        <strong>{display(pending)}</strong>
        <p>{unpaid.length} vencimentos no mês</p>
      </section>
    </div>
  );
}
export function ServiceIcon({ e }: { e: Entry }) {
  return (
    <div className="service-icon" style={{ background: e.color }}>
      {/youtube/i.test(e.name) ? (
        <Play size={18} fill="white" />
      ) : /spotify/i.test(e.name) ? (
        <Music size={18} />
      ) : (
        <Users size={18} />
      )}
    </div>
  );
}
export function TransactionTable({
  list,
  compact,
  ...p
}: Actions & {
  list: Entry[];
  compact?: boolean;
}) {
  const [historyRecord, setHistoryRecord] = useState<Entry>(),
    body = useRef<HTMLTableSectionElement>(null);
  useListMotion(body);
  if (!list.length)
    return (
      <Empty
        title="Nenhuma transação por aqui"
        detail="Adicione receitas e despesas para acompanhar seu mês."
      />
    );
  return (
    <>
      {historyRecord && (
        <FinancialHistory
          entry={historyRecord}
          onClose={() => setHistoryRecord(undefined)}
        />
      )}
      <div
        className="table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Transações"
      >
        <table className="transaction-table">
          <thead>
            <tr>
              <th>Descrição</th>
              <th>Categoria</th>
              <th>Data</th>
              <th>Valor</th>
              <th>Status</th>
              {!compact && <th>Ações</th>}
            </tr>
          </thead>
          <tbody ref={body}>
            {list.map((e) => (
              <tr key={e.id} data-record={e.id}>
                <td>
                  <div className="transaction-name">
                    <span
                      className={`transaction-icon ${e.type === "income" ? "green" : e.type === "expense" ? "orange" : ""}`}
                    >
                      {e.type === "income" ? (
                        <ArrowDownLeft size={17} />
                      ) : e.type === "transfer" ? (
                        <ArrowLeftRight size={17} />
                      ) : (
                        <ArrowUpRight size={17} />
                      )}
                    </span>
                    <span>
                      <b>{e.name}</b>
                      <small>
                        {p.entries.find((a) => a.id === e.accountId)?.name}
                        {e.type === "transfer"
                          ? " → " +
                            p.entries.find((a) => a.id === e.targetId)?.name
                          : ""}
                      </small>
                    </span>
                  </div>
                </td>
                <td data-label="Categoria">
                  <span className="category">
                    {e.type === "transfer"
                      ? "Transferência"
                      : e.category || "Outros"}
                  </span>
                </td>
                <td data-label="Data">
                  {e.date?.split("-").reverse().slice(0, 2).join("/")}
                </td>
                <td
                  data-label="Valor"
                  className={e.type === "income" ? "positive" : ""}
                >
                  {e.type === "income" ? "+" : e.type === "expense" ? "−" : ""}{" "}
                  {money(e.amount)}
                </td>
                <td data-label="Status">
                  <span
                    className={`status ${e.status === "pending" ? "pending" : ""}`}
                  >
                    {e.status === "paid" ? (
                      <Check size={12} />
                    ) : (
                      <CalendarDays size={12} />
                    )}{" "}
                    {e.status === "paid"
                      ? e.type === "income"
                        ? "Recebida"
                        : "Pago"
                      : "Pendente"}
                  </span>
                </td>
                {!compact && (
                  <td>
                    <div className="row-actions">
                      {e.attachmentId && (
                        <a
                          href={"/api/files/" + e.attachmentId}
                          aria-label="Baixar comprovante"
                        >
                          <Download size={15} />
                        </a>
                      )}
                      {p.authenticated && (
                        <button
                          onClick={() => setHistoryRecord(e)}
                          title={"Histórico de " + e.name}
                          aria-label={"Histórico de " + e.name}
                        >
                          <HistoryIcon size={15} />
                        </button>
                      )}
                      {!e.sourceId &&
                        !e.financialActivity &&
                        !e.adjustmentReason &&
                        !e.invoicePaymentCycle && (
                          <>
                            <button
                              onClick={() => p.edit("transaction", e)}
                              title="Editar"
                            >
                              <Pencil size={15} />
                            </button>
                            {e.status === "pending" && (
                              <button
                                onClick={() =>
                                  p
                                    .save({ ...e, status: "paid" })
                                    .catch((err) => p.notify(err.message))
                                }
                                title="Marcar como pago"
                              >
                                <Check size={16} />
                              </button>
                            )}
                            <button onClick={() => p.remove(e)} title="Excluir">
                              <Trash2 size={15} />
                            </button>
                          </>
                        )}
                      {(e.sourceId ||
                        e.financialActivity ||
                        e.adjustmentReason ||
                        e.invoicePaymentCycle) && (
                        <span className="subtle">Vinculada</span>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
