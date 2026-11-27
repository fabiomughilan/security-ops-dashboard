const express = require('express');
const router = express.Router();
const { db } = require('../database');

router.get('/', (req, res) => {
  const totalIncidents   = db.prepare(`SELECT COUNT(*) as c FROM incidents`).get().c;
  const openIncidents    = db.prepare(`SELECT COUNT(*) as c FROM incidents WHERE status NOT IN ('Resolved','Closed')`).get().c;
  const breachedSLA      = db.prepare(`SELECT COUNT(*) as c FROM incidents WHERE sla_breached = 1 AND status NOT IN ('Closed')`).get().c;
  const pendingChanges   = db.prepare(`SELECT COUNT(*) as c FROM changes WHERE status IN ('Submitted','Approved')`).get().c;
  const totalKB          = db.prepare(`SELECT COUNT(*) as c FROM knowledge_articles`).get().c;

  const recentIncidents  = db.prepare(
    `SELECT * FROM incidents ORDER BY created_at DESC LIMIT 8`
  ).all();

  const priorityBreakdown = db.prepare(
    `SELECT priority, COUNT(*) as count FROM incidents WHERE status NOT IN ('Closed') GROUP BY priority`
  ).all();

  const statusBreakdown = db.prepare(
    `SELECT status, COUNT(*) as count FROM incidents GROUP BY status`
  ).all();

  const criticalOpen = db.prepare(
    `SELECT * FROM incidents WHERE priority='Critical' AND status NOT IN ('Resolved','Closed') ORDER BY created_at ASC`
  ).all();

  const slaCompliance = totalIncidents
    ? Math.round(((totalIncidents - breachedSLA) / totalIncidents) * 100)
    : 100;

  res.render('dashboard', {
    title: 'SOC Dashboard',
    totalIncidents,
    openIncidents,
    breachedSLA,
    pendingChanges,
    totalKB,
    recentIncidents,
    priorityBreakdown,
    statusBreakdown,
    criticalOpen,
    slaCompliance,
  });
});

module.exports = router;
