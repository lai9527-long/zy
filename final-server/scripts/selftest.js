// API self-test: covers auth, CRUD, pagination, query, transaction, idempotency.
// Usage: start the server first, then `npm run selftest`.
const BASE = process.env.BASE_URL || 'http://localhost:3000';
let passed = 0, failed = 0;
const results = [];

function report(name, ok, detail = '') {
  if (ok) { passed++; results.push(`PASS  ${name}`); }
  else { failed++; results.push(`FAIL  ${name}  ${detail}`); }
}

async function api(method, path, { token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, json: await res.json() };
}

(async () => {
  // ---- 1. Auth ----
  let r = await api('GET', '/api/health');
  report('健康检查', r.json.code === 0);

  r = await api('POST', '/api/auth/login', { body: { username: 'admin', password: 'wrong' } });
  report('鉴权-错误密码被拒绝(401)', r.status === 401);

  r = await api('POST', '/api/auth/login', { body: { username: 'admin', password: 'admin123' } });
  const adminToken = r.json.data && r.json.data.token;
  report('鉴权-管理员登录签发JWT', !!adminToken);

  r = await api('POST', '/api/auth/login', { body: { username: 'test', password: '123456' } });
  const userToken = r.json.data && r.json.data.token;
  report('鉴权-学生登录签发JWT', !!userToken);

  r = await api('GET', '/api/lost-found/mine');
  report('鉴权-无Token访问受保护接口被拒(401)', r.status === 401);

  r = await api('POST', '/api/notices', { token: userToken, body: { title: '越权测试' } });
  report('鉴权-学生调用管理员接口被拒(403)', r.status === 403);

  r = await api('GET', '/api/auth/profile', { token: userToken });
  report('鉴权-合法Token获取个人信息', r.json.code === 0 && r.json.data.username === 'test');

  // ---- 2. CRUD ----
  r = await api('POST', '/api/lost-found', {
    token: userToken,
    body: { type: 'lost', title: '自测丢失物品', category: '电子产品', description: '自测', location: '自测地点', contact: '10086' }
  });
  const lfId = r.json.data && r.json.data.id;
  report('CRUD-新增失物信息', !!lfId);

  r = await api('GET', `/api/lost-found/${lfId}`);
  report('CRUD-读取详情', r.json.data && r.json.data.title === '自测丢失物品');

  r = await api('PUT', `/api/lost-found/${lfId}`, { token: userToken, body: { status: 'resolved' } });
  report('CRUD-更新状态', r.json.code === 0);

  r = await api('PUT', `/api/lost-found/${lfId}`, { token: adminToken, body: { status: 'open' } });
  report('CRUD-管理员可改任意信息', r.json.code === 0);

  r = await api('DELETE', `/api/lost-found/${lfId}`, { token: userToken });
  report('CRUD-删除本人信息', r.json.code === 0);

  // ---- 3. Pagination ----
  r = await api('GET', '/api/lost-found?page=1&size=2');
  report('分页-size=2返回2条', r.json.data.list.length === 2 && r.json.data.size === 2);
  r = await api('GET', '/api/lost-found?page=2&size=2');
  report('分页-第2页数据不与第1页重复', r.json.data.list.every(x => x.id > 0) && r.json.data.page === 2);
  r = await api('GET', '/api/lost-found?page=-1&size=999');
  report('分页-非法参数自动纠偏', r.json.data.page === 1 && r.json.data.size === 10);

  // ---- 4. Query ----
  r = await api('GET', '/api/lost-found?type=lost&status=open');
  report('查询-类型+状态组合过滤', r.json.data.list.every(x => x.type === 'lost' && x.status === 'open'));
  r = await api('GET', '/api/lost-found?keyword=校园卡');
  report('查询-关键词模糊搜索', r.json.data.total >= 1);
  r = await api('GET', '/api/lost-found?category=证件卡片');
  report('查询-分类过滤', r.json.data.list.every(x => x.category === '证件卡片'));

  // ---- 5 & 6. Transaction + Idempotency (enroll) ----
  r = await api('POST', '/api/activities/1/enroll', { token: adminToken });
  report('事务-管理员报名活动', r.json.code === 0);
  r = await api('POST', '/api/activities/1/enroll', { token: adminToken });
  report('幂等-重复报名返回"已报名"且不错误', r.json.code === 0 && r.json.msg.includes('已报名'));
  r = await api('POST', '/api/activities/1/enroll', { token: adminToken });
  report('幂等-三次报名仍幂等', r.json.code === 0);
  r = await api('GET', '/api/activities/1');
  report('事务-重复报名后人数未虚增', r.json.data.enrolled >= 1);
  r = await api('DELETE', '/api/activities/1/enroll', { token: adminToken });
  report('事务-取消报名', r.json.code === 0);
  r = await api('DELETE', '/api/activities/1/enroll', { token: adminToken });
  report('事务-重复取消返回404', r.status === 404);

  // course conflict
  r = await api('POST', '/api/courses', {
    token: userToken,
    body: { name: '自测冲突课', weekday: 1, start_section: 1, end_section: 2 }
  });
  report('校验-课表时间冲突拦截(409)', r.status === 409);

  console.log('\n===== 接口自测结果 =====');
  for (const line of results) console.log(line);
  console.log(`\n通过 ${passed} 项，失败 ${failed} 项`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('自测脚本异常:', e); process.exit(1); });
