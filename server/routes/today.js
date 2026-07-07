import { Router } from 'express';
import { getTree, walkTasks, findCurrentTask } from '../lib/tree.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const todayRouter = Router();

todayRouter.get(
  '/today',
  asyncHandler(async (_req, res) => {
    const { tree } = await getTree();

    const currentNode = findCurrentTask(tree);
    const current = currentNode
      ? { path: currentNode.path, frontmatter: currentNode.meta }
      : null;

    const matches = walkTasks(
      tree,
      (meta) => meta.status === 'active' || meta.priority === 'today'
    ).filter((n) => !currentNode || n.path !== currentNode.path);

    const tasks = matches.map((n) => ({ path: n.path, frontmatter: n.meta }));

    res.json({ current, tasks });
  })
);
