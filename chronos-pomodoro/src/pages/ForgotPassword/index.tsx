import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { DefaultInput } from "../../components/DefaultInput";
import { showMessage } from "../../adapters/showMessage";
import { authAdapter } from "../../adapters/authAdapter";
import styles from "./styles.module.css";

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    showMessage.dismiss();

    if (!email.includes("@")) {
      showMessage.warn("Informe um e-mail válido");
      return;
    }

    setLoading(true);
    try {
      const data = await authAdapter.forgotPassword(email.trim());
      setSent(true);
      showMessage.success("Instruções enviadas!");
      if (data.devResetToken) {
        setDevToken(data.devResetToken);
      }
    } catch (err: any) {
      showMessage.error(err.message || "Erro ao solicitar recuperação");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <h1 className={styles.title}>Recuperar senha</h1>
        <p className={styles.subtitle}>
          Informe seu e-mail para receber as instruções.
        </p>

        {!sent ? (
          <form onSubmit={handleSubmit}>
            <div className={styles.field}>
              <DefaultInput
                id="forgot-email"
                labelText="E-mail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" className={styles.btnPrimary} disabled={loading}>
              {loading ? "Enviando..." : "Enviar instruções"}
            </button>
          </form>
        ) : (
          <div className={styles.successBox}>
            <p>Se o e-mail estiver cadastrado, você receberá as instruções em breve.</p>
            {devToken && (
              <div className={styles.devBox}>
                <p className={styles.devLabel}>🛠️ Ambiente de desenvolvimento — token gerado:</p>
                <code className={styles.devToken}>{devToken}</code>
                <p className={styles.devHint}>
                  <Link to={`/reset-password?token=${devToken}`} className={styles.link}>
                    Clique aqui para redefinir a senha
                  </Link>
                </p>
              </div>
            )}
          </div>
        )}

        <div className={styles.backLink}>
          <Link to="/" className={styles.link}>← Voltar ao login</Link>
        </div>
      </div>
    </div>
  );
}
