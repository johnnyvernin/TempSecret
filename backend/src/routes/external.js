const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { decrypt } = require('../utils/encryption');

const router = express.Router();
const prisma = new PrismaClient();

/**
 * GET /secrets/:id/check
 * Check if a secret exists without consuming it.
 * Returns: { exists: true/false }
 */
router.get('/secrets/:id/check', async (req, res) => {
  try {
    const { id } = req.params;

    const secret = await prisma.secret.findUnique({ where: { id } });

    if (!secret) {
      return res.json({ exists: false });
    }

    if (secret.isViewed) {
      return res.json({ exists: false });
    }

    if (new Date() > secret.expiresAt) {
      return res.json({ exists: false });
    }

    return res.json({ exists: true });
  } catch (error) {
    console.error('Error checking secret:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /secrets/:id
 * Retrieve and consume a secret (one-time view).
 * Returns: { content } on success.
 * 404 if not found, 410 if already viewed or expired.
 */
router.get('/secrets/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const secret = await prisma.secret.findUnique({ where: { id } });

    if (!secret) {
      return res.status(404).json({ error: 'Secret not found' });
    }

    if (secret.isViewed) {
      return res.status(410).json({ error: 'This secret has already been viewed' });
    }

    if (new Date() > secret.expiresAt) {
      await prisma.secret.delete({ where: { id } });
      return res.status(410).json({ error: 'This secret has expired' });
    }

    const content = decrypt(secret.encryptedContent, secret.iv, secret.authTag);

    await prisma.secret.delete({ where: { id } });

    return res.json({ content });
  } catch (error) {
    console.error('Error retrieving secret:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
