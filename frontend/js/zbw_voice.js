// 姓名：张博文 | 学号：24001010511 | 时间：2026-12-03 | 大模型：GLM-5.3-Flash

(function () {
  'use strict';

  var ZBW_ASR_URL = '/api/asr';
  var ZBW_MAX_SIZE = 20 * 1024 * 1024; // 20MB
  var ZBW_ALLOW_EXT = ['.wav', '.mp3', '.m4a', '.ogg', '.webm'];

  var zbwRecordBtn = document.getElementById('zbw_voice_record');
  var zbwRecordIcon = document.getElementById('zbw_voice_record_icon');
  var zbwRecordText = document.getElementById('zbw_voice_record_text');
  var zbwRecordHint = document.getElementById('zbw_voice_record_hint');
  var zbwTimer = document.getElementById('zbw_voice_timer');
  var zbwDrop = document.getElementById('zbw_voice_drop');
  var zbwFileInput = document.getElementById('zbw_voice_file');
  var zbwError = document.getElementById('zbw_voice_error');
  var zbwPreviewCard = document.getElementById('zbw_voice_preview_card');
  var zbwAudio = document.getElementById('zbw_voice_audio');
  var zbwFileInfo = document.getElementById('zbw_voice_file_info');
  var zbwBtn = document.getElementById('zbw_voice_btn');
  var zbwResult = document.getElementById('zbw_voice_result');

  var zbwRecorder = null;
  var zbwChunks = [];
  var zbwStream = null;
  var zbwTimerId = 0;
  var zbwSeconds = 0;
  var zbwAudioFile = null;
  var zbwAudioUrl = '';
  var zbwRecording = false;

  var ZBW_ICON_MIC = 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21a1 1 0 0 0 2 0v-2.08A7 7 0 0 0 19 12h-2z';
  var ZBW_ICON_STOP = 'M6 6h12v12H6z';

  function zbwEscape(zbwText) {
    return String(zbwText == null ? '' : zbwText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function zbwFormatTime(zbwTotal) {
    var zbwMin = Math.floor(zbwTotal / 60);
    var zbwSec = zbwTotal % 60;
    return (zbwMin < 10 ? '0' : '') + zbwMin + ':' + (zbwSec < 10 ? '0' : '') + zbwSec;
  }

  function zbwFormatSize(zbwSize) {
    if (zbwSize < 1024 * 1024) {
      return (zbwSize / 1024).toFixed(1) + ' KB';
    }
    return (zbwSize / 1024 / 1024).toFixed(2) + ' MB';
  }

  function zbwShowError(zbwText) {
    zbwError.textContent = zbwText;
    zbwError.classList.add('zbw_error--show');
  }

  function zbwHideError() {
    zbwError.classList.remove('zbw_error--show');
  }

  /* ========== 音频编码：把任意音频统一转成 16kHz 单声道 WAV ========== */

  // 把 PCM 采样编码为 WAV 文件
  function zbwEncodeWav(zbwSamples, zbwRate) {
    var zbwBuffer = new ArrayBuffer(44 + zbwSamples.length * 2);
    var zbwView = new DataView(zbwBuffer);

    function zbwWriteString(zbwOffset, zbwStr) {
      for (var zbwIndex = 0; zbwIndex < zbwStr.length; zbwIndex++) {
        zbwView.setUint8(zbwOffset + zbwIndex, zbwStr.charCodeAt(zbwIndex));
      }
    }

    zbwWriteString(0, 'RIFF');
    zbwView.setUint32(4, 36 + zbwSamples.length * 2, true);
    zbwWriteString(8, 'WAVE');
    zbwWriteString(12, 'fmt ');
    zbwView.setUint32(16, 16, true);
    zbwView.setUint16(20, 1, true);
    zbwView.setUint16(22, 1, true);
    zbwView.setUint32(24, zbwRate, true);
    zbwView.setUint32(28, zbwRate * 2, true);
    zbwView.setUint16(32, 2, true);
    zbwView.setUint16(34, 16, true);
    zbwWriteString(36, 'data');
    zbwView.setUint32(40, zbwSamples.length * 2, true);

    var zbwOffset = 44;
    for (var zbwIndex = 0; zbwIndex < zbwSamples.length; zbwIndex++, zbwOffset += 2) {
      var zbwSample = Math.max(-1, Math.min(1, zbwSamples[zbwIndex]));
      zbwView.setInt16(zbwOffset, zbwSample < 0 ? zbwSample * 0x8000 : zbwSample * 0x7fff, true);
    }

    return new Blob([zbwView], { type: 'audio/wav' });
  }

  // 用 Web Audio 解码，OfflineAudioContext 重采样为 16kHz 单声道
  function zbwToWav(zbwBlob) {
    return zbwBlob
      .arrayBuffer()
      .then(function (zbwArrayBuffer) {
        var zbwCtx = new (window.AudioContext || window.webkitAudioContext)();
        return zbwCtx.decodeAudioData(zbwArrayBuffer).then(function (zbwDecoded) {
          zbwCtx.close();
          return zbwDecoded;
        });
      })
      .then(function (zbwDecoded) {
        var zbwRate = 16000;
        var zbwLength = Math.max(1, Math.ceil(zbwDecoded.duration * zbwRate));
        var zbwOffline = new OfflineAudioContext(1, zbwLength, zbwRate);
        var zbwSource = zbwOffline.createBufferSource();
        zbwSource.buffer = zbwDecoded;
        zbwSource.connect(zbwOffline.destination);
        zbwSource.start();
        return zbwOffline.startRendering();
      })
      .then(function (zbwRendered) {
        return zbwEncodeWav(zbwRendered.getChannelData(0), 16000);
      });
  }

  /* ========== 设置待识别音频 ========== */

  function zbwSetAudio(zbwBlob, zbwName) {
    if (zbwBlob.size > ZBW_MAX_SIZE) {
      zbwShowError('音频超过 20MB（当前 ' + zbwFormatSize(zbwBlob.size) + '），请压缩或裁剪后再上传');
      return;
    }

    zbwHideError();
    zbwAudioFile = zbwBlob;

    if (zbwAudioUrl) {
      URL.revokeObjectURL(zbwAudioUrl);
    }

    zbwAudioUrl = URL.createObjectURL(zbwBlob);
    zbwAudio.src = zbwAudioUrl;
    zbwFileInfo.textContent = zbwName + ' · ' + zbwFormatSize(zbwBlob.size);

    zbwPreviewCard.classList.add('zbw_preview--show');
    zbwBtn.disabled = false;
    zbwResult.innerHTML = '';
  }

  /* ========== 现场录音 ========== */

  zbwRecordBtn.addEventListener('click', function () {
    if (zbwRecording) {
      zbwRecorder.stop();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      zbwRecordHint.textContent = '当前浏览器不支持录音，请改用上传音频方式';
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then(function (zbwMediaStream) {
        zbwStream = zbwMediaStream;
        zbwChunks = [];

        var zbwOptions = window.MediaRecorder.isTypeSupported('audio/webm')
          ? { mimeType: 'audio/webm' }
          : undefined;

        zbwRecorder = new MediaRecorder(zbwMediaStream, zbwOptions);

        zbwRecorder.addEventListener('dataavailable', function (zbwEvent) {
          if (zbwEvent.data && zbwEvent.data.size > 0) {
            zbwChunks.push(zbwEvent.data);
          }
        });

        zbwRecorder.addEventListener('stop', function () {
          zbwRecording = false;
          zbwRecordBtn.classList.remove('zbw_record_btn--on');
          zbwRecordIcon.setAttribute('d', ZBW_ICON_MIC);
          zbwRecordText.textContent = '开始录音';
          zbwRecordHint.textContent = '录音完成，可先试听再点击下方「开始识别」';

          clearInterval(zbwTimerId);

          if (zbwStream) {
            zbwStream.getTracks().forEach(function (zbwTrack) {
              zbwTrack.stop();
            });
            zbwStream = null;
          }

          var zbwBlob = new Blob(zbwChunks, { type: zbwChunks[0] ? zbwChunks[0].type : 'audio/webm' });

          // 统一转成 16kHz WAV 再上传
          zbwToWav(zbwBlob)
            .then(function (zbwWav) {
              zbwSetAudio(zbwWav, '录音_' + zbwFormatTime(zbwSeconds).replace(':', '-') + '.wav');
            })
            .catch(function (zbwErr) {
              console.error('[音频转码失败]', zbwErr);
              zbwSetAudio(zbwBlob, '录音.webm');
            });
        });

        zbwRecorder.start();
        zbwRecording = true;
        zbwRecordBtn.classList.add('zbw_record_btn--on');
        zbwRecordIcon.setAttribute('d', ZBW_ICON_STOP);
        zbwRecordText.textContent = '停止录音';
        zbwRecordHint.textContent = '正在录音，请对着麦克风说话，说完再点击一次停止';

        zbwSeconds = 0;
        zbwTimer.textContent = '00:00';
        zbwTimerId = setInterval(function () {
          zbwSeconds++;
          zbwTimer.textContent = zbwFormatTime(zbwSeconds);
        }, 1000);
      })
      .catch(function (zbwErr) {
        console.error('[麦克风不可用]', zbwErr);
        zbwRecordHint.textContent = '无法使用麦克风（' + zbwErr.name + '），请改用上传音频方式';
      });
  });

  /* ========== 上传音频 ========== */

  function zbwCheckExt(zbwName) {
    var zbwLower = String(zbwName).toLowerCase();
    for (var zbwI = 0; zbwI < ZBW_ALLOW_EXT.length; zbwI++) {
      if (zbwLower.slice(-ZBW_ALLOW_EXT[zbwI].length) === ZBW_ALLOW_EXT[zbwI]) {
        return true;
      }
    }
    return false;
  }

  zbwDrop.addEventListener('click', function () {
    zbwFileInput.click();
  });

  zbwFileInput.addEventListener('change', function () {
    if (zbwFileInput.files.length > 0) {
      zbwPickFile(zbwFileInput.files[0]);
    }
  });

  function zbwPickFile(zbwFile) {
    if (!zbwFile) {
      return;
    }
    if (!zbwCheckExt(zbwFile.name)) {
      zbwShowError('仅支持 WAV / MP3 / M4A / OGG / WEBM 格式音频');
      return;
    }
    zbwSetAudio(zbwFile, zbwFile.name);
  }

  // 拖拽上传
  ['dragenter', 'dragover'].forEach(function (zbwType) {
    zbwDrop.addEventListener(zbwType, function (zbwEvent) {
      zbwEvent.preventDefault();
      zbwDrop.classList.add('zbw_upload--over');
    });
  });

  ['dragleave', 'drop'].forEach(function (zbwType) {
    zbwDrop.addEventListener(zbwType, function (zbwEvent) {
      zbwEvent.preventDefault();
      zbwDrop.classList.remove('zbw_upload--over');
    });
  });

  zbwDrop.addEventListener('drop', function (zbwEvent) {
    if (zbwEvent.dataTransfer.files.length > 0) {
      zbwPickFile(zbwEvent.dataTransfer.files[0]);
    }
  });

  /* ========== 开始识别 ========== */

  zbwBtn.addEventListener('click', function () {
    if (!zbwAudioFile) {
      return;
    }

    zbwBtn.disabled = true;
    zbwBtn.innerHTML = '<span class="zbw_spin"></span>识别中';
    zbwHideError();

    zbwResult.innerHTML =
      '<div class="zbw_card zbw_result">' +
        '<div class="zbw_result_label">正在上传音频并调用语音识别模型…</div>' +
        '<div class="zbw_loading"><span class="zbw_spin" style="border-color:rgba(255,138,61,.3);border-top-color:#FF8A3D;"></span>　识别需要几秒钟，请稍候</div>' +
      '</div>';

    // WAV 直接上传，其他格式先尝试转码，失败则按原格式上传交给后端处理
    var zbwIsWav = /\.wav$/i.test(zbwAudioFile.name) || zbwAudioFile.type === 'audio/wav';

    (zbwIsWav
      ? Promise.resolve(zbwAudioFile)
      : zbwToWav(zbwAudioFile).catch(function (zbwErr) {
          console.error('[音频预转码失败，按原格式上传]', zbwErr);
          return zbwAudioFile;
        })
    )
      .then(function (zbwUploadBlob) {
        var zbwFormData = new FormData();
        var zbwFileName = zbwUploadBlob.type === 'audio/wav' ? 'audio.wav' : zbwAudioFile.name;

        zbwFormData.append('audio', new File([zbwUploadBlob], zbwFileName, { type: zbwUploadBlob.type }));

        return fetch(ZBW_ASR_URL, {
          method: 'POST',
          body: zbwFormData
        });
      })
      .then(function (zbwRes) {
        return zbwRes.json();
      })
      .then(function (zbwData) {
        // 服务器返回的数据输出到控制台
        console.log('[接口响应] POST ' + ZBW_ASR_URL + ' ->', zbwData);

        if (zbwData.code !== 0) {
          console.error('[语音识别失败]', zbwData.msg);
          zbwResult.innerHTML =
            '<div class="zbw_card zbw_result zbw_result--error">' +
              '<div class="zbw_result_label">识别失败</div>' +
              '<div class="zbw_result_text">' + zbwEscape(zbwData.msg) + '</div>' +
            '</div>';
          return;
        }

        var zbwMetaBadges =
          '<span class="zbw_badge zbw_badge--teal">模型 ' + zbwEscape(zbwData.data.model || '') + '</span>' +
          (zbwData.data.duration != null && zbwData.data.duration !== ''
            ? '<span class="zbw_badge zbw_badge--gold">时长 ' + zbwEscape(zbwData.data.duration) + ' 秒</span>'
            : '') +
          (zbwData.data.size != null && zbwData.data.size !== ''
            ? '<span class="zbw_badge">' + zbwFormatSize(zbwData.data.size) + '</span>'
            : '');

        zbwResult.innerHTML =
          '<div class="zbw_card zbw_result">' +
            '<div class="zbw_result_label">' +
              '<span class="zbw_tag">TL-04</span>' +
              zbwMetaBadges +
            '</div>' +
            '<div class="zbw_result_text">' + zbwEscape(zbwData.data.text) + '</div>' +
            '<button type="button" class="zbw_btn zbw_btn--ghost zbw_copy" id="zbw_voice_copy">复制文字</button>' +
          '</div>';

        // 一键复制
        var zbwCopy = document.getElementById('zbw_voice_copy');
        zbwCopy.addEventListener('click', function () {
          var zbwTemp = document.createElement('textarea');
          zbwTemp.value = zbwData.data.text;
          document.body.appendChild(zbwTemp);
          zbwTemp.select();
          document.execCommand('copy');
          document.body.removeChild(zbwTemp);
          zbwCopy.textContent = '已复制 ✓';
        });
      })
      .catch(function (zbwErr) {
        // 网络等异常输出到控制台
        console.error('[接口错误] POST ' + ZBW_ASR_URL + ' ->', zbwErr);
        zbwResult.innerHTML =
          '<div class="zbw_card zbw_result zbw_result--error">' +
            '<div class="zbw_result_label">识别失败</div>' +
            '<div class="zbw_result_text">请求失败：' + zbwEscape(zbwErr.message) + '（请确认后端已启动）</div>' +
          '</div>';
      })
      .finally(function () {
        zbwBtn.disabled = false;
        zbwBtn.textContent = '开始识别';
      });
  });
})();
