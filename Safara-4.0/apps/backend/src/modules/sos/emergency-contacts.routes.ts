// Emergency Contacts route — POST /api/v1/emergency-contacts
import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// POST /api/v1/emergency-contacts — save a contact
router.post('/', async (req: Request, res: Response) => {
  try {
    const { userId, name, phone, relation, notifyOnSos = true, isActive = true } = req.body;
    if (!userId || !name || !phone) {
      return res.status(400).json({ error: 'userId, name and phone are required' });
    }

    // Find real user
    const user = await prisma.user.findFirst({
      where: { OR: [{ id: userId }, { phone: userId }] },
    });
    const realUserId = user?.id;
    if (!realUserId) {
      return res.status(404).json({ error: 'User not found' });
    }

    const contact = await prisma.emergencyContact.create({
      data: {
        userId:      realUserId,
        name,
        phone,
        relation:    relation || 'OTHER',
        notifyOnSos: !!notifyOnSos,
        isActive:    !!isActive,
      },
    });

    return res.status(201).json({ success: true, contact });
  } catch (err: any) {
    console.error('Emergency contact save error:', err);
    return res.status(500).json({ error: 'Failed to save contact' });
  }
});

// GET /api/v1/emergency-contacts/:userId
router.get('/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const user = await prisma.user.findFirst({
      where: { OR: [{ id: userId }, { phone: userId }] },
    });
    if (!user) return res.json([]);

    const contacts = await prisma.emergencyContact.findMany({
      where: { userId: user.id, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(contacts);
  } catch {
    return res.json([]);
  }
});

// DELETE /api/v1/emergency-contacts/:contactId
router.delete('/:contactId', async (req: Request, res: Response) => {
  try {
    const { contactId } = req.params;
    await prisma.emergencyContact.update({
      where: { id: contactId },
      data: { isActive: false },
    });
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: 'Failed to remove contact' });
  }
});

export { router };
