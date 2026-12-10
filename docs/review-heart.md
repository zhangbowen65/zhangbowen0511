# review-heart.md — 首页「心动模式」代码审查

> 姓名：张博文 | 学号：24001010511 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
> 结论：**通过**（浏览器实测通过）

## 实现方式

| 环节 | 说明 |
|---|---|
| 入口 | 首页第二张竖卡加 `data-heart="1"`，点击拦截默认跳转并调用 `zbw511HeartPlay()` |
| 喜好来源 | `localStorage.zbw511_play_history`（每次 `pbPlay` 追加，最多 30 条） |
| 打分 | 同歌手 +（8 − 历史位次×0.2）、同名 +3、播放量/1e7 + 列表位次微调 |
| 选歌 | 排除当前播放歌曲后取前 4 名随机，避免每次点击同一首；无历史时等价于按热度推荐 |
| 播放 | `ZH.pbPlay` 写入全局播放态与历史，跳转 `player.html?id=<id>&heart=1`，播放页自动播放并提示 |

## 审查项

| # | 项 | 结果 |
|---|---|---|
| 1 | 点击后确实开始播放（非仅跳转） | 通过（播放页自动 setPlay(true)） |
| 2 | 偏好可积累（历史记录） | 通过（zbw511_play_history 实测写入） |
| 3 | 不重复当前歌曲 | 通过 |
| 4 | 接口失败回退 | 通过（getData 兜底 data/daily.json） |
| 5 | 命名规范 | 通过（zbw511HeartPlay / zbw511History 等） |
| 6 | 控制台无 error | 通过 |

## 实测

- 点击 → `player.html?id=36&heart=1`，显示《命运》- 家家，唱片旋转，toast 正常
- `zbw511_play_history` = `[{"id":36,"name":"命运","artist":"家家"}]`
- 控制台仅 log，无 error
