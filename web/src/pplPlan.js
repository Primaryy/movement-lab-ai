export const PROGRAM_SECTIONS = [
  {
    id: 'split3',
    badge: '3-DAY PPL SPLIT',
    title: '三分化增肌（推 / 拉 / 腿）',
    desc: '针对 170cm / 66kg / 肩宽 51cm 定制，推拉腿互不干扰，适合每周 3~5 练。每个动作均配 1~2 个器材平替。',
    days: [
      {
        id: 'push',
        label: 'Day 1：推日（胸 + 肩 + 三头）',
        meta: '6 个动作 · 20 组 · 宽肩大臂内收 45°~60° 保护肩峰',
        items: [
          {
            title: '上斜推胸（优先上胸）',
            sets: '4组 × 8–10次',
            rest: '休 2–3 分钟',
            cue: '凳角调至 30°（避免过高让肩前束抢发力）；大臂内收 45°~60°。',
            options: [
              { role: '主选', name: '上斜哑铃卧推', exId: 'incline-dumbbell-press', note: '3D模型: 30°上斜哑铃' },
              { role: '平替1', name: '上斜史密斯/杠铃卧推', exId: 'bench', note: '3D参考: 仰卧杠铃胸推' },
              { role: '平替2', name: '坐姿器械上斜推胸', exId: 'machine-chest-press', note: '3D模型: 坐姿器械推胸' },
            ]
          },
          {
            title: '平板推胸（中下胸厚度）',
            sets: '3组 × 6–10次',
            rest: '休 2–3 分钟',
            cue: '沉肩挺胸贴紧凳面，落至乳头下沿线，推起不耸肩。',
            options: [
              { role: '主选', name: '仰卧杠铃胸推', exId: 'bench', note: '3D模型: 仰卧杠铃胸推' },
              { role: '平替1', name: '平板哑铃卧推', exId: 'floor-press', note: '3D参考: 哑铃地板卧推' },
              { role: '平替2', name: '坐姿器械平推胸', exId: 'machine-chest-press', note: '3D模型: 坐姿器械推胸' },
            ]
          },
          {
            title: '夹胸孤立（中缝与充血）',
            sets: '3组 × 12–15次',
            rest: '休 60–90 秒',
            cue: '肘部微屈锁死，大臂内夹带动弧线运动，顶峰停顿 1 秒。',
            options: [
              { role: '主选', name: '蝴蝶机夹胸', exId: 'pec-deck-fly', note: '3D模型: 蝴蝶机夹胸' },
              { role: '平替1', name: '龙门架绳索夹胸', exId: 'cable-fly', note: '3D模型: 龙门架绳索夹胸' },
              { role: '平替2', name: '哑铃飞鸟', exId: 'floor-fly', note: '3D模型: 哑铃地板飞鸟' },
            ]
          },
          {
            title: '过顶推肩（三角肌前/中束）',
            sets: '3组 × 8–12次',
            rest: '休 2 分钟',
            cue: '靠背 75°~80°，手肘微向前收于肩胛平面内，避免完全向外敞开。',
            options: [
              { role: '主选', name: '坐姿哑铃肩推', exId: 'seated-dumbbell-press', note: '3D模型: 坐姿哑铃肩推' },
              { role: '平替1', name: '坐姿器械肩推', exId: 'machine-shoulder-press', note: '3D模型: 坐姿器械肩推' },
              { role: '平替2', name: '站姿杠铃推举', exId: 'press', note: '3D模型: 站姿杠铃推举' },
            ]
          },
          {
            title: '侧平举（三角肌中束加宽）',
            sets: '4组 × 12–15次',
            rest: '休 60–90 秒',
            cue: '微前倾 10°，沉肩不耸肩，手肘向斜前方甩远至与肩同高。',
            options: [
              { role: '主选', name: '哑铃侧平举', exId: 'lateral-raise', note: '3D模型: 哑铃侧平举' },
              { role: '平替1', name: '单臂绳索侧平举', exId: 'cable-lateral-raise', note: '3D模型: 单臂绳索侧平举' },
              { role: '平替2', name: '固定器械侧平举', exId: 'lateral-raise', note: '3D参考: 哑铃侧平举' },
            ]
          },
          {
            title: '肱三头肌伸肘',
            sets: '3组 × 10–15次',
            rest: '休 60–90 秒',
            cue: '大臂夹紧躯干两侧固定不动，只靠肘关节屈伸压到底。',
            options: [
              { role: '主选', name: '绳索直杆/双头绳下压', exId: 'cable-pushdown', note: '3D模型: 绳索直杆下压' },
              { role: '平替1', name: '仰卧曲杆/杠铃臂屈伸', exId: 'skull-crusher', note: '3D模型: 仰卧臂屈伸' },
              { role: '平替2', name: '俯身哑铃臂屈伸 / 窄距俯卧撑', exId: 'triceps-kickback', note: '3D模型: 俯身哑铃臂屈伸' },
            ]
          }
        ]
      },
      {
        id: 'pull',
        label: 'Day 2：拉日（背 + 后束 + 二头）',
        meta: '6 个动作 · 19 组 · 沉肩启动，避免斜方肌上束过度代偿',
        items: [
          {
            title: '垂直拉（背阔肌宽度）',
            sets: '4组 × 8–12次',
            rest: '休 2 分钟',
            cue: '先下沉肩胛骨，再想象用手肘往腰侧口袋压，拉到锁骨/上胸高度。',
            options: [
              { role: '主选', name: '坐姿高位下拉', exId: 'lat-pulldown', note: '3D模型: 坐姿高位下拉' },
              { role: '平替1', name: '正握引体向上 / 助力机', exId: 'pullup', note: '3D模型: 正握引体向上' },
              { role: '平替2', name: '悍马机高位下拉', exId: 'lat-pulldown', note: '3D参考: 坐姿高位下拉' },
            ]
          },
          {
            title: '窄距水平拉（背阔肌下沿）',
            sets: '3组 × 8–12次',
            rest: '休 2 分钟',
            cue: '大臂贴紧躯干向髋部拉，挺胸不弓腰，不靠后仰惯性借力。',
            options: [
              { role: '主选', name: '坐姿绳索划船', exId: 'cable-row', note: '3D模型: 坐姿绳索划船' },
              { role: '平替1', name: '俯身哑铃划船', exId: 'dumbbell-row', note: '3D模型: 俯身哑铃划船' },
              { role: '平替2', name: '固定器械窄握划船', exId: 'cable-row', note: '3D参考: 坐姿绳索划船' },
            ]
          },
          {
            title: '宽握划船（中上背厚度）',
            sets: '3组 × 10–12次',
            rest: '休 2 分钟',
            cue: '肘部外展约 45°~60°，顶峰挤压两侧肩胛骨向脊柱靠拢。',
            options: [
              { role: '主选', name: '俯身杠铃划船', exId: 'row', note: '3D模型: 俯身杠铃划船' },
              { role: '平替1', name: '俯身哑铃双臂划船', exId: 'dumbbell-row', note: '3D模型: 俯身哑铃划船' },
              { role: '平替2', name: '坐姿宽握绳索划船', exId: 'cable-row', note: '3D模型: 坐姿绳索划船' },
            ]
          },
          {
            title: '三角肌后束（立体球形肩）',
            sets: '3组 × 12–15次',
            rest: '休 60–90 秒',
            cue: '沉肩微屈肘，双手往两侧远处推开，减少斜方肌代偿。',
            options: [
              { role: '主选', name: '蝴蝶机反向飞鸟', exId: 'reverse-pec-deck', note: '3D模型: 蝴蝶机反向飞鸟' },
              { role: '平替1', name: '绳索面拉（Face Pull）', exId: 'face-pull', note: '3D模型: 绳索面拉' },
              { role: '平替2', name: '俯身哑铃反向飞鸟', exId: 'reverse-fly', note: '3D模型: 俯身哑铃反向飞鸟' },
            ]
          },
          {
            title: '肱二头肌主力弯举',
            sets: '3组 × 8–12次',
            rest: '休 60–90 秒',
            cue: '大臂稳贴体侧或牧师凳斜板，底端留微弱张力、慢速离心下放。',
            options: [
              { role: '主选', name: '坐姿牧师凳弯举', exId: 'preacher-curl', note: '3D模型: 坐姿牧师凳弯举' },
              { role: '平替1', name: '站姿杠铃弯举', exId: 'curl', note: '3D模型: 站姿杠铃弯举' },
              { role: '平替2', name: '低位绳索弯举', exId: 'cable-curl', note: '3D模型: 低位绳索弯举' },
            ]
          },
          {
            title: '肱肌与二头侧厚弯举',
            sets: '3组 × 10–12次',
            rest: '休 60–90 秒',
            cue: '保持掌心相对中立握，小臂不要内旋，稳步向上弯举。',
            options: [
              { role: '主选', name: '哑铃锤式弯举', exId: 'hammer-curl', note: '3D模型: 哑铃锤式弯举' },
              { role: '平替1', name: '站姿哑铃弯举', exId: 'dumbbell-curl', note: '3D模型: 站姿哑铃弯举' },
              { role: '平替2', name: '低位绳索弯举', exId: 'cable-curl', note: '3D模型: 低位绳索弯举' },
            ]
          }
        ]
      },
      {
        id: 'legs',
        label: 'Day 3：腿日（股四 + 腘绳 + 臀 + 小腿 + 核心）',
        meta: '7 个动作 · 19–22 组 · 核心撑紧，膝盖顺脚尖方向外展',
        items: [
          {
            title: '膝主导下肢复合',
            sets: '4组 × 6–10次',
            rest: '休 2.5–3 分钟',
            cue: '核心吸气撑紧，下蹲至少到大腿平行地面，膝盖不内扣。',
            options: [
              { role: '主选', name: '杠铃深蹲', exId: 'squat', note: '3D模型: 杠铃深蹲' },
              { role: '平替1', name: '哈克深蹲机', exId: 'hack-squat', note: '3D模型: 哈克深蹲机' },
              { role: '平替2', name: '杠铃前蹲 / 高脚杯深蹲', exId: 'front-squat', note: '3D模型: 杠铃前蹲' },
            ]
          },
          {
            title: '髋主导腿后侧复合',
            sets: '3组 × 8–12次',
            rest: '休 2–3 分钟',
            cue: '膝微屈固定，臀部向后墙推折髋，杠铃贴腿下滑感受到腘绳肌牵拉。',
            options: [
              { role: '主选', name: '杠铃罗马尼亚硬拉（RDL）', exId: 'barbell-rdl', note: '3D模型: 杠铃罗马尼亚硬拉' },
              { role: '平替1', name: '哑铃罗马尼亚硬拉', exId: 'dumbbell-rdl', note: '3D模型: 哑铃罗马尼亚硬拉' },
              { role: '平替2', name: '杠铃早安式 / 相扑硬拉', exId: 'good-morning', note: '3D模型: 杠铃早安式' },
            ]
          },
          {
            title: '下肢推力 / 单侧加强',
            sets: '3组 × 10–12次',
            rest: '休 2 分钟',
            cue: '倒蹬顶端膝盖务必留微屈不锁死；分腿蹲保持骨盆中立。',
            options: [
              { role: '主选', name: '45° 倒蹬机腿举', exId: 'leg-press', note: '3D模型: 45°倒蹬机腿举' },
              { role: '平替1', name: '哑铃分腿蹲', exId: 'dumbbell-split-squat', note: '3D模型: 哑铃分腿蹲' },
              { role: '平替2', name: '反向箭步蹲', exId: 'reverse-lunge', note: '3D模型: 徒手反向箭步蹲' },
            ]
          },
          {
            title: '股四头肌孤立（股直肌）',
            sets: '3组 × 12–15次',
            rest: '休 60–90 秒',
            cue: '大腿紧贴坐垫，顶端停顿 1 秒挤压，慢速控制 2 秒下放。',
            options: [
              { role: '主选', name: '坐姿器械腿屈伸', exId: 'leg-extension', note: '3D模型: 坐姿器械腿屈伸' },
              { role: '平替1', name: '哑铃高脚杯深蹲', exId: 'goblet-squat', note: '3D模型: 哑铃高脚杯深蹲' },
              { role: '平替2', name: '徒手分腿蹲', exId: 'split-squat', note: '3D模型: 徒手分腿蹲' },
            ]
          },
          {
            title: '腘绳肌孤立（膝屈曲）',
            sets: '3组 × 10–15次',
            rest: '休 60–90 秒',
            cue: '勾腿时髋部紧贴坐垫不抬起借力，全程控制离心回落。',
            options: [
              { role: '主选', name: '坐姿器械腿弯举', exId: 'seated-leg-curl', note: '3D模型: 坐姿器械腿弯举' },
              { role: '平替1', name: '仰卧臀桥（强化臀腘）', exId: 'bridge', note: '3D模型: 仰卧臀桥' },
              { role: '平替2', name: '哑铃罗马尼亚硬拉', exId: 'dumbbell-rdl', note: '3D模型: 哑铃罗马尼亚硬拉' },
            ]
          },
          {
            title: '小腿腓肠肌与比目鱼肌',
            sets: '3组 × 12–15次',
            rest: '休 60 秒',
            cue: '禁止快速弹震！最低点停顿 1 秒拉伸跟腱，最高点停顿 1 秒。',
            options: [
              { role: '主选', name: '坐姿提踵机', exId: 'seated-calf-raise', note: '3D模型: 坐姿提踵机' },
              { role: '平替1', name: '站姿提踵', exId: 'calf-raise', note: '3D模型: 站姿徒手提踵' },
              { role: '平替2', name: '倒蹬机推踵', exId: 'leg-press', note: '3D参考: 45°倒蹬机' },
            ]
          },
          {
            title: '核心收尾（选做）',
            sets: '3组 × 12–15次',
            rest: '休 60 秒',
            cue: '重点是骨盆后倾与脊柱卷动，不要塌腰或借惯性甩腿。',
            options: [
              { role: '主选', name: '悬垂举腿', exId: 'hanging-leg-raise', note: '3D模型: 悬垂举腿' },
              { role: '平替1', name: '龙门架跪姿绳索卷腹', exId: 'cable-crunch', note: '3D模型: 跪姿绳索卷腹' },
              { role: '平替2', name: '前臂平板支撑 / 死虫式', exId: 'plank', note: '3D模型: 前臂平板支撑' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'split4',
    badge: '4-DAY BODYPART SPLIT',
    title: '四分化进阶（胸三头 / 背二头 / 肩腹 / 臀腿）',
    desc: '适合每周固定 4 练、想单独给肩部（打造宽肩倒三角）和手臂更大刺激容量的人群。',
    days: [
      {
        id: 'chest-tri',
        label: 'Day 1：胸 + 肱三头肌',
        meta: '6 个动作 · 20 组 · 上中下胸全面覆盖 + 三头长头拉伸',
        items: [
          {
            title: '上斜哑铃卧推',
            sets: '4组 × 8–10次',
            rest: '休 2.5 分钟',
            cue: '30° 凳角优先填补上胸，肘部内收 45°~60°。',
            options: [
              { role: '主选', name: '上斜哑铃卧推', exId: 'incline-dumbbell-press', note: '3D模型: 30°上斜哑铃' },
              { role: '平替1', name: '坐姿器械推胸', exId: 'machine-chest-press', note: '3D模型: 坐姿器械推胸' },
              { role: '平替2', name: '上斜俯卧撑（热身/力竭）', exId: 'incline-pushup', note: '3D模型: 上斜俯卧撑' },
            ]
          },
          {
            title: '仰卧杠铃胸推',
            sets: '4组 × 6–10次',
            rest: '休 2.5 分钟',
            cue: '沉肩贴凳，控制下放到乳头下沿后爆发推起。',
            options: [
              { role: '主选', name: '仰卧杠铃胸推', exId: 'bench', note: '3D模型: 仰卧杠铃胸推' },
              { role: '平替1', name: '哑铃地板卧推', exId: 'floor-press', note: '3D模型: 哑铃地板卧推' },
              { role: '平替2', name: '坐姿器械推胸', exId: 'machine-chest-press', note: '3D模型: 坐姿器械推胸' },
            ]
          },
          {
            title: '胸肌孤立夹胸',
            sets: '3组 × 12–15次',
            rest: '休 60–90 秒',
            cue: '保持微屈肘固定角度，在胸前停顿挤压中缝。',
            options: [
              { role: '主选', name: '龙门架绳索夹胸', exId: 'cable-fly', note: '3D模型: 龙门架绳索夹胸' },
              { role: '平替1', name: '蝴蝶机夹胸', exId: 'pec-deck-fly', note: '3D模型: 蝴蝶机夹胸' },
              { role: '平替2', name: '哑铃地板飞鸟', exId: 'floor-fly', note: '3D模型: 哑铃地板飞鸟' },
            ]
          },
          {
            title: '三头肌长头拉伸',
            sets: '3组 × 10–12次',
            rest: '休 90 秒',
            cue: '大臂微后倾锁死，仅靠肘关节屈伸把重量推起。',
            options: [
              { role: '主选', name: '仰卧曲杆/杠铃臂屈伸', exId: 'skull-crusher', note: '3D模型: 仰卧臂屈伸' },
              { role: '平替1', name: '窄距俯卧撑', exId: 'close-pushup', note: '3D模型: 窄距俯卧撑' },
              { role: '平替2', name: '俯身哑铃臂屈伸', exId: 'triceps-kickback', note: '3D模型: 俯身哑铃臂屈伸' },
            ]
          },
          {
            title: '三头肌外侧头力竭',
            sets: '3组 × 12–15次',
            rest: '休 60 秒',
            cue: '大臂夹紧躯干两侧，下压至底端锁定停顿。',
            options: [
              { role: '主选', name: '绳索直杆下压', exId: 'cable-pushdown', note: '3D模型: 绳索直杆下压' },
              { role: '平替1', name: '俯身哑铃臂屈伸', exId: 'triceps-kickback', note: '3D模型: 俯身哑铃臂屈伸' },
              { role: '平替2', name: '标准俯卧撑（窄握）', exId: 'pushup', note: '3D模型: 标准俯卧撑' },
            ]
          }
        ]
      },
      {
        id: 'back-bi',
        label: 'Day 2：背 + 肱二头肌',
        meta: '6 个动作 · 20 组 · 垂直拉宽 + 水平划船厚度 + 二头双角度',
        items: [
          {
            title: '垂直下拉/引体',
            sets: '4组 × 8–12次',
            rest: '休 2 分钟',
            cue: '沉肩下压启动，肘部向腰侧收紧。',
            options: [
              { role: '主选', name: '正握引体向上', exId: 'pullup', note: '3D模型: 正握引体向上' },
              { role: '平替1', name: '坐姿高位下拉', exId: 'lat-pulldown', note: '3D模型: 坐姿高位下拉' },
              { role: '平替2', name: '坐姿绳索划船', exId: 'cable-row', note: '3D模型: 坐姿绳索划船' },
            ]
          },
          {
            title: '大重量杠铃划船',
            sets: '4组 × 8–10次',
            rest: '休 2 分钟',
            cue: '保持背部中立，杠铃沿大腿拉向下腹。',
            options: [
              { role: '主选', name: '俯身杠铃划船', exId: 'row', note: '3D模型: 俯身杠铃划船' },
              { role: '平替1', name: '俯身哑铃划船', exId: 'dumbbell-row', note: '3D模型: 俯身哑铃划船' },
              { role: '平替2', name: '坐姿绳索划船', exId: 'cable-row', note: '3D模型: 坐姿绳索划船' },
            ]
          },
          {
            title: '坐姿精细水平拉',
            sets: '3组 × 10–12次',
            rest: '休 90 秒',
            cue: '前伸允许肩胛前引拉长背阔，回拉挤压肩胛。',
            options: [
              { role: '主选', name: '坐姿绳索划船', exId: 'cable-row', note: '3D模型: 坐姿绳索划船' },
              { role: '平替1', name: '绳索面拉（偏上背）', exId: 'face-pull', note: '3D模型: 绳索面拉' },
              { role: '平替2', name: '站姿哑铃耸肩（上斜方）', exId: 'dumbbell-shrug', note: '3D模型: 站姿哑铃耸肩' },
            ]
          },
          {
            title: '二头孤立弯举',
            sets: '4组 × 8–12次',
            rest: '休 60–90 秒',
            cue: '牧师凳或贴肘锁定大臂，杜绝腰部借力。',
            options: [
              { role: '主选', name: '坐姿牧师凳弯举', exId: 'preacher-curl', note: '3D模型: 坐姿牧师凳弯举' },
              { role: '平替1', name: '站姿杠铃弯举', exId: 'curl', note: '3D模型: 站姿杠铃弯举' },
              { role: '平替2', name: '低位绳索弯举', exId: 'cable-curl', note: '3D模型: 低位绳索弯举' },
            ]
          },
          {
            title: '肱肌与前臂衔接',
            sets: '3组 × 10–12次',
            rest: '休 60 秒',
            cue: '掌心相对或交替控制离心，增加手臂侧面视觉厚度。',
            options: [
              { role: '主选', name: '哑铃锤式弯举', exId: 'hammer-curl', note: '3D模型: 哑铃锤式弯举' },
              { role: '平替1', name: '站姿哑铃弯举', exId: 'dumbbell-curl', note: '3D模型: 站姿哑铃弯举' },
              { role: '平替2', name: '低位绳索弯举', exId: 'cable-curl', note: '3D模型: 低位绳索弯举' },
            ]
          }
        ]
      },
      {
        id: 'shoulder-core',
        label: 'Day 3：肩部专精（前/中/后束）+ 核心',
        meta: '6 个动作 · 19 组 · 专门雕刻 51cm 宽肩的立体 3D 球形肩',
        items: [
          {
            title: '过顶推肩复合',
            sets: '4组 × 8–10次',
            rest: '休 2 分钟',
            cue: '肋骨下沉收紧核心，不要过度反弓腰椎推举。',
            options: [
              { role: '主选', name: '坐姿哑铃肩推', exId: 'seated-dumbbell-press', note: '3D模型: 坐姿哑铃肩推' },
              { role: '平替1', name: '坐姿器械肩推', exId: 'machine-shoulder-press', note: '3D模型: 坐姿器械肩推' },
              { role: '平替2', name: '站姿杠铃推举', exId: 'press', note: '3D模型: 站姿杠铃推举' },
            ]
          },
          {
            title: '三角肌中束双保险（自由+绳索）',
            sets: '4组 × 12–15次',
            rest: '休 60–90 秒',
            cue: '哑铃做大重量控制，再用单臂绳索拉满底部张力。',
            options: [
              { role: '主选', name: '龙门架单臂绳索侧平举', exId: 'cable-lateral-raise', note: '3D模型: 单臂绳索侧平举' },
              { role: '平替1', name: '哑铃侧平举', exId: 'lateral-raise', note: '3D模型: 哑铃侧平举' },
              { role: '平替2', name: '哑铃前平举（补强前束）', exId: 'front-raise', note: '3D模型: 哑铃前平举' },
            ]
          },
          {
            title: '三角肌后束孤立',
            sets: '4组 × 12–15次',
            rest: '休 60–90 秒',
            cue: '先做蝴蝶机反向飞鸟，再配合面拉兼顾肩袖外旋健康。',
            options: [
              { role: '主选', name: '蝴蝶机反向飞鸟', exId: 'reverse-pec-deck', note: '3D模型: 蝴蝶机反向飞鸟' },
              { role: '平替1', name: '绳索面拉', exId: 'face-pull', note: '3D模型: 绳索面拉' },
              { role: '平替2', name: '俯身哑铃反向飞鸟', exId: 'reverse-fly', note: '3D模型: 俯身哑铃反向飞鸟' },
            ]
          },
          {
            title: '核心卷腹（上中腹）',
            sets: '3组 × 12–15次',
            rest: '休 60 秒',
            cue: '固定髋部卷曲胸椎，呼气挤压腹直肌。',
            options: [
              { role: '主选', name: '龙门架跪姿绳索卷腹', exId: 'cable-crunch', note: '3D模型: 跪姿绳索卷腹' },
              { role: '平替1', name: '悬垂举腿（下腹）', exId: 'hanging-leg-raise', note: '3D模型: 悬垂举腿' },
              { role: '平替2', name: '仰卧死虫式', exId: 'dead-bug', note: '3D模型: 仰卧死虫式' },
            ]
          },
          {
            title: '核心抗伸展稳定',
            sets: '3组 × 40秒',
            rest: '休 60 秒',
            cue: '全身绷紧如一块钢板，禁止塌腰。',
            options: [
              { role: '主选', name: '前臂平板支撑', exId: 'plank', note: '3D模型: 前臂平板支撑' },
              { role: '平替1', name: '直臂平板支撑 / 登山跑', exId: 'high-plank', note: '3D模型: 直臂平板支撑' },
              { role: '平替2', name: '四点跪姿鸟狗式', exId: 'bird-dog', note: '3D模型: 四点跪姿鸟狗式' },
            ]
          }
        ]
      },
      {
        id: 'legs-4',
        label: 'Day 4：臀腿全面强化',
        meta: '6 个动作 · 19 组 · 独立腿日能量更充沛，冲深蹲/倒蹬/RDL',
        items: [
          {
            title: '杠铃/哈克深蹲',
            sets: '4组 × 6–10次',
            rest: '休 3 分钟',
            cue: '深蹲幅度达大腿平行地面，膝随脚尖。',
            options: [
              { role: '主选', name: '杠铃深蹲', exId: 'squat', note: '3D模型: 杠铃深蹲' },
              { role: '平替1', name: '哈克深蹲机', exId: 'hack-squat', note: '3D模型: 哈克深蹲机' },
              { role: '平替2', name: '杠铃前蹲', exId: 'front-squat', note: '3D模型: 杠铃前蹲' },
            ]
          },
          {
            title: '腿后链硬拉',
            sets: '4组 × 8–10次',
            rest: '休 2.5 分钟',
            cue: '臀部后推折髋，下背全程打直中立。',
            options: [
              { role: '主选', name: '杠铃罗马尼亚硬拉', exId: 'barbell-rdl', note: '3D模型: 杠铃罗马尼亚硬拉' },
              { role: '平替1', name: '杠铃相扑硬拉', exId: 'sumo-deadlift', note: '3D模型: 杠铃相扑硬拉' },
              { role: '平替2', name: '哑铃罗马尼亚硬拉', exId: 'dumbbell-rdl', note: '3D模型: 哑铃罗马尼亚硬拉' },
            ]
          },
          {
            title: '45° 倒蹬机腿举',
            sets: '3组 × 10–12次',
            rest: '休 2 分钟',
            cue: '顶端膝微屈，不锁死。',
            options: [
              { role: '主选', name: '45° 倒蹬机腿举', exId: 'leg-press', note: '3D模型: 45°倒蹬机腿举' },
              { role: '平替1', name: '哑铃分腿蹲', exId: 'dumbbell-split-squat', note: '3D模型: 哑铃分腿蹲' },
              { role: '平替2', name: '哑铃高脚杯深蹲', exId: 'goblet-squat', note: '3D模型: 哑铃高脚杯深蹲' },
            ]
          },
          {
            title: '前后链双孤立（腿屈伸 + 腿弯举）',
            sets: '各 3组 × 12–15次',
            rest: '休 60–90 秒',
            cue: '前侧腿屈伸顶端挤压 1 秒，后侧腿弯举臀不离垫。',
            options: [
              { role: '主选', name: '坐姿器械腿屈伸', exId: 'leg-extension', note: '3D模型: 坐姿器械腿屈伸' },
              { role: '平替1', name: '坐姿器械腿弯举', exId: 'seated-leg-curl', note: '3D模型: 坐姿器械腿弯举' },
              { role: '平替2', name: '仰卧臀桥', exId: 'bridge', note: '3D模型: 仰卧臀桥' },
            ]
          },
          {
            title: '小腿强化',
            sets: '3组 × 12–15次',
            rest: '休 60 秒',
            cue: '底端拉伸停顿 1 秒，顶端踮高停顿 1 秒。',
            options: [
              { role: '主选', name: '坐姿提踵机', exId: 'seated-calf-raise', note: '3D模型: 坐姿提踵机' },
              { role: '平替1', name: '站姿提踵', exId: 'calf-raise', note: '3D模型: 站姿徒手提踵' },
              { role: '平替2', name: '倒蹬机推踵', exId: 'leg-press', note: '3D参考: 45°倒蹬机' },
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'targeted',
    badge: 'TARGETED SPECIALIZATION',
    title: '部位针对性强化（6 大专项）',
    desc: '针对某个薄弱肌群或想重点塑造的部位（如上胸填补、宽肩立体化、手臂围度）直接挑对应模块加练或优先练。',
    days: [
      {
        id: 'chest-focus',
        label: '胸部专项（上胸 + 厚实中缝）',
        meta: '解决“肩宽胸薄”痛点：先上斜推，再平板推，最后双夹胸',
        items: [
          { title: '上斜哑铃卧推', sets: '4组 × 8–10次', rest: '休 2.5 分钟', cue: '30° 凳角主攻锁骨上胸。', options: [{ role: '主选', name: '上斜哑铃卧推', exId: 'incline-dumbbell-press', note: '3D模型' }, { role: '平替1', name: '坐姿器械推胸', exId: 'machine-chest-press', note: '3D模型' }] },
          { title: '仰卧杠铃胸推', sets: '3组 × 6–10次', rest: '休 2.5 分钟', cue: '打造整体厚度与卧推力量。', options: [{ role: '主选', name: '仰卧杠铃胸推', exId: 'bench', note: '3D模型' }, { role: '平替1', name: '哑铃地板卧推', exId: 'floor-press', note: '3D模型' }] },
          { title: '夹胸收尾（蝴蝶机/龙门架）', sets: '3组 × 12–15次', rest: '休 60–90 秒', cue: '恒定阻力榨干胸肌中缝。', options: [{ role: '主选', name: '蝴蝶机夹胸', exId: 'pec-deck-fly', note: '3D模型' }, { role: '平替1', name: '龙门架绳索夹胸', exId: 'cable-fly', note: '3D模型' }, { role: '平替2', name: '哑铃地板飞鸟', exId: 'floor-fly', note: '3D模型' }] },
        ]
      },
      {
        id: 'back-focus',
        label: '背部专项（倒三角宽度 + 厚度）',
        meta: '垂直拉打造背阔外沿宽度，划船打造立体厚度',
        items: [
          { title: '垂直下拉/引体', sets: '4组 × 8–12次', rest: '休 2 分钟', cue: '肘往腰侧压，不要耸肩。', options: [{ role: '主选', name: '坐姿高位下拉', exId: 'lat-pulldown', note: '3D模型' }, { role: '平替1', name: '正握引体向上', exId: 'pullup', note: '3D模型' }] },
          { title: '中上背大重量划船', sets: '4组 × 8–10次', rest: '休 2 分钟', cue: '中立背脊发力向后拉。', options: [{ role: '主选', name: '俯身杠铃划船', exId: 'row', note: '3D模型' }, { role: '平替1', name: '俯身哑铃划船', exId: 'dumbbell-row', note: '3D模型' }] },
          { title: '坐姿绳索划船 + 耸肩', sets: '3组 × 10–12次', rest: '休 90 秒', cue: '拉向下腹，顶峰停顿。', options: [{ role: '主选', name: '坐姿绳索划船', exId: 'cable-row', note: '3D模型' }, { role: '平替1', name: '站姿哑铃耸肩', exId: 'dumbbell-shrug', note: '3D模型' }] },
        ]
      },
      {
        id: 'shoulder-focus',
        label: '宽肩专项（51cm 立体球形肩）',
        meta: '前中后三束均衡，中束与后束合计占 70% 容量',
        items: [
          { title: '过顶推肩', sets: '3组 × 8–12次', rest: '休 2 分钟', cue: '肘收在肩胛平面内更护肩。', options: [{ role: '主选', name: '坐姿哑铃肩推', exId: 'seated-dumbbell-press', note: '3D模型' }, { role: '平替1', name: '坐姿器械肩推', exId: 'machine-shoulder-press', note: '3D模型' }, { role: '平替2', name: '站姿杠铃推举', exId: 'press', note: '3D模型' }] },
          { title: '三角肌中束加宽', sets: '4组 × 12–15次', rest: '休 60–90 秒', cue: '低位绳索+哑铃双管齐下。', options: [{ role: '主选', name: '龙门架单臂绳索侧平举', exId: 'cable-lateral-raise', note: '3D模型' }, { role: '平替1', name: '哑铃侧平举', exId: 'lateral-raise', note: '3D模型' }] },
          { title: '三角肌后束饱满度', sets: '4组 × 12–15次', rest: '休 60–90 秒', cue: '后束决定侧看肩膀厚度。', options: [{ role: '主选', name: '蝴蝶机反向飞鸟', exId: 'reverse-pec-deck', note: '3D模型' }, { role: '平替1', name: '绳索面拉', exId: 'face-pull', note: '3D模型' }, { role: '平替2', name: '俯身哑铃反向飞鸟', exId: 'reverse-fly', note: '3D模型' }] },
        ]
      },
      {
        id: 'arms-focus',
        label: '手臂专项（二头 + 三头围度轰炸）',
        meta: '三头占上臂围度 2/3，优先做长头拉伸 + 二头锁定',
        items: [
          { title: '二头牧师凳/杠铃锁定弯举', sets: '4组 × 8–12次', rest: '休 60–90 秒', cue: '锁定大臂防摇晃。', options: [{ role: '主选', name: '坐姿牧师凳弯举', exId: 'preacher-curl', note: '3D模型' }, { role: '平替1', name: '站姿杠铃弯举', exId: 'curl', note: '3D模型' }, { role: '平替2', name: '低位绳索弯举', exId: 'cable-curl', note: '3D模型' }] },
          { title: '肱肌/外侧头锤式弯举', sets: '3组 × 10–12次', rest: '休 60 秒', cue: '撑起大臂正面宽度。', options: [{ role: '主选', name: '哑铃锤式弯举', exId: 'hammer-curl', note: '3D模型' }, { role: '平替1', name: '站姿哑铃弯举', exId: 'dumbbell-curl', note: '3D模型' }] },
          { title: '三头长头+外侧头双刺', sets: '各 3组 × 10–15次', rest: '休 60–90 秒', cue: '仰卧臂屈伸拉伸长头，绳索下压榨干外侧头。', options: [{ role: '主选', name: '仰卧曲杆/杠铃臂屈伸', exId: 'skull-crusher', note: '3D模型' }, { role: '平替1', name: '绳索直杆下压', exId: 'cable-pushdown', note: '3D模型' }, { role: '平替2', name: '俯身哑铃臂屈伸', exId: 'triceps-kickback', note: '3D模型' }] },
        ]
      },
      {
        id: 'legs-focus',
        label: '臀腿专项（股四 + 腘绳 + 臀 + 小腿）',
        meta: '膝主导与髋主导平衡发展，保护膝关节',
        items: [
          { title: '深蹲/哈克/倒蹬三大件', sets: '4组 × 6–10次', rest: '休 2.5–3 分钟', cue: '全幅度蹲起不锁膝。', options: [{ role: '主选', name: '杠铃深蹲', exId: 'squat', note: '3D模型' }, { role: '平替1', name: '哈克深蹲机', exId: 'hack-squat', note: '3D模型' }, { role: '平替2', name: '45° 倒蹬机腿举', exId: 'leg-press', note: '3D模型' }] },
          { title: 'RDL + 腿弯举（后侧链）', sets: '各 3组 × 8–15次', rest: '休 2 分钟', cue: '髋伸 + 膝屈双重覆盖。', options: [{ role: '主选', name: '杠铃罗马尼亚硬拉', exId: 'barbell-rdl', note: '3D模型' }, { role: '平替1', name: '坐姿器械腿弯举', exId: 'seated-leg-curl', note: '3D模型' }, { role: '平替2', name: '哑铃罗马尼亚硬拉', exId: 'dumbbell-rdl', note: '3D模型' }] },
          { title: '腿屈伸 + 提踵收尾', sets: '各 3组 × 12–15次', rest: '休 60 秒', cue: '顶峰收缩停顿 1 秒。', options: [{ role: '主选', name: '坐姿器械腿屈伸', exId: 'leg-extension', note: '3D模型' }, { role: '平替1', name: '坐姿提踵机', exId: 'seated-calf-raise', note: '3D模型' }, { role: '平替2', name: '站姿提踵', exId: 'calf-raise', note: '3D模型' }] },
        ]
      },
      {
        id: 'core-focus',
        label: '核心与腹肌专项（上下腹 + 抗旋转）',
        meta: '悬垂举腿 + 绳索负重卷腹打造清晰腹肌块',
        items: [
          { title: '下腹卷盆举腿', sets: '4组 × 10–15次', rest: '休 60 秒', cue: '抬过水平线后卷骨盆。', options: [{ role: '主选', name: '悬垂举腿', exId: 'hanging-leg-raise', note: '3D模型' }, { role: '平替1', name: '仰卧死虫式', exId: 'dead-bug', note: '3D模型' }] },
          { title: '负重绳索卷腹', sets: '4组 × 12–15次', rest: '休 60 秒', cue: '胸椎向骨盆卷折，可加重量渐进。', options: [{ role: '主选', name: '龙门架跪姿绳索卷腹', exId: 'cable-crunch', note: '3D模型' }, { role: '平替1', name: '前臂平板支撑', exId: 'plank', note: '3D模型' }, { role: '平替2', name: '四点跪姿鸟狗式', exId: 'bird-dog', note: '3D模型' }] },
        ]
      }
    ]
  }
];

export function getEquipmentGroup(equipmentList = []) {
  const txt = equipmentList.join(' ');
  if (/蝴蝶机|倒蹬机|哈克深蹲|推胸器|肩推器|腿屈伸机|腿弯举机|提踵机|高位下拉器|划船器/.test(txt)) return 'machine';
  if (/龙门架|绳索|滑轮|双头绳/.test(txt)) return 'cable';
  if (/杠铃|曲杆|牧师凳/.test(txt)) return 'barbell';
  if (/哑铃/.test(txt)) return 'dumbbell';
  return 'bodyweight';
}

export const EQUIPMENT_FILTERS = [
  { id: 'all', label: '全部器材' },
  { id: 'barbell', label: '杠铃/曲杆' },
  { id: 'dumbbell', label: '哑铃' },
  { id: 'cable', label: '龙门架/绳索' },
  { id: 'machine', label: '固定器械' },
  { id: 'bodyweight', label: '徒手/单杠' },
];
