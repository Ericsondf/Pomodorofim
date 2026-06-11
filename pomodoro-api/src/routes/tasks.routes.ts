import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';

export const tasksRouter = Router();

tasksRouter.use(authMiddleware);

function serializeTask(task: any) {
  return {
    ...task,
    startDate: Number(task.startDate),
    completeDate: task.completeDate ? Number(task.completeDate) : null,
    interruptDate: task.interruptDate ? Number(task.interruptDate) : null,
  };
}

tasksRouter.get('/', async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const tasks = await prisma.task.findMany({
    where: { userId },
    orderBy: { startDate: 'desc' },
  });
  res.json(tasks.map(serializeTask));
});

tasksRouter.post('/', async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { id, name, duration, type, startDate } = req.body as {
    id: string; name: string; duration: number; type: string; startDate: number;
  };

  const task = await prisma.task.create({
    data: { id, name, duration, type, startDate: BigInt(startDate), userId },
  });

  res.status(201).json(serializeTask(task));
});

tasksRouter.patch('/:id/complete', async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;
  const { completeDate } = req.body as { completeDate: number };

  const task = await prisma.task.findFirst({ where: { id, userId } });
  if (!task) { res.status(404).json({ message: 'Tarefa não encontrada' }); return; }

  const updated = await prisma.task.update({
    where: { id },
    data: { completeDate: BigInt(completeDate) },
  });

  res.json(serializeTask(updated));
});

tasksRouter.patch('/:id/interrupt', async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const { id } = req.params;
  const { interruptDate } = req.body as { interruptDate: number };

  const task = await prisma.task.findFirst({ where: { id, userId } });
  if (!task) { res.status(404).json({ message: 'Tarefa não encontrada' }); return; }

  const updated = await prisma.task.update({
    where: { id },
    data: { interruptDate: BigInt(interruptDate) },
  });

  res.json(serializeTask(updated));
});

tasksRouter.delete('/', async (req: AuthRequest, res) => {
  const userId = req.userId!;
  await prisma.task.deleteMany({ where: { userId } });
  res.status(204).send();
});
