import { Router } from 'express';

const router = Router();

const status = {
    status: "ok",
    api: "API Completa - Estudo"
};

// GET /
router.get('/', (req, res) => {
    res.set('Cache-Control', 'no-store');
    status.timestamp = new Date().toISOString()
    res.json(status);
});

// GET /api/status
router.get('/api/status', (req, res) => {
    res.set('Cache-Control', 'no-store');
    status.timestamp = new Date().toISOString()
    res.json(status);
});

export default router;