const prisma = require('../prisma');

exports.getTargets = async (req, res) => {
  const { org_id } = req.user;
  const { month } = req.query;

  if (!org_id) return res.status(403).json({ error: 'No organization attached' });

  const channels = await prisma.channel.findMany({
    where: { org_id, status: 'ACTIVE' },
    select: { channel_id: true, channel_name: true }
  });

  const channelIds = channels.map(c => c.channel_id);

  if (channelIds.length === 0) {
    return res.json([]);
  }

  const query = { channel_id: { in: channelIds } };
  if (month) query.month = month;

  const targets = await prisma.monthlyTarget.findMany({
    where: query
  });

  const result = targets.map(t => {
    const ch = channels.find(c => c.channel_id === t.channel_id);
    return { ...t, channel_name: ch ? ch.channel_name : 'Unknown' };
  });

  res.json(result);
};

exports.upsertTarget = async (req, res) => {
  const { org_id } = req.user;
  const { month, channel_id, amount } = req.body;

  if (!month || !channel_id || amount === undefined) {
    return res.status(400).json({ error: 'month, channel_id, and amount are required' });
  }

  const channel = await prisma.channel.findFirst({
    where: { channel_id, org_id }
  });

  if (!channel) {
    return res.status(404).json({ error: 'Channel not found or unauthorized' });
  }

  const target = await prisma.monthlyTarget.upsert({
    where: {
      channel_id_month: {
        channel_id,
        month
      }
    },
    update: {
      target_amount: parseFloat(amount)
    },
    create: {
      channel_id,
      month,
      target_amount: parseFloat(amount)
    }
  });

  res.json(target);
};

exports.deleteTarget = async (req, res) => {
  const { org_id } = req.user;
  const { id } = req.params;

  const target = await prisma.monthlyTarget.findFirst({
    where: { target_id: id },
    include: { channel: true }
  });

  if (!target || target.channel.org_id !== org_id) {
    return res.status(404).json({ error: 'Target not found or unauthorized' });
  }

  await prisma.monthlyTarget.delete({
    where: { target_id: id }
  });

  res.json({ message: 'Target deleted' });
};
