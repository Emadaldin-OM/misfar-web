import React, { useState, useEffect } from "react";
import "./styles/Login.css";
import "./styles/AuthExtras.css";
import img1 from "./Images/home1.jpg";
import img2 from "./Images/home2.png";
import misfarLogo from "./Images/logo/logo.png";
import { FaEye, FaEyeSlash, FaRegCompass } from "react-icons/fa";
import { authAPI } from "./services/api";
import { useLang } from "./i18n/LanguageContext";
import LanguageSwitch from "./components/LanguageSwitch";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Register({ onBackToLogin = () => {}, onRegistered = () => {}, onGuest = () => {} }) {
  const { t } = useLang();
  const images = [img1, img2];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(interval);
  }, [images.length]);

  const emailBad = email.length > 0 && !EMAIL_RE.test(email.trim());
  const pwLenOk = password.length >= 8;
  const showMatch = rePassword.length > 0;
  const pwMatch = password === rePassword;

  const handleRegister = async () => {
    setError("");
    if (!username || !email || !password || !rePassword) {
      setError(t("auth.err_all_required")); return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError(t("auth.err_email")); return;
    }
    if (password !== rePassword) {
      setError(t("auth.err_pw_match")); return;
    }
    if (password.length < 8) {
      setError(t("auth.err_pw_len")); return;
    }

    setLoading(true);
    try {
      const result = await authAPI.register(username, email.trim(), password);
      if (result.success) {
        // Pass user to App so it logs in immediately
        onRegistered(result.data.user);
      } else {
        if (result.errors) {
          setError(result.errors.map((e) => e.msg).join(" "));
        } else {
          setError(result.message || t("auth.err_register_failed"));
        }
      }
    } catch {
      setError(t("common.error_connect"));
    } finally {
      setLoading(false);
    }
  };

  const Req = () => <span className="req" aria-hidden="true">*</span>;

  return (
    <div className="login-page page-transition">
      <div className="background-slider" style={{ backgroundImage: `url(${images[currentIndex]})` }} />
      <div className="overlay">
        <LanguageSwitch className="auth-lang" />
        <div className="main-card">
          <div className="logo-block">
            <img src={misfarLogo} alt="Misfar logo" className="logo-img" />
          </div>
          <div className="form-card">
            <div className="auth-head">
              <h1>{t("auth.create_title")}</h1>
              <p>{t("auth.create_sub")}</p>
            </div>
            {error && (
              <div role="alert" style={{ background: "rgba(220,53,69,0.15)", border: "1px solid rgba(220,53,69,0.4)", color: "#b91c1c", borderRadius: "8px", padding: "10px 14px", fontSize: "0.85rem", textAlign: "center" }}>
                {error}
              </div>
            )}
            <div className="field">
              <label htmlFor="reg-username">{t("auth.username")}<Req /></label>
              <input id="reg-username" type="text" placeholder={t("auth.username")} autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} disabled={loading} />
            </div>
            <div className="field">
              <label htmlFor="reg-email">{t("auth.email")}<Req /></label>
              <input id="reg-email" type="email" className={emailBad ? "invalid" : ""} placeholder={t("auth.email")} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
              {emailBad && <span className="field-hint bad">{t("auth.err_email")}</span>}
            </div>
            <div className="field">
              <label htmlFor="reg-pw">{t("auth.password")}<Req /></label>
              <div className="pw-wrap">
                <input id="reg-pw" type={showPw ? "text" : "password"} placeholder={t("auth.password_min")} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} />
                <button type="button" className="pw-toggle" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? t("auth.hide_pw") : t("auth.show_pw")}>
                  {showPw ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              <span className={`field-hint ${password ? (pwLenOk ? "ok" : "bad") : ""}`}>{pwLenOk ? "✓ " : ""}{t("auth.pw_rule")}</span>
            </div>
            <div className="field">
              <label htmlFor="reg-pw2">{t("auth.repassword")}<Req /></label>
              <div className="pw-wrap">
                <input id="reg-pw2" type={showPw ? "text" : "password"} className={showMatch && !pwMatch ? "invalid" : ""} placeholder={t("auth.repassword")} autoComplete="new-password" value={rePassword} onChange={(e) => setRePassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleRegister()} disabled={loading} />
              </div>
              {showMatch && <span className={`field-hint ${pwMatch ? "ok" : "bad"}`}>{pwMatch ? "✓ " + t("auth.pw_match") : t("auth.pw_nomatch")}</span>}
            </div>
            <button className="login-btn" onClick={handleRegister} disabled={loading} style={{ opacity: loading ? 0.7 : 1, cursor: loading ? "wait" : "pointer" }}>
              {loading ? t("auth.registering") : t("auth.create_btn")}
            </button>

            <div className="auth-divider">{t("auth.or")}</div>
            <button type="button" className="auth-btn-secondary" onClick={onBackToLogin} disabled={loading}>{t("auth.go_login")}</button>

            <div className="auth-guest">
              <button type="button" onClick={onGuest}><FaRegCompass /> {t("auth.guest")}</button>
              <small>{t("auth.guest_note")}</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default Register;
