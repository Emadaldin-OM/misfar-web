// src/Support.js – help & support: FAQ, open chatbot, contact by email
import React, { useState } from "react";
import { FaLifeRing, FaComments, FaCheckCircle } from "react-icons/fa";
import { useLang } from "./i18n/LanguageContext";
import { mailtoLink } from "./config";
import { supportAPI } from "./services/businessApi";
import { getUser } from "./services/api";

const TOPICS = ["tech", "account", "content", "feedback", "other"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Support() {
  const { t } = useLang();
  const me = getUser() || {};
  const [topic, setTopic] = useState("tech");
  const [email, setEmail] = useState(me.email || "");
  const [msg, setMsg] = useState("");
  const [trap, setTrap] = useState("");           // honeypot for bots
  const [err, setErr] = useState("");
  const [status, setStatus] = useState("idle");   // idle | sending | sent | failed
  const [openQ, setOpenQ] = useState(1);
  const device = typeof navigator !== "undefined" ? navigator.userAgent : "";

  const mailFallback = () => {
    const label = t(`support.topic_${topic}`);
    window.location.href = mailtoLink(t("support.mail_subject", { topic: label }), `${msg.trim()}\n\n---\n${device}`);
  };

  const send = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    if (!msg.trim()) { setErr(t("support.c_required")); return; }
    if (!EMAIL_RE.test(email.trim())) { setErr(t("partners.f_email_bad")); return; }
    if (msg.trim().length < 10) { setErr(t("partners.f_msg_short")); return; }
    setErr(""); setStatus("sending");
    try {
      const r = await supportAPI.submit({ topic, name: me.username || "", email: email.trim(), message: msg.trim(), device, website: trap });
      if (r && r.success) { setStatus("sent"); return; }
      setErr((r && r.message) || t("partners.f_error")); setStatus("failed");
    } catch {
      setErr(t("partners.f_error")); setStatus("failed");
    }
  };

  const reset = () => { setMsg(""); setErr(""); setStatus("idle"); };

  return (
    <div className="learn-page page-transition">
      <div className="learn-wrap">
        <header className="learn-hero">
          <FaLifeRing className="learn-hero-icon" />
          <h1>{t("support.title")}</h1>
          <p>{t("support.subtitle")}</p>
        </header>

        <div className="two-col">
          <section className="learn-card">
            <h3><FaComments /> {t("support.chat_title")}</h3>
            <p>{t("support.chat_body")}</p>
            <button className="learn-btn" onClick={() => window.dispatchEvent(new Event("misfar:open-chat"))}>{t("support.chat_btn")}</button>
          </section>

          {status === "sent" ? (
            <section className="learn-card form" role="status">
              <h3><FaCheckCircle style={{ color: "#16a34a", verticalAlign: "-2px" }} /> {t("support.c_sent_title")}</h3>
              <p>{t("support.c_sent_body", { email: email.trim() })}</p>
              <button className="learn-btn" type="button" onClick={reset}>{t("support.c_again")}</button>
            </section>
          ) : (
          <form className="learn-card form" onSubmit={send} noValidate>
            <h3>{t("support.contact_title")}</h3>
            <label>{t("support.c_topic")}
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                {TOPICS.map((k) => <option key={k} value={k}>{t(`support.topic_${k}`)}</option>)}
              </select>
            </label>
            <label>{t("partners.f_email")}<input type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={255} /></label>
            <label>{t("support.c_message")}<textarea rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={2000} /></label>
            <input type="text" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true"
                   style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
            {err && <p className="quiz-bad" role="alert">{err}</p>}
            <button className="learn-btn" type="submit" disabled={status === "sending"}>{status === "sending" ? t("partners.f_sending") : t("support.c_send")}</button>
            {status === "failed" && <button className="learn-btn" type="button" onClick={mailFallback} style={{ background: "transparent", color: "inherit", border: "1px solid currentColor" }}>{t("partners.f_mail_fallback")}</button>}
            <small className="learn-muted">{t("support.c_note")}</small>
          </form>
          )}
        </div>

        <h2 className="learn-h2">{t("support.faq")}</h2>
        <div className="faq">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className={`faq-item ${openQ === n ? "open" : ""}`}>
              <button onClick={() => setOpenQ(openQ === n ? 0 : n)} aria-expanded={openQ === n}>{t(`support.q${n}`)}<span>{openQ === n ? "−" : "+"}</span></button>
              {openQ === n && <p>{t(`support.a${n}`)}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
