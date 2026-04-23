const prisma = require('../prisma');

exports.getChannelTree = async (req, res) => {
  const { org_id } = req.user;
  
  if (!org_id) {
    return res.status(403).json({ error: 'User does not belong to any organization' });
  }

  const groups = await prisma.channelGroup.findMany({
    where: { org_id },
    include: {
      channels: {
        where: { status: 'ACTIVE' }
      }
    }
  });

  // Parse funnel_config which is stored as JSON string
  const tree = groups.map(group => ({
    ...group,
    funnel_config: JSON.parse(group.funnel_config)
  }));

  res.json(tree);
};

// CRUD for groups
exports.createGroup = async (req, res) => {
  const { org_id } = req.user;
  const { group_name, funnel_config } = req.body;
  if (!group_name || !funnel_config) return res.status(400).json({ error: 'Missing fields' });

  const group = await prisma.channelGroup.create({
    data: { org_id, group_name, funnel_config: JSON.stringify(funnel_config) }
  });
  group.funnel_config = JSON.parse(group.funnel_config);
  res.json(group);
};

exports.updateGroup = async (req, res) => {
  const { org_id } = req.user;
  const { id } = req.params;
  const { group_name, funnel_config } = req.body;

  const existing = await prisma.channelGroup.findFirst({ where: { group_id: id, org_id } });
  if (!existing) return res.status(404).json({ error: 'Group not found' });

  const updateData = {};
  if (group_name) updateData.group_name = group_name;
  if (funnel_config) updateData.funnel_config = JSON.stringify(funnel_config);

  const group = await prisma.channelGroup.update({
    where: { group_id: id },
    data: updateData
  });
  group.funnel_config = JSON.parse(group.funnel_config);
  res.json(group);
};

exports.deleteGroup = async (req, res) => {
  const { org_id } = req.user;
  const { id } = req.params;

  const existing = await prisma.channelGroup.findFirst({ where: { group_id: id, org_id } });
  if (!existing) return res.status(404).json({ error: 'Group not found' });

  const channelsCount = await prisma.channel.count({ where: { group_id: id, status: 'ACTIVE' } });
  if (channelsCount > 0) return res.status(400).json({ error: 'Cannot delete group with active channels' });

  await prisma.channelGroup.delete({ where: { group_id: id } });
  res.json({ message: 'Group deleted' });
};

// CRUD for channels
exports.createChannel = async (req, res) => {
  const { org_id } = req.user;
  const { group_id, channel_name, business_context } = req.body;
  if (!group_id || !channel_name) return res.status(400).json({ error: 'Missing fields' });

  const group = await prisma.channelGroup.findFirst({ where: { group_id, org_id } });
  if (!group) return res.status(400).json({ error: 'Invalid group_id' });

  const channel = await prisma.channel.create({
    data: { org_id, group_id, channel_name, business_context: business_context || '', status: 'ACTIVE' }
  });
  res.json(channel);
};

exports.updateChannel = async (req, res) => {
  const { org_id } = req.user;
  const { id } = req.params;
  const { channel_name, business_context } = req.body;

  const existing = await prisma.channel.findFirst({ where: { channel_id: id, org_id } });
  if (!existing) return res.status(404).json({ error: 'Channel not found' });

  const updateData = {};
  if (channel_name) updateData.channel_name = channel_name;
  if (business_context !== undefined) updateData.business_context = business_context;

  const channel = await prisma.channel.update({
    where: { channel_id: id },
    data: updateData
  });
  res.json(channel);
};

exports.deleteChannel = async (req, res) => {
  const { org_id } = req.user;
  const { id } = req.params;

  const existing = await prisma.channel.findFirst({ where: { channel_id: id, org_id } });
  if (!existing) return res.status(404).json({ error: 'Channel not found' });

  await prisma.channel.update({
    where: { channel_id: id },
    data: { status: 'DISABLED' }
  });
  res.json({ message: 'Channel deleted (soft delete)' });
};
