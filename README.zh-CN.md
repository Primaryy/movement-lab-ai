# Movement Lab AI · 3D 健身动作指导与 AI 个人计划平台

[简体中文](README.zh-CN.md) · [English](README.en.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

**看清每一个动作的发力与器械轨迹，按个人身体数据生成可落地的 3D 训练计划。**

[快速开始](#快速开始) · [功能亮点](#核心功能) · [动作覆盖](#动作与器械覆盖62-个-3d-模型) · [部署文档](docs/DEPLOYMENT.md) · [AI 接入规范](docs/AI_PLAN_INTEGRATION.md) · [开发指南](docs/DEVELOPMENT.md)

![Movement Lab 动作库](docs/screenshots/movement-library.png)

![3D 杠铃卧推演示](web/public/previews/bench.png)

---

## 项目简介

**Movement Lab AI** 是一个基于 **Three.js + Vite** 构建的纯静态 Web 3D 健身动作教学与智能计划平台：

- **62 个可交互 3D 健身动作模型**（在原 50 个基础动作之上，新增 12 款商业健身房高频固定器械、龙门架与自由重量专项动作）。
- **写实 3D 健身硬件渲染**：程序化皮革纹理靠垫、滚花镀铬杠铃/哑铃、奥林匹克配重片、滑轮组配重塔、45° 倒蹬滑轨与蝴蝶机凸轮结构。
- **AI 定制中心与本地智能引擎**：录入身高、体重、肩宽、目标、训练频率、经验与器材环境，即时计算 BMI / TDEE / 每日建议热量与蛋白质，并生成带平替器材的训练计划；支持直接对接 OpenAI 兼容大模型接口或粘贴 AI JSON 自动绑定 3D 动作。
- **零后端即用**：前端静态部署即可运行，无需数据库或账号系统；可选配轻量反向代理用于生产环境安全接入外部大模型。

---

## 核心功能

### 1. 01 · AI 定制中心（`web/src/planEngine.js`）
- **身体指标评测**：根据性别、年龄、身高、体重、肩宽（肩宽/身高比）与周训天数，按 Mifflin-St Jeor 公式计算 BMR/TDEE、BMI、每日推荐热量区间和蛋白质目标，并输出针对性的动作与营养提示。
- **本地规则引擎（离线可用）**：支持增肌 / 减脂保肌 / 力量增长三大目标、新手/进阶/高阶自动容量调节、每周 3 / 4 / 5 练、商业健身房 / 仅哑铃 / 居家徒手三种器材条件自动替换动作，并可一键导出 Markdown。
- **外部大模型接入（OpenAI 兼容）**：
  - 支持直接填入兼容 `/v1/chat/completions` 的 Endpoint、Model 与可选 API Key（自建代理可留空 Key；Key 仅暂存于当前会话 `sessionStorage`，不写入持久化存储），具备 45 秒超时保护与自动 JSON 提取；
  - 支持一键复制内置 62 个标准 `exId` 字典的 Prompt，将任意大模型返回的 JSON 粘贴导入，`parseAndValidateAIPlan()` 会自动校验、智能模糊匹配相近 3D 模型并执行严格 HTML 转义防 XSS；
  - 数据契约与服务端代理架构见 [AI 计划接入规范](docs/AI_PLAN_INTEGRATION.md)。

### 2. 三大训练方案体系与健身房闭环体验（`web/src/pplPlan.js` + `workoutSession.js`）
- **02 · 三分化增肌（PPL）**：推日（胸 + 肩 + 三头）/ 拉日（背 + 后束 + 二头）/ 腿日。
- **03 · 四分化进阶**：胸 + 三头 / 背 + 二头 / 肩 + 腹 / 腿。
- **04 · 部位针对性强化（6 大专项）**：胸部、背部、宽肩、手臂、臀腿、核心与腹肌专项突破。
- **跟练打卡与组间倒计时**：每个动作卡片支持 **主选 + 1~2 个器材平替**、逐组打卡记录（`localStorage` 持久化）与一键启动组间休息倒计时（含提示音）；进入 3D 动作演示后自动挂载「计划上下文导航条」，支持直接切换上一个/下一个动作并返回原训练日。
- **PWA 离线缓存**：生产环境自动注册 Service Worker（`web/public/sw.js`），缓存核心页面、Draco 解码器与已访问的 GLB 模型，健身房弱网/地下室也可离线跟练。

### 3. 全器材 3D 动作库与交互演示
- **部位 × 器材交叉筛选**：支持按 6 大肌群部位（胸、背、肩、臂、腿、核心）与 5 大器材类型（杠铃/曲杆、哑铃、龙门架/绳索、固定器械、徒手/单杠）组合筛选，以及按中英文动作名、肌肉、器材实时搜索。
- **肌群角色标色**：深红标注主要发力肌群，浅红标注辅助/稳定肌群，其他部位以白模呈现，并支持骨骼视图切换。
- **演示控制与教学面板**：360° 自由拖拽旋转、滚轮缩放、预设视角、播放/暂停/重播、时间轴进度拖动、0.5× / 1× / 1.5× 变速，以及准备姿势、四阶段动作要领与常见错误提示。
- **3D 人体解剖图谱（`/anatomy/`）**：完整保留分层解剖图谱（肌肉、骨骼、器官、动脉、静脉、神经、皮肤）作为补充工具；另保留 `/exercises/bench/?surface=fitted` 贴合体表实验预览。

---

## 动作与器械覆盖（62 个 3D 模型）

### 按训练部位分布

| 部位 | 数量 | 代表动作 |
|---|---:|---|
| 胸部（Chest） | 11 | 仰卧杠铃胸推、上斜哑铃卧推、蝴蝶机夹胸、龙门架绳索夹胸、坐姿器械推胸、俯卧撑 |
| 背部（Back） | 9 | 引体向上、坐姿高位下拉、坐姿绳索划船、俯身杠铃划船、蝴蝶机反向飞鸟、绳索面拉 |
| 肩部（Shoulders） | 7 | 坐姿哑铃肩推、坐姿器械肩推、站姿杠铃推举、哑铃侧平举、龙门架单臂绳索侧平举 |
| 手臂（Arms） | 8 | 坐姿牧师凳弯举、仰卧曲杆/杠铃臂屈伸、绳索直杆下压、杠铃弯举、哑铃锤式弯举 |
| 腿部（Legs） | 20 | 杠铃深蹲、哈克深蹲机、45° 倒蹬机腿举、杠铃硬拉、罗马尼亚硬拉、腿屈伸、腿弯举、坐姿提踵机 |
| 核心（Core） | 7 | 悬垂举腿、龙门架跪姿绳索卷腹、前臂平板支撑、仰卧死虫式、四点跪姿鸟狗式 |
| **合计** | **62** | 覆盖杠铃/曲杆、哑铃、龙门架/绳索、固定器械与徒手训练 |

### 新增 12 款 3D 专项器械与动作（`web/src/customMachines.js`）

| 标准 `exId` | 动作名称 | 部位 | 器材 |
|---|---|---|---|
| `incline-dumbbell-press` | 上斜哑铃卧推 | 胸部 | 哑铃、30° 上斜凳 |
| `pec-deck-fly` | 蝴蝶机夹胸 | 胸部 | 蝴蝶机 |
| `cable-fly` | 龙门架绳索夹胸 | 胸部 | 龙门架、绳索 |
| `cable-lateral-raise` | 龙门架单臂绳索侧平举 | 肩部 | 龙门架、绳索 |
| `leg-press` | 45° 倒蹬机腿举 | 腿部 | 倒蹬机 |
| `hack-squat` | 哈克深蹲机 | 腿部 | 哈克深蹲机 |
| `preacher-curl` | 坐姿牧师凳弯举 | 手臂 | 牧师凳、曲杆/杠铃 |
| `seated-calf-raise` | 坐姿提踵机 | 腿部 | 坐姿提踵机 |
| `hanging-leg-raise` | 悬垂举腿 | 核心 | 单杠/悬垂架 |
| `cable-crunch` | 龙门架跪姿绳索卷腹 | 核心 | 龙门架、双头绳 |
| `reverse-pec-deck` | 蝴蝶机反向飞鸟 | 背部 | 蝴蝶机 |
| `skull-crusher` | 仰卧曲杆/杠铃臂屈伸 | 手臂 | 曲杆/杠铃、平板凳 |

---

## 技术栈与项目结构

- **前端渲染**：Three.js (`^0.186.1`)、`three-mesh-bvh`、Draco 3D 模型解码器（WASM + JS）
- **工程构建**：Vite (`^8.3.1`) + 自定义静态多页 SEO 插件（构建期生成 512 个静态内容页 + 8 个本地化 404 页、`sitemap.xml`、`robots.txt` 与 JSON-LD）
- **状态存储**：浏览器 `localStorage`（持久化用户身体参数、定制计划、语言偏好及本地 AI 接口配置）

```text
movement-lab/
├── web/                            # 前端主工程（构建与部署根目录）
│   ├── src/
│   │   ├── app.js / routes.js      # 路由解析、多语言跳转与页面入口
│   │   ├── exerciseLibrary.js      # 5 大栏目门户、AI 定制中心与全器材动作库 UI
│   │   ├── planEngine.js           # 身体指标计算、规则排课引擎、AI Prompt 与 JSON 校验
│   │   ├── pplPlan.js              # 三分化 / 四分化 / 6 大部位专项训练计划数据
│   │   ├── customMachines.js       # 新增 12 款 3D 器械与动作建模、驱动逻辑
│   │   ├── realisticHardware.js    # 皮革、滚花钢材、奥林匹克配重片、滑轮塔等写实硬件工厂
│   │   ├── exercises.js            # 62 个动作总目录与搜索过滤
│   │   ├── benchPress.js / standingExercises.js / machineMotion.js / ...
│   │   └── locales/                # 多语言词典与本地化指南
│   ├── public/
│   │   ├── models/                 # 已导出的 GLB 解剖与体表模型（无需 Blender）
│   │   ├── draco/                  # Draco 解码器资源（.wasm / .js）
│   │   └── previews/               # 动作静态预览图
│   ├── scripts/
│   │   ├── seo-plugin.js / seo-data.js  # 构建期多页 HTML / SEO / Sitemap 生成器
│   │   └── check-*.mjs             # SEO / 动作 / 国际化校验脚本
│   ├── vite.config.js              # SITE_URL 与 base 路径解析配置
│   └── package.json
├── docs/
│   ├── DEPLOYMENT.md               # 完整生产部署文档（Cloudflare / Vercel / GitHub Pages / Nginx / Docker）
│   ├── AI_PLAN_INTEGRATION.md      # AI 健身计划 JSON 契约与后端接入规范
│   └── DEVELOPMENT.md              # 二次开发、路由与动作扩展指南
├── content/                        # 人体图谱解剖知识 JSON（英/印地语）
├── pipeline/                       # Blender 模型导出脚本（仅重建 GLB 时需要）
├── start.bat                       # Windows 一键安装依赖并启动本地开发服务
└── CREDITS.md                      # 第三方模型署名与开源许可范围
```

---

## 快速开始

### 环境要求

- **Node.js**：`20.19+`（20.x 系列）或 `22.12+`
- **浏览器**：支持 WebGL2 的现代桌面或移动浏览器
- 仓库已内置导出后的 GLB 模型与 Draco 解码器，**无需安装 Blender 或 Python**。

### 本地运行

```bash
git clone https://github.com/Primaryy/movement-lab-ai.git
cd movement-lab-ai/web
npm ci
npm run dev
```

打开终端输出的地址（默认 `http://localhost:5173/`）。

> **Windows 快捷方式**：可直接双击仓库根目录的 `start.bat`，脚本会自动检查依赖并打开浏览器。  
> **提示**：请务必通过 HTTP 开发或预览服务访问，不要直接双击 `index.html` 文件（否则浏览器会拦截 ES Module 与 Draco WASM 加载）。

---

## 构建与部署

在 `web/` 目录下执行生产构建：

```bash
# 1. 创建 web/.env.production（此文件不提交到 Git），配置真实公网地址
#    SITE_URL=https://your-domain.com/

# 2. 安装依赖并运行完整校验与生产构建（输出到 web/dist/）
npm ci
npm run check:movements
npm run check:i18n
npm run build
npm run check:seo

# 3. 本地预览生产产物
npm run preview
```

- 未配置 `SITE_URL` 时，构建会默认输出 `noindex,follow` 且不生成 `sitemap.xml`，适合测试/内网环境。
- 若需商业发布，可传入 `COMMERCIAL_BUILD=true`（或 `EXCLUDE_NC_ORGANS=true`）自动移除 `dist/models/organs.glb` 并关闭器官图层。
- 生产托管请直接发布 `web/dist/` 目录，并保留真实 HTTP 404（不要将所有未知路径重写为 `/index.html`）。
- 完整的 **Cloudflare Pages、Vercel、GitHub Pages、Nginx、Docker 容器化部署与生产 AI 代理方案**，请查阅 👉 **[部署文档 (docs/DEPLOYMENT.md)](docs/DEPLOYMENT.md)**。

---

## 文档索引

| 文档 | 内容说明 |
|---|---|
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | 全平台生产部署指南（环境变量、Cloudflare/Vercel/GitHub Pages/Nginx/Docker、AI 代理与排障） |
| [docs/AI_PLAN_INTEGRATION.md](docs/AI_PLAN_INTEGRATION.md) | `UserProfile` / `GeneratedPlan` JSON 契约与外部大模型接入规范 |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | 路由结构、源码分工、新增动作流程与贴合体表重建说明 |
| [web/README-SEO.md](web/README-SEO.md) | 静态多页 SEO、canonical、sitemap 与子目录部署注意事项 |
| [web/README-I18N.md](web/README-I18N.md) | 八语言动作库路由与词典维护说明 |
| [CREDITS.md](CREDITS.md) | 上游来源、3D 解剖模型署名与商业使用合规限制 |

---

## 使用边界与开源许可

- **训练免责声明**：3D 动画为程序化运动学教学示意，未进行真实负重或软组织生物力学仿真；肌群深浅红色仅用于区分主/辅发力角色，**不代表实测肌电（EMG）激活强度**，亦不能替代专业体能教练或医疗建议。
- **多语言覆盖说明**：全部 **62 个动作**（含新增 12 款 3D 器械）均已补齐 8 语言标题、肌群/器械术语、动作指南与真实 3D PNG 预览图，通过全量 `check:movements` 与 `check:i18n` 校验；原 `/anatomy/` 人体图谱知识内容保持英语/印地语。
- **上游来源与商用合规**：
  - 本项目基于 [alex-chan/movement-lab](https://github.com/alex-chan/movement-lab) 与 [SeemaBansal1/3d-human-body-anatomy](https://github.com/SeemaBansal1/3d-human-body-anatomy) 二次开发，完整保留上游提交历史与 [原图谱文档](README-ANATOMY.md)。
  - 3D 解剖模型源自 Z-Anatomy（CC BY-SA 4.0）与 BodyParts3D（CC BY-SA 2.1 JP），再分发须保留署名及相同方式共享条款。
  - **商用重要提示**：继承的器官图层（`web/public/models/organs.glb`）中包含采用 **CC BY-NC 4.0** 协议的肾脏模型，**任何商业发布（含广告变现）前必须移除或替换该模型**。详见 [CREDITS.md](CREDITS.md)。
