<!-- 姓名：张博文 | 学号：24001010511 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash -->

# 校园菜鸟驿站对话 API 逻辑

## 对话流程

1. 前端提交当前学生问题，接口同时兼容单条 `message` 和多轮 `messages`。
2. 服务端清理文本并按固定 FAQ 关键词匹配意图，优先处理节假日、营业位置、取件查询、包裹异常、代取、保存、禁止物品、寄件和投诉等场景。
3. 命中规则后返回简短口语化回复、意图编号和是否需要人工处理。
4. 没有命中时不编造答案，引导学生到人工窗口或菜鸟 APP 联系官方客服。
5. 丢件、显示签收未收到等问题先安抚，再给出核查步骤。

## POST `/api/logistics/chat`

### 请求参数

单条消息：

```json
{
  "message": "取件码在哪里看？"
}
```

多轮消息也可以直接传入：

```json
{
  "messages": [
    { "role": "user", "content": "我的快递显示签收了" },
    { "role": "assistant", "content": "先别着急，请到人工窗口查件。" },
    { "role": "user", "content": "我现在该怎么办？" }
  ]
}
```

### 成功响应

```json
{
  "code": 0,
  "msg": "回复成功",
  "data": {
    "reply": "我这边不能直接查询你的单号。包裹到站后，可以在菜鸟 APP 或短信里查看取件码；也可以用手机号后四位到人工窗口咨询。还有其他驿站相关问题吗？",
    "intent": "zbw_arrival_code",
    "matched": true,
    "needsHuman": false,
    "faqId": "zbw_arrival_code",
    "quickReplies": ["取件码在哪里看？", "包裹能存几天？", "怎么寄件？"]
  }
}
```

### 异常响应

```json
{
  "code": 1,
  "msg": "咨询内容不能为空",
  "data": null
}
```

### 前端接入示例

```javascript
fetch('/api/logistics/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: '包裹显示签收但我没收到' })
})
  .then(function (zbw_response) { return zbw_response.json(); })
  .then(function (zbw_result) {
    console.log('[校园驿站接口响应]', zbw_result);
    if (zbw_result.code === 0) {
      console.log(zbw_result.data.reply);
    }
  })
  .catch(function (zbw_error) {
    console.error('[校园驿站接口错误]', zbw_error);
  });
```
