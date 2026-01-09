import { execSync } from 'child_process';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import MiniSearch from 'minisearch';

const REPO_URL = 'https://salsa.debian.org/salsa-ci-team/pipeline.git';
const REPO_DIR = join(process.cwd(), 'data', 'salsa-ci-pipeline');
const EXCLUDE_EXTENSIONS = ['.png'];
const EXCLUDE_FILES = ['LICENSE', 'CONTRIBUTORS', 'README-toc'];
const INCLUDE_FILES = ['pipeline-jobs.yml', 'recipes/debian.yml'];

let miniSearch = null;
let documents = [];

// Clone or pull the repo
function ensureRepo() {
  try {
    if (existsSync(join(REPO_DIR, '.git'))) {
      execSync('git pull origin master', { cwd: REPO_DIR, stdio: 'ignore' });
      console.log('Repo updated');
    } else {
      execSync(
        `git clone --branch master --single-branch ${REPO_URL} ${REPO_DIR}`,
        { stdio: 'ignore' }
      );
      console.log('Repo cloned');
    }
  } catch (e) {
    console.error('Repo sync failed:', e.message);
  }
}

// Get all relevant files from the repo
function getFiles(dir) {
  const files = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.name === '.git') continue;
    if (entry.isDirectory()) {
      files.push(...getFiles(fullPath));
    } else if (
      !EXCLUDE_EXTENSIONS.some((ext) => entry.name.endsWith(ext)) &&
      !EXCLUDE_FILES.includes(entry.name)
    ) {
      files.push(fullPath);
    }
  }
  return files;
}

// Build the search index
function buildIndex() {
  const files = getFiles(REPO_DIR);
  documents = files.map((filePath, id) => ({
    id,
    path: filePath.replace(REPO_DIR + '/', ''),
    content: readFileSync(filePath, 'utf-8'),
  }));
  miniSearch = new MiniSearch({
    fields: ['path', 'content'],
    storeFields: ['path', 'content'],
  });
  miniSearch.addAll(documents);
  console.log(`Indexed ${documents.length} files`);
}

// Search and return matching file contents
export function search(query, maxResults = 4) {
  if (!miniSearch) return '';
  const results = miniSearch.search(query, { prefix: true, fuzzy: 0.2 });
  const alwaysInclude = documents.filter((d) => INCLUDE_FILES.includes(d.path));

  console.log(results.slice(0, maxResults).map((r) => `${r.path}`));

  return [...alwaysInclude, ...results.slice(0, maxResults)]
    .map((r) => `--- ${r.path} ---\n${r.content}`)
    .join('\n\n');
}

// Init on import
export function init() {
  ensureRepo();
  buildIndex();
}
