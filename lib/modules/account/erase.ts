import { bucket } from "../../storage";
import { transaction } from "../../postgres";
import { withSystem } from "../../database-context";

/**
 * Exclui a conta e tudo o que pertence a ela. O banco é apagado em uma única
 * transação; só depois os arquivos privados são removidos do armazenamento.
 */
export async function eraseAccount(userId: string) {
  const pathnames = await withSystem(() =>
    transaction(async (client) => {
      const locked = await client.query(
        "SELECT id FROM users WHERE id=$1 FOR UPDATE",
        [userId],
      );
      if (!locked.rows.length) throw Error("ACCOUNT_NOT_FOUND");
      const stored = await client.query(
        `SELECT $1||'/'||id AS pathname FROM files WHERE user_id=$1
         UNION SELECT $1||'/'||id FROM uploads WHERE user_id=$1
         UNION SELECT pathname FROM backup_archives WHERE user_id=$1
         UNION SELECT pathname FROM restore_uploads WHERE user_id=$1`,
        [userId],
      );
      // Libera, só nesta transação, a trava das movimentações protegidas.
      await client.query("SELECT set_config('wzy.erase_account',$1,true)", [
        userId,
      ]);
      await client.query(
        "UPDATE collaboration_members SET status='revoked',member_user_id=NULL WHERE member_user_id=$1",
        [userId],
      );
      for (const statement of [
        "DELETE FROM collaboration_members WHERE owner_id=$1",
        "DELETE FROM investment_operations WHERE user_id=$1",
        "DELETE FROM investment_positions WHERE user_id=$1",
        "DELETE FROM invoice_cycles WHERE user_id=$1",
        "DELETE FROM reconciliation_keys WHERE user_id=$1",
        "DELETE FROM records WHERE user_id=$1",
        "DELETE FROM users WHERE id=$1",
      ])
        await client.query(statement, [userId]);
      return stored.rows.map((row) => String(row.pathname));
    }),
  );
  const pending = await removeFiles(pathnames);
  // Sem identificar a pessoa: apenas quantos arquivos ficaram para trás.
  if (pending) console.error("Account erasure left private files", pending);
  return { files: pathnames.length, pending };
}
async function removeFiles(pathnames: string[], attempts = 3): Promise<number> {
  const failed: string[] = [];
  for (let start = 0; start < pathnames.length; start += 10) {
    const batch = pathnames.slice(start, start + 10),
      results = await Promise.allSettled(batch.map((p) => bucket.delete(p)));
    results.forEach((result, index) => {
      if (result.status === "rejected") failed.push(batch[index]);
    });
  }
  return failed.length && attempts > 1
    ? removeFiles(failed, attempts - 1)
    : failed.length;
}
