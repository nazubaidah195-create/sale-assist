const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma');

exports.login = async (req, res) => {
  const { phone, password } = req.body;
  
  if (!phone || !password) {
    return res.status(400).json({ error: 'Phone and password are required' });
  }

  const user = await prisma.user.findUnique({
    where: { phone }
  });

  if (!user) {
    // Optionally create the first admin user if DB is empty to satisfy initialization requirement
    const count = await prisma.user.count();
    if (count === 0) {
      const org = await prisma.organization.create({
        data: {
          org_name: 'Default Org',
          invite_code: Math.random().toString(36).substring(2, 8).toUpperCase()
        }
      });
      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = await prisma.user.create({
        data: {
          phone,
          password_hash: hashedPassword,
          role: 'ADMIN',
          org_id: org.org_id
        }
      });
      const token = jwt.sign(
        { user_id: newUser.user_id, org_id: newUser.org_id, role: newUser.role },
        process.env.JWT_SECRET || 'fallback_secret',
        { expiresIn: '24h' }
      );
      return res.json({ token, user: { user_id: newUser.user_id, phone, role: newUser.role, org_id: newUser.org_id } });
    }
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { user_id: user.user_id, org_id: user.org_id, role: user.role },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: '24h' }
  );

  res.json({ token, user: { user_id: user.user_id, phone: user.phone, role: user.role, org_id: user.org_id } });
};
