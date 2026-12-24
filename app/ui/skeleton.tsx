"use client";
import type { ReactNode } from "react";
/** Ocupa a linha de texto em que está: a altura é a mesma do conteúdo final. */
function Bone({ w = "100%", tile = false }: { w?: string; tile?: boolean }) {
  return (
    <span
      className={tile ? "bone bone-tile" : "bone"}
      style={tile ? undefined : { width: w }}
      aria-hidden="true"
    />
  );
}
const times = (n: number, render: (i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => render(i));
function Heading({ action = false, detail = false }) {
  return (
    <div className="card-heading">
      <div>
        <h2>
          <Bone w="10rem" />
        </h2>
        {detail && (
          <p>
            <Bone w="15rem" />
          </p>
        )}
      </div>
      {action && <Bone w="4rem" />}
    </div>
  );
}
export function RowsSkeleton({
  rows = 6,
  compact = false,
}: {
  rows?: number;
  compact?: boolean;
}) {
  return (
    <div className="table-scroll">
      <table className="transaction-table">
        <thead>
          <tr>
            {times(compact ? 5 : 6, (i) => (
              <th key={i}>
                <Bone w="4rem" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {times(rows, (i) => (
            <tr key={i}>
              <td>
                <div className="transaction-name">
                  <Bone tile />
                  <span>
                    <b>
                      <Bone w={["8rem", "6rem", "9.5rem"][i % 3]} />
                    </b>
                    <small>
                      <Bone w="5rem" />
                    </small>
                  </span>
                </div>
              </td>
              <td>
                <span className="category">
                  <Bone w="4.5rem" />
                </span>
              </td>
              <td>
                <Bone w="2.5rem" />
              </td>
              <td>
                <Bone w="5rem" />
              </td>
              <td>
                <span className="status">
                  <Bone w="3.5rem" />
                </span>
              </td>
              {!compact && (
                <td>
                  <div className="row-actions">
                    <Bone tile />
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function ListSkeleton({ rows = 4 }) {
  return (
    <>
      {times(rows, (i) => (
        <div className="recurring-row" key={i}>
          <Bone tile />
          <div className="grow">
            <b>
              <Bone w={["9rem", "7rem"][i % 2]} />
            </b>
            <small>
              <Bone w="11rem" />
            </small>
          </div>
          <div className="bill-value">
            <b>
              <Bone w="5rem" />
            </b>
            <small>
              <Bone w="4rem" />
            </small>
          </div>
        </div>
      ))}
    </>
  );
}
function CardsSkeleton({ action = false, cards = 3 }) {
  return (
    <div className="cards-grid">
      {times(cards, (i) => (
        <section className="card plan-card" key={i}>
          <div className="group-heading">
            <Bone tile />
            <h2 className="grow">
              <Bone w="7rem" />
            </h2>
          </div>
          <strong className="plan-value">
            <Bone w="9rem" />
          </strong>
          <p className="subtle">
            <Bone w="8rem" />
          </p>
          <div className="progress" />
          <div className="group-details">
            <Bone w="6rem" />
            <Bone w="4rem" />
          </div>
          {action && (
            <span className="button full">
              <Bone w="8rem" />
            </span>
          )}
        </section>
      ))}
    </div>
  );
}
function TabsSkeleton({ tabs = 4 }) {
  return (
    <div className="account-tabs feature-tabs">
      {times(tabs, (i) => (
        <span className="tab-bone" key={i}>
          <Bone w="6rem" />
        </span>
      ))}
    </div>
  );
}
function SummarySkeleton() {
  return (
    <div className="mini-summary">
      {times(3, (i) => (
        <span key={i}>
          <Bone w="6rem" />{" "}
          <b>
            <Bone w="7rem" />
          </b>
        </span>
      ))}
    </div>
  );
}
function OverviewSkeleton() {
  return (
    <>
      <div className="metrics">
        <section className="metric balance-card">
          <div className="metric-label">
            <Bone w="8rem" />
          </div>
          <div className="balance-value">
            <strong>
              <Bone w="13rem" />
            </strong>
            <p>
              <Bone w="6rem" />
            </p>
          </div>
        </section>
        {times(3, (i) => (
          <section className="metric" key={i}>
            <Bone tile />
            <div className="metric-label">
              <Bone w="7rem" />
            </div>
            <strong>
              <Bone w="7rem" />
            </strong>
            <p>
              <Bone w="8rem" />
            </p>
          </section>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="card cash-flow">
          <Heading detail />
          <div className="chart chart-bone" />
          <div className="chart-footer">
            <Bone w="9rem" />
          </div>
        </section>
        <section className="card upcoming">
          <Heading action />
          {times(3, (i) => (
            <div className="bill-row" key={i}>
              <Bone tile />
              <div>
                <b>
                  <Bone w="7rem" />
                </b>
                <small>
                  <Bone w="6rem" />
                </small>
              </div>
              <div className="bill-value">
                <b>
                  <Bone w="4.5rem" />
                </b>
                <small>
                  <Bone w="3rem" />
                </small>
              </div>
            </div>
          ))}
        </section>
        <section className="card transactions">
          <Heading action />
          <RowsSkeleton rows={4} compact />
        </section>
        <section className="card subscriptions">
          <Heading action />
          <ListSkeleton rows={2} />
        </section>
      </div>
    </>
  );
}
function screen(page: string) {
  switch (page) {
    case "Visão geral":
      return <OverviewSkeleton />;
    case "Transações":
      return (
        <section className="card">
          <div className="filterbar">
            {times(5, (i) => (
              <span className="field-bone" key={i}>
                <Bone w="60%" />
              </span>
            ))}
          </div>
          <RowsSkeleton />
        </section>
      );
    case "Contas recorrentes":
      return (
        <>
          <SummarySkeleton />
          <section className="card">
            <ListSkeleton />
          </section>
        </>
      );
    case "Assinaturas em grupo":
    case "Metas":
    case "Dívidas":
      return <CardsSkeleton action />;
    case "Orçamentos":
      return <CardsSkeleton />;
    case "Contas e cartões":
      return (
        <>
          <TabsSkeleton />
          <div className="section-heading">
            <h2>
              <Bone w="8rem" />
            </h2>
          </div>
          <CardsSkeleton />
        </>
      );
    case "Relatórios":
      return (
        <>
          <SummarySkeleton />
          <div className="dashboard-grid">
            <section className="card">
              <Heading />
              <div className="chart chart-bone" />
            </section>
            <section className="card">
              <Heading />
              <ListSkeleton rows={3} />
            </section>
          </div>
        </>
      );
    case "Dispositivos":
    case "Atividade":
    case "Usuários":
      return <ListSkeleton rows={3} />;
    case "Arquivos":
      return (
        <section className="card file-list">
          <Heading action />
          <ListSkeleton rows={3} />
        </section>
      );
    case "Configurações":
      return (
        <div className="settings-grid">
          {times(2, (i) => (
            <section className="card settings-card" key={i}>
              <Heading detail />
              <ListSkeleton />
            </section>
          ))}
        </div>
      );
    default:
      return (
        <>
          {page !== "Conciliação" && <TabsSkeleton />}
          <section className="card hub-card">
            <Heading detail />
            <ListSkeleton />
          </section>
        </>
      );
  }
}
export function PageSkeleton({ page = "Visão geral" }: { page?: string }) {
  return (
    <div className="page-skeleton" aria-busy="true">
      <span className="sr-only" role="status">
        Carregando {page}…
      </span>
      {screen(page)}
    </div>
  );
}
