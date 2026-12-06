# 数据库记录

> 规则：每次建表、改表或插入数据后，按执行顺序追加 SQL 语句，禁止覆盖已有内容。
> 仅凭本文件即可在新机器上完整重建数据库。

---

## 2026-11-19 创建科技新闻数据库与新闻表

### 1. 建库

```sql
CREATE DATABASE IF NOT EXISTS zbw_homework DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE zbw_homework;
```

### 2. 建表 zbw_news（科技新闻表）

```sql
CREATE TABLE IF NOT EXISTS zbw_news (
  zbw_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻ID',
  zbw_title VARCHAR(200) NOT NULL COMMENT '标题',
  zbw_summary VARCHAR(500) NOT NULL COMMENT '摘要',
  zbw_content TEXT NOT NULL COMMENT '正文',
  zbw_author VARCHAR(50) NOT NULL COMMENT '作者',
  zbw_category VARCHAR(50) NOT NULL COMMENT '分类',
  zbw_source_url VARCHAR(300) NOT NULL DEFAULT '' COMMENT '来源链接',
  zbw_publish_time DATETIME NOT NULL COMMENT '发布时间',
  zbw_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  zbw_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (zbw_id),
  KEY zbw_idx_publish_time (zbw_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科技新闻表';
```

### 3. 插入测试数据（10 条）

```sql
INSERT INTO zbw_news
(zbw_title, zbw_summary, zbw_content, zbw_author, zbw_category, zbw_source_url, zbw_publish_time, zbw_views)
VALUES
('嫦娥六号完成世界首次月球背面采样返回',
 '嫦娥六号返回器携带月球背面样品安全着陆，实现人类首次月球背面采样返回。',
 '2024 年 6 月 25 日，嫦娥六号返回器携带约 1935 克月球背面样品在内蒙古四子王旗预定区域安全着陆，标志着人类首次月球背面采样返回任务取得圆满成功。此次任务突破了月背智能快速采样、月背起飞上升、月球轨道无人交会对接等关键技术。',
 '张博文', '航天', 'https://www.cnsa.gov.cn/', '2024-06-25 14:07:00', 8621),
('C919 国产大飞机开启规模化商业运营',
 '国产干线客机 C919 交付多家航司，航线覆盖持续扩大，进入规模化运营阶段。',
 '随着 C919 持续交付并投入商业航线，国产大飞机从首航验证走向规模化商业运营。C919 为我国首次按照国际通行适航标准自行研制、具有自主知识产权的喷气式干线客机，其运营数据为后续机型的改进与市场拓展提供了重要参考。',
 '张博文', '航空', 'https://www.comac.cc/', '2024-09-01 09:30:00', 6432),
('国产大型邮轮爱达·魔都号迎商业首航一周年',
 '首艘国产大型邮轮爱达·魔都号运营满一年，累计服务旅客数量持续增长。',
 '爱达·魔都号是我国首艘自主建造的大型邮轮，2024 年 1 月 1 日开启商业首航。它的交付运营标志着我国成为具备大型邮轮建造能力的国家之一，也带动了邮轮设计、供应链与运营服务体系的整体升级。',
 '张博文', '船舶', 'https://www.cssc.net.cn/', '2025-01-01 10:00:00', 5127),
('中国天眼 FAST 发现脉冲星数量突破 1000 颗',
 'FAST 发现的脉冲星数量突破 1000 颗，持续产出高水平天文观测成果。',
 '作为世界最大单口径射电望远镜，中国天眼 FAST 自正式开放运行以来持续高效产出科学成果，发现脉冲星数量突破 1000 颗，超过同期国际其他望远镜发现数量总和，为脉冲星计时、引力波探测等领域研究提供了重要支撑。',
 '张博文', '天文', 'https://fast.bao.ac.cn/', '2024-11-26 16:20:00', 4789),
('神舟十九号乘组在轨开展多项空间科学实验',
 '神舟十九号航天员乘组在空间站持续开展科学实验与技术试验。',
 '神舟十九号载人飞船成功发射并与空间站组合体完成自主快速交会对接，乘组在轨期间开展了空间生命科学、微重力物理、航天医学等多领域实验，同时完成了多次出舱活动与设备维护任务。',
 '张博文', '航天', 'https://www.cmse.gov.cn/', '2024-12-15 11:45:00', 3956),
('深圳—中山通道正式通车',
 '深中通道建成通车，粤港澳大湾区跨江通道体系进一步完善。',
 '深中通道集桥、岛、隧、水下互通于一体，是世界级跨海集群工程。通车后深圳至中山的车程大幅缩短，对促进珠江口东西两岸要素流动、推动粤港澳大湾区一体化发展具有重要意义。',
 '张博文', '基建', 'https://www.mot.gov.cn/', '2024-06-30 15:00:00', 7215),
('5G-A 网络规模商用提速',
 '5G-Advanced 在全国多地规模部署，为低空经济、车联网等场景提供支撑。',
 '随着 5G-A 网络规模商用推进，通感一体、无源物联、确定性网络等新能力逐步落地，为无人机监管、智能交通、工业互联网等场景提供了更强的连接与感知基础，运营商与设备厂商加速推进相关试点。',
 '张博文', '通信', 'https://www.miit.gov.cn/', '2025-02-20 09:15:00', 2841),
('国产开源大模型推动推理成本持续下降',
 '多家国内团队开源大模型，模型推理部署成本进一步下探，生态应用加速落地。',
 '国产开源大模型在参数效率、推理优化与工具调用能力上持续迭代，配合量化、蒸馏与推理框架优化，显著降低了企业私有化部署门槛，推动大模型在教育、办公、制造等行业的应用落地。',
 '张博文', '人工智能', 'https://www.caict.ac.cn/', '2025-03-10 13:40:00', 9302),
('量子计算原型机“九章三号”再刷新世界纪录',
 '我国科学家研制成功“九章三号”量子计算原型机，求解特定问题速度大幅提升。',
 '“九章三号”在光量子计算路线上进一步提升了光子操纵能力与计算复杂度，在求解高斯玻色取样问题上展现出超越经典超级计算机的算力优势，为量子计算优越性研究提供了新的实验进展。',
 '张博文', '量子', 'https://www.cas.cn/', '2023-10-11 08:00:00', 3567),
('低空经济加速落地：多地开通无人机物流航线',
 '多地开通无人机配送航线，低空经济在物流、巡检、文旅等场景加速落地。',
 '随着空域管理改革与 5G-A 通感网络建设推进，低空经济在无人机物流、电力巡检、应急救援、低空文旅等场景加快应用，多地出台专项政策支持低空基础设施建设与产业链培育。',
 '张博文', '低空经济', 'https://www.gov.cn/', '2025-04-08 10:30:00', 4123);
```

### 4. 执行结果

- 数据库：`zbw_homework`
- 数据表：`zbw_news`
- 测试数据：10 条
- 执行时间：2026-11-19

---

## 2026-11-19 创建图文列表表 zbw_gallery

### 1. 建表

```sql
USE zbw_homework;

CREATE TABLE IF NOT EXISTS zbw_gallery (
  zbw_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图文ID',
  zbw_title VARCHAR(200) NOT NULL COMMENT '标题',
  zbw_description VARCHAR(500) NOT NULL COMMENT '描述',
  zbw_image_url VARCHAR(500) NOT NULL COMMENT '图片地址',
  zbw_category VARCHAR(50) NOT NULL COMMENT '分类',
  zbw_author VARCHAR(50) NOT NULL COMMENT '作者',
  zbw_publish_time DATETIME NOT NULL COMMENT '发布时间',
  zbw_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (zbw_id),
  KEY zbw_idx_publish_time (zbw_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='图文列表表';
```

### 2. 插入测试数据（8 条）

```sql
INSERT INTO zbw_gallery
(zbw_title, zbw_description, zbw_image_url, zbw_category, zbw_author, zbw_publish_time)
VALUES
('中国空间站：中国人的太空家园',
 '天和核心舱、问天与梦天实验舱组成 T 字构型，长期在轨开展空间科学与应用实验。',
 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20space%20station%20orbiting%20earth%20with%20solar%20panels%20realistic%20photo&image_size=landscape_4_3',
 '航天', '张博文', '2026-11-19 10:00:00'),
('复兴号动车组：350 公里时速的中国名片',
 '复兴号系列动车组实现时速 350 公里商业运营，覆盖全国主要高铁干线。',
 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=China%20high%20speed%20train%20running%20through%20green%20countryside%20realistic%20photo&image_size=landscape_4_3',
 '轨道交通', '张博文', '2026-11-18 15:30:00'),
('C919 大飞机：国产干线客机翱翔蓝天',
 'C919 是我国自主研制的大型喷气式干线客机，已投入商业航线运营。',
 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=white%20passenger%20jet%20aircraft%20flying%20above%20clouds%20realistic%20photo&image_size=landscape_4_3',
 '航空', '张博文', '2026-11-17 09:20:00'),
('中国天眼 FAST：聆听宇宙的心跳',
 '500 米口径球面射电望远镜，是世界最大单口径、最灵敏的射电望远镜。',
 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=giant%20radio%20telescope%20dish%20in%20mountain%20valley%20sunset%20realistic%20photo&image_size=landscape_4_3',
 '天文', '张博文', '2026-11-16 08:45:00'),
('奋斗者号：万米深潜的中国力量',
 '全海深载人潜水器奋斗者号成功坐底马里亚纳海沟 10909 米，创造中国载人深潜新纪录。',
 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=deep%20sea%20submersible%20exploring%20dark%20ocean%20floor%20with%20lights%20realistic&image_size=landscape_4_3',
 '深海', '张博文', '2026-11-15 16:10:00'),
('爱达·魔都号：首艘国产大型邮轮',
 '首艘国产大型邮轮 2024 年 1 月商业首航，标志我国具备大型邮轮建造能力。',
 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=large%20modern%20cruise%20ship%20at%20sea%20under%20blue%20sky%20realistic%20photo&image_size=landscape_4_3',
 '船舶', '张博文', '2026-11-14 11:25:00'),
('九章三号：光量子计算的里程碑',
 '我国科学家研制成功九章三号量子计算原型机，在特定问题上展现超越经典计算机的算力。',
 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=quantum%20computing%20laboratory%20with%20laser%20optical%20table%20realistic%20photo&image_size=landscape_4_3',
 '量子科技', '张博文', '2026-11-13 14:00:00'),
('低空经济：无人机配送走进城市',
 '无人机物流航线在多地开通，低空经济在物流、巡检、文旅等场景加速落地。',
 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=delivery%20drone%20flying%20over%20modern%20city%20skyline%20realistic%20photo&image_size=landscape_4_3',
 '低空经济', '张博文', '2026-11-12 17:40:00');
```

### 3. 执行结果

- 数据表：`zbw_gallery`
- 测试数据：8 条
- 执行时间：2026-11-19

---

## 2026-11-23 创建知识库（RAG）数据表

### 1. 建表 zbw_kb_file（知识库文件表）

```sql
USE zbw_homework;

CREATE TABLE IF NOT EXISTS zbw_kb_file (
  zbw_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '知识库文件ID',
  zbw_name VARCHAR(255) NOT NULL COMMENT '文件名',
  zbw_ext VARCHAR(10) NOT NULL COMMENT '扩展名',
  zbw_size INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '文件大小(字节)',
  zbw_chunk_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '分块数量',
  zbw_char_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '字符数',
  zbw_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (zbw_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库文件表';
```

### 2. 建表 zbw_kb_chunk（知识库文本块表）

```sql
CREATE TABLE IF NOT EXISTS zbw_kb_chunk (
  zbw_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分块ID',
  zbw_file_id INT UNSIGNED NOT NULL COMMENT '所属文件ID',
  zbw_chunk_index INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '块序号',
  zbw_content TEXT NOT NULL COMMENT '块内容',
  PRIMARY KEY (zbw_id),
  KEY zbw_idx_file (zbw_file_id),
  CONSTRAINT zbw_fk_chunk_file FOREIGN KEY (zbw_file_id) REFERENCES zbw_kb_file (zbw_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='知识库文本块表';
```

### 3. 初始知识库数据（2 个示例文件）

示例文件随代码存放在 `backend/knowledge/` 目录，服务首次启动且 `zbw_kb_file` 为空时自动解析入库：

| 文件名 | 内容主题 | 字符数 | 分块数 |
| --- | --- | --- | --- |
| `zbw_kb_aftersale.txt` | 退换货与售后政策（七天无理由、质量问题换货、退款时效、运费承担、保修、发票） | 958 | 2 |
| `zbw_kb_logistics.txt` | 物流与支付常见问题（配送时效、快递、运费、支付方式、优惠券、改地址） | 838 | 2 |

自动导入等价 SQL（内容取自上述文件，按 500 字/块切分后写入）：

```sql
INSERT INTO zbw_kb_file (zbw_name, zbw_ext, zbw_size, zbw_chunk_count, zbw_char_count)
VALUES
('zbw_kb_aftersale.txt', '.txt', 2520, 2, 958),
('zbw_kb_logistics.txt', '.txt', 2130, 2, 838);
```

> 文本块（`zbw_kb_chunk`）由服务端在导入或上传时自动切分写入，无需手工执行；重建时只要保证 `backend/knowledge/` 下两个 txt 文件存在，启动服务即可自动完成。

### 4. 执行结果

- 数据表：`zbw_kb_file`、`zbw_kb_chunk`（外键级联删除）
- 示例知识库：2 个文件、4 个文本块
- 执行时间：2026-11-23

## 2026-12-03 项目改为「AI 旅行规划师」：新建行程表 zbw_trip_plan，插入 8 条测试数据，知识库翻新为旅行攻略库

### 1. 建表 zbw_trip_plan（AI 旅行行程规划记录表）

```sql
CREATE TABLE `zbw_trip_plan` (
  `zbw_id` int NOT NULL AUTO_INCREMENT COMMENT '行程ID',
  `zbw_destination` varchar(100) NOT NULL COMMENT '目的地',
  `zbw_days` int NOT NULL COMMENT '旅行天数',
  `zbw_budget` varchar(50) NOT NULL DEFAULT '' COMMENT '预算档位',
  `zbw_companion` varchar(50) NOT NULL DEFAULT '' COMMENT '同行人',
  `zbw_preference` varchar(255) NOT NULL DEFAULT '' COMMENT '兴趣偏好',
  `zbw_summary` varchar(500) NOT NULL DEFAULT '' COMMENT '行程亮点摘要',
  `zbw_plan_json` json NOT NULL COMMENT '完整行程JSON（大模型结构化输出）',
  `zbw_model` varchar(100) NOT NULL DEFAULT '' COMMENT '生成所用模型',
  `zbw_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`zbw_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='AI旅行行程规划记录';
```

### 2. 插入测试数据（8 条真实业务意义的行程）

```sql
INSERT INTO zbw_trip_plan (zbw_destination, zbw_days, zbw_budget, zbw_companion, zbw_preference, zbw_summary, zbw_plan_json, zbw_model) VALUES ('成都', 3, '人均1000-3000', '家庭', '美食,历史文化', '三天吃遍成都：熊猫基地看滚滚，宽窄巷子品老成都，都江堰拜水问道。', '{"tips": ["熊猫基地一定赶8点前入园", "博物馆类景点提前在公众号预约", "成都地铁支持扫码乘车"], "daily": [{"day": 1, "meals": "火锅、钟水饺、蛋烘糕", "spots": [{"desc": "早入园看熊猫最活跃时段", "name": "大熊猫繁育研究基地", "time": "08:00"}, {"desc": "老成都院落文化街区", "name": "宽窄巷子", "time": "14:00"}, {"desc": "本地人聚集的美食街", "name": "奎星楼街", "time": "18:00"}], "title": "市区经典", "estCost": "约500元", "transport": "地铁3号线+景区摆渡车"}, {"day": 2, "meals": "青城山老腊肉、白果炖鸡", "spots": [{"desc": "两千年水利奇观，鱼嘴分水堤", "name": "都江堰景区", "time": "09:00"}, {"desc": "道教名山，步行的幽静山道", "name": "青城前山", "time": "14:00"}], "title": "都江堰青城山", "estCost": "约450元", "transport": "犀浦高铁往返+景区观光车"}, {"day": 3, "meals": "串串香、龙抄手", "spots": [{"desc": "三国圣地，红墙竹影出片", "name": "武侯祠", "time": "09:00"}, {"desc": "紧邻武侯祠的古街午餐", "name": "锦里", "time": "11:30"}, {"desc": "购物+IFS爬墙熊猫打卡", "name": "春熙路", "time": "15:00"}], "title": "人文与购物", "estCost": "约400元", "transport": "地铁全程"}], "summary": "三天吃遍成都：熊猫基地看滚滚，宽窄巷子品老成都，都江堰拜水问道。", "totalCost": "人均约2200元", "destination": "成都"}', '测试数据');
INSERT INTO zbw_trip_plan (zbw_destination, zbw_days, zbw_budget, zbw_companion, zbw_preference, zbw_summary, zbw_plan_json, zbw_model) VALUES ('西安', 3, '人均1000-3000', '朋友', '历史文化,美食', '穿越十三朝：城墙骑行、兵马俑寻秦、不夜城梦回大唐。', '{"tips": ["陕历博约不上可去陕西历史博物馆秦汉馆", "兵马俑讲解很值", "不夜城演出时刻表提前查"], "daily": [{"day": 1, "meals": "羊肉泡馍、贾三灌汤包", "spots": [{"desc": "南门上墙骑行一圈约100分钟", "name": "西安城墙", "time": "09:00"}, {"desc": "城市地标，可登楼", "name": "钟鼓楼广场", "time": "14:00"}, {"desc": "泡馍烤肉一条街", "name": "回民街", "time": "18:00"}], "title": "明城初见", "estCost": "约400元", "transport": "地铁2号线"}, {"day": 2, "meals": "临潼火晶柿子饼、地方菜", "spots": [{"desc": "一号坑最震撼，请讲解体验更佳", "name": "秦始皇兵马俑博物馆", "time": "08:30"}, {"desc": "骊山脚下唐代温泉遗址", "name": "华清宫", "time": "14:30"}], "title": "秦风东线", "estCost": "约500元", "transport": "地铁9号线转游5路公交"}, {"day": 3, "meals": "biangbiang面、凉皮", "spots": [{"desc": "免费需提前5天预约，周一闭馆", "name": "陕西历史博物馆", "time": "09:00"}, {"desc": "玄奘译经地", "name": "大雁塔", "time": "15:00"}, {"desc": "夜游灯光街演艺密集", "name": "大唐不夜城", "time": "19:00"}], "title": "博物馆与夜景", "estCost": "约350元", "transport": "地铁3/4号线"}], "summary": "穿越十三朝：城墙骑行、兵马俑寻秦、不夜城梦回大唐。", "totalCost": "人均约1800元", "destination": "西安"}', '测试数据');
INSERT INTO zbw_trip_plan (zbw_destination, zbw_days, zbw_budget, zbw_companion, zbw_preference, zbw_summary, zbw_plan_json, zbw_model) VALUES ('大理', 4, '人均3000-6000', '情侣', '自然风光,网红打卡', '洱海四日慢生活：环湖骑行、古镇漫步、苍山看云。', '{"tips": ["紫外线极强备好防晒", "电动车环湖注意电量约120公里", "旺季民宿提前两周订"], "daily": [{"day": 1, "meals": "白族酸辣鱼、乳扇", "spots": [{"desc": "人民路、洋人街闲逛", "name": "大理古城", "time": "12:00"}, {"desc": "半山观洱海全景", "name": "苍山感通索道", "time": "17:00"}], "title": "古城安顿", "estCost": "约700元", "transport": "机场大巴进城"}, {"day": 2, "meals": "喜洲粑粑、双廊海景餐厅", "spots": [{"desc": "稻田+白族院落，严家大院", "name": "喜洲古镇", "time": "09:00"}, {"desc": "伸入洱海的半岛湿地", "name": "海舌公园", "time": "14:00"}, {"desc": "海景民宿聚集地看日落", "name": "双廊古镇", "time": "17:00"}], "title": "洱海环湖北线", "estCost": "约600元", "transport": "租电动车顺时针环湖"}, {"day": 3, "meals": "白族土八碗", "spots": [{"desc": "临海栈道小众出片", "name": "挖色镇", "time": "10:00"}, {"desc": "湖心小岛与海鸥", "name": "小普陀", "time": "14:00"}, {"desc": "地中海风格建筑群打卡", "name": "理想邦", "time": "18:00"}], "title": "洱海东岸", "estCost": "约600元", "transport": "电动车/包车"}, {"day": 4, "meals": "饵丝、野生菌火锅（季节性）", "spots": [{"desc": "大理地标佛塔倒影公园", "name": "崇圣寺三塔", "time": "10:00"}, {"desc": "看洱海最后一眼", "name": "才村码头", "time": "15:00"}], "title": "慢时光收尾", "estCost": "约500元", "transport": "公交+打车"}], "summary": "洱海四日慢生活：环湖骑行、古镇漫步、苍山看云。", "totalCost": "人均约3500元", "destination": "大理"}', '测试数据');
INSERT INTO zbw_trip_plan (zbw_destination, zbw_days, zbw_budget, zbw_companion, zbw_preference, zbw_summary, zbw_plan_json, zbw_model) VALUES ('重庆', 2, '人均1000以下', '朋友', '美食,网红打卡', '魔幻山城48小时：轻轨穿楼、洪崖洞夜景、老火锅过瘾。', '{"tips": ["导航在山城易失灵多用轨道交通", "洪崖洞人流大注意随身物品", "买火锅微辣起步"], "daily": [{"day": 1, "meals": "重庆小面、九宫格火锅", "spots": [{"desc": "观景平台看2号线穿楼", "name": "李子坝轻轨穿楼", "time": "10:00"}, {"desc": "商圈核心，八一好吃街小吃", "name": "解放碑", "time": "14:00"}, {"desc": "亮灯后千与千寻同款夜景", "name": "洪崖洞", "time": "19:00"}], "title": "母城渝中", "estCost": "约350元", "transport": "轨道交通2号线"}, {"day": 2, "meals": "酸辣粉、江湖菜", "spots": [{"desc": "嘉陵江边老码头古镇", "name": "磁器口古镇", "time": "09:30"}, {"desc": "跨江空中巴士", "name": "长江索道", "time": "15:00"}, {"desc": "俯瞰渝中半岛夜景", "name": "南山一棵树", "time": "18:30"}], "title": "两岸夜色", "estCost": "约300元", "transport": "轨道1号线+索道+打车"}], "summary": "魔幻山城48小时：轻轨穿楼、洪崖洞夜景、老火锅过瘾。", "totalCost": "人均约800元", "destination": "重庆"}', '测试数据');
INSERT INTO zbw_trip_plan (zbw_destination, zbw_days, zbw_budget, zbw_companion, zbw_preference, zbw_summary, zbw_plan_json, zbw_model) VALUES ('杭州', 2, '人均1000-3000', '独行', '自然风光,历史文化', '西湖两日：晨雾断桥、茶山漫步、运河夜游。', '{"tips": ["西湖景区周末单双号限行", "灵隐寺飞来峰门票分开买", "春天茶山景色最佳"], "daily": [{"day": 1, "meals": "西湖醋鱼、片儿川", "spots": [{"desc": "清晨人少光线好", "name": "断桥残雪-白堤", "time": "08:00"}, {"desc": "五代造像与古刹", "name": "灵隐寺·飞来峰", "time": "11:00"}, {"desc": "南宋御街历史街区", "name": "河坊街", "time": "16:00"}], "title": "西湖全景", "estCost": "约500元", "transport": "公交+步行"}, {"day": 2, "meals": "龙井虾仁、知味观点心", "spots": [{"desc": "茶山徒步溪涧步道", "name": "龙井村·九溪十八涧", "time": "09:00"}, {"desc": "夜游运河灯光秀", "name": "京杭大运河·拱宸桥", "time": "15:00"}], "title": "茶乡与运河", "estCost": "约450元", "transport": "公交+地铁+游船"}], "summary": "西湖两日：晨雾断桥、茶山漫步、运河夜游。", "totalCost": "人均约1500元", "destination": "杭州"}', '测试数据');
INSERT INTO zbw_trip_plan (zbw_destination, zbw_days, zbw_budget, zbw_companion, zbw_preference, zbw_summary, zbw_plan_json, zbw_model) VALUES ('厦门', 3, '人均1000-3000', '情侣', '自然风光,美食', '海滨三日：鼓浪屿老别墅、环岛路海风、八市烟火。', '{"tips": ["鼓浪屿船票旺季提前3-5天", "厦大预约通过U厦大公众号", "台风季关注轮渡停航通知"], "daily": [{"day": 1, "meals": "沙茶面、海蛎煎", "spots": [{"desc": "全岛最高点俯瞰", "name": "日光岩", "time": "09:00"}, {"desc": "面海园林", "name": "菽庄花园·钢琴博物馆", "time": "11:00"}, {"desc": "岛上市集吃小吃", "name": "龙头路", "time": "16:00"}], "title": "鼓浪屿一日", "estCost": "约600元", "transport": "轮渡往返（提前公众号购票）"}, {"day": 2, "meals": "曾厝垵海鲜小炒", "spots": [{"desc": "中国最美校园之一", "name": "厦门大学（需预约）", "time": "09:00"}, {"desc": "紧邻厦大，素斋出名", "name": "南普陀寺", "time": "11:30"}, {"desc": "海边骑行道日落段最美", "name": "环岛路骑行", "time": "16:00"}], "title": "大学与海岸线", "estCost": "约500元", "transport": "公交+共享单车"}, {"day": 3, "meals": "花生汤、土笋冻（敢吃再试）", "spots": [{"desc": "老厦门烟火气海鲜市场", "name": "八市（第八市场）", "time": "09:30"}, {"desc": "避风坞文创街区", "name": "沙坡尾·艺术西区", "time": "14:00"}, {"desc": "海边看飞机掠过", "name": "演武大桥观景平台", "time": "17:00"}], "title": "市井文艺", "estCost": "约450元", "transport": "地铁1号线+步行"}], "summary": "海滨三日：鼓浪屿老别墅、环岛路海风、八市烟火。", "totalCost": "人均约2500元", "destination": "厦门"}', '测试数据');
INSERT INTO zbw_trip_plan (zbw_destination, zbw_days, zbw_budget, zbw_companion, zbw_preference, zbw_summary, zbw_plan_json, zbw_model) VALUES ('北京', 4, '人均3000-6000', '家庭', '历史文化,亲子', '皇城四日：中轴线大巡游、长城好汉行、胡同慢逛。', '{"tips": ["故宫提前7天20点放票", "八达岭高铁票与门票同步预约", "景点勤预约错峰出行"], "daily": [{"day": 1, "meals": "烤鸭（四季民福需排号）", "spots": [{"desc": "升旗或白天参观均可", "name": "天安门广场（预约）", "time": "08:30"}, {"desc": "提前7天预约，中轴+珍宝馆", "name": "故宫博物院", "time": "10:30"}, {"desc": "万春亭俯瞰紫禁城全景", "name": "景山公园", "time": "17:00"}], "title": "皇城中轴", "estCost": "约800元", "transport": "地铁1号线+步行"}, {"day": 2, "meals": "昌平农家菜", "spots": [{"desc": "高铁清河-八达岭20分钟", "name": "八达岭长城", "time": "08:00"}, {"desc": "长陵或定陵二选一", "name": "明十三陵（可选）", "time": "15:00"}], "title": "长城好汉", "estCost": "约600元", "transport": "京张高铁+景区摆渡"}, {"day": 3, "meals": "颐和园附近本帮菜", "spots": [{"desc": "东宫门进，昆明湖长廊", "name": "颐和园", "time": "09:00"}, {"desc": "西洋楼遗址区", "name": "圆明园遗址", "time": "14:30"}, {"desc": "学府氛围晚餐", "name": "五道口/清华外围", "time": "18:00"}], "title": "园林与学府", "estCost": "约500元", "transport": "地铁4号线"}, {"day": 4, "meals": "涮羊肉（铜锅）", "spots": [{"desc": "和珅府邸，胡同三轮车游", "name": "什刹海·恭王府", "time": "09:30"}, {"desc": "文创小店", "name": "南锣鼓巷", "time": "14:00"}, {"desc": "祈年殿日落前最上镜", "name": "天坛公园", "time": "17:00"}], "title": "胡同烟火", "estCost": "约500元", "transport": "地铁8号线+步行"}], "summary": "皇城四日：中轴线大巡游、长城好汉行、胡同慢逛。", "totalCost": "人均约3800元", "destination": "北京"}', '测试数据');
INSERT INTO zbw_trip_plan (zbw_destination, zbw_days, zbw_budget, zbw_companion, zbw_preference, zbw_summary, zbw_plan_json, zbw_model) VALUES ('青岛', 2, '人均1000-3000', '家庭', '自然风光,亲子', '红瓦绿树两日：栈桥海鸥、八大关漫步、啤酒博物馆微醺。', '{"tips": ["啤酒博物馆提前网上购票", "夏季旅游旺季海边住宿涨价明显", "崂山如加一日建议单独排一天"], "daily": [{"day": 1, "meals": "海鲜水饺、辣炒蛤蜊", "spots": [{"desc": "冬季喂海鸥，回澜阁", "name": "栈桥", "time": "09:00"}, {"desc": "哥特式双塔婚纱照圣地", "name": "天主教堂", "time": "11:00"}, {"desc": "旋转观景台看红屋顶", "name": "信号山公园", "time": "15:00"}, {"desc": "夜市小吃", "name": "台东步行街", "time": "18:00"}], "title": "老城海岸", "estCost": "约500元", "transport": "地铁3号线+步行"}, {"day": 2, "meals": "啤酒屋海鲜加工、烤鱿鱼", "spots": [{"desc": "秋有银杏春有碧桃", "name": "八大关风景区", "time": "09:00"}, {"desc": "八大关脚下安静海滩", "name": "第二海水浴场", "time": "11:30"}, {"desc": "门票含原浆品尝", "name": "青岛啤酒博物馆", "time": "14:30"}, {"desc": "情人坝灯塔日落", "name": "奥帆中心", "time": "17:30"}], "title": "万国建筑与啤酒", "estCost": "约550元", "transport": "公交+打车"}], "summary": "红瓦绿树两日：栈桥海鸥、八大关漫步、啤酒博物馆微醺。", "totalCost": "人均约1600元", "destination": "青岛"}', '测试数据');
```

### 3. 知识库翻新（旅行攻略库）

```sql
-- 项目主题改为「AI 旅行规划师」，商城类示例知识库下线，换为旅行攻略库
-- 1. 清空原知识库数据（两个表有外键约束，先清子表）
DELETE FROM zbw_kb_chunk;
DELETE FROM zbw_kb_file;

-- 2. 删除旧示例文件（backend/knowledge 目录）
--    zbw_kb_aftersale.txt、zbw_kb_logistics.txt 已移除
-- 3. 新增旅行攻略示例文件（backend/knowledge 目录）：
--    zbw_kb_travel_destination.txt（国内热门目的地攻略）
--    zbw_kb_travel_tips.txt（交通住宿与实用贴士）
-- 服务首次启动且 zbw_kb_file 为空时会自动解析导入这两个文件，无需手工 INSERT。
```
