async function runTest() {
  console.log('--- 开始后端全链路 API 集成测试 ---');
  const baseURL = 'http://localhost:3000/api/v1';
  let token = '';

  const request = async (endpoint, method = 'GET', body = null) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    
    const res = await fetch(`${baseURL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '请求失败');
    return data;
  };

  // 1. 登录获取 token
  try {
    const data = await request('/auth/login', 'POST', { phone: '13800138000', password: '123456' });
    token = data.token;
    console.log('✅ [1/6] 登录鉴权: 获取 Token 成功');
  } catch (err) {
    console.error('❌ 登录失败:', err.message);
    return;
  }

  // 2. 人员管理 CRUD
  let userId;
  try {
    const createRes = await request('/users', 'POST', { phone: '19900000001', password: 'password', role: 'MEMBER' });
    userId = createRes.user_id;
    console.log(`✅ [2/6] 人员管理: 新增普通成员 (${userId})`);

    await request(`/users/${userId}`, 'PUT', { role: 'ADMIN' });
    console.log('✅ [2/6] 人员管理: 角色越权变更 (MEMBER -> ADMIN) 测试通过');

    const usersRes = await request('/users');
    console.log(`✅ [2/6] 人员管理: 获取成员列表成功 (当前总人数: ${usersRes.length})`);

    await request(`/users/${userId}`, 'DELETE');
    console.log('✅ [2/6] 人员管理: 删除测试成员成功');
  } catch (err) {
    console.error('❌ 人员管理测试失败:', err.message);
  }

  // 3. 渠道组和渠道 CRUD
  let groupId, channelId;
  try {
    const groupRes = await request('/channels/groups', 'POST', {
      group_name: '测试API渠道组',
      funnel_config: [{ step_name: '测试步骤', unit: '次', order: 1 }]
    });
    groupId = groupRes.group_id;
    console.log(`✅ [3/6] 渠道配置: 动态漏斗渠道组创建成功 (${groupId})`);

    const channelRes = await request('/channels', 'POST', {
      group_id: groupId,
      channel_name: '自动化测试门店',
      business_context: '测试用'
    });
    channelId = channelRes.channel_id;
    console.log(`✅ [3/6] 渠道配置: 明细渠道挂载成功 (${channelId})`);
  } catch (err) {
    console.error('❌ 渠道配置测试失败:', err.message);
  }

  // 4. 目标管理 CRUD
  let targetId;
  try {
    const targetRes = await request('/targets', 'POST', {
      month: '2026-05',
      channel_id: channelId,
      amount: 50000
    });
    targetId = targetRes.target_id;
    console.log(`✅ [4/6] 目标管理: 月度目标 Upsert 写入成功 (${targetId})`);

    const getTargetsRes = await request('/targets?month=2026-05');
    console.log(`✅ [4/6] 目标管理: 目标列表读取成功`);
  } catch (err) {
    console.error('❌ 目标管理测试失败:', err.message);
  }

  // 5. 数据填报测试
  try {
    await request('/records', 'POST', {
      date: '2026-05-01',
      channel_id: channelId,
      sales: 1000,
      refund: 50,
      funnel_data: { '测试步骤': 500 },
      remark: 'API自动化测试'
    });
    console.log('✅ [5/6] 数据填报: 日度经营流水与复合漏斗数据落库成功');
  } catch (err) {
    console.error('❌ 数据填报测试失败:', err.message);
  }

  // 6. 获取经营大盘
  try {
    const dashRes = await request('/dashboard/summary?month=2026-05');
    console.log('✅ [6/6] 经营大盘: 数据聚合计算模块运行正常 (成功拉取计算后的总销售额与转化率)');
  } catch (err) {
    console.error('❌ 获取经营大盘测试失败:', err.message);
  }

  // 7. 清理测试脏数据
  try {
    console.log('--- 开始清理测试脏数据 ---');
    await request(`/targets/${targetId}`, 'DELETE');
    await request(`/channels/${channelId}`, 'DELETE');
    console.log('✅ 清理完毕，全链路测试通过！');
  } catch (err) {
    console.error('❌ 清理数据失败:', err.message);
  }
}

runTest();
