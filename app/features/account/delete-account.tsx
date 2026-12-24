"use client";
import { useState, type FormEvent } from "react";
import { Download, Trash2 } from "lucide-react";
import { requestJSON, type Person } from "../../../lib/client";
import { exportArchive } from "../../../lib/exports";
import { removeVault } from "../../../lib/offline";
import { Modal } from "../../ui/modal";
import { Ripple } from "../../motion-ui";
export function DeleteAccount({
  user,
  onDeleted,
}: {
  user: Person;
  onDeleted: (message: string) => void;
}) {
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(""),
    [error, setError] = useState(""),
    [note, setNote] = useState("");
  async function run(task: string, action: () => Promise<void>) {
    setBusy(task);
    setError("");
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }
  function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = Object.fromEntries(new FormData(ev.currentTarget));
    void run("delete", async () => {
      const result = await requestJSON<{ message: string }>("account/delete", {
        password: form.password,
        confirmation: String(form.confirmation).trim().toUpperCase(),
        code: form.code || undefined,
      });
      // O cofre deste aparelho pertence à conta que acabou de ser excluída.
      await removeVault(user.id).catch(() => {});
      setOpen(false);
      onDeleted(result.message);
    });
  }
  return (
    <section className="card settings-card delete-account">
      <div>
        <h2>Excluir minha conta</h2>
        <p className="subtle">
          Apaga seu perfil, registros, comprovantes e cópias. Não dá para
          desfazer.
        </p>
      </div>
      <button
        className="button danger-button"
        onClick={() => {
          setError("");
          setNote("");
          setOpen(true);
        }}
      >
        <Trash2 size={16} />
        Excluir conta
      </button>
      {open && (
        <Modal
          title="Excluir minha conta"
          onClose={() => {
            if (busy !== "delete") setOpen(false);
          }}
        >
          <p>
            Seus lançamentos, contas, metas, arquivos enviados e cópias de
            segurança serão apagados. Os grupos que você compartilhou deixam de
            aparecer para os participantes.
          </p>
          <button
            type="button"
            className="button"
            disabled={!!busy}
            onClick={() =>
              run("export", async () => {
                await exportArchive();
                setNote("Sua cópia foi baixada.");
              })
            }
          >
            {busy === "export" ? (
              <Ripple small label="Preparando sua cópia" />
            ) : (
              <Download size={16} />
            )}
            Baixar meus dados antes
          </button>
          <form className="entry-form" onSubmit={submit}>
            <label>
              Senha atual
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {user.mfa && user.mfa !== "totp" && (
              <button
                type="button"
                className="button"
                disabled={!!busy}
                onClick={() =>
                  run("code", async () =>
                    setNote(
                      (
                        await requestJSON<{ message: string }>(
                          "auth/mfa/send",
                          {},
                        )
                      ).message,
                    ),
                  )
                }
              >
                Enviar código de confirmação
              </button>
            )}
            {user.mfa && (
              <label>
                Código de verificação
                <input
                  name="code"
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  minLength={6}
                  maxLength={6}
                  placeholder="000000"
                  required
                />
              </label>
            )}
            <label>
              Digite EXCLUIR para confirmar
              <input
                name="confirmation"
                autoComplete="off"
                autoCapitalize="characters"
                pattern="\s*[Ee][Xx][Cc][Ll][Uu][Ii][Rr]\s*"
                title="Digite EXCLUIR"
                required
              />
            </label>
            {note && (
              <p className="subtle" role="status">
                {note}
              </p>
            )}
            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}
            <div className="form-actions">
              <button
                type="button"
                className="button"
                disabled={busy === "delete"}
                onClick={() => setOpen(false)}
              >
                Cancelar
              </button>
              <button className="button danger-button" disabled={!!busy}>
                {busy === "delete" ? (
                  <>
                    <Ripple small label="Excluindo" />
                    Excluindo…
                  </>
                ) : (
                  "Excluir definitivamente"
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
