import { Router } from 'express';
import { getTree } from '../lib/tree.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export const treeRouter = Router();

treeRouter.get(
  '/tree',
  asyncHandler(async (_req, res) => {
    const { tree } = await getTree();
    res.json({ tree });
  })
);
