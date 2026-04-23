const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('🚀 开始生成深度模拟数据...');

  // 1. 清理现有数据
  console.log('🧹 正在清理旧数据...');
  await prisma.dailyRecord.deleteMany({});
  await prisma.monthlyTarget.deleteMany({});
  await prisma.channel.deleteMany({});
  await prisma.channelGroup.deleteMany({});
  await prisma.user.deleteMany({});
  await prisma.organization.deleteMany({});

  const hashedPassword = await bcrypt.hash('123456', 10);

  // 2. 定义组织数据
  const orgsData = [
    { name: '极客智选科技', code: 'GEEK666', phone: '13800138000' },
    { name: '未来零售集团', code: 'FUTURE888', phone: '13900139000' }
  ];

  for (const orgData of orgsData) {
    console.log(`🏢 创建组织: ${orgData.name}...`);
    const org = await prisma.organization.create({
      data: {
        org_name: orgData.name,
        invite_code: orgData.code,
      },
    });

    // 创建管理员
    await prisma.user.create({
      data: {
        phone: orgData.phone,
        password_hash: hashedPassword,
        role: 'ADMIN',
        org_id: org.org_id,
      },
    });

    // 3. 创建渠道组
    const groups = [
      {
        name: '线上主流电商',
        config: [
          { step_name: '曝光', unit: '次', order: 1 },
          { step_name: '点击', unit: '次', order: 2 },
          { step_name: '加购', unit: '次', order: 3 },
          { step_name: '成交', unit: '单', order: 4 },
        ],
        channels: ['天猫旗舰店', '京东直营店', '抖音直播间', '小红书商城']
      },
      {
        name: '私域社群营销',
        config: [
          { step_name: '推送', unit: '人', order: 1 },
          { step_name: '分享', unit: '人', order: 2 },
          { step_name: '领券', unit: '张', order: 3 },
          { step_name: '下单', unit: '单', order: 4 },
        ],
        channels: ['微信社群A', '私域小程序', '企微朋友圈']
      },
      {
        name: '线下品牌门店',
        config: [
          { step_name: '进店', unit: '人', order: 1 },
          { step_name: '试穿', unit: '人', order: 2 },
          { step_name: '结算', unit: '单', order: 3 },
        ],
        channels: ['上海国金店', '北京SKP店', '深圳万象城店']
      }
    ];

    for (const g of groups) {
      const group = await prisma.channelGroup.create({
        data: {
          group_name: g.name,
          org_id: org.org_id,
          funnel_config: JSON.stringify(g.config),
        },
      });

      for (const chName of g.channels) {
        const channel = await prisma.channel.create({
          data: {
            channel_name: chName,
            group_id: group.group_id,
            org_id: org.org_id,
            business_context: `${chName} 核心运营位及流量来源分析...`,
            status: 'ACTIVE',
          },
        });

        // 4. 创建月度目标 (最近3个月)
        const months = ['2026-02', '2026-03', '2026-04'];
        for (const month of months) {
          await prisma.monthlyTarget.create({
            data: {
              channel_id: channel.channel_id,
              month: month,
              target_amount: Math.floor(Math.random() * 400000) + 600000, // 60w - 100w
            },
          });
        }

        // 5. 创建日度流水 (过去 90 天)
        const now = new Date();
        const records = [];
        for (let i = 0; i < 90; i++) {
          const recordDate = new Date();
          recordDate.setDate(now.getDate() - i);
          recordDate.setHours(0, 0, 0, 0);

          const isWeekend = recordDate.getDay() === 0 || recordDate.getDay() === 6;
          const multiplier = isWeekend ? 1.5 : 1.0; // 周末流量更高

          // 基础销售额
          const sales = (Math.floor(Math.random() * 30000) + 20000) * multiplier;
          const refund = Math.floor(Math.random() * sales * 0.05); // 5% 左右退款率

          // 漏斗数据模拟 (层层递减)
          const funnelData = {};
          let baseValue = (Math.floor(Math.random() * 20000) + 15000) * multiplier;
          
          g.config.forEach((step, index) => {
            // 每层转化率 15% - 40%
            const conversion = 0.15 + (Math.random() * 0.25);
            const value = Math.floor(baseValue * conversion);
            funnelData[step.step_name] = baseValue;
            baseValue = value;
          });

          records.push({
            channel_id: channel.channel_id,
            record_date: recordDate,
            sales_amount: sales,
            refund_amount: refund,
            funnel_data: JSON.stringify(funnelData),
            business_remark: i % 15 === 0 ? '营销活动波动' : null,
          });
        }

        // 批量创建记录以提高性能
        await prisma.dailyRecord.createMany({
          data: records
        });
      }
    }
  }

  console.log('✅ 模拟数据生成成功！');
  console.log('-----------------------------------');
  console.log('测试账户:');
  console.log('1. 手机: 13800138000, 密码: 123456 (极客智选科技)');
  console.log('2. 手机: 13900139000, 密码: 123456 (未来零售集团)');
  console.log('-----------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ 生成失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
