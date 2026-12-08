# Movement Lab AI 部署文档

本文档涵盖 **Movement Lab AI** 的完整构建、静态托管、容器化部署、SEO/路由要求、生产级 AI 大模型代理配置及常见问题排查。

---

## 1. 部署架构与产物概览

Movement Lab AI 是一个**纯静态前端站点**（Three.js + Vite 8），所有构建产物均输出到 `web/dist/`：

| 项目 | 说明 |
|---|---|
| **构建入口目录** | `web/` |
| **产物输出目录** | `web/dist/`（仅部署此目录，切勿上传仓库根目录或 `.env.*`） |
| **预渲染静态页数** | **512 个内容页**（`[62 个动作 + 1 个动作库首页 + 1 个解剖图谱] × 8 种语言`）+ **8 个本地化 `404.html`** = 共 **520 个 HTML** |
| **核心静态资源** | `models/*.glb`（8 个模型合计约 12.7 MB，最大 `fitness-surface.glb` 4.18 MB）、`draco/draco_decoder.wasm`（192 KB）、`previews/*.png` |
| **后端依赖** | 无数据库、无强制后端；AI 定制中心内置本地规则引擎，外部大模型接口可按需直连或通过轻量反向代理接入 |

---

## 2. 环境要求

| 依赖 | 最低版本 | 备注 |
|---|---|---|
| **Node.js** | `20.19+`（20.x）或 `22.12+` | 由 `vite@8.x` 决定，推荐 **Node 22 LTS** |
| **npm** | `10+` | 随 Node 附带，构建请使用 `npm ci` 锁定依赖 |
| **Python / Blender** | 不需要 | 仅离线重建 `fitness-surface.glb` 或重导 GLB 时需要 |

> **跨平台注意**：不要将一台机器上的 `web/node_modules/` 直接拷贝到不同操作系统/架构的环境（例如 macOS ARM64 -> Windows x64 或 Linux x64），因为 `lightningcss` 和 `rolldown` 包含平台原生二进制且 `.bin` 脚本格式不同。在目标构建机上务必执行 `npm ci`。

---

## 3. 环境变量配置（`SITE_URL`）

构建时读取的唯一核心环境变量是 `SITE_URL`（**不需要** `VITE_` 前缀），可通过本地 `web/.env.production`（已被 `.gitignore` 忽略，不提交到 Git）或托管平台/CI 的环境变量注入。

### 示例配置

```dotenv
# 根域名部署示例
SITE_URL=https://movement.example.com/

# 子目录部署示例（如 GitHub Pages 项目页）
# SITE_URL=https://primaryy.github.io/movement-lab-ai/

# 可选：商业发布合规开关（自动移除 dist/models/organs.glb 并隐藏器官图层，规避 CC BY-NC 4.0 肾脏模型）
# COMMERCIAL_BUILD=true
```

### `SITE_URL` 规则与影响（见 `web/vite.config.js`）

1. **格式校验**：必须是公网 `https://` 或 `http://` 地址；**严禁**包含 `localhost`、`127.x.x.x`、`0.0.0.0`、查询参数 `?`、锚点 `#` 或用户名密码，否则构建会直接报错终止。
2. **自动决定 `base` 路径**：若配置为子目录（如 `https://example.com/fitness/`），Vite 会自动将 `base` 与所有静态资源前缀设为 `/fitness/`。
3. **SEO 与索引开关**：
   - **已配置 `SITE_URL`**：输出 `index,follow`、`canonical`、多语言 `hreflang`（含 `x-default`）、`robots.txt`（`Allow: /` + `Sitemap`）以及完整的 `sitemap.xml`。
   - **未配置 `SITE_URL`**：构建仍可正常运行（`base` 默认为 `/`），但所有页面自动标记 `noindex,follow`，`robots.txt` 为 `Disallow: /`，不生成 `sitemap.xml` 与 `canonical`——非常适合内网、测试或预发环境防止搜索引擎误收录。

---

## 4. 本地构建与验收流程

在 `web/` 目录下执行：

```bash
cd web

# 1. 按 package-lock.json 精确安装依赖
npm ci

# 2. 校验全部 62 个 3D 动作位姿、预览 PNG 与 8 语言国际化词典
npm run check:movements
npm run check:i18n

# 3. 执行生产构建（产物写入 web/dist/；首页不含 Three.js，动作页不含图谱 JSON）
npm run build

# 4. 校验全部 520 个静态页面、元数据、JSON-LD、资源路径与 robots/sitemap
npm run check:seo

# 5. 启动本地生产预览服务器验收
npm run preview
```

> 仓库已内置 `.github/workflows/ci.yml`，每次推送或 PR 到 `main` 时会自动执行上述全量检查与构建；同时内置 `.dockerignore` 防止宿主机跨平台 `node_modules` 混入容器镜像。

---

## 5. 服务器与路由核心要求（关键避坑）

本项目采用**静态多页预渲染 + 客户端增强**模式，部署时必须遵守以下 4 条规则：

1. **禁止使用 SPA 全量回退到 `/index.html`**  
   不要配置 `try_files $uri /index.html;` 或全局重写 `/* -> /index.html`。否则未知路径无法返回 HTTP 404，且各语言与动作独立静态 HTML 会失效。  
   正确方式是优先提供目录对应的 `index.html`（如 `/exercises/bench/index.html`），未匹配路径返回 **HTTP 404** 并呈现 `404.html`。
2. **确保正确的 MIME 类型**
   - `.wasm` -> `application/wasm`（Draco 解码必需）
   - `.glb` -> `model/gltf-binary`
   - `.js` / `.mjs` -> `application/javascript`
3. **开启压缩与分级缓存**
   - `assets/*`（Vite 哈希指纹文件）：`Cache-Control: public, max-age=31536000, immutable`
   - `models/*.glb`、`draco/*`、`previews/*`：`Cache-Control: public, max-age=604800`（7 天，更新模型时可配合 CDN 刷新）
   - `*.html`、`robots.txt`、`sitemap.xml`：`Cache-Control: public, max-age=0, must-revalidate`
   - 建议服务器/CDN 开启 **Brotli / Gzip** 压缩，大幅降低 JS 与 GLB 首次下载耗时。
4. **子目录部署的 `robots.txt` 说明**  
   如果站点部署在子路径（如 `https://example.com/movement-lab/`），搜索引擎只会读取**域名根目录**的 `https://example.com/robots.txt`，需在根域名的 `robots.txt` 中手动声明子目录的 `Sitemap`。

---

## 6. 多平台生产部署指南

### 方案一：Cloudflare Pages（推荐）

Cloudflare Pages 原生支持静态多页目录与真实 `404.html` 返回，且全球边缘节点加速 12MB+ 的 GLB 模型加载体验最佳。

#### 方式 A：连接 GitHub 仓库自动构建

在 Cloudflare Dashboard -> **Workers & Pages** -> **Create** -> **Pages** -> **Connect to Git**，选择 `Primaryy/movement-lab-ai`：

| 配置项 | 填写值 |
|---|---|
| **Production branch** | `main` |
| **Root directory (advanced)** | `web` |
| **Build command** | `npm ci && npm run build` |
| **Build output directory** | `dist` |

在 **Settings -> Environment variables** 中添加：
- `NODE_VERSION` = `22`
- `SITE_URL` = `https://your-project.pages.dev/`（或你的自定义域名，末尾带 `/`；Preview 环境可不配以保持 `noindex`）

#### 方式 B：Wrangler CLI 手动直接发布

```bash
cd web
npm ci
# Windows PowerShell: $env:SITE_URL="https://movement-lab-ai.pages.dev/"
# Linux / macOS:      export SITE_URL="https://movement-lab-ai.pages.dev/"
npm run build
npm run check:seo
npx wrangler pages deploy dist --project-name movement-lab-ai
```

---

### 方案二：Vercel

1. 在 Vercel 导入仓库 `Primaryy/movement-lab-ai`。
2. 配置项目参数：
   - **Root Directory**：`web`（务必保留开启 *Include source files outside of the Root Directory in the Build Step*，因为 `web/src/content.js` 构建期会读取仓库根目录的 `../content/*.json`；或留空 Root Directory，改为 `Install Command: cd web && npm ci`、`Build Command: cd web && npm run build`、`Output Directory: web/dist`）
   - **Framework Preset**：`Vite`（或 `Other`）
   - **Install Command**：`npm ci`
   - **Build Command**：`npm run build`
   - **Output Directory**：`dist`
3. 在 **Environment Variables** 添加：
   - `SITE_URL` = `https://your-domain.vercel.app/`（或绑定的自定义域名，仅勾选 Production 环境）
4. 在 **Settings -> Node.js Version** 选择 `22.x`。
5. 无需添加 `rewrites` 把所有路径指向 `/index.html`，Vercel 会自动提供静态目录页和 `404.html`。

---

### 方案三：GitHub Pages（GitHub Actions 自动部署）

1. 在仓库 **Settings -> Pages** 中，将 **Source** 设置为 **GitHub Actions**。
2. 在仓库根目录创建 `.github/workflows/deploy.yml`：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: web
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'
          cache-dependency-path: web/package-lock.json

      - name: Install dependencies
        run: npm ci

      - name: Build static site
        env:
          # 若绑定了自定义根域名，请改为 https://your-domain.com/
          SITE_URL: https://primaryy.github.io/movement-lab-ai/
        run: npm run build

      - name: Verify SEO output
        run: npm run check:seo

      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: web/dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

---

### 方案四：自有服务器 + Nginx

#### 1. 在构建机或 CI 打包并上传产物

```bash
cd web
npm ci
SITE_URL=https://movement.example.com/ npm run build
npm run check:seo

# 同步 dist 内容到服务器站点目录
rsync -avz --delete dist/ user@your-server:/var/www/movement-lab/
```

#### 2. Nginx 站点配置（`/etc/nginx/conf.d/movement-lab.conf`）

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name movement.example.com;

    # 生产环境建议配合 Certbot 开启 HTTPS 并重定向 80 -> 443
    root /var/www/movement-lab;
    index index.html;

    # 补充 3D 模型与 WASM 的 MIME 类型
    include /etc/nginx/mime.types;
    types {
        application/wasm wasm;
        model/gltf-binary glb;
    }

    # 开启 Gzip 压缩（若已安装 brotli 模块建议同时开启）
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/javascript
        application/javascript
        application/json
        application/xml
        application/wasm
        image/svg+xml
        model/gltf-binary;

    # 静态多页路由：严禁回退到 /index.html，未知路径返回真实 404
    location / {
        try_files $uri $uri/ =404;
    }

    # 多语言 404 页面（可选，未匹配前缀时回退根目录 /404.html）
    error_page 404 /404.html;
    location ~ ^/(en|es|fr|de|pt|ja|ko)/ {
        error_page 404 /$1/404.html;
        try_files $uri $uri/ =404;
    }

    # Vite 带哈希资源长期不可变缓存
    location ^~ /assets/ {
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # 3D 模型、Draco 解码器与预览图缓存
    location ~* ^/(models|draco|previews)/ {
        expires 7d;
        add_header Cache-Control "public, max-age=604800";
    }

    # HTML / SEO 文件每次校验更新
    location ~* \.(html|xml|txt)$ {
        expires -1;
        add_header Cache-Control "public, max-age=0, must-revalidate";
    }

    # 可选：为前端 AI 定制中心提供同源大模型代理（避免暴露 API Key 与跨域问题）
    # location = /api/ai/chat/completions {
    #     proxy_pass https://api.openai.com/v1/chat/completions;
    #     proxy_ssl_server_name on;
    #     proxy_set_header Host api.openai.com;
    #     proxy_set_header Authorization "Bearer YOUR_SERVER_SIDE_API_KEY";
    #     proxy_set_header Content-Type "application/json";
    #     proxy_read_timeout 60s;
    # }
}
```

重载 Nginx：

```bash
sudo nginx -t && sudo systemctl reload nginx
```

配置 HTTPS（以 Certbot 为例）：

```bash
sudo certbot --nginx -d movement.example.com
```

---

### 方案五：Docker + Nginx 容器化部署

在仓库根目录创建 `Dockerfile`（多阶段构建，最终镜像仅约 40 MB）：

```dockerfile
# Stage 1: Build static site
FROM node:22-alpine AS builder
WORKDIR /app/web

COPY web/package.json web/package-lock.json ./
RUN npm ci

# 仅复制构建所需源码与资源，避免宿主机 node_modules / dist 覆盖容器依赖
COPY web/index.html web/vite.config.js ./
COPY web/src ./src
COPY web/public ./public
COPY web/scripts ./scripts
COPY content /app/content

ARG SITE_URL=""
ENV SITE_URL=${SITE_URL}
RUN npm run build && npm run check:seo

# Stage 2: Serve with Nginx
FROM nginx:1.27-alpine

RUN printf '%s\n' \
  'server {' \
  '  listen 80;' \
  '  root /usr/share/nginx/html;' \
  '  index index.html;' \
  '  include /etc/nginx/mime.types;' \
  '  types { application/wasm wasm; model/gltf-binary glb; }' \
  '  gzip on;' \
  '  gzip_types text/plain text/css application/javascript application/json application/xml application/wasm image/svg+xml model/gltf-binary;' \
  '  location / { try_files $uri $uri/ =404; }' \
  '  error_page 404 /404.html;' \
  '  location ^~ /assets/ { expires 1y; add_header Cache-Control "public, max-age=31536000, immutable"; }' \
  '  location ~* ^/(models|draco|previews)/ { expires 7d; add_header Cache-Control "public, max-age=604800"; }' \
  '}' > /etc/nginx/conf.d/default.conf

COPY --from=builder /app/web/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

构建并启动容器：

```bash
# 构建镜像（传入真实公网域名）
docker build \
  --build-arg SITE_URL=https://movement.example.com/ \
  -t movement-lab-ai:latest .

# 运行容器
docker run -d \
  --name movement-lab-ai \
  --restart unless-stopped \
  -p 8080:80 \
  movement-lab-ai:latest
```

---

## 7. 生产环境 AI 计划接口安全接入

前端 `web/src/planEngine.js` 中的 `callExternalAIPlan()` 支持直接请求兼容 OpenAI `/v1/chat/completions` 的地址，但需要注意：

- **直接前端填写 API Key** 仅适合个人自用或内部测试（密钥仅暂存在当前标签页 `sessionStorage`，关闭即清除，不再写入 `localStorage`；部分大模型厂商禁止浏览器端 CORS 直连）。
- **面向公网用户时，强烈建议架设轻量后端/边缘代理**（如 Cloudflare Workers、Nginx 反向代理、FastAPI 或 Node.js），由服务端持有真实 API Key（前端 API Key 栏可留空），同时增加限流、来源校验与模型白名单。

### Cloudflare Worker 轻量代理示例

```javascript
export default {
  async fetch(request, env) {
    const allowedOrigin = env.ALLOWED_ORIGIN || 'https://movement.example.com'
    const cors = {
      'Access-Control-Allow-Origin': allowedOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: cors })

    const body = await request.json()
    const upstream = await fetch(`${env.LLM_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.LLM_API_KEY}`,
      },
      body: JSON.stringify({
        model: env.LLM_MODEL || 'gpt-4o-mini',
        temperature: 0.4,
        messages: body.messages,
      }),
    })

    return new Response(upstream.body, {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json', ...cors },
    })
  },
}
```

更多字段定义与返回校验逻辑见 [AI 计划接入规范](AI_PLAN_INTEGRATION.md)。

---

## 8. 上线验收清单

部署完成后，建议按以下逐项验证：

- [ ] **首页与 5 大栏目**：打开 `/` 确认 AI 定制中心、三分化、四分化、6 大专项、全器材动作库（62 个模型）正常切换。
- [ ] **深链直达与刷新**：直接访问并刷新 `/exercises/bench/`、`/exercises/incline-dumbbell-press/`、`/en/exercises/pullup/`、`/anatomy/`，确认不跳转首页且无 404。
- [ ] **3D 模型与 Draco 资源**：打开浏览器 DevTools Network 面板，确认 `models/*.glb` 与 `draco/draco_decoder.wasm` 返回 `200`，且控制台无 WebGL/CORS/MIME 错误。
- [ ] **真实 HTTP 404**：访问不存在路径（如 `/exercises/not-exist/`），确认 HTTP 状态码为 `404` 而非 `200`。
- [ ] **SEO 文件验证**（配置 `SITE_URL` 后）：检查 `/robots.txt` 包含正确 `Sitemap` 地址，`/sitemap.xml` 包含全部 512 条 URL，页面 `<link rel="canonical">` 指向真实域名。
- [ ] **AI 计划功能**：测试本地规则生成、导出 Markdown、复制 Prompt 与手动 JSON 导入。
- [ ] **PWA 离线缓存**：在线打开首页与任意动作页一次后，在 DevTools 切换 Offline 模式刷新，确认可正常离线打开。
- [ ] **商用合规检查**：若面向商业用途（含广告变现），构建时设置 `COMMERCIAL_BUILD=true`（或 `EXCLUDE_NC_ORGANS=true`），确认 `dist/models/organs.glb` 已被自动移除（详见 [CREDITS.md](../CREDITS.md)）。

---

## 9. 常见问题排查

| 现象 / 报错 | 原因 | 解决方法 |
|---|---|---|
| `'vite' is not recognized` 或 `Cannot find module 'lightningcss-...'` | 跨操作系统复制了 `web/node_modules` 或依赖未完整安装 | 删除 `web/node_modules`，在目标环境运行 `cd web && npm ci` |
| `SITE_URL must be the public deployment URL...` | `SITE_URL` 填了 `localhost` / `127.0.0.1` 或带有 `?` / `#` | 本地开发或测试请留空 `SITE_URL`；上线构建改为真实公网域名（如 `https://example.com/`） |
| 页面一直停留在加载中，控制台报 Draco / WASM 错误 | 直接双击 `file://` 打开 HTML，或服务器未配置 `.wasm` MIME 类型 | 通过 HTTP 服务访问，并在 Nginx/CDN 确认 `.wasm` 映射为 `application/wasm` |
| 部署到子路径（如 `/movement-lab-ai/`）后静态资源 404 | 构建时未在 `SITE_URL` 中包含子路径 | 重新构建并设置完整路径，例如 `SITE_URL=https://primaryy.github.io/movement-lab-ai/` |
| 刷新动作详情页报 404 或跳回首页 | 服务器启用了错误的 SPA rewrite，或未开启目录默认 `index.html` | 改为 `try_files $uri $uri/ =404;` 并配置 `index index.html;` |
| 前端调用外部 AI 接口报 `CORS` / `Failed to fetch` | 目标大模型 API 不允许浏览器直接跨域调用 | 通过本文第 7 节的 Cloudflare Worker 或 Nginx 反向代理转发，或使用“复制 Prompt + 粘贴 JSON”模式 |
