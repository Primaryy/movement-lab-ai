# AI 健身计划接入规范（Movement Lab）

本项目的计划引擎位于 `web/src/planEngine.js`，已为外部大模型或后端服务预留标准输入/输出结构。

## 1. 用户档案输入 (`UserProfile`)

```json
{
  "heightCm": 170,
  "weightKg": 66,
  "shoulderCm": 51,
  "goal": "hypertrophy",
  "daysPerWeek": 3,
  "level": "intermediate",
  "equipmentAccess": "full_gym",
  "focusArea": "upper_chest_delt"
}
```

- `goal`: `"hypertrophy"` | `"fat_loss"` | `"strength"`
- `daysPerWeek`: `3` | `4` | `5`
- `level`: `"beginner"` | `"intermediate"` | `"advanced"`
- `equipmentAccess`: `"full_gym"` | `"dumbbells_only"` | `"bodyweight"`
- `focusArea`: `"upper_chest_delt"` | `"balanced"` | `"back_width"` | `"arms"` | `"legs"`

## 2. AI 输出计划 JSON 契约 (`GeneratedPlan`)

前端 `parseAndValidateAIPlan(rawJsonText, profile)` 会自动解析并校验所有 `exId` 是否在 62 个 3D 模型内：

```json
{
  "title": "3日推拉腿个人增肌计划",
  "summary": "针对 170cm / 66kg / 肩宽 51cm 的整体训练策略说明",
  "days": [
    {
      "id": "push",
      "label": "Day 1：推日（胸 + 肩 + 三头）",
      "meta": "6 个动作 · 20 组",
      "items": [
        {
          "title": "上斜推胸（优先上胸）",
          "sets": "4组 × 8–10次",
          "rest": "休 2–3 分钟",
          "cue": "30° 上斜，大臂内收 45°~60°",
          "options": [
            { "role": "主选", "name": "上斜哑铃卧推", "exId": "incline-dumbbell-press", "note": "3D模型" },
            { "role": "平替1", "name": "坐姿器械推胸", "exId": "machine-chest-press", "note": "3D模型" }
          ]
        }
      ]
    }
  ]
}
```

## 3. 接入方式

1. **直接前端调用 OpenAI 兼容接口**：在页面「01 · AI 定制中心」展开外部 AI 面板，填入任意兼容 `/v1/chat/completions` 的代理或服务端地址。
2. **推荐生产架构**：部署轻量后端（如 Cloudflare Workers / FastAPI / Next.js Route），由服务端保管 API Key，调用大模型并传入 `buildAIPrompt(profile)` 的 62 个 3D 动作字典，返回 JSON 给前端渲染。
