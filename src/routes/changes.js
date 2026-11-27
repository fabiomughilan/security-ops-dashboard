const express = require('express');
const router = express.Router();
const { db, nextTicketId } = require('../database');

router.get('/', (req, res) => {
  const { status, type } = req.query;
  let sql = `SELECT * FROM changes WHERE 1=1`;
  const params = [];
  if (status) { sql += ` AND status = ?`; params.push(status); }
  if (type)   { sql += ` AND type = ?`;   params.push(type); }
  sql += ` ORDER BY created_at DESC`;
  const changes = db.prepare(sql).all(...params);
  res.render('changes/list', { title: 'Change Requests', changes, filters: { status, type } });
});

router.get('/new', (req, res) => {
  res.render('changes/form', { title: 'New Change Request', change: null, errors: [] });
});

router.post('/', (req, res) => {
  const { title, description, type, risk_level, device, created_by, scheduled_at, rollback_plan } = req.body;
  const errors = [];
  if (!title?.trim())       errors.push('Title is required');
  if (!created_by?.trim())  errors.push('Requester name is required');
  if (errors.length) return res.render('changes/form', { title: 'New Change Request', change: req.body, errors });

  const change_id = nextTicketId('CHG', 'changes', 'change_id');
  db.prepare(`
    INSERT INTO changes (change_id, title, description, type, risk_level, device, created_by, scheduled_at, rollback_plan)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(change_id, title.trim(), description?.trim(), type, risk_level, device?.trim(), created_by.trim(), scheduled_at || null, rollback_plan?.trim());

  res.redirect('/changes');
});

router.get('/:id', (req, res) => {
  const change = db.prepare(`SELECT * FROM changes WHERE id = ?`).get(req.params.id);
  if (!change) return res.status(404).render('404', { title: 'Not Found' });
  res.render('changes/detail', { title: change.change_id, change });
});

router.put('/:id/status', (req, res) => {
  const { status } = req.body;
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const completed_at = status === 'Completed' ? now : null;
  db.prepare(`UPDATE changes SET status=?, completed_at=COALESCE(completed_at,?) WHERE id=?`)
    .run(status, completed_at, req.params.id);
  res.redirect(`/changes/${req.params.id}`);
});

module.exports = router;
