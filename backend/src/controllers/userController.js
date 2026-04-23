const bcrypt = require('bcryptjs');
const prisma = require('../prisma');

// Get all users in the organization
exports.getUsers = async (req, res) => {
  const { org_id } = req.user;
  
  if (!org_id) return res.status(403).json({ error: 'No organization attached' });

  const users = await prisma.user.findMany({
    where: { org_id },
    select: { user_id: true, phone: true, role: true }
  });

  res.json(users);
};

// Add a new user to the organization
exports.createUser = async (req, res) => {
  const { org_id } = req.user;
  const { phone, password, role } = req.body;

  if (!org_id) return res.status(403).json({ error: 'No organization attached' });
  if (!phone || !password) return res.status(400).json({ error: 'Phone and password required' });

  // Check if phone already exists globally
  const existing = await prisma.user.findUnique({ where: { phone } });
  if (existing) return res.status(400).json({ error: 'Phone number already registered' });

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await prisma.user.create({
    data: {
      phone,
      password_hash: hashedPassword,
      role: role || 'MEMBER',
      org_id
    },
    select: { user_id: true, phone: true, role: true }
  });

  res.json(newUser);
};

// Update user (e.g., role)
exports.updateUser = async (req, res) => {
  const { org_id } = req.user;
  const { id } = req.params;
  const { role, password } = req.body;

  if (!org_id) return res.status(403).json({ error: 'No organization attached' });

  // verify user belongs to org
  const user = await prisma.user.findFirst({ where: { user_id: id, org_id } });
  if (!user) return res.status(404).json({ error: 'User not found in organization' });

  const updateData = {};
  if (role) updateData.role = role;
  if (password) updateData.password_hash = await bcrypt.hash(password, 10);

  const updated = await prisma.user.update({
    where: { user_id: id },
    data: updateData,
    select: { user_id: true, phone: true, role: true }
  });

  res.json(updated);
};

// Remove user from organization or delete
exports.deleteUser = async (req, res) => {
  const { org_id, user_id: requester_id } = req.user;
  const { id } = req.params;

  if (!org_id) return res.status(403).json({ error: 'No organization attached' });
  if (requester_id === id) return res.status(400).json({ error: 'Cannot delete yourself' });

  const user = await prisma.user.findFirst({ where: { user_id: id, org_id } });
  if (!user) return res.status(404).json({ error: 'User not found in organization' });

  await prisma.user.delete({ where: { user_id: id } });

  res.json({ message: 'User deleted successfully' });
};
