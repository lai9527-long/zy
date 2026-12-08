// Seed script: creates demo accounts and sample data. Safe to re-run (skips if seeded).
const bcrypt = require('bcryptjs');
const { db, initDb } = require('./db');

initDb();

const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
if (userCount > 0) {
  console.log('Database already seeded, skip.');
  process.exit(0);
}

const adminHash = bcrypt.hashSync('admin123', 10);
const testHash = bcrypt.hashSync('123456', 10);

const insertUser = db.prepare('INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)');
const adminId = insertUser.run('admin', adminHash, '系统管理员', 'admin').lastInsertRowid;
const testId = insertUser.run('test', testHash, '张同学', 'student').lastInsertRowid;
insertUser.run('lihua', testHash, '李华', 'student');

const insertNotice = db.prepare('INSERT INTO notices (title, content, publisher) VALUES (?, ?, ?)');
insertNotice.run('校园服务平台上线公告', '校园服务平台正式上线，提供失物招领、活动报名、课表查询三大功能，欢迎使用。', 'admin');
insertNotice.run('期末周图书馆延时开放通知', '期末复习周（第 17-18 周）图书馆开放时间延长至 23:00，请相互转告。', 'admin');
insertNotice.run('关于规范失物招领信息发布的说明', '发布失物/招领信息时请填写准确的地点与联系方式，以便快速对接。', 'admin');

const insertLf = db.prepare(`
  INSERT INTO lost_found (user_id, type, title, category, description, location, contact, status, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
`);
insertLf.run(testId, 'lost', '丢失校园卡一张', '证件卡片', '卡面有动漫贴纸，姓名张同学，可能在食堂二楼遗失。', '第二食堂二楼', '13800000001', 'open', '-1 day');
insertLf.run(testId, 'found', '捡到黑色蓝牙耳机', '电子产品', '在图书馆三楼自习区捡到，品牌型号见图。', '图书馆三楼', '13800000001', 'open', '-2 days');
insertLf.run(3, 'lost', '丢失高等数学课本', '书籍文具', '课本扉页写有名字李华，里面有课堂笔记。', '教学楼 A203', '13800000002', 'open', '-3 days');
insertLf.run(3, 'found', '捡到一把格子雨伞', '衣物配饰', '蓝白格子长柄伞，挂在操场看台栏杆上。', '东区操场', '13800000002', 'resolved', '-4 days');
insertLf.run(testId, 'lost', '丢失钥匙串（含 U 盘）', '钥匙钱包', '钥匙串上有蓝色 U 盘，内有课程作业，非常重要。', '实验楼 B 区', '13800000001', 'open', '-5 days');
insertLf.run(3, 'found', '捡到学生卡（王五）', '证件卡片', '在体育馆门口捡到，请失主携有效证件联系认领。', '体育馆门口', '13800000002', 'open', '-6 days');

const insertAct = db.prepare(`
  INSERT INTO activities (title, cover, description, location, start_time, end_time, quota, created_by)
  VALUES (?, ?, ?, ?, datetime('now', ?), datetime('now', ?, ?), ?, ?)
`);
const a1 = insertAct.run('前端技术分享会：Vue3 实战', '/assets/banner-tech.png',
  '面向全校前端爱好者，内容包括 Vue3 组合式 API、Vite 工程化与项目实战演示。', '教学楼 C101', '+2 days', '+2 days', '+2 hours', 50, adminId).lastInsertRowid;
const a2 = insertAct.run('校园歌手大赛海选', '/assets/banner-music.png',
  '一年一度的校园歌手大赛海选开始报名，带上你的歌声来舞台。', '大学生活动中心', '+5 days', '+5 days', '+3 hours', 100, adminId).lastInsertRowid;
insertAct.run('图书馆志愿者招募', '/assets/banner-volunteer.png',
  '协助图书馆进行书籍整理与读者引导，计入志愿服务时长。', '图书馆一层大厅', '+7 days', '+7 days', '+4 hours', 20, adminId);

const insertEnroll = db.prepare('INSERT INTO enrollments (activity_id, user_id) VALUES (?, ?)');
insertEnroll.run(a1, testId);
insertEnroll.run(a1, 3);
insertEnroll.run(a2, testId);

const insertCourse = db.prepare(`
  INSERT INTO courses (user_id, name, teacher, location, weekday, start_section, end_section, weeks)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);
const cs = [
  ['高等数学A(下)', '王老师', '教学楼 A301', 1, 1, 2, '1-16'],
  ['大学英语(四)', '刘老师', '外语楼 205', 1, 3, 4, '1-16'],
  ['数据结构', '陈老师', '实验楼 B402', 2, 1, 2, '1-16'],
  ['Web前端开发技术', '赵老师', '实验楼 C305', 2, 5, 6, '1-16'],
  ['线性代数', '孙老师', '教学楼 A302', 3, 3, 4, '1-16'],
  ['体育(羽毛球)', '周老师', '体育馆', 4, 5, 6, '1-16'],
  ['操作系统', '吴老师', '实验楼 B401', 5, 1, 2, '1-16'],
  ['数字媒体技术导论', '郑老师', '艺术楼 201', 5, 7, 8, '1-16']
];
for (const c of cs) insertCourse.run(testId, ...c);

console.log('Seed done. Accounts: admin/admin123 (管理员), test/123456 (学生)');
