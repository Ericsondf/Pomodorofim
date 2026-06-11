import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { prisma } from '../lib/prisma.js';

export const authRouter = Router();

// POST /auth/register
authRouter.post('/register', async (req: Request, res: Response) => {
  const { name, email, password } = req.body as {
    name: string;
    email: string;
    password: string;
  };

  if (!name || !name.trim()) {
    res.status(400).json({ message: 'Nome é obrigatório' });
    return;
  }

  if (!email || !email.includes('@')) {
    res.status(400).json({ message: 'E-mail inválido' });
    return;
  }

  if (!password || password.length < 6) {
    res.status(400).json({ message: 'A senha deve ter no mínimo 6 caracteres' });
    return;
  }

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    res.status(409).json({ message: 'E-mail já cadastrado' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: email.toLowerCase(),
      passwordHash,
    },
  });

  const secret = process.env.JWT_SECRET!;
  const token = jwt.sign({ userId: user.id }, secret, { expiresIn: '7d' });

  res.status(201).json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

// POST /auth/login
authRouter.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  if (!email || !password) {
    res.status(400).json({ message: 'E-mail e senha são obrigatórios' });
    return;
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

  if (!user) {
    res.status(401).json({ message: 'E-mail ou senha inválidos' });
    return;
  }

  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) {
    res.status(401).json({ message: 'E-mail ou senha inválidos' });
    return;
  }

  const secret = process.env.JWT_SECRET!;
  const token = jwt.sign({ userId: user.id }, secret, { expiresIn: '7d' });

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

// POST /auth/forgot-password
authRouter.post('/forgot-password', async (req: Request, res: Response) => {
  const { email } = req.body as { email: string };

  if (!email) {
    res.status(400).json({ message: 'E-mail é obrigatório' });
    return;
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

  // Resposta genérica para não revelar existência do e-mail
  if (!user) {
    res.json({ message: 'Se o e-mail estiver cadastrado, você receberá as instruções.' });
    return;
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenExpiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hora

  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken, resetTokenExpiresAt },
  });

  // Em produção: enviar por e-mail. Em laboratório: retornar no body.
  console.log(`\n[RECUPERAÇÃO DE SENHA] Token para ${email}: ${resetToken}\n`);

  res.json({
    message: 'Se o e-mail estiver cadastrado, você receberá as instruções.',
    // Apenas para ambiente de desenvolvimento/laboratório:
    devResetToken: process.env.NODE_ENV !== 'production' ? resetToken : undefined,
  });
});

// POST /auth/reset-password
authRouter.post('/reset-password', async (req: Request, res: Response) => {
  const { token, password } = req.body as { token: string; password: string };

  if (!token || !password) {
    res.status(400).json({ message: 'Token e nova senha são obrigatórios' });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ message: 'A senha deve ter no mínimo 6 caracteres' });
    return;
  }

  const user = await prisma.user.findFirst({
    where: {
      resetToken: token,
      resetTokenExpiresAt: { gt: new Date() },
    },
  });

  if (!user) {
    res.status(400).json({ message: 'Token inválido ou expirado' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash, resetToken: null, resetTokenExpiresAt: null },
  });

  res.json({ message: 'Senha redefinida com sucesso' });
});
