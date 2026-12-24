import { AsyncLocalStorage } from "node:async_hooks";

type DatabaseContext =
  { userId: string; system?: false } | { system: true; userId?: never };
const context = new AsyncLocalStorage<DatabaseContext>();
const requests = new AsyncLocalStorage<string>();
export function withRequest<T>(id: string, operation: () => Promise<T>) {
  return requests.run(id, operation);
}

export function withOwner<T>(userId: string, operation: () => Promise<T>) {
  if (!userId) throw Error("OWNER_REQUIRED");
  return context.run({ userId }, operation);
}
export function withSystem<T>(operation: () => Promise<T>) {
  return context.run({ system: true }, operation);
}
function runtimeRole() {
  const role = process.env.WZY_TEST_SCHEMA
    ? process.env.WZY_TEST_SCHEMA + "_runtime"
    : "wzy_runtime";
  if (!/^wzy_(?:runtime|qa_[a-f0-9]{32}_runtime)$/.test(role))
    throw Error("INVALID_DATABASE_ROLE");
  return role;
}
type ScopedClient = {
  query: (sql: string) => Promise<unknown>;
  escapeLiteral: (value: string) => string;
};
/**
 * Abre a transação já com o papel restrito e o dono dos dados definidos.
 * Tudo segue em uma única ida ao banco; antes eram três por consulta.
 */
export async function beginScoped(client: ScopedClient, mode = "") {
  if (!["", " ISOLATION LEVEL REPEATABLE READ READ ONLY"].includes(mode))
    throw Error("INVALID_TRANSACTION_MODE");
  const current = context.getStore(),
    settings = {
      role: runtimeRole(),
      "wzy.user_id": current?.userId || "",
      "wzy.system": current?.system ? "1" : "0",
      "wzy.request_id": requests.getStore() || "",
      "wzy.enforce_context": "1",
    };
  await client.query(
    `BEGIN${mode};SELECT ` +
      Object.entries(settings)
        .map(
          ([name, value]) =>
            `set_config('${name}',${client.escapeLiteral(value)},true)`,
        )
        .join(","),
  );
}
