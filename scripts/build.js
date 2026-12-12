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
  'settings.html': 'Settings'
};
const shell = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const [file, moduleName] of Object.entries(modulePages)) {
  const page = shell.replace('<title>Edvantage — Your preparation, in one place</title>', `<title>${moduleName} · Edvantage</title>`);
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
