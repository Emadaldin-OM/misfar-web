// src/Partners.js – partnership page (key partners from the business model). Sends via the user's email app.
import React, { useState } from "react";
import { FaHandshake, FaLandmark, FaUniversity, FaHotel, FaUtensils, FaVideo, FaUserTie, FaSearch, FaCheckCircle } from "react-icons/fa";
import { useLang } from "./i18n/LanguageContext";
import { mailtoLink } from "./config";
import { partnerAPI } from "./services/businessApi";
import { getUser } from "./services/api";

const TYPES = [
  { id: "gov",     Icon: FaLandmark },
  { id: "edu",     Icon: FaUniversity },
  { id: "hotel",   Icon: FaHotel },
  { id: "rest",    Icon: FaUtensils },
  { id: "creator", Icon: FaVideo },
  { id: "talent",  Icon: FaUserTie },
  { id: "jobs",    Icon: FaSearch },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Partners() {
  const { t } = useLang();
  const me = getUser() || {};
  const [type, setType] = useState("hotel");
  const [name, setName] = useState(me.username || "");
  const [org, setOrg] = useState("");
  const [email, setEmail] = useState(me.email || "");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [trap, setTrap] = useState("");          // honeypot: real people never see or fill this field
  const [err, setErr] = useState("");
  const [status, setStatus] = useState("idle");  // idle | sending | sent | failed

  const mailFallback = () => {
    const label = t(`partners.t_${type}`);
    window.location.href = mailtoLink(
      t("partners.mail_subject", { type: label }),
      t("partners.mail_body", { name: name.trim(), org: org.trim() || "-", type: label, message: msg.trim() })
    );
  };

  const send = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    if (!name.trim() || !msg.trim()) { setErr(t("partners.f_required")); return; }
    if (!EMAIL_RE.test(email.trim())) { setErr(t("partners.f_email_bad")); return; }
    if (msg.trim().length < 10) { setErr(t("partners.f_msg_short")); return; }
    setErr(""); setStatus("sending");
    try {
      const r = await partnerAPI.submit({
        type, name: name.trim(), organization: org.trim(), email: email.trim(), phone: phone.trim(), message: msg.trim(), website: trap,
      });
      if (r && r.success) { setStatus("sent"); return; }
      setErr((r && r.message) || t("partners.f_error")); setStatus("failed");
    } catch {
      setErr(t("partners.f_error")); setStatus("failed");
    }
  };

  const reset = () => { setMsg(""); setOrg(""); setPhone(""); setErr(""); setStatus("idle"); };

  return (
    <div className="learn-page page-transition">
      <div className="learn-wrap">
        <header className="learn-hero">
          <FaHandshake className="learn-hero-icon" />
          <h1>{t("partners.title")}</h1>
          <p>{t("partners.subtitle")}</p>
        </header>

        <h2 className="learn-h2">{t("partners.who")}</h2>
        <div className="partner-grid">
          {TYPES.map(({ id, Icon }) => (
            <button key={id} type="button" className={`partner-card ${type === id ? "active" : ""}`} onClick={() => setType(id)} aria-pressed={type === id}>
              <span className="badge-ic"><Icon /></span>
              <strong>{t(`partners.t_${id}`)}</strong>
              <small>{t(`partners.t_${id}_d`)}</small>
            </button>
          ))}
        </div>

        <div className="two-col">
          <section className="learn-card">
            <h3>{t("partners.steps")}</h3>
            <ol className="steps">
              <li>{t("partners.s1")}</li><li>{t("partners.s2")}</li><li>{t("partners.s3")}</li>
            </ol>
            <p className="learn-muted">{t("partners.plans_note")}</p>
          </section>

          {status === "sent" ? (
            <section className="learn-card form" role="status">
              <h3><FaCheckCircle style={{ color: "#16a34a", verticalAlign: "-2px" }} /> {t("partners.f_sent_title")}</h3>
              <p>{t("partners.f_sent_body", { email: email.trim() })}</p>
              <button className="learn-btn" type="button" onClick={reset}>{t("partners.f_again")}</button>
            </section>
          ) : (
          <form className="learn-card form" onSubmit={send} noValidate>
            <h3>{t("partners.form_title")}</h3>
            <label>{t("partners.f_type")}
              <select value={type} onChange={(e) => setType(e.target.value)}>
                {TYPES.map(({ id }) => <option key={id} value={id}>{t(`partners.t_${id}`)}</option>)}
              </select>
            </label>
            <label>{t("partners.f_name")}<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={120} /></label>
            <label>{t("partners.f_org")}<input value={org} onChange={(e) => setOrg(e.target.value)} autoComplete="organization" maxLength={160} /></label>
            <label>{t("partners.f_email")}<input type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={255} /></label>
            <label>{t("partners.f_phone")}<input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" maxLength={40} /></label>
            <label>{t("partners.f_message")}<textarea rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={2000} /></label>
            <input type="text" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true"
                   style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
            {err && <p className="quiz-bad" role="alert">{err}</p>}
            <button className="learn-btn" type="submit" disabled={status === "sending"}>{status === "sending" ? t("partners.f_sending") : t("partners.f_send")}</button>
            {status === "failed" && <button className="learn-btn" type="button" onClick={mailFallback} style={{ background: "transparent", color: "inherit", border: "1px solid currentColor" }}>{t("partners.f_mail_fallback")}</button>}
            <small className="learn-muted">{t("partners.f_note")}</small>
          </form>
          )}
        </div>
      </div>
    </div>
  );
}
