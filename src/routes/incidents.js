const express = require('express');
const router = express.Router();
const { db, nextTicketId } = require('../database');

const SLA_HOURS = { Critical: 4, High: 8, Medium: 24, Low: 72 };

router.get('/', (req, res) => {
  const { status, priority, search } = req.query;
  let sql = `SELECT * FROM incidents WHERE 1=1`;
  const params = [];
  if (status)   { sql += ` AND status = ?`;   params.push(status); }
  if (priority) { sql += ` AND priority = ?`; params.push(priority); }
  if (search)   { sql += ` AND (title LIKE ? OR ticket_id LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
  sql += ` ORDER BY CASE priority WHEN 'Critical' THEN 1 WHEN 'High' THEN 2 WHEN 'Medium' THEN 3 ELSE 4 END, created_at DESC`;
  const incidents = db.prepare(sql).all(...params);
  res.render('incidents/list', { title: 'Incidents', incidents, filters: { status, priority, search } });
});

router.get('/new', (req, res) => {
  res.render('incidents/form', { title: 'New Incident', incident: null, errors: [] });
});

router.post('/', (req, res) => {
  const { title, description, priority, category, assigned_to, created_by } = req.body;
  const errors = [];
  if (!title?.trim())       errors.push('Title is required');
  if (!created_by?.trim())  errors.push('Reporter name is required');
  if (errors.length) return res.render('incidents/form', { title: 'New Incident', incident: req.body, errors });

  const ticket_id = nextTicketId('INC', 'incidents', 'ticket_id');
  const hours = SLA_HOURS[priority] || 24;
  const sla_due = new Date(Date.now() + hours * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19);

  db.prepare(`
    INSERT INTO incidents (ticket_id, title, description, priority, category, assigned_to, created_by, sla_due)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(ticket_id, title.trim(), description?.trim(), priority, category, assigned_to?.trim() || 'Unassigned', created_by.trim(), sla_due);

  res.redirect('/incidents');
});

router.get('/:id', (req, res) => {
  const incident = db.prepare(`SELECT * FROM incidents WHERE id = ?`).get(req.params.id);
  if (!incident) return res.status(404).render('404', { title: 'Not Found' });
  res.render('incidents/detail', { title: incident.ticket_id, incident });
});

router.get('/:id/edit', (req, res) => {
  const incident = db.prepare(`SELECT * FROM incidents WHERE id = ?`).get(req.params.id);
  if (!incident) return res.status(404).render('404', { title: 'Not Found' });
  res.render('incidents/form', { title: 'Edit Incident', incident, errors: [] });
});

router.put('/:id', (req, res) => {
  const { title, description, priority, status, category, assigned_to } = req.body;
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const resolved_at = ['Resolved', 'Closed'].includes(status) ? now : null;
  const sla_breached = checkSLABreach(req.params.id, status);

  db.prepare(`
    UPDATE incidents SET title=?, description=?, priority=?, status=?, category=?, assigned_to=?,
      updated_at=?, resolved_at=COALESCE(resolved_at, ?), sla_breached=?
    WHERE id=?
  `).run(title, description, priority, status, category, assigned_to, now, resolved_at, sla_breached, req.params.id);

  res.redirect(`/incidents/${req.params.id}`);
});

router.delete('/:id', (req, res) => {
  db.prepare(`DELETE FROM incidents WHERE id = ?`).run(req.params.id);
  res.redirect('/incidents');
});

function checkSLABreach(id, newStatus) {
  if (['Resolved', 'Closed'].includes(newStatus)) return 0;
  const inc = db.prepare(`SELECT sla_due FROM incidents WHERE id = ?`).get(id);
  if (!inc?.sla_due) return 0;
  return new Date() > new Date(inc.sla_due) ? 1 : 0;
}

module.exports = router;
