/**
 * 文章数据与素材清单。
 * 动机：把「素材路径」与「文案内容」从组件里拆出来，
 * 一方面组件只负责编排，另一方面换素材（例如把占位配音换成平台正式配音）只改这一个文件。
 */

import cover1Png from '../assets/images/covers/cover_01_8cups_v1.png'
import cover1Webp from '../assets/images/covers/cover_01_8cups_v1.webp'
import cover2Png from '../assets/images/covers/cover_02_exercise_v1.png'
import cover2Webp from '../assets/images/covers/cover_02_exercise_v1.webp'
import cover3Png from '../assets/images/covers/cover_03_morning_v1.png'
import cover3Webp from '../assets/images/covers/cover_03_morning_v1.webp'
import cover4Png from '../assets/images/covers/cover_04_schedule_v1.png'
import cover4Webp from '../assets/images/covers/cover_04_schedule_v1.webp'
import posterPng from '../assets/images/poster/poster_drinkweek_v1.png'
import posterWebp from '../assets/images/poster/poster_drinkweek_v1.webp'

import iconDiet from '../assets/images/icons/icon_01_diet_v1.png'
import iconExercise from '../assets/images/icons/icon_02_exercise_v1.png'
import iconSleep from '../assets/images/icons/icon_03_sleep_v1.png'
import iconMedicine from '../assets/images/icons/icon_04_medicine_v1.png'
import iconRecord from '../assets/images/icons/icon_05_record_v1.png'
import iconConsult from '../assets/images/icons/icon_06_consult_v1.png'

import narrationWater from '../assets/audio/narration_water_v1.mp3'
import narrationTips from '../assets/audio/narration_tips_v1.mp3'
import bgmHome from '../assets/audio/bgm_home_v1.mp3'
import sfxNotify from '../assets/audio/sfx_notify_v1.mp3'

import coverMotion from '../assets/video/cover_motion_v1.mp4'
import coverMotionPoster from '../assets/video/cover_motion_v1_poster.jpg'
import avatarReport from '../assets/video/avatar_report_v1.mp4'
import avatarPoster from '../assets/video/avatar_report_v1_poster.jpg'

/** 首屏封面：picture 里 WebP 优先，PNG 兜底 */
export const HERO = {
  png: cover1Png,
  webp: cover1Webp,
  alt: '每天八杯水的科学真相——扁平科普插画，透明量杯与八滴水珠'
}

/** 文章正文：纯文本数组，父组件通过 props 传入，模板里用文本插值渲染，不用 v-html */
export const PARAGRAPHS = [
  '「每天喝八杯水」大概是流传最广的健康建议之一。它足够简单，也足够好记，但它并不是一条精确的医学结论。',
  '人体每天的水分需求与体重、气温、运动量、饮食结构都有关系。一个体重 50 公斤、久坐的成年人和一个体重 80 公斤、每天训练的人，需要的量显然不同。用一个统一的杯数去覆盖所有人，本质上是一种「平均值的误用」。',
  '更可靠的自查方式是看尿色。淡黄色通常说明水分充足；颜色偏深，说明身体已经在浓缩尿液、提示补水。杯数只是参考，身体给出的信号才是标准。',
  '第二个常见误区是「等渴了再喝」。口渴出现时，身体往往已经处于轻度缺水状态。更稳妥的做法是把水杯放在手边，少量多次，而不是一次猛灌。',
  '第三点关于「一次喝多少」。短时间内大量饮水会稀释血液中的钠离子，极端情况下可能引发低钠血症，也就是俗称的「水中毒」。每小时不超过一升，是相对安全的节奏。',
  '至于「喝水时间表」，它的价值主要在于提醒，而不是生理规律。几点喝水并不会神奇地改变代谢，但一个固定的提醒能让人真的把水喝下去——这才是它起作用的地方。'
]

/** 功能图标入口 */
export const FEATURES = [
  { icon: iconDiet, label: '饮食记录' },
  { icon: iconExercise, label: '运动打卡' },
  { icon: iconSleep, label: '睡眠监测' },
  { icon: iconMedicine, label: '用药提醒' },
  { icon: iconRecord, label: '健康档案' },
  { icon: iconConsult, label: '在线问诊' }
]

/** 相关阅读：用于演示列表区域的懒加载 */
export const RELATED = [
  { png: cover2Png, webp: cover2Webp, title: '运动后到底该怎么补水', meta: '约 4 分钟' },
  { png: cover3Png, webp: cover3Webp, title: '早晨第一杯水该喝什么', meta: '约 3 分钟' },
  { png: cover4Png, webp: cover4Webp, title: '喝水时间表到底靠不靠谱', meta: '约 5 分钟' }
]

/** 活动海报 */
export const POSTER = { png: posterPng, webp: posterWebp, alt: '健康饮水周活动海报' }

/** 音频素材 */
export const AUDIO = {
  narration: { src: narrationWater, title: '正文配音 · 每天八杯水的科学真相', duration: '01:06' },
  tips: { src: narrationTips, title: '喝水小贴士 · 两分钟补充', duration: '00:25' },
  bgm: { src: bgmHome, title: '背景音乐 · 轻缓（30 秒循环）' },
  sfx: { src: sfxNotify, title: '音效 · 提示音' }
}

/** 视频素材 */
export const VIDEO = {
  coverMotion: { src: coverMotion, poster: coverMotionPoster, title: '封面动效（图生视频，5 秒）' },
  avatar: { src: avatarReport, poster: avatarPoster, title: '数字人播报 · 喝水三原则' }
}

/** 素材来源声明 */
export const STATEMENT = [
  { label: '封面插画', value: '由通义万相生成 · 生成时间 2026-11-09 · 提示词见 docs/prompts.md' },
  { label: '功能图标', value: '由 AI 生成后抠图为透明 PNG，统一重着色为 #2A9D8F · 提示词见 docs/prompts.md' },
  { label: '配音解说', value: '由语音合成生成（Microsoft Huihui 中文女声）· 文稿由本人撰写并校对' },
  { label: '背景音乐', value: '由 ffmpeg 合成器程序生成，不含任何第三方录音素材，无版权风险' },
  { label: '短视频', value: '由封面图经图生视频生成（5 秒，镜头缓慢推近）' },
  { label: '数字人播报', value: 'AI 虚构插画形象，非真人出演；配音与画面由本地合成，仅用于课程作业' }
]
