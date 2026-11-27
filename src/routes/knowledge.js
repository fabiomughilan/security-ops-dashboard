const express = require('express');
const router = express.Router();
const { db } = require('../database');

router.get('/', (req, res) => {
  const { category, search } = req.query;
  let sql = `SELECT * FROM knowledge_articles WHERE 1=1`;
  const params = [];
  if (category) { sql += ` AND category = ?`;                     params.push(category); }
  if (search)   { sql += ` AND (title LIKE ? OR tags LIKE ?)`;   params.push(`%${search}%`, `%${search}%`); }
  sql += ` ORDER BY views DESC, updated_at DESC`;
  const articles = db.prepare(sql).all(...params);
  const categories = db.prepare(`SELECT DISTINCT category FROM knowledge_articles ORDER BY category`).all().map(r => r.category);
  res.render('knowledge/list', { title: 'Knowledge Base', articles, categories, filters: { category, search } });
});

router.get('/new', (req, res) => {
  res.render('knowledge/form', { title: 'New Article', article: null, errors: [] });
});

router.post('/', (req, res) => {
  const { title, content, category, tags, author } = req.body;
  const errors = [];
  if (!title?.trim())   errors.push('Title is required');
  if (!content?.trim()) errors.push('Content is required');
  if (!author?.trim())  errors.push('Author is required');
  if (errors.length) return res.render('knowledge/form', { title: 'New Article', article: req.body, errors });

  db.prepare(`INSERT INTO knowledge_articles (title, content, category, tags, author) VALUES (?, ?, ?, ?, ?)`)
    .run(title.trim(), content.trim(), category?.trim() || 'General', tags?.trim() || '', author.trim());
  res.redirect('/knowledge');
});

router.get('/:id', (req, res) => {
  const article = db.prepare(`SELECT * FROM knowledge_articles WHERE id = ?`).get(req.params.id);
  if (!article) return res.status(404).render('404', { title: 'Not Found' });
  db.prepare(`UPDATE knowledge_articles SET views = views + 1 WHERE id = ?`).run(req.params.id);
  res.render('knowledge/detail', { title: article.title, article });
});

router.get('/:id/edit', (req, res) => {
  const article = db.prepare(`SELECT * FROM knowledge_articles WHERE id = ?`).get(req.params.id);
  if (!article) return res.status(404).render('404', { title: 'Not Found' });
  res.render('knowledge/form', { title: 'Edit Article', article, errors: [] });
});

router.put('/:id', (req, res) => {
  const { title, content, category, tags } = req.body;
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  db.prepare(`UPDATE knowledge_articles SET title=?, content=?, category=?, tags=?, updated_at=? WHERE id=?`)
    .run(title, content, category, tags, now, req.params.id);
  res.redirect(`/knowledge/${req.params.id}`);
});

module.exports = router;
