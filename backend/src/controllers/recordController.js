const prisma = require('../prisma');

exports.upsertRecord = async (req, res) => {
  const { org_id } = req.user;
  const { date, channel_id, sales, refund, funnel_data, remark } = req.body;

  if (!date || !channel_id || sales === undefined || refund === undefined || !funnel_data) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const channel = await prisma.channel.findFirst({
    where: { channel_id, org_id }
  });

  if (!channel) {
    return res.status(404).json({ error: 'Channel not found or unauthorized' });
  }

  const recordDate = new Date(date);

  const record = await prisma.dailyRecord.upsert({
    where: {
      channel_id_record_date: {
        channel_id,
        record_date: recordDate
      }
    },
    update: {
      sales_amount: parseFloat(sales),
      refund_amount: parseFloat(refund),
      funnel_data: JSON.stringify(funnel_data),
      business_remark: remark
    },
    create: {
      channel_id,
      record_date: recordDate,
      sales_amount: parseFloat(sales),
      refund_amount: parseFloat(refund),
      funnel_data: JSON.stringify(funnel_data),
      business_remark: remark
    }
  });

  res.json(record);
};
