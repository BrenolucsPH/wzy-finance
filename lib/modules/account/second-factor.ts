import {
  db,
  digest,
  decrypt,
  sms,
  verifyTotp,
  accountRate,
  type User,
} from "../../server";

/**
 * Confere o código da verificação em duas etapas e impede que ele seja usado
 * de novo. Devolve a mensagem de erro ou null quando o código é válido.
 */
export async function confirmSecondFactor(
  user: User,
  code: string,
  emailChallenge: "mfa-email" | "reset-email" = "mfa-email",
): Promise<string | null> {
  if (!user.mfa) return null;
  await accountRate("second-factor", user.id);
  if (user.mfa === "email") {
    const challenge = await db()
      .prepare(
        "DELETE FROM challenges WHERE user_id=? AND kind=? AND hash=? AND expires>? RETURNING id",
      )
      .bind(user.id, emailChallenge, await digest(code), Date.now())
      .first();
    return challenge
      ? null
      : "Envie e confirme o código de verificação recebido por email.";
  }
  if (user.mfa === "sms")
    return user.phone && (await sms(user.phone, code))
      ? null
      : "Confirme o código recebido por SMS.";
  const counter = await verifyTotp(
    await decrypt(user.totp!),
    code,
    user.totp_counter,
  );
  if (!counter) return "Informe um código válido do aplicativo autenticador.";
  const claimed = await db()
    .prepare("UPDATE users SET totp_counter=? WHERE id=? AND totp_counter<?")
    .bind(counter, user.id, counter)
    .run();
  return claimed.meta.changes ? null : "Código já utilizado.";
}
