# 网站流量监控后端接口文档

## 1. 通用约定

前端默认使用 Mock 数据。后端完成后，在前端环境变量中配置 `VITE_API_BASE_URL`，例如：

```env
VITE_API_BASE_URL=http://localhost:8080
```

所有接口返回 JSON，时间字段建议使用本地时区 `YYYY-MM-DD HH:mm:ss` 或 ISO 8601 字符串。金额、百分比、时长等字段均返回数值，展示格式由前端处理。

### 通用查询参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `siteId` | string | 是 | 站点 ID，例如 `main-site` |
| `range` | string | 是 | `today`、`yesterday`、`last_7_days`、`last_30_days`、`custom` |
| `startTime` | string | 否 | 自定义开始时间，`range=custom` 时建议必填 |
| `endTime` | string | 否 | 自定义结束时间，`range=custom` 时建议必填 |

### 通用响应格式

```json
{
  "code": 0,
  "message": "ok",
  "data": {},
  "requestId": "req_20260624153000001"
}
```

错误响应建议保持同一结构：

```json
{
  "code": 40001,
  "message": "invalid range",
  "data": null,
  "requestId": "req_20260624153000002"
}
```

## 2. 核心指标

### `GET /api/dashboard/summary`

前端使用场景：顶部 6 个指标卡，包括 PV、UV、在线访客、跳出率、平均访问时长、转化数。

请求示例：

```http
GET /api/dashboard/summary?siteId=main-site&range=today
```

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "updatedAt": "2026-06-24 15:30:00",
    "metrics": [
      { "key": "pv", "label": "浏览量 PV", "value": 128420, "unit": "", "change": 12.6, "trend": "up" },
      { "key": "uv", "label": "访客 UV", "value": 28470, "unit": "", "change": 8.3, "trend": "up" },
      { "key": "online", "label": "在线访客", "value": 846, "unit": "", "change": 4.8, "trend": "up" },
      { "key": "bounce", "label": "跳出率", "value": 36.8, "unit": "%", "change": -3.1, "trend": "down" },
      { "key": "duration", "label": "平均访问时长", "value": 214, "unit": "秒", "change": 6.4, "trend": "up" },
      { "key": "conversion", "label": "转化数", "value": 936, "unit": "", "change": 15.9, "trend": "up" }
    ]
  },
  "requestId": "req_summary_001"
}
```

字段说明：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `updatedAt` | string | 数据更新时间 |
| `metrics[].key` | string | 指标唯一键 |
| `metrics[].value` | number | 指标值，`duration` 使用秒 |
| `metrics[].change` | number | 较昨日同期变化百分比 |
| `metrics[].trend` | string | `up` 或 `down` |

## 3. 访问趋势

### `GET /api/dashboard/trend`

前端使用场景：访问趋势折线图，展示 PV、UV、在线访客。

请求示例：

```http
GET /api/dashboard/trend?siteId=main-site&range=last_7_days
```

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "time": "06-18", "pv": 18420, "uv": 6420, "online": 520 },
    { "time": "06-19", "pv": 21380, "uv": 7210, "online": 584 }
  ],
  "requestId": "req_trend_001"
}
```

字段说明：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `time` | string | 横轴标签。今日/昨日建议返回小时，例如 `09:00`；多日范围建议返回日期，例如 `06-24` |
| `pv` | number | 浏览量 |
| `uv` | number | 访客数 |
| `online` | number | 在线访客数 |

## 4. 流量来源

### `GET /api/dashboard/sources`

前端使用场景：来源渠道横向柱状图。

请求示例：

```http
GET /api/dashboard/sources?siteId=main-site&range=today
```

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "name": "自然搜索", "visits": 46200, "percent": 36, "change": 9.8 },
    { "name": "直接访问", "visits": 31800, "percent": 25, "change": 3.4 }
  ],
  "requestId": "req_sources_001"
}
```

字段说明：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `name` | string | 来源名称 |
| `visits` | number | 访问量 |
| `percent` | number | 占比，0-100 |
| `change` | number | 较昨日同期变化百分比 |

## 5. 设备分布

### `GET /api/dashboard/devices`

前端使用场景：设备占比环形图。

请求示例：

```http
GET /api/dashboard/devices?siteId=main-site&range=today
```

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "name": "移动端", "value": 58 },
    { "name": "桌面端", "value": 34 },
    { "name": "平板", "value": 8 }
  ],
  "requestId": "req_devices_001"
}
```

## 6. 地域排行

### `GET /api/dashboard/regions`

前端使用场景：地域访问排行。

请求示例：

```http
GET /api/dashboard/regions?siteId=main-site&range=today
```

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    { "province": "广东", "visits": 22800, "percent": 19 },
    { "province": "上海", "visits": 17300, "percent": 15 }
  ],
  "requestId": "req_regions_001"
}
```

## 7. 热门页面

### `GET /api/dashboard/pages`

前端使用场景：热门页面表格。

请求示例：

```http
GET /api/dashboard/pages?siteId=main-site&range=today
```

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "path": "/pricing",
      "title": "价格方案",
      "pv": 23140,
      "uv": 8120,
      "avgDuration": "04:18",
      "bounceRate": 22.4
    }
  ],
  "requestId": "req_pages_001"
}
```

字段说明：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `path` | string | 页面路径 |
| `title` | string | 页面标题 |
| `pv` | number | 浏览量 |
| `uv` | number | 访客数 |
| `avgDuration` | string | 平均停留时长，建议 `mm:ss` |
| `bounceRate` | number | 跳出率，0-100 |

## 8. 实时访客事件

### `GET /api/realtime/visitors`

前端使用场景：实时访客事件表格。前端默认每 15 秒轮询一次。

请求示例：

```http
GET /api/realtime/visitors?siteId=main-site&range=today
```

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": "visitor-001",
      "time": "15:29:48",
      "city": "上海",
      "source": "自然搜索",
      "device": "iPhone",
      "page": "/pricing",
      "action": "提交试用申请"
    }
  ],
  "requestId": "req_visitors_001"
}
```

## 9. 异常告警

### `GET /api/alerts`

前端使用场景：异常告警列表。

请求示例：

```http
GET /api/alerts?siteId=main-site&range=today
```

响应示例：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "id": "alert-1",
      "level": "critical",
      "title": "结算页错误率升高",
      "description": "近 10 分钟 /checkout 接口失败率超过 3%",
      "time": "15:24",
      "status": "open"
    }
  ],
  "requestId": "req_alerts_001"
}
```

字段说明：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `level` | string | `info`、`warning`、`critical` |
| `status` | string | `open`、`acknowledged` |

## 10. 前端接入要求

- 后端启用 CORS，允许前端开发地址访问。
- 所有数值接口允许返回空数组，前端会显示空图表或空表格。
- 接口失败时建议返回明确 `message`，前端会展示错误提示。
- 实时接口不需要 WebSocket，按 REST 轮询实现即可。
