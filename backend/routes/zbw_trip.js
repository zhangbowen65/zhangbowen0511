// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

const express = require('express');
const zbwTripController = require('../controllers/zbw_trip_controller');

const zbwRouter = express.Router();

// 生成旅行行程（结构化 JSON 输出）
zbwRouter.post('/trip/plan', zbwTripController.zbwCreatePlan);

// 行程历史
zbwRouter.get('/trip/plans', zbwTripController.zbwGetPlans);
zbwRouter.get('/trip/plans/:id', zbwTripController.zbwGetPlanDetail);
zbwRouter.delete('/trip/plans/:id', zbwTripController.zbwRemovePlan);

module.exports = zbwRouter;
