//src//Activities
// Activities are TEMPORARY: each one has a start/end date and is hidden automatically once it has ended.
import React, { useEffect, useMemo, useState } from "react";
import "./styles/Activities.css";
import activitiesBg from "./Images/home1.jpg";
import { FaMapMarkerAlt, FaRegCalendarAlt } from "react-icons/fa";
import { activitiesAPI } from "./services/api";
import { useLang } from "./i18n/LanguageContext";

// Sample events. They carry real ISO dates (start/end), so they disappear by themselves after `end`.
// Add or edit events from the Admin Dashboard (API) – nothing here is permanent.
const DEFAULT_ACTIVITIES = [
 { id: "d1", title: "Muscat International Book Fair", location: "Muscat – Oman Convention & Exhibition Centre", start: "2026-02-20", end: "2026-03-01", description: "One of the largest book fairs in the region featuring international and local publishers, author talks, workshops, and cultural panels." },
 { id: "d2", title: "Salalah Khareef (Summer) Festival", location: "Salalah, Dhofar Governorate", start: "2026-07-15", end: "2026-08-31", description: 'A long-running cultural and tourism festival celebrating the monsoon "Khareef" season with greenery, traditional music, markets, performances, and family entertainment.' },
 { id: "d3", title: "Tour of Oman (Cycling Race)", location: "Various cities across Oman", start: "2026-02-09", end: "2026-02-14", description: "A prestigious international road cycling race showcasing Oman’s landscapes." },
 { id: "d4", title: "Al Bashayer Camel Racing Festival", location: "Adam", start: "2026-02-02", end: "2026-02-07", description: "Traditional camel races — a key part of Omani heritage and sport." },
 { id: "d6", title: "Spring Festival Maslenitsa", location: "Al Mouj, Muscat", start: "2026-02-06", end: "2026-02-07", description: "A cultural festival celebrating Russian traditions with music, dance, food, and workshops." },
];

const toDay = (v) => {
 if (!v) return null;
 const d = new Date(v);
 if (Number.isNaN(d.getTime())) return null;
 d.setHours(23, 59, 59, 999); // an event is still "live" for its whole last day
 return d;
};
// true while the event has not finished yet. Events without any date are managed by the admin and stay.
const isLive = (a, now = new Date()) => {
 const end = toDay(a.end) || toDay(a.start);
 return !end || end >= now;
};

function Activities() {
 const { t, tv, locale } = useLang();
 const [activities, setActivities] = useState(DEFAULT_ACTIVITIES);
 useEffect(() => {
   const fmt = (v) =>
     v ? new Date(v).toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" }) : "";
   const loadActivities = async () => {
     try {
       const res = await activitiesAPI.getAll();
       if (res.success && Array.isArray(res.data)) {
         const mapped = res.data.map((act) => {
           const s = fmt(act.start_date);
           const e = fmt(act.end_date);
           return {
             id: act.id,
             title: act.title,
             location: act.location || act.region || "Oman",
             isApi: true,
             start: act.start_date || null,
             end: act.end_date || null,
             date: s && e && s !== e ? `${s} – ${e}` : s || e || t("act.date_tba"),
             description: act.description || "",
           };
         });
         setActivities([...DEFAULT_ACTIVITIES, ...mapped].filter(
           (item, index, self) => index === self.findIndex((i) => i.title === item.title)
         ));
       }
     } catch {
       setActivities(DEFAULT_ACTIVITIES);
     }
   };
   loadActivities();
  // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [locale]);

 const visible = useMemo(() => {
   const now = new Date();
   return activities
     .filter((a) => isLive(a, now))
     .map((a) => ({
       ...a,
       date: a.date || [fmt2(a.start, locale), fmt2(a.end, locale)].filter(Boolean).join(" – ") || t("act.date_tba"),
     }))
     .sort((x, y) => (toDay(x.start) || toDay(x.end) || 0) - (toDay(y.start) || toDay(y.end) || 0));
   // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [activities, locale]);

 return (
<div className="activities-page page-transition" style={{ backgroundImage: `url(${activitiesBg})` }}>
<div className="activities-overlay">
<main className="activities-main">
         {visible.length === 0 && (
<section className="activity-card">
<h2 className="activity-title">{t("act.none_title")}</h2>
<p className="activity-description">{t("act.none_body")}</p>
</section>
         )}
         {visible.map((activity) => (
<section className="activity-card" key={activity.id}>
<h2 className="activity-title">{activity.title}</h2>
<div className="activity-meta">
<div className="activity-meta-row">
<FaMapMarkerAlt className="activity-icon" />
<span>{activity.isApi ? tv(activity.location) : activity.location}</span>
</div>
<div className="activity-meta-row">
<FaRegCalendarAlt className="activity-icon" />
<span>{activity.date}</span>
</div>
</div>
<p className="activity-description">{activity.description}</p>
</section>
         ))}
</main>
</div>
</div>
 );
}

function fmt2(v, locale) {
 if (!v) return "";
 const d = new Date(v);
 return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(locale, { year: "numeric", month: "long", day: "numeric" });
}

export default Activities;
