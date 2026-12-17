const fs = require('node:fs');
const path = require('node:path');

const output = path.join(__dirname, '..', 'dist');
fs.rmSync(output, {recursive:true, force:true});
fs.mkdirSync(output, {recursive:true});
const root = path.join(__dirname, '..');
for (const file of ['index.html','styles.css','app.js','supabase-client.js','supabase-data.js']) {
  fs.copyFileSync(path.join(root, file), path.join(output, file));
}
if (fs.existsSync(path.join(root, 'public'))) {
  fs.cpSync(path.join(root, 'public'), output, {recursive:true});
}
const modulePages = {
  'dashboard.html': 'Dashboard',
  'notes.html': 'Notes',
  'pyq.html': 'PYQ analyser',
  'gs-pyq.html': 'GS Mains PYQs',
  'psir-pyq.html': 'PSIR PYQs',
  'keywords.html': 'Keywords',
  'data.html': 'Data',
  'settings.html': 'Settings',
  'gs1-pyq.html': 'General Studies 1',
  'gs2-pyq.html': 'General Studies 2',
  'gs3-pyq.html': 'General Studies 3',
  'gs4-pyq.html': 'General Studies 4 · Ethics',
  'gs1-questions.html': 'General Studies 1 · Questions',
  'gs2-questions.html': 'General Studies 2 · Questions',
  'gs3-questions.html': 'General Studies 3 · Questions',
  'gs4-questions.html': 'General Studies 4 · Questions',
  'gs4-case-studies.html': 'General Studies 4 · Case Studies',
  'gs-topic.html': 'General Studies · Syllabus topic',
  'psir-analysis.html': 'PSIR · Ten-year analysis',
  'psir-syllabus.html': 'PSIR · Syllabus',
  'psir-year-papers.html': 'PSIR · Year-wise papers',
  'psir-topic-patterns.html': 'PSIR · Topic patterns',
  'psir-topic-explorer.html': 'PSIR · Topic explorer',
  'psir-topic.html': 'PSIR · Syllabus topic',
  'psir-questions.html': 'PSIR · Questions',
  'psir-p1a.html': 'PSIR · Paper I A',
  'psir-p1b.html': 'PSIR · Paper I B',
  'psir-p2a.html': 'PSIR · Paper II A',
  'psir-p2b.html': 'PSIR · Paper II B'
};
const shell = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [file, moduleName] of Object.entries(modulePages)) {
  const page = shell.replace('<title>Edvantage — Your preparation, in one place</title>', `<title>Edvantage — ${moduleName}</title>`);
  fs.writeFileSync(path.join(output, file), page);
}
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';
if (supabaseUrl && publishableKey) {
  const config = `window.EDVANTAGE_SUPABASE_CONFIG = ${JSON.stringify({url:supabaseUrl,publishableKey})};\n`;
  fs.writeFileSync(path.join(output, 'supabase-config.js'), config);
} else if (fs.existsSync(path.join(root, 'supabase-config.js'))) {
  fs.copyFileSync(path.join(root, 'supabase-config.js'), path.join(output, 'supabase-config.js'));
} else {
  throw new Error('Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY for the Vercel build.');
}
