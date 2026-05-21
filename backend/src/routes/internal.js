const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { encrypt } = require('../utils/encryption');

const router = express.Router();
const prisma = new PrismaClient();

/**
 * POST /secrets
 * Create a new secret.
 * Body: { content: string, expiresInDays?: number }
 * Returns: { id, link, expiresAt }
 */
router.post('/secrets', async (req, res) => {
  try {
    const { content, expiresInDays, expiresInHours } = req.body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ error: 'Content is required and must be a non-empty string' });
    }

    // Support both expiresInDays and expiresInHours; default to 7 days
    let expirationMs;
    if (typeof expiresInHours === 'number' && expiresInHours > 0) {
      expirationMs = expiresInHours * 60 * 60 * 1000;
    } else {
      const days = typeof expiresInDays === 'number' && expiresInDays > 0 ? expiresInDays : 7;
      expirationMs = days * 24 * 60 * 60 * 1000;
    }

    // Cap at 30 days max
    const maxMs = 30 * 24 * 60 * 60 * 1000;
    if (expirationMs > maxMs) {
      expirationMs = maxMs;
    }

    const { encryptedContent, iv, authTag } = encrypt(content);

    const expiresAt = new Date(Date.now() + expirationMs);

    const secret = await prisma.secret.create({
      data: {
        encryptedContent,
        iv,
        authTag,
        expiresAt,
      },
    });

    const baseUrl = process.env.EXTERNAL_BASE_URL || 'http://localhost:5173';
    const link = `${baseUrl}/secret/${secret.id}`;

    return res.status(201).json({
      id: secret.id,
      link,
      expiresAt: secret.expiresAt,
    });
  } catch (error) {
    console.error('Error creating secret:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
