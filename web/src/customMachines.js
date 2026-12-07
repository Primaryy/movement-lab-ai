import * as THREE from 'three'
import { V, solveJoint } from './standingPose.js'
import {
  getHardwareMaterials,
  createRoundedBeam,
  createLeatherPad,
  createBaseFoot,
  createPulleyWheel,
  createWeightStackTower,
  createOlympicPlate,
  createRealisticBarbell,
  createRealisticDumbbell,
} from './realisticHardware.js'

const svgThumb = (label, sub) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340"><rect width="640" height="340" fill="#0b1520"/><circle cx="320" cy="170" r="110" fill="#132934" stroke="#2d545d" stroke-width="2"/><circle cx="320" cy="170" r="76" fill="none" stroke="#83d9c1" stroke-opacity="0.35" stroke-dasharray="6 6" stroke-width="2"/><text x="320" y="156" text-anchor="middle" fill="#83d9c1" font-family="system-ui,sans-serif" font-size="22" font-weight="700">3D MODEL</text><text x="320" y="192" text-anchor="middle" fill="#e2eaf0" font-family="system-ui,sans-serif" font-size="24" font-weight="600">${label}</text><text x="320" y="224" text-anchor="middle" fill="#7fa2af" font-family="monospace" font-size="14">${sub}</text></svg>`
  )

export const CUSTOM_MACHINE_IDS = [
  'incline-dumbbell-press',
  'pec-deck-fly',
  'cable-fly',
  'cable-lateral-raise',
  'leg-press',
  'hack-squat',
  'preacher-curl',
  'seated-calf-raise',
  'hanging-leg-raise',
  'cable-crunch',
  'reverse-pec-deck',
  'skull-crusher',
]

export const isCustomMachine = (id) => CUSTOM_MACHINE_IDS.includes(id)

export const CUSTOM_MACHINES = {
  'incline-dumbbell-press': {
    title: '上斜哑铃卧推',
    english: 'INCLINE DUMBBELL PRESS',
    category: 'chest',
    equipment: ['哑铃', '上斜凳'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('上斜哑铃卧推', '30° INCLINE BENCH'),
    muscles: ['胸大肌上束', '三角肌前束', '肱三头肌'],
    primary: /pectoralis major/i,
    assist: /clavicular part of deltoid|triceps brachii/i,
    primaryText: '胸大肌（锁骨上束）',
    assistText: '三角肌前束、肱三头肌',
    phases: ['缓慢下放', '底端拉伸', '向上推起', '顶端控制'],
    cues: [
      '控制屈肘将哑铃下放到上胸两侧，保持大臂内收约 45°~60°。',
      '在舒适拉伸位停稳，不耸肩、不塌腰。',
      '沿微内收弧线向上推起，感受上胸发力。',
      '顶端保持肘微屈，不让哑铃猛撞。',
    ],
    setup: '将训练凳调至 30° 上斜角，肩胛骨后缩沉肩贴凳，双脚踩实地面。',
    errors: '凳角调得过高（45°+）导致肩前束代偿，或手肘外展 90° 挤压肩峰。',
    description: '30° 上斜凳哑铃推胸，重点填补上胸与锁骨下沿厚度。',
    keywords: ['上斜', '哑铃', '卧推', '上胸', 'incline', 'dumbbell'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
  'pec-deck-fly': {
    title: '蝴蝶机夹胸',
    english: 'PEC DECK CHEST FLY',
    category: 'chest',
    equipment: ['蝴蝶机'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('蝴蝶机夹胸', 'PEC DECK MACHINE'),
    muscles: ['胸大肌', '三角肌前束'],
    primary: /pectoralis major/i,
    assist: /clavicular part of deltoid|biceps brachii|serratus anterior/i,
    primaryText: '胸大肌',
    assistText: '三角肌前束、前锯肌',
    phases: ['控制展开', '外展停稳', '内夹合拢', '顶峰收缩'],
    cues: [
      '控制手臂向两侧缓缓打开，保持沉肩挺胸。',
      '在胸肌感到充分牵拉的位置停稳，不耸肩。',
      '用大臂带动臂垫向胸前合拢挤压。',
      '顶端停顿 1 秒强化胸肌中缝收缩。',
    ],
    setup: '调整座椅高度使大臂与地面接近平行，背部紧贴靠垫。',
    errors: '含胸驼背、靠耸肩借力，或打开幅度过大拉伤肩前囊。',
    description: '固定轨迹水平内收，持续张力孤立刺激胸大肌。',
    keywords: ['蝴蝶机', '夹胸', 'pec deck', 'fly', '器械'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
  'cable-fly': {
    title: '龙门架绳索夹胸',
    english: 'CABLE CHEST FLY',
    category: 'chest',
    equipment: ['龙门架', '绳索'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('龙门架绳索夹胸', 'CABLE CROSSOVER'),
    muscles: ['胸大肌', '三角肌前束'],
    primary: /pectoralis major/i,
    assist: /clavicular part of deltoid|rectus abdominis|serratus anterior/i,
    primaryText: '胸大肌',
    assistText: '三角肌前束、腹肌稳定',
    phases: ['控制展开', '拉伸停稳', '弧线夹胸', '交叉挤压'],
    cues: [
      '保持手肘微屈固定角度，控制双臂向两侧打开。',
      '胸部充分展开后停稳，躯干保持微前倾稳定。',
      '沿弧线向身前下方合拢，注意不要变成推胸。',
      '双手在体前靠近或轻微交叉停顿 1 秒。',
    ],
    setup: '前后弓步站稳在龙门架中央，滑轮调至肩高或略高，核心收紧。',
    errors: '屈伸肘变成推举、躯干晃动借力或耸肩。',
    description: '双侧龙门架恒定阻力水平内收，极佳的胸肌泵感动作。',
    keywords: ['龙门架', '绳索', '夹胸', 'cable fly', 'crossover'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
  'cable-lateral-raise': {
    title: '龙门架单臂绳索侧平举',
    english: 'CABLE LATERAL RAISE',
    category: 'shoulders',
    equipment: ['龙门架', '绳索'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('单臂绳索侧平举', 'LOW CABLE PULLEY'),
    muscles: ['三角肌中束', '斜方肌'],
    primary: /acromial part of deltoid/i,
    assist: /supraspinatus|trapezius/i,
    primaryText: '三角肌中束',
    assistText: '冈上肌、斜方肌',
    phases: ['控制下放', '底部张力', '侧向拉起', '肩高停稳'],
    cues: [
      '控制手臂缓慢回到体前，保持绳索仍有张力。',
      '沉肩收腹，避免斜方肌提前耸起。',
      '向侧上方拉起至与肩同高，肘部微屈。',
      '肩高处停顿 1 秒后再缓慢下放。',
    ],
    setup: '站在低位滑轮侧方，另一手扶住立柱稳定，工作手从体前牵引起步。',
    errors: '耸肩借力、身体大幅侧倾甩动或拉得过高。',
    description: '低位绳索在底部同样提供张力，打造宽肩立体中束。',
    keywords: ['绳索', '侧平举', '单臂', '中束', 'cable lateral'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
  'leg-press': {
    title: '45° 倒蹬机腿举',
    english: '45° LEG PRESS',
    category: 'legs',
    equipment: ['倒蹬机'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('45° 倒蹬机腿举', '45° LEG PRESS'),
    muscles: ['股四头肌', '臀大肌', '大收肌'],
    primary: /rectus femoris|vastus|gluteus maximus/i,
    assist: /adductor magnus|biceps femoris|gastrocnemius/i,
    primaryText: '股四头肌、臀大肌',
    assistText: '大收肌、腘绳肌、小腿',
    phases: ['缓慢下放', '底部控制', '蹬起发力', '微屈不停死'],
    cues: [
      '控制踏板下放，膝盖朝脚尖方向外展。',
      '下放到臀部不卷离靠背的最大深度停稳。',
      '全脚掌推踏板向上蹬起，臀背紧贴靠垫。',
      '顶端务必保留微屈，切忌完全锁死膝盖！',
    ],
    setup: '腰臀紧贴靠背，双脚与肩同宽踩在踏板中下位，双手握紧两侧把手。',
    errors: '顶端膝盖完全锁死、底部臀部翘起卷尾椎，或膝盖内扣。',
    description: '45° 固定滑轨下肢推力动作，高安全度叠加股四头与臀部容量。',
    keywords: ['倒蹬', '腿举', 'leg press', '股四', '器械'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
  'hack-squat': {
    title: '哈克深蹲机',
    english: 'HACK SQUAT MACHINE',
    category: 'legs',
    equipment: ['哈克深蹲机'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('哈克深蹲机', 'HACK SQUAT'),
    muscles: ['股四头肌', '臀大肌'],
    primary: /rectus femoris|vastus/i,
    assist: /gluteus maximus|adductor magnus|soleus/i,
    primaryText: '股四头肌',
    assistText: '臀大肌、大收肌、小腿',
    phases: ['屈膝下蹲', '底部停稳', '蹬起站直', '微屈控制'],
    cues: [
      '腰背紧贴滑板靠垫，控制深度下蹲。',
      '全脚掌踩实踏板，膝盖朝脚尖方向不内扣。',
      '脚掌推踏板发力向上滑起，核心收紧。',
      '顶端保留微屈，不猛锁膝盖。',
    ],
    setup: '肩靠护垫、背部贴紧斜板，双脚踩在踏板中偏下位置增加股四头刺激。',
    errors: '脚跟抬起、膝盖内扣或顶部锁死膝关节。',
    description: '斜轨分担下背压力，最大化孤立与强化股四头肌。',
    keywords: ['哈克深蹲', 'hack squat', '股四头肌', '器械'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
  'preacher-curl': {
    title: '坐姿牧师凳弯举',
    english: 'PREACHER CURL',
    category: 'arms',
    equipment: ['牧师凳', '曲杆/杠铃'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('坐姿牧师凳弯举', 'PREACHER CURL'),
    muscles: ['肱二头肌', '肱肌'],
    primary: /biceps brachii|brachialis/i,
    assist: /brachioradialis|flexor carpi/i,
    primaryText: '肱二头肌、肱肌',
    assistText: '肱桡肌、前臂屈肌',
    phases: ['缓慢下放', '底部控制', '屈肘弯举', '顶峰停顿'],
    cues: [
      '缓慢伸肘下放至接近伸直，不完全放松摔肘。',
      '大臂全程稳贴斜板，避免耸肩离开垫面。',
      '仅靠肘关节屈曲向上弯举，手腕保持中立。',
      '顶端短暂停顿收缩后进入下一次离心。',
    ],
    setup: '调整座椅高度使腋窝贴合斜板上沿，大臂平放固定。',
    errors: '底端弹震借力、抬臀离座或大臂抬离斜板。',
    description: '斜板锁定大臂杜绝借力，纯正刺激肱二头肌与肱肌。',
    keywords: ['牧师凳', '弯举', 'preacher curl', '二头'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
  'seated-calf-raise': {
    title: '坐姿提踵机',
    english: 'SEATED CALF RAISE',
    category: 'legs',
    equipment: ['坐姿提踵机'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('坐姿提踵机', 'SEATED CALF RAISE'),
    muscles: ['比目鱼肌', '腓肠肌'],
    primary: /soleus|gastrocnemius/i,
    assist: /tibialis posterior|fibularis/i,
    primaryText: '比目鱼肌（深层小腿）',
    assistText: '腓肠肌、腓骨肌',
    phases: ['下放落踵', '底端拉伸', '踮起发力', '顶峰停顿'],
    cues: [
      '控制脚跟缓慢下降至低于踏板水平面。',
      '最低点停顿 1 秒充分拉伸跟腱，切忌弹震。',
      '前脚掌发力将膝垫顶至最高点。',
      '顶端停顿 1 秒充分挤压小腿后再下放。',
    ],
    setup: '前脚掌踩在踏板边缘，膝垫稳压在大腿远端膝盖上方。',
    errors: '快速上下弹震靠跟腱惯性完成，幅度太小。',
    description: '屈膝 90° 状态下专门强化比目鱼肌，让小腿线条更饱满。',
    keywords: ['坐姿提踵', '提踵机', '小腿', '比目鱼肌', 'calf raise'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
  'hanging-leg-raise': {
    title: '悬垂举腿',
    english: 'HANGING LEG RAISE',
    category: 'core',
    equipment: ['单杠/悬垂架'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('悬垂举腿', 'HANGING LEG RAISE'),
    muscles: ['腹直肌', '腹斜肌', '髂腰肌'],
    primary: /rectus abdominis|oblique muscle of abdomen/i,
    assist: /iliopsoas|rectus femoris|flexor carpi/i,
    primaryText: '腹直肌（下腹）、腹斜肌',
    assistText: '屈髋肌群、握持肌群',
    phases: ['控制下放', '悬垂稳定', '卷盆举腿', '顶峰收腹'],
    cues: [
      '缓慢控制双腿回落，不要靠惯性前后大幅晃荡。',
      '底端沉肩稳定躯干后再启动下一次。',
      '抬腿过水平线时主动向后卷起骨盆，让膝盖靠向胸口。',
      '顶端挤压腹部停顿 1 秒。',
    ],
    setup: '双手与肩同宽正握单杠，沉肩保持躯干稳定不前后摆动。',
    errors: '摆荡借力，或只抬大腿不卷骨盆导致全练在髂腰肌。',
    description: '强力抗摆动与骨盆后倾卷腹，高效雕刻下腹与核心。',
    keywords: ['悬垂举腿', '腹肌', '下腹', 'hanging leg raise', '核心'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
  'cable-crunch': {
    title: '龙门架跪姿绳索卷腹',
    english: 'KNEELING CABLE CRUNCH',
    category: 'core',
    equipment: ['龙门架', '双头绳'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('跪姿绳索卷腹', 'CABLE CRUNCH'),
    muscles: ['腹直肌', '腹斜肌'],
    primary: /rectus abdominis/i,
    assist: /oblique muscle of abdomen|serratus anterior/i,
    primaryText: '腹直肌',
    assistText: '腹斜肌、前锯肌',
    phases: ['控制回位', '上部伸展', '卷曲脊柱', '挤压腹肌'],
    cues: [
      '控制躯干缓慢回升，保持腹部仍有张力。',
      '不要把臀部往脚跟坐回去偷懒。',
      '固定髋部，将胸口向骨盆方向“卷折”下拉。',
      '呼气收紧腹直肌到最紧处停顿 1 秒。',
    ],
    setup: '跪在龙门架前垫上，双手抓紧绳端固定在太阳穴/耳侧不动。',
    errors: '只做折髋鞠躬（臀部后坐）而脊柱没卷曲，或者用手臂下拉绳索。',
    description: '最容易加配重渐进超负荷的腹肌增厚动作。',
    keywords: ['跪姿绳索卷腹', '龙门架', '卷腹', '腹肌', 'cable crunch'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
  'reverse-pec-deck': {
    title: '蝴蝶机反向飞鸟',
    english: 'REVERSE PEC DECK FLY',
    category: 'back',
    equipment: ['蝴蝶机'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('蝴蝶机反向飞鸟', 'REVERSE PEC DECK'),
    muscles: ['三角肌后束', '菱形肌', '斜方肌中部'],
    primary: /scapular spinal part of deltoid|rhomboid/i,
    assist: /transverse part of trapezius|infraspinatus/i,
    primaryText: '三角肌后束',
    assistText: '菱形肌、斜方肌中部、冈下肌',
    phases: ['控制回放', '前方停稳', '后展飞鸟', '顶峰控制'],
    cues: [
      '控制双臂缓慢回到体前，不让配重块砸落。',
      '保持沉肩、肘部微屈锁定。',
      '想象双手往两侧远处推开向后画弧，少夹背多用后束。',
      '手臂约与躯干平齐即可停顿。',
    ],
    setup: '面对靠垫坐稳，胸部贴垫，调好把手高度约与肩平齐。',
    errors: '耸肩、过度往后夹死肩胛骨让斜方肌抢完发力。',
    description: '坐姿胸支撑彻底孤立三角肌后束，让宽肩从侧面更饱满。',
    keywords: ['蝴蝶机', '反向飞鸟', '后束', 'reverse pec deck'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
  'skull-crusher': {
    title: '仰卧曲杆/杠铃臂屈伸',
    english: 'BARBELL SKULL CRUSHER',
    category: 'arms',
    equipment: ['曲杆/杠铃', '平板凳'],
    machine: true,
    prop: 'machine',
    thumbnail: svgThumb('仰卧臂屈伸', 'SKULL CRUSHER'),
    muscles: ['肱三头肌'],
    primary: /triceps brachii/i,
    assist: /flexor carpi|anconeus/i,
    primaryText: '肱三头肌（强化长头）',
    assistText: '前臂稳定肌群',
    phases: ['缓慢屈肘', '额后拉伸', '伸肘推起', '顶端控制'],
    cues: [
      '保持大臂微向头顶后倾约 15°，只屈肘缓慢下放。',
      '杠铃落至额头上方/后方充分拉伸三头肌长头。',
      '保持大臂稳定不动，伸肘将杠铃推回上方。',
      '顶端保留微屈持续张力。',
    ],
    setup: '仰卧平凳、双脚踩稳，肩宽或略窄握住曲杆/杠铃。',
    errors: '肘部过度向外敞开、大臂前后大幅摆动变成半卧推。',
    description: '大臂后倾高拉伸位刺激肱三头肌长头，快速增加上臂围度。',
    keywords: ['仰卧臂屈伸', '三头', '长头', 'skull crusher', '曲杆'],
    source: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
}

const lerp = (a, b, t) => a + (b - a) * t

export function createCustomEquipment(scene, id) {
  const M = getHardwareMaterials()
  const group = new THREE.Group()
  group.name = `equipment-${id}`
  scene.add(group)

  const seg = (r = 0.024, mat = M.frame, parent = group) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 20), mat)
    m.castShadow = true
    parent.add(m)
    return m
  }
  const link = (mesh, a, b) => {
    mesh.position.copy(a).add(b).multiplyScalar(0.5)
    mesh.scale.y = Math.max(0.01, a.distanceTo(b))
    mesh.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
  }
  const rod = (a, b, r = 0.024, mat = M.frame) => {
    const m = seg(r, mat)
    link(m, V(...a), V(...b))
    return m
  }

  let extra = {}

  if (id === 'incline-dumbbell-press') {
    // 30° adjustable incline bench with ladder rail & rubber feet
    createLeatherPad([0.36, 0.075, 0.36], [0, 0.42, 0.12], group)
    createLeatherPad([0.34, 0.075, 0.78], [0, 0.61, -0.34], group, Math.PI / 6)
    createRoundedBeam([0.09, 0.40, 0.08], [0, 0.20, 0.16], M.frame, group, 0.008)
    createRoundedBeam([0.09, 0.56, 0.08], [0, 0.28, -0.45], M.frame, group, 0.008)
    createRoundedBeam([0.52, 0.04, 0.90], [0, 0.02, -0.14], M.frameDark, group, 0.01)
    createBaseFoot([-0.24, 0.016, 0.28], [0.10, 0.032, 0.12], group)
    createBaseFoot([0.24, 0.016, 0.28], [0.10, 0.032, 0.12], group)
    createBaseFoot([-0.24, 0.016, -0.56], [0.10, 0.032, 0.12], group)
    createBaseFoot([0.24, 0.016, -0.56], [0.10, 0.032, 0.12], group)
    const db0 = createRealisticDumbbell()
    const db1 = createRealisticDumbbell()
    group.add(db0, db1)
    extra.dbs = [db0, db1]
  } else if (id === 'skull-crusher') {
    createLeatherPad([0.34, 0.075, 1.25], [0, 0.42, -0.10], group)
    createRoundedBeam([0.09, 0.40, 0.08], [0, 0.20, 0.36], M.frame, group, 0.008)
    createRoundedBeam([0.09, 0.40, 0.08], [0, 0.20, -0.52], M.frame, group, 0.008)
    createRoundedBeam([0.52, 0.04, 1.10], [0, 0.02, -0.10], M.frameDark, group, 0.01)
    createBaseFoot([0, 0.016, 0.42], [0.54, 0.032, 0.12], group)
    createBaseFoot([0, 0.016, -0.60], [0.54, 0.032, 0.12], group)
    const bar = createRealisticBarbell(1.25, 0.115, true)
    group.add(bar)
    extra.bar = bar
  } else if (id === 'pec-deck-fly' || id === 'reverse-pec-deck') {
    createLeatherPad([0.44, 0.085, 0.38], [0, 0.44, 0.04], group)
    createRoundedBeam([0.08, 0.40, 0.08], [0, 0.22, 0.04], M.frame, group, 0.008)
    const backZ = id === 'pec-deck-fly' ? -0.16 : 0.18
    createLeatherPad([0.38, 0.64, 0.08], [0, 0.84, backZ], group)
    const towerZ = id === 'pec-deck-fly' ? -0.48 : 0.56
    const { stack } = createWeightStackTower(0, towerZ, group, { height: 1.90, width: 0.42, depth: 0.24 })
    createRoundedBeam([0.08, 0.06, Math.abs(towerZ - 0.04) + 0.3], [0, 0.03, towerZ * 0.5], M.frameDark, group, 0.008)
    // Overhead cam pivot turret
    const baseZ = id === 'pec-deck-fly' ? -0.18 : 0.16
    rod([0, 1.50, towerZ], [0, 1.50, baseZ], 0.03, M.frame)
    for (const sx of [-0.24, 0.24]) {
      const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.025, 24), M.chrome)
      cam.position.set(sx, 1.48, baseZ)
      group.add(cam)
    }
    extra.stack = stack
    extra.armL = seg(0.022, M.chrome)
    extra.armR = seg(0.022, M.chrome)
    extra.padL = seg(0.036, M.pad)
    extra.padR = seg(0.036, M.pad)
  } else if (id === 'cable-fly') {
    for (const sx of [-0.90, 0.90]) {
      createWeightStackTower(sx, -0.16, group, { height: 2.02, width: 0.36, depth: 0.22, plates: 10 })
      createPulleyWheel(V(sx, 1.52, -0.12), Math.PI / 2, 0.052, group)
    }
    createRoundedBeam([1.86, 0.065, 0.065], [0, 2.02, -0.16], M.frame, group, 0.008)
    extra.cables = [seg(0.0055, M.cable), seg(0.0055, M.cable)]
    extra.grips = [seg(0.016, M.knurl), seg(0.016, M.knurl)]
  } else if (id === 'cable-lateral-raise') {
    createWeightStackTower(-0.82, 0.06, group, { height: 1.98, width: 0.36, depth: 0.22, plates: 10 })
    createPulleyWheel(V(-0.78, 0.22, 0.06), Math.PI / 2, 0.048, group)
    extra.cable = seg(0.0055, M.cable)
    extra.grip = seg(0.016, M.knurl)
  } else if (id === 'leg-press') {
    // 45° commercial leg press with chrome guide rails & machined Olympic plates
    createLeatherPad([0.46, 0.08, 0.44], [0, 0.34, -0.22], group)
    createLeatherPad([0.44, 0.08, 0.78], [0, 0.50, -0.58], group, -0.42)
    createRoundedBeam([0.58, 0.05, 1.15], [0, 0.025, 0.20], M.frameDark, group, 0.01)
    for (const s of [-0.26, 0.26]) {
      rod([s, 0.25, -0.22], [s, 1.25, 0.78], 0.022, M.chrome)
      createRoundedBeam([0.055, 0.25, 0.055], [s, 0.125, -0.22], M.frame, group, 0.008)
      createRoundedBeam([0.055, 1.22, 0.055], [s, 0.61, 0.78], M.frame, group, 0.008)
      createBaseFoot([s, 0.016, 0.78], [0.14, 0.032, 0.16], group)
    }
    const sled = new THREE.Group()
    group.add(sled)
    const plate = createRoundedBeam([0.58, 0.44, 0.055], [0, 0, 0], M.rubber, sled, 0.01)
    plate.rotation.x = -Math.PI / 4
    // Steel sled carriage + weight horns
    for (const s of [-0.32, 0.32]) {
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 20), M.chrome)
      horn.rotation.z = Math.PI / 2
      horn.position.set(s * 0.9, 0.05, 0.12)
      sled.add(horn)
      const p1 = createOlympicPlate(0.18, 0.044, '#37e5c8')
      p1.position.set(s * 0.98, 0.05, 0.12)
      sled.add(p1)
      const p2 = createOlympicPlate(0.15, 0.036, '#3b82f6')
      p2.position.set(s * 1.14, 0.05, 0.12)
      sled.add(p2)
    }
    extra.sled = sled
  } else if (id === 'hack-squat') {
    const footplate = createRoundedBeam([0.64, 0.055, 0.48], [0, 0.16, 0.44], M.rubber, group, 0.01)
    footplate.rotation.x = -0.35
    createRoundedBeam([0.66, 0.045, 1.05], [0, 0.022, 0.02], M.frameDark, group, 0.01)
    for (const s of [-0.26, 0.26]) {
      rod([s, 0.15, 0.30], [s, 1.55, -0.45], 0.022, M.chrome)
      createRoundedBeam([0.06, 1.55, 0.06], [s, 0.77, -0.45], M.frame, group, 0.008)
    }
    const sled = new THREE.Group()
    group.add(sled)
    createLeatherPad([0.44, 0.78, 0.08], [0, 0, 0], sled, -0.45)
    for (const s of [-0.17, 0.17]) {
      createLeatherPad([0.12, 0.10, 0.26], [s, 0.32, 0.14], sled)
    }
    for (const s of [-0.28, 0.28]) {
      const p = createOlympicPlate(0.16, 0.04, '#37e5c8')
      p.position.set(s, 0.15, -0.08)
      sled.add(p)
    }
    extra.sled = sled
  } else if (id === 'preacher-curl') {
    createLeatherPad([0.40, 0.08, 0.38], [0, 0.48, -0.18], group)
    createRoundedBeam([0.08, 0.46, 0.08], [0, 0.24, -0.18], M.frame, group, 0.008)
    createLeatherPad([0.48, 0.08, 0.42], [0, 0.84, 0.22], group, 0.72)
    createRoundedBeam([0.08, 0.80, 0.08], [0, 0.40, 0.24], M.frame, group, 0.008)
    createRoundedBeam([0.48, 0.04, 0.78], [0, 0.02, 0.02], M.frameDark, group, 0.01)
    createBaseFoot([0, 0.016, 0.38], [0.50, 0.032, 0.12], group)
    createBaseFoot([0, 0.016, -0.34], [0.50, 0.032, 0.12], group)
    const bar = createRealisticBarbell(1.18, 0.11, true)
    group.add(bar)
    extra.bar = bar
  } else if (id === 'seated-calf-raise') {
    createLeatherPad([0.42, 0.08, 0.38], [0, 0.50, -0.10], group)
    createRoundedBeam([0.08, 0.48, 0.08], [0, 0.25, -0.10], M.frame, group, 0.008)
    createRoundedBeam([0.42, 0.06, 0.16], [0, 0.12, 0.30], M.rubber, group, 0.008)
    createRoundedBeam([0.08, 0.12, 0.08], [0, 0.06, 0.30], M.frame, group, 0.008)
    createRoundedBeam([0.52, 0.04, 0.80], [0, 0.02, 0.08], M.frameDark, group, 0.01)
    const lever = new THREE.Group()
    group.add(lever)
    createLeatherPad([0.44, 0.09, 0.16], [0, 0, 0], lever)
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 16), M.chrome)
    horn.position.set(0, 0.15, 0.10)
    lever.add(horn)
    const w = createOlympicPlate(0.15, 0.042, '#37e5c8')
    w.rotation.z = Math.PI / 2
    w.position.set(0, 0.14, 0.10)
    lever.add(w)
    extra.lever = lever
  } else if (id === 'hanging-leg-raise') {
    for (const s of [-1, 1]) {
      createRoundedBeam([0.065, 2.32, 0.065], [s * 0.62, 1.16, 0], M.frame, group, 0.008)
      createRoundedBeam([0.22, 0.05, 0.72], [s * 0.62, 0.025, 0], M.frameDark, group, 0.008)
      createBaseFoot([s * 0.62, 0.016, 0.32], [0.22, 0.032, 0.14], group)
      createBaseFoot([s * 0.62, 0.016, -0.32], [0.22, 0.032, 0.14], group)
    }
    rod([-0.62, 2.28, 0], [0.62, 2.28, 0], 0.019, M.knurl)
  } else if (id === 'cable-crunch') {
    createRoundedBeam([0.90, 0.02, 1.30], [0, 0.01, 0], M.rubber, group, 0.006)
    const { stack } = createWeightStackTower(0.76, 0.72, group, { height: 1.98, width: 0.36, depth: 0.22, plates: 10 })
    rod([0.76, 1.96, 0.72], [0, 1.96, 0.56], 0.024, M.frame)
    createPulleyWheel(V(0, 1.94, 0.56), Math.PI / 2, 0.052, group)
    extra.stack = stack
    extra.cable = seg(0.0055, M.cable)
    extra.ropeL = seg(0.015, M.rubber)
    extra.ropeR = seg(0.015, M.rubber)
  }

  return {
    group,
    update(state, k) {
      if (id === 'incline-dumbbell-press') {
        state.grips.forEach((p, i) => {
          extra.dbs[i].position.copy(p)
          extra.dbs[i].quaternion.setFromAxisAngle(V(0, 1, 0), Math.PI / 2)
        })
      } else if (id === 'skull-crusher' || id === 'preacher-curl') {
        const c = state.grips[0].clone().add(state.grips[1]).multiplyScalar(0.5)
        extra.bar.position.copy(c)
      } else if (id === 'pec-deck-fly' || id === 'reverse-pec-deck') {
        extra.stack.position.y = 0.12 * (1 - k)
        const baseY = 1.48
        const baseZ = id === 'pec-deck-fly' ? -0.18 : 0.16
        link(extra.armL, V(-0.24, baseY, baseZ), state.grips[0])
        link(extra.armR, V(0.24, baseY, baseZ), state.grips[1])
        link(extra.padL, state.grips[0].clone().add(V(0, -0.10, 0)), state.grips[0].clone().add(V(0, 0.10, 0)))
        link(extra.padR, state.grips[1].clone().add(V(0, -0.10, 0)), state.grips[1].clone().add(V(0, 0.10, 0)))
      } else if (id === 'cable-fly') {
        const anchors = [V(-0.90, 1.52, -0.12), V(0.90, 1.52, -0.12)]
        for (let i = 0; i < 2; i++) {
          link(extra.cables[i], anchors[i], state.grips[i])
          link(extra.grips[i], state.grips[i].clone().add(V(0, -0.06, 0)), state.grips[i].clone().add(V(0, 0.06, 0)))
        }
      } else if (id === 'cable-lateral-raise') {
        link(extra.cable, V(-0.78, 0.22, 0.06), state.grips[1])
        link(extra.grip, state.grips[1].clone().add(V(0, 0, -0.06)), state.grips[1].clone().add(V(0, 0, 0.06)))
      } else if (id === 'leg-press') {
        const centerFoot = state.legs[-1].ankle.clone().add(state.legs[1].ankle).multiplyScalar(0.5)
        extra.sled.position.copy(centerFoot).add(V(0, 0.14, 0.16))
      } else if (id === 'hack-squat') {
        extra.sled.position.copy(state.hip).add(V(0, 0.22, -0.16))
      } else if (id === 'seated-calf-raise') {
        const kneeMid = state.legs[-1].knee.clone().add(state.legs[1].knee).multiplyScalar(0.5)
        extra.lever.position.copy(kneeMid).add(V(0, 0.06, 0))
      } else if (id === 'cable-crunch') {
        extra.stack.position.y = 0.12 * k
        const c = state.grips[0].clone().add(state.grips[1]).multiplyScalar(0.5).add(V(0, 0.08, 0.06))
        link(extra.cable, V(0, 1.94, 0.56), c)
        link(extra.ropeL, c, state.grips[0])
        link(extra.ropeR, c, state.grips[1])
      }
    },
  }
}

export function poseCustomMachine(rig, root, id, k, equipment) {
  const j = rig.joints
  let hip = V(0, 0.85, -0.03)
  let tilt = 0

  if (id === 'incline-dumbbell-press') {
    hip = V(0, 0.50, 0.12)
    tilt = -Math.PI / 3
  } else if (id === 'skull-crusher') {
    hip = V(0, 0.49, 0.12)
    tilt = -Math.PI / 2
  } else if (id === 'pec-deck-fly') {
    hip = V(0, 0.53, -0.02)
  } else if (id === 'reverse-pec-deck') {
    hip = V(0, 0.53, 0.02)
    tilt = 0.08
  } else if (id === 'cable-fly') {
    hip = V(0, 0.84, 0.05)
    tilt = 0.15
  } else if (id === 'cable-lateral-raise') {
    hip = V(0.06, 0.85, 0)
  } else if (id === 'leg-press') {
    hip = V(0, 0.44, -0.22)
    tilt = -1.16
  } else if (id === 'hack-squat') {
    hip = V(0, 0.82 - 0.34 * k, 0.06 - 0.34 * k)
    tilt = -0.45
  } else if (id === 'preacher-curl') {
    hip = V(0, 0.56, -0.16)
    tilt = 0.22
  } else if (id === 'seated-calf-raise') {
    hip = V(0, 0.58, -0.10)
  } else if (id === 'hanging-leg-raise') {
    hip = V(0, 1.24, 0)
    tilt = -0.16 * (1 - k)
  } else if (id === 'cable-crunch') {
    hip = V(0, 0.50, -0.05)
    tilt = 0.15 + 0.88 * k
  }

  root.rotation.set(tilt, 0, 0)
  root.position.copy(hip).sub(V(0, 0.85, -0.03).applyEuler(root.rotation))
  root.updateMatrixWorld(true)

  const inv = root.matrixWorld.clone().invert()
  const world = (p) => p.clone().applyMatrix4(root.matrixWorld)
  const local = (p) => p.clone().applyMatrix4(inv)

  const state = { hip, legs: {}, arms: {}, grips: [] }

  for (const s of [-1, 1]) {
    const hipLocal = j[`thigh${s}`].rest
    let ankle = V(s * 0.15, 0.075, 0.015)
    let legPole = V(s * 0.20, 0.50, 0.80)
    let kneeWorld = null
    let footAngle = 0

    if (id === 'incline-dumbbell-press' || id === 'skull-crusher') {
      ankle = V(s * 0.16, 0.075, 0.62)
      legPole = V(s * 0.16, 0.65, 0.58)
    } else if (id === 'pec-deck-fly' || id === 'reverse-pec-deck' || id === 'preacher-curl') {
      ankle = V(s * 0.15, 0.075, id === 'preacher-curl' ? 0.22 : 0.36)
      legPole = V(s * 0.16, 0.65, 0.50)
    } else if (id === 'cable-fly') {
      ankle = s === -1 ? V(-0.14, 0.075, -0.10) : V(0.14, 0.075, 0.24)
      legPole = V(s * 0.18, 0.50, 0.65)
    } else if (id === 'cable-lateral-raise') {
      ankle = V(0.06 + s * 0.15, 0.075, 0.015)
    } else if (id === 'leg-press') {
      const ext = 1 - k
      ankle = V(s * 0.14, 0.66 + 0.28 * ext, 0.26 + 0.28 * ext)
      legPole = V(s * 0.18, 1.12, -0.12)
      footAngle = -0.65
    } else if (id === 'hack-squat') {
      ankle = V(s * 0.16, 0.20, 0.44)
      legPole = V(s * 0.22, 0.65, 0.90)
      footAngle = -0.35
    } else if (id === 'seated-calf-raise') {
      const lift = 0.065 * (1 - k)
      kneeWorld = V(s * 0.14, 0.54 + lift, 0.30)
      ankle = V(s * 0.14, 0.17 + lift, 0.29)
      footAngle = 0.32 * (1 - k)
    } else if (id === 'hanging-leg-raise') {
      const raise = 1 - k
      ankle = V(s * 0.11, 0.48 + 0.74 * raise, -0.02 + 0.56 * raise)
      legPole = V(s * 0.12, 1.38, 0.78)
      footAngle = 0.4 * raise
    } else if (id === 'cable-crunch') {
      kneeWorld = V(s * 0.14, 0.09, 0.10)
      ankle = V(s * 0.14, 0.09, -0.26)
      footAngle = -1.2
    }

    const leg = kneeWorld
      ? { joint: local(kneeWorld), end: local(ankle) }
      : solveJoint(hipLocal, local(ankle), local(legPole), 0.421, 0.356)
    rig.aim(`thigh${s}`, `shin${s}`, hipLocal, leg.joint)
    rig.aim(`shin${s}`, `foot${s}`, leg.joint, leg.end)
    j[`foot${s}`].bone.position.copy(leg.end)
    j[`foot${s}`].bone.quaternion.copy(root.quaternion).invert().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), footAngle))

    state.legs[s] = {
      knee: world(leg.joint),
      ankle: world(leg.end),
    }

    // Arm posing
    const shoulderLocal = j[`arm${s}`].rest
    const sw = world(shoulderLocal)
    let wristWorld, elbowWorld = null, armPole = V(s * 0.55, 1.0, -0.15), handDir = V(0, 0, 1)

    if (id === 'incline-dumbbell-press') {
      const press = 1 - k
      wristWorld = sw.clone().add(V(s * (0.08 - 0.10 * press), 0.16 + 0.34 * press, 0.04))
      armPole = sw.clone().add(V(s * 0.40, -0.10, 0.32))
      handDir = V(0, 1, 0)
    } else if (id === 'skull-crusher') {
      elbowWorld = sw.clone().add(V(0, 0.25, -0.08))
      const ang = lerp(0.15, 1.75, k)
      handDir = V(0, Math.cos(ang), -Math.sin(ang)).normalize()
      wristWorld = elbowWorld.clone().addScaledVector(handDir, 0.248)
    } else if (id === 'pec-deck-fly') {
      const ang = lerp(0.22, 1.35, k)
      elbowWorld = sw.clone().add(V(s * Math.sin(ang) * 0.26, -0.04, Math.cos(ang) * 0.26))
      wristWorld = elbowWorld.clone().add(V(s * Math.sin(ang - 0.3) * 0.14, 0.18, Math.cos(ang - 0.3) * 0.14))
      handDir = V(0, 1, 0)
    } else if (id === 'reverse-pec-deck') {
      const ang = lerp(0.22, 1.55, k)
      elbowWorld = sw.clone().add(V(s * Math.sin(ang) * 0.26, -0.02, Math.cos(ang) * 0.26))
      wristWorld = elbowWorld.clone().add(V(s * Math.sin(ang) * 0.22, 0.0, Math.cos(ang) * 0.22))
      handDir = V(0, 1, 0)
    } else if (id === 'cable-fly') {
      const squeeze = 1 - k
      wristWorld = sw.clone().add(V(s * (0.36 - 0.38 * squeeze), -0.18 - 0.12 * squeeze, 0.16 + 0.24 * squeeze))
      armPole = sw.clone().add(V(s * 0.55, 0.05, -0.22))
      handDir = V(-s * 0.5, 0, 1).normalize()
    } else if (id === 'cable-lateral-raise') {
      if (s === -1) {
        wristWorld = sw.clone().add(V(0.02, -0.34, 0.16))
        armPole = sw.clone().add(V(-0.35, -0.2, -0.2))
        handDir = V(0, -1, 0)
      } else {
        const lift = 1 - k
        const ang = lerp(0.15, 1.48, lift)
        elbowWorld = sw.clone().add(V(Math.sin(ang) * 0.28, -Math.cos(ang) * 0.28, 0.05))
        wristWorld = elbowWorld.clone().add(V(Math.sin(ang + 0.08) * 0.24, -Math.cos(ang + 0.08) * 0.24, 0.04))
        handDir = V(0, -1, 0)
      }
    } else if (id === 'leg-press' || id === 'hack-squat') {
      wristWorld = hip.clone().add(V(s * 0.24, id === 'hack-squat' ? 0.54 : 0.02, id === 'hack-squat' ? 0.14 : 0.08))
      armPole = sw.clone().add(V(s * 0.35, -0.2, -0.2))
      handDir = V(0, 1, 0)
    } else if (id === 'preacher-curl') {
      elbowWorld = V(s * 0.17, 0.87, 0.22)
      const ang = lerp(0.35, 2.05, 1 - k)
      handDir = V(0, -Math.cos(ang), Math.sin(ang)).normalize()
      wristWorld = elbowWorld.clone().addScaledVector(handDir, 0.248)
    } else if (id === 'seated-calf-raise') {
      wristWorld = state.legs[s].knee.clone().add(V(0, 0.08, 0.02))
      armPole = sw.clone().add(V(s * 0.35, -0.15, -0.2))
      handDir = V(0, -1, 0)
    } else if (id === 'hanging-leg-raise') {
      wristWorld = V(s * 0.30, 2.24, 0)
      armPole = sw.clone().add(V(s * 0.45, 0.2, -0.1))
      handDir = V(0, 1, 0)
    } else if (id === 'cable-crunch') {
      wristWorld = world(j.head.rest).add(V(s * 0.12, 0.02, 0.08))
      armPole = sw.clone().add(V(s * 0.35, -0.1, 0.35))
      handDir = V(0, 1, 0)
    }

    const arm = elbowWorld
      ? { joint: local(elbowWorld), end: local(wristWorld) }
      : solveJoint(shoulderLocal, local(wristWorld), local(armPole), 0.29, 0.248)
    rig.aim(`arm${s}`, `forearm${s}`, shoulderLocal, arm.joint)
    rig.aim(`forearm${s}`, `hand${s}`, arm.joint, arm.end)

    const hand = j[`hand${s}`]
    const dirLocal = handDir.clone().transformDirection(inv)
    hand.bone.position.copy(arm.end)
    hand.bone.quaternion.setFromUnitVectors(V(s * 0.02, -0.09, 0.015).normalize(), dirLocal)
    const finger = j[`fingers${s}`]
    const tip = j[`tips${s}`]
    const curl = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -1.4)
    finger.bone.position.copy(finger.rest).sub(hand.rest).applyQuaternion(hand.bone.quaternion).add(arm.end)
    finger.bone.quaternion.copy(hand.bone.quaternion).multiply(curl)
    tip.bone.position.copy(tip.rest).sub(finger.rest).applyQuaternion(finger.bone.quaternion).add(finger.bone.position)
    tip.bone.quaternion.copy(finger.bone.quaternion).multiply(curl)

    state.arms[s] = { wrist: world(arm.end), handDir }
    state.grips.push(world(arm.end).addScaledVector(handDir, 0.05))
  }

  root.updateMatrixWorld(true)
  equipment.update(state, k)
}
