import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams, Link } from "react-router";
import { DefaultInput } from "../../components/DefaultInput";
import { showMessage } from "../../adapters/showMessage";
import { authAdapter } from "../../adapters/authAdapter";
import styles from "./styles.module.css";

export function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get("token") || "";

  const [token, setToken] = useState(tokenFromUrl);
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    showMessage.dismiss();

    if (!token.trim()) { showMessage.warn("Informe o token de recuperação"); return; }
    if (password.length < 6) { showMessage.warn("A senha deve ter no mínimo 6 caracteres"); return; }
    if (password !== passwordConfirm) { showMessage.warn("As senhas não coincidem"); return; }

    setLoading(true);
    try {
      await authAdapter.resetPassword(token.trim(), password);
      showMessage.success("Senha redefinida com sucesso! Faça login.");
      navigate("/");
    } catch (err: any) {
      showMessage.error(err.message || "Erro ao redefinir senha");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <h1 className={styles.title}>Nova senha</h1>
        <p className={styles.subtitle}>Defina sua nova senha de acesso.</p>

        <form onSubmit={handleSubmit}>
          {!tokenFromUrl && (
            <div className={styles.field}>
              <DefaultInput
                id="reset-token"
                labelText="Token de recuperação"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            </div>
          )}
          <div className={styles.field}>
            <DefaultInput
              id="reset-pass"
              labelText="Nova senha (mín. 6 caracteres)"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className={styles.field}>
            <DefaultInput
              id="reset-pass-confirm"
              labelText="Confirmar nova senha"
              type="password"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
            />
          </div>
          <button type="submit" className={styles.btnPrimary} disabled={loading}>
            {loading ? "Salvando..." : "Redefinir senha"}
          </button>
        </form>

        <div className={styles.backLink}>
          <Link to="/" className={styles.link}>← Voltar ao login</Link>
        </div>
      </div>
    </div>
  );
}
