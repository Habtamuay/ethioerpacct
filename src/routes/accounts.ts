// src/routes/accounts.ts
import express from 'express'
import prisma from '../prisma'

const router = express.Router()

// Get all accounts
router.get('/', async (req, res) => {
  try {
    const accounts = await prisma.account.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    })
    res.json(accounts)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch accounts' })
  }
})

// Create a new account
router.post('/', async (req, res) => {
  try {
    const { code, name, type, description, balance, userId } = req.body
    const account = await prisma.account.create({
      data: {
        code,
        name,
        type,
        description,
        balance: balance || 0,
        userId,
      },
    })
    res.json(account)
  } catch (error) {
    res.status(500).json({ error: 'Failed to create account' })
  }
})

export default router