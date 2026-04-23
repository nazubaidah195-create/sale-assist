const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');

const authController = require('../controllers/authController');
const userController = require('../controllers/userController');
const channelController = require('../controllers/channelController');
const targetController = require('../controllers/targetController');
const recordController = require('../controllers/recordController');
const dashboardController = require('../controllers/dashboardController');

// Public route
router.post('/auth/login', authController.login);

// Protected routes (requires org_id injected context)
router.use(authMiddleware);

// Personnel
router.get('/users', userController.getUsers);
router.post('/users', userController.createUser);
router.put('/users/:id', userController.updateUser);
router.delete('/users/:id', userController.deleteUser);

// Channels
router.get('/channels/tree', channelController.getChannelTree);
router.post('/channels/groups', channelController.createGroup);
router.put('/channels/groups/:id', channelController.updateGroup);
router.delete('/channels/groups/:id', channelController.deleteGroup);
router.post('/channels', channelController.createChannel);
router.put('/channels/:id', channelController.updateChannel);
router.delete('/channels/:id', channelController.deleteChannel);

// Targets
router.get('/targets', targetController.getTargets);
router.post('/targets', targetController.upsertTarget);
router.delete('/targets/:id', targetController.deleteTarget);

// Records & Dashboard
router.post('/records', recordController.upsertRecord);
router.get('/dashboard/summary', dashboardController.getSummary);

module.exports = router;
