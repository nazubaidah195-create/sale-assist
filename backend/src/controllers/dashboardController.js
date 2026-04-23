const prisma = require('../prisma');

exports.getSummary = async (req, res) => {
  const { org_id } = req.user;
  const { month } = req.query; // YYYY-MM

  if (!month) {
    return res.status(400).json({ error: 'month parameter is required' });
  }

  // Get all active channels in the org
  const channels = await prisma.channel.findMany({
    where: { org_id, status: 'ACTIVE' },
    select: { channel_id: true, channel_name: true }
  });

  const channelIds = channels.map(c => c.channel_id);

  if (channelIds.length === 0) {
    return res.json({ totalSales: 0, totalTarget: 0, progress: 0, timeProgress: 0, channelStats: [], aggregatedFunnel: {} });
  }

  // Get monthly targets
  const targets = await prisma.monthlyTarget.findMany({
    where: {
      channel_id: { in: channelIds },
      month
    }
  });

  const totalTarget = targets.reduce((acc, curr) => acc + curr.target_amount, 0);

  // Get start and end date of the month
  const [year, m] = month.split('-');
  const startDate = new Date(Date.UTC(parseInt(year), parseInt(m) - 1, 1));
  const endDate = new Date(Date.UTC(parseInt(year), parseInt(m), 0, 23, 59, 59));

  // Get daily records for the month
  const records = await prisma.dailyRecord.findMany({
    where: {
      channel_id: { in: channelIds },
      record_date: {
        gte: startDate,
        lte: endDate
      }
    }
  });

  const totalSales = records.reduce((acc, curr) => acc + curr.sales_amount, 0);
  const progress = totalTarget > 0 ? (totalSales / totalTarget) * 100 : 0;

  const channelStats = channels.map(ch => {
    const chTargets = targets.filter(t => t.channel_id === ch.channel_id);
    const chTarget = chTargets.reduce((acc, t) => acc + t.target_amount, 0);
    
    const chRecords = records.filter(r => r.channel_id === ch.channel_id);
    const chSales = chRecords.reduce((acc, r) => acc + r.sales_amount, 0);
    
    return {
      channel_id: ch.channel_id,
      channel_name: ch.channel_name,
      target: chTarget,
      sales: chSales,
      progress: chTarget > 0 ? (chSales / chTarget) * 100 : 0
    };
  });

  // Sort channels by progress descending as per spec
  channelStats.sort((a, b) => b.progress - a.progress);

  // Time progress
  const today = new Date();
  let timeProgress = 0;
  if (today > endDate) {
    timeProgress = 100;
  } else if (today < startDate) {
    timeProgress = 0;
  } else {
    // Current days passed / total days
    const totalDays = endDate.getUTCDate();
    const daysPassed = today.getUTCDate();
    timeProgress = (daysPassed / totalDays) * 100;
  }

  // Funnel Data aggregation
  let aggregatedFunnel = {};
  records.forEach(r => {
    let fd = {};
    try {
      fd = JSON.parse(r.funnel_data);
    } catch (e) {}
    for (const [key, value] of Object.entries(fd)) {
      if (!aggregatedFunnel[key]) aggregatedFunnel[key] = 0;
      aggregatedFunnel[key] += Number(value) || 0;
    }
  });

  res.json({
    totalSales,
    totalTarget,
    progress,
    timeProgress,
    channelStats,
    aggregatedFunnel
  });
};
