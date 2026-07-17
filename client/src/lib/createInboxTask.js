import { slugify } from '@shared/slug.js';
import { INBOX_PATH } from './constants.js';

/**
 * Create an inbox task via the API client.
 * @param {{ createItem: Function }} api
 * @param {string} title
 * @returns {Promise<{ path: string, title: string }>}
 */
export async function createInboxTask(api, title) {
  const t = String(title || '').trim();
  const path = `${INBOX_PATH}/task-${slugify(t)}.md`;
  await api.createItem({
    path,
    frontmatter: { title: t, type: 'task', status: 'backlog', priority: 'normal' },
    body: '',
  });
  return { path, title: t };
}
