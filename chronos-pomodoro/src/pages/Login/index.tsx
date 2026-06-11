import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router";
import { DefaultInput } from "../../components/DefaultInput";
import { useAuthContext } from "../../contexts/TaskContext/AuthContext";
import { showMessage } from "../../adapters/showMessage";
import styles from "./styles.module.css";

type Tab = "login" | "register";

export function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuthContext();
  const [tab, setTab] = useState<Tab>("login");
  const [loading, setLoading] = useState(false);

  // login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // register fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPasswordConfirm, setRegPasswordConfirm] = useState("");

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    showMessage.dismiss();

    if (!loginEmail.trim()) { showMessage.warn("Informe o e-mail"); return; }
    if (!loginPassword) { showMessage.warn("Informe a senha"); return; }

    setLoading(true);
    try {
      await login(loginEmail.trim(), loginPassword);
      showMessage.success("Bem-vindo de volta!");
      navigate("/home");
    } catch (err: any) {
      showMessage.error(err.message || "Erro ao fazer login");
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    showMessage.dismiss();

    if (!regName.trim()) { showMessage.warn("Informe seu nome"); return; }
    if (!regEmail.includes("@")) { showMessage.warn("Informe um e-mail válido"); return; }
    if (regPassword.length < 6) { showMessage.warn("A senha deve ter no mínimo 6 caracteres"); return; }
    if (regPassword !== regPasswordConfirm) { showMessage.warn("As senhas não coincidem"); return; }

    setLoading(true);
    try {
      await register(regName.trim(), regEmail.trim(), regPassword);
      showMessage.success("Conta criada! Bem-vindo!");
      navigate("/home");
    } catch (err: any) {
      showMessage.error(err.message || "Erro ao cadastrar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <h1 className={styles.title}>Chronos Pomodoro</h1>
        <p className={styles.subtitle}>
          {tab === "login" ? "Faça login para continuar" : "Crie sua conta gratuitamente"}
        </p>

        <div className={styles.tabs}>
          <button
            type="button"
            className={`${styles.tabBtn} ${tab === "login" ? styles.tabActive : ""}`}
            onClick={() => setTab("login")}
          >
            Entrar
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${tab === "register" ? styles.tabActive : ""}`}
            onClick={() => setTab("register")}
          >
            Cadastrar
          </button>
        </div>

        {tab === "login" ? (
          <form onSubmit={handleLogin}>
            <div className={styles.field}>
              <DefaultInput
                id="login-email"
                labelText="E-mail"
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <DefaultInput
                id="login-pass"
                labelText="Senha"
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>
            <button type="submit" className={styles.btnPrimary} disabled={loading}>
              {loading ? "Entrando..." : "Entrar"}
            </button>
            <div className={styles.forgot}>
              <Link to="/forgot-password" className={styles.forgotLink}>
                Esqueci minha senha
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <div className={styles.field}>
              <DefaultInput
                id="reg-name"
                labelText="Nome"
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <DefaultInput
                id="reg-email"
                labelText="E-mail"
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <DefaultInput
                id="reg-pass"
                labelText="Senha (mín. 6 caracteres)"
                type="password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
              />
            </div>
            <div className={styles.field}>
              <DefaultInput
                id="reg-pass-confirm"
                labelText="Confirmar senha"
                type="password"
                value={regPasswordConfirm}
                onChange={(e) => setRegPasswordConfirm(e.target.value)}
              />
            </div>
            <button type="submit" className={styles.btnPrimary} disabled={loading}>
              {loading ? "Cadastrando..." : "Criar conta"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
