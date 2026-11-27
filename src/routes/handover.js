const express = require('express');
const router = express.Router();
const { db } = require('../database');

router.get('/', (req, res) => {
  const handovers = db.prepare(`SELECT * FROM handovers ORDER BY created_at DESC LIMIT 20`).all();
  res.render('handover/list', { title: 'Shift Handover', handovers });
});

router.get('/new', (req, res) => {
  const openIncidents = db.prepare(
    `SELECT ticket_id, title, priority FROM incidents WHERE status NOT IN ('Resolved','Closed') ORDER BY priority`
  ).all();
  res.render('handover/form', { title: 'New Handover', openIncidents, errors: [] });
});

router.post('/', (req, res) => {
  const { shift, shift_date, engineer, summary, pending_actions, notes, open_incidents } = req.body;
  const errors = [];
  if (!engineer?.trim())   errors.push('Engineer name is required');
  if (!shift_date?.trim()) errors.push('Shift date is required');
  if (errors.length) {
    const openIncidents = db.prepare(`SELECT ticket_id, title, priority FROM incidents WHERE status NOT IN ('Resolved','Closed')`).all();
    return res.render('handover/form', { title: 'New Handover', openIncidents, errors });
  }

  const selectedIncidents = Array.isArray(open_incidents) ? open_incidents : (open_incidents ? [open_incidents] : []);
  db.prepare(`
    INSERT INTO handovers (shift, shift_date, engineer, summary, open_incidents, pending_actions, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(shift, shift_date, engineer.trim(), summary?.trim(), JSON.stringify(selectedIncidents), pending_actions?.trim(), notes?.trim());

  res.redirect('/handover');
});

router.get('/:id', (req, res) => {
  const handover = db.prepare(`SELECT * FROM handovers WHERE id = ?`).get(req.params.id);
  if (!handover) return res.status(404).render('404', { title: 'Not Found' });
  handover.open_incidents_parsed = JSON.parse(handover.open_incidents || '[]');
  res.render('handover/detail', { title: `Handover — ${handover.shift} ${handover.shift_date}`, handover });
});

module.exports = router;
