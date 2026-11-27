const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const methodOverride = require('method-override');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, '..', 'public')));

// Routes
app.use('/', require('./routes/dashboard'));
app.use('/incidents', require('./routes/incidents'));
app.use('/changes', require('./routes/changes'));
app.use('/knowledge', require('./routes/knowledge'));
app.use('/handover', require('./routes/handover'));

// 404
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page Not Found' });
});

app.listen(PORT, () => {
  console.log(`SOC Dashboard running at http://localhost:${PORT}`);
});
