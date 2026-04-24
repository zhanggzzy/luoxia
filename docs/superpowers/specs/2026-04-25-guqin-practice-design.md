# 古琴练习 Web 应用设计文档（MVP）

- 日期：2026-04-25
- 版本：v1
- 技术栈：PWA Web + FastAPI + SQLite
- 目标用户：手机端古琴练习者

## 1. 目标与范围

### 1.1 目标
构建一个低干扰、可在手机端使用的古琴练习记录应用。用户以最少操作完成练习计时、曲目识别、会话总结与长期统计。

### 1.2 MVP 范围
- 手机号验证码登录
- 极简练习首页（主按钮：开始练习）
- 练习中计时（暂停/结束）
- 实时识别 + 结束即展示（最终校正上限 2 秒）
- 会话总结（曲目与次数可编辑）
- 手动补录（起止时间 + 曲目 + 次数）
- 统计页（练琴日历、曲目统计、练琴会话统计）
- 会话记录回看：可打开某次会话，查看结束时统计视图并继续编辑

### 1.3 暂不纳入
- 社交、排行、社区
- 开放曲库识别（只做预置曲库）
- 微信小程序端（后续阶段接入）

## 2. 交互设计（极简优先）

### 2.1 首页（登录后）
- 页面中心仅突出 `开始练习` 大按钮
- 下方弱化入口：`补录`、`统计`
- 其他信息弱化，避免干扰练琴

### 2.2 练习中
- 点击开始后，主按钮下移并拆分为：`暂停`、`结束`
- 页面中部显示高对比计时器
- 默认不展示复杂列表或多余控件

### 2.3 结束后会话总结
- 顶部：本次练习总时长
- 中部：识别曲目及次数汇总（可编辑）
- 下部：分段明细（从 xx:xx 到 xx:xx 的某曲第 x 遍）
- 保存后写回会话数据

### 2.4 补录页
- 输入起止时间
- 添加曲目并填写次数
- 提交后生成补录会话

### 2.5 统计页
- 练琴日历
- 曲目统计（每首曲目的时长、次数）
- 练琴会话统计列表（按时间倒序）
- 点击某次会话可进入“会话详情/复盘页”
  - 展示该次练琴结束后的统计视图
  - 支持编辑曲目与次数
  - 若该次存在识别延迟或网络异常，显示状态并提示用户校准

## 3. 核心业务模型

### 3.1 会话与分段
- 一次完整练习为 `practice_session`
- 会话内每段曲目练习为 `practice_segment`
- 同一曲目可出现多个分段（保留过程）
- 同时生成会话汇总（合并展示）

### 3.2 同曲多段规则
当同一会话中同曲出现多段（例如先 2 遍后 1 遍）：
- 明细层：保留每段时间区间与“第几遍”
- 汇总层：自动合并为总次数（例如共 3 遍）
- 前端默认展示汇总，支持展开明细

### 3.3 识别策略
- 练习中后台实时识别（滑动窗口）
- 结束时立即展示当前汇总（保障“点结束就看到结果”）
- 同步触发最终校正，最长 2 秒
- 校正后如结果变化，轻量刷新并提示“已优化识别结果”

## 4. 数据库设计（SQLite）

### 4.1 user
- id
- phone
- created_at
- updated_at

### 4.2 practice_session
- id
- user_id
- start_time
- end_time
- total_seconds
- status (`active`/`paused`/`finished`)
- source (`live`/`manual`)
- recognition_state (`ok`/`pending_calibration`/`network_issue`)
- created_at
- updated_at

### 4.3 practice_segment
- id
- session_id
- song_id
- start_time
- end_time
- seconds
- round_index
- source (`realtime`/`manual`/`final_adjust`)
- created_at
- updated_at

### 4.4 session_song_summary
- id
- session_id
- song_id
- total_rounds
- total_seconds
- confidence
- editable_flag
- created_at
- updated_at

### 4.5 recognition_event
- id
- session_id
- segment_start_time
- segment_end_time
- candidate_song_id
- score
- chosen
- created_at

### 4.6 song / song_reference_audio
`song`
- id
- title
- alias
- created_at

`song_reference_audio`
- id
- song_id
- audio_path
- fingerprint_blob
- created_at

## 5. API 设计（MVP）

### 5.1 认证
- `POST /auth/sms/send`
- `POST /auth/sms/login`

### 5.2 会话
- `POST /sessions/start`
- `POST /sessions/{id}/pause`
- `POST /sessions/{id}/resume`
- `POST /sessions/{id}/stop`
- `GET /sessions/{id}/summary`
- `PATCH /sessions/{id}/summary`
- `GET /sessions`（会话列表，用于统计页会话统计）
- `GET /sessions/{id}`（会话详情/复盘）

### 5.3 补录
- `POST /sessions/manual`

### 5.4 统计
- `GET /stats/calendar`
- `GET /stats/songs`
- `GET /stats/sessions`

## 6. 异常与校准机制

### 6.1 识别延迟
- 若结束后 2 秒内未完成最终校正：
  - 先展示实时结果
  - 会话标记 `recognition_state = pending_calibration`
  - 在会话详情与统计会话列表中提示“待校准”

### 6.2 网络异常
- 本地暂存会话草稿，后台重试
- 重试失败时会话标记 `recognition_state = network_issue`
- 在统计会话列表与详情页展示“网络异常，请校准”

### 6.3 用户校准入口
- 在会话详情页提供“校准并保存”
- 用户可编辑曲目、次数、分段归属
- 保存后清除异常标记并重算汇总

## 7. 测试与验收

### 7.1 功能验收
- 手机号登录成功与异常分支正确
- 开始/暂停/结束计时准确（误差 <= 1 秒）
- 结束即显示总结，最终校正 <= 2 秒
- 会话支持多曲多遍，分段与汇总一致
- 总结页编辑后数据正确回写
- 补录可提交并进入统计
- 统计页包含日历、曲目、会话统计
- 可点击会话复盘并编辑
- 异常状态（识别延迟/网络问题）可见且可校准

### 7.2 非功能验收
- 手机端首屏可交互时间 < 2 秒
- 非识别类接口 P95 < 300ms

## 8. 第二阶段（预留）
- 接入微信小程序前端
- 扩展曲库与更高精度识别
- 账号体系与风控增强

## 9. 实施建议
先落地“极简主流程 + 会话可复盘可校准”，以保证练琴场景不受打扰；识别能力可在相同数据结构上逐步升级，无需推翻架构。
