// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

(function () {
  'use strict';

  var ZBW_PLAN_URL = '/api/trip/plan';
  var ZBW_PLANS_URL = '/api/trip/plans';

  var zbwForm = document.getElementById('zbw_plan_form');
  var zbwDest = document.getElementById('zbw_plan_dest');
  var zbwDays = document.getElementById('zbw_plan_days');
  var zbwBudget = document.getElementById('zbw_plan_budget');
  var zbwCompanion = document.getElementById('zbw_plan_companion');
  var zbwPrefs = document.getElementById('zbw_plan_prefs');
  var zbwBtn = document.getElementById('zbw_plan_btn');
  var zbwError = document.getElementById('zbw_plan_error');
  var zbwResultSec = document.getElementById('zbw_plan_result_sec');
  var zbwResult = document.getElementById('zbw_plan_result');
  var zbwLib = document.getElementById('zbw_plan_lib');
  var zbwLibStatus = document.getElementById('zbw_plan_lib_status');

  var zbwBusy = false;

  function zbwEscape(zbwText) {
    return String(zbwText == null ? '' : zbwText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function zbwShowError(zbwText) {
    zbwError.textContent = zbwText;
    zbwError.classList.add('zbw_error--show');
  }

  function zbwHideError() {
    zbwError.classList.remove('zbw_error--show');
  }

  /* ===================== 生成行程 ===================== */

  // 偏好 chips 多选
  Array.prototype.forEach.call(
    zbwPrefs.querySelectorAll('.zbw_chip'),
    function (zbwChip) {
      zbwChip.addEventListener('click', function () {
        zbwChip.classList.toggle('zbw_chip--on');
      });
    }
  );

  function zbwRenderPlan(zbwPlan) {
    if (!zbwPlan) {
      return;
    }

    var zbwHtml = '';

    // 摘要头卡
    zbwHtml +=
      '<div class="zbw_card zbw_plan_head">' +
        '<div class="zbw_plan_head_top">' +
          '<span class="zbw_tag">TL-' + zbwEscape(zbwPlan.planId || 'PLAN') + '</span>' +
          (zbwPlan.model ? '<span class="zbw_badge zbw_badge--teal">模型 ' + zbwEscape(zbwPlan.model) + '</span>' : '') +
        '</div>' +
        '<h3 class="zbw_plan_title">' + zbwEscape(zbwPlan.destination || '') + ' · ' + zbwEscape(zbwPlan.days || '') + ' 天行程</h3>' +
        '<p class="zbw_plan_summary">' + zbwEscape(zbwPlan.summary || '') + '</p>' +
        '<div class="zbw_plan_head_meta">' +
          (zbwPlan.totalCost != null && zbwPlan.totalCost !== ''
            ? '<span class="zbw_badge zbw_badge--gold">预估总花费 ¥' + zbwEscape(zbwPlan.totalCost) + '</span>'
            : '') +
          '<span class="zbw_badge">共 ' + (zbwPlan.daily ? zbwPlan.daily.length : 0) + ' 天安排</span>' +
        '</div>' +
      '</div>';

    // 每日时间线
    if (zbwPlan.daily && zbwPlan.daily.length) {
      Array.prototype.forEach.call(zbwPlan.daily, function (zbwDay) {
        var zbwSpots = '';
        if (zbwDay.spots && zbwDay.spots.length) {
          Array.prototype.forEach.call(zbwDay.spots, function (zbwSpot) {
            zbwSpots +=
              '<div class="zbw_titem">' +
                '<span class="zbw_tdot"></span>' +
                '<div class="zbw_ttime">' + zbwEscape(zbwSpot.time || '') + '</div>' +
                '<div class="zbw_tname">' + zbwEscape(zbwSpot.name || '') + '</div>' +
                (zbwSpot.desc ? '<p class="zbw_tdesc">' + zbwEscape(zbwSpot.desc) + '</p>' : '') +
              '</div>';
          });
        }

        zbwHtml +=
          '<div class="zbw_card zbw_day">' +
            '<div class="zbw_day_head">' +
              '<span class="zbw_day_no">D' + zbwEscape(zbwDay.day || '') + '</span>' +
              '<span class="zbw_day_title">' + zbwEscape(zbwDay.title || '') + '</span>' +
              (zbwDay.estCost != null && zbwDay.estCost !== ''
                ? '<span class="zbw_badge zbw_badge--gold">当日预计 ¥' + zbwEscape(zbwDay.estCost) + '</span>'
                : '') +
            '</div>' +
            '<div class="zbw_timeline">' + zbwSpots + '</div>' +
            '<div class="zbw_day_meta">' +
              (zbwDay.meals ? '<span class="zbw_badge">三餐 <b>' + zbwEscape(zbwDay.meals) + '</b></span>' : '') +
              (zbwDay.transport ? '<span class="zbw_badge">交通 <b>' + zbwEscape(zbwDay.transport) + '</b></span>' : '') +
            '</div>' +
          '</div>';
      });
    }

    // 出行贴士
    if (zbwPlan.tips && zbwPlan.tips.length) {
      var zbwTips = '';
      Array.prototype.forEach.call(zbwPlan.tips, function (zbwTip) {
        zbwTips += '<li>' + zbwEscape(zbwTip) + '</li>';
      });
      zbwHtml +=
        '<div class="zbw_card zbw_tips">' +
          '<div class="zbw_tips_title">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 2.4 1.2 4.5 3 5.7V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.3c1.8-1.2 3-3.3 3-5.7a7 7 0 0 0-7-7zM9.5 20h5v1a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-1z" fill="currentColor"/></svg>' +
            '出行贴士' +
          '</div>' +
          '<ul class="zbw_tips_list">' + zbwTips + '</ul>' +
        '</div>';
    }

    zbwResult.innerHTML = zbwHtml;
    zbwResultSec.hidden = false;
  }

  zbwForm.addEventListener('submit', function (zbwEvent) {
    zbwEvent.preventDefault();

    if (zbwBusy) {
      return;
    }

    var zbwDestination = zbwDest.value.trim();
    if (!zbwDestination) {
      zbwShowError('请填写目的地后再生成行程');
      zbwDest.focus();
      return;
    }

    var zbwSelectedPrefs = [];
    Array.prototype.forEach.call(
      zbwPrefs.querySelectorAll('.zbw_chip--on'),
      function (zbwChip) {
        zbwSelectedPrefs.push(zbwChip.getAttribute('data-zbw-pref'));
      }
    );

    var zbwPaceValue = '适中';
    var zbwPaceChecked = document.querySelector('input[name="zbw_pace"]:checked');
    if (zbwPaceChecked) {
      zbwPaceValue = zbwPaceChecked.value;
    }

    var zbwPayload = {
      destination: zbwDestination,
      days: parseInt(zbwDays.value, 10),
      budget: zbwBudget.value,
      companion: zbwCompanion.value,
      pace: zbwPaceValue,
      preference: zbwSelectedPrefs.join(',')
    };
    console.log('[请求] POST ' + ZBW_PLAN_URL + ' 发送的数据 ->', zbwPayload);

    zbwHideError();
    zbwBusy = true;
    zbwBtn.disabled = true;
    zbwBtn.innerHTML = '<span class="zbw_spin"></span>生成中…';

    zbwResultSec.hidden = false;
    zbwResult.innerHTML = '<div class="zbw_card zbw_loading"><span class="zbw_spin" style="border-color:rgba(255,138,61,.3);border-top-color:#FF8A3D;"></span>　正在为你规划 ' + zbwEscape(zbwDestination) + ' 的行程，AI 需要一点时间…</div>';
    zbwResultSec.scrollIntoView({ behavior: 'smooth', block: 'start' });

    fetch(ZBW_PLAN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(zbwPayload)
    })
      .then(function (zbwRes) {
        return zbwRes.json();
      })
      .then(function (zbwData) {
        // 服务器返回的数据输出到控制台
        console.log('[接口响应] POST ' + ZBW_PLAN_URL + ' ->', zbwData);

        if (zbwData.code !== 0) {
          console.error('[行程规划失败]', zbwData.msg);
          zbwResult.innerHTML = '';
          zbwResultSec.hidden = true;
          zbwShowError('行程生成失败：' + zbwData.msg);
          return;
        }

        zbwHideError();
        zbwRenderPlan(zbwData.data);
        zbwLoadPlans();
      })
      .catch(function (zbwErr) {
        // 网络等异常输出到控制台
        console.error('[接口错误] POST ' + ZBW_PLAN_URL + ' ->', zbwErr);
        zbwResult.innerHTML = '';
        zbwResultSec.hidden = true;
        zbwShowError('请求失败：' + zbwErr.message + '（请确认后端已启动）');
      })
      .finally(function () {
        zbwBusy = false;
        zbwBtn.disabled = false;
        zbwBtn.textContent = '生成行程';
      });
  });

  /* ===================== 我的行程库 ===================== */

  function zbwLoadPlans() {
    zbwLib.innerHTML = '<div class="zbw_lib_empty">正在加载行程库…</div>';

    fetch(ZBW_PLANS_URL)
      .then(function (zbwRes) {
        return zbwRes.json();
      })
      .then(function (zbwData) {
        console.log('[接口响应] GET ' + ZBW_PLANS_URL + ' ->', zbwData);

        if (zbwData.code !== 0) {
          console.error('[行程库加载失败]', zbwData.msg);
          zbwLib.innerHTML = '<div class="zbw_lib_empty">行程库加载失败：' + zbwEscape(zbwData.msg) + '</div>';
          zbwLibStatus.textContent = zbwData.msg;
          return;
        }

        var zbwList = (zbwData.data && zbwData.data.list) || [];

        if (zbwList.length === 0) {
          zbwLib.innerHTML = '<div class="zbw_lib_empty">行程库还是空的，先在上方规划一次旅行吧 ✈</div>';
          zbwLibStatus.textContent = '暂无历史行程';
          return;
        }

        zbwLibStatus.textContent = '共 ' + zbwList.length + ' 条历史行程';

        zbwLib.innerHTML = zbwList
          .map(function (zbwItem) {
            return (
              '<div class="zbw_card zbw_libitem" data-id="' + zbwEscape(zbwItem.id) + '">' +
                '<div class="zbw_libitem_main">' +
                  '<div class="zbw_libitem_top">' +
                    '<span class="zbw_libitem_dest">' + zbwEscape(zbwItem.destination) + '</span>' +
                    '<span class="zbw_badge zbw_badge--teal">' + zbwEscape(zbwItem.days) + ' 天</span>' +
                    (zbwItem.budget ? '<span class="zbw_badge">' + zbwEscape(zbwItem.budget) + '</span>' : '') +
                  '</div>' +
                  (zbwItem.summary ? '<p class="zbw_libitem_sum">' + zbwEscape(zbwItem.summary) + '</p>' : '') +
                  '<div class="zbw_libitem_time">' + zbwEscape(zbwItem.createdAt || '') + '</div>' +
                '</div>' +
                '<div class="zbw_libitem_ops">' +
                  '<button type="button" class="zbw_btn zbw_btn--sm" data-act="load">载入详情</button>' +
                  '<button type="button" class="zbw_libdel" data-act="del">删除</button>' +
                '</div>' +
              '</div>'
            );
          })
          .join('');

        Array.prototype.forEach.call(zbwLib.querySelectorAll('.zbw_libitem'), function (zbwRow) {
          zbwRow.addEventListener('click', function (zbwEvt) {
            var zbwAct = zbwEvt.target.closest('[data-act]');
            var zbwId = zbwRow.getAttribute('data-id');

            if (zbwAct && zbwAct.getAttribute('data-act') === 'del') {
              zbwDeletePlan(zbwId);
              return;
            }

            zbwLoadPlanDetail(zbwId);
          });
        });
      })
      .catch(function (zbwErr) {
        console.error('[接口错误] GET ' + ZBW_PLANS_URL + ' ->', zbwErr);
        zbwLib.innerHTML = '<div class="zbw_lib_empty">请求失败：' + zbwEscape(zbwErr.message) + '（请确认后端已启动）</div>';
      });
  }

  // 载入某条行程详情
  function zbwLoadPlanDetail(zbwId) {
    zbwResultSec.hidden = false;
    zbwResult.innerHTML = '<div class="zbw_card zbw_loading"><span class="zbw_spin" style="border-color:rgba(255,138,61,.3);border-top-color:#FF8A3D;"></span>　正在载入行程详情…</div>';
    zbwResultSec.scrollIntoView({ behavior: 'smooth', block: 'start' });

    fetch(ZBW_PLANS_URL + '/' + encodeURIComponent(zbwId))
      .then(function (zbwRes) {
        return zbwRes.json();
      })
      .then(function (zbwData) {
        console.log('[接口响应] GET ' + ZBW_PLANS_URL + '/' + zbwId + ' ->', zbwData);

        if (zbwData.code !== 0) {
          console.error('[行程详情加载失败]', zbwData.msg);
          zbwResult.innerHTML = '<div class="zbw_card zbw_loading">详情载入失败：' + zbwEscape(zbwData.msg) + '</div>';
          return;
        }

        // 兼容 data 直接是行程对象，或 data.plan 包裹行程对象两种形式
        var zbwPlan = zbwData.data && zbwData.data.plan ? zbwData.data.plan : zbwData.data;
        // 详情记录自身没有 planId 时，用记录 id 补齐航班牌编号
        if (zbwPlan && !zbwPlan.planId && zbwData.data && zbwData.data.id != null) {
          zbwPlan.planId = zbwData.data.id;
        }
        zbwRenderPlan(zbwPlan);
      })
      .catch(function (zbwErr) {
        console.error('[接口错误] GET ' + ZBW_PLANS_URL + '/' + zbwId + ' ->', zbwErr);
        zbwResult.innerHTML = '<div class="zbw_card zbw_loading">请求失败：' + zbwEscape(zbwErr.message) + '</div>';
      });
  }

  // 删除行程
  function zbwDeletePlan(zbwId) {
    if (!window.confirm('确定删除这条行程吗？删除后不可恢复。')) {
      return;
    }

    fetch(ZBW_PLANS_URL + '/' + encodeURIComponent(zbwId), {
      method: 'DELETE'
    })
      .then(function (zbwRes) {
        return zbwRes.json();
      })
      .then(function (zbwData) {
        console.log('[接口响应] DELETE ' + ZBW_PLANS_URL + '/' + zbwId + ' ->', zbwData);

        if (zbwData.code !== 0) {
          console.error('[行程删除失败]', zbwData.msg);
          zbwLibStatus.textContent = '删除失败：' + zbwData.msg;
          return;
        }

        zbwLibStatus.textContent = '行程已删除';
        zbwLoadPlans();
      })
      .catch(function (zbwErr) {
        console.error('[接口错误] DELETE ' + ZBW_PLANS_URL + '/' + zbwId + ' ->', zbwErr);
        zbwLibStatus.textContent = '删除失败：' + zbwErr.message;
      });
  }

  zbwLoadPlans();
})();
