// 姓名：张博文 | 学号：24001010511 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

const ZBW_ASR_URL =
  (process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1') + '/audio/transcriptions';
const ZBW_ASR_MODEL = process.env.QINIU_ASR_MODEL || 'qwen-audio-3.0-asr-flash';

/**
 * 语音识别：上传音频，返回转写文字
 * POST /api/asr
 */
async function zbwTranscribe(zbwReq, zbwRes) {
  if (!zbwReq.file) {
    return zbwRes.json({
      code: 1,
      msg: '请选择或录制一段音频',
      data: null
    });
  }

  if (!process.env.QINIU_API_KEY) {
    return zbwRes.json({
      code: 1,
      msg: '服务端未配置七牛 API Key',
      data: null
    });
  }

  // 控制台输出发送给大模型的数据（音频二进制不打印，只打印元信息）
  console.log('===== [语音识别] 发送给大模型的数据 =====');
  console.log(
    JSON.stringify(
      {
        url: ZBW_ASR_URL,
        model: ZBW_ASR_MODEL,
        file: {
          name: zbwReq.file.originalname,
          mimeType: zbwReq.file.mimetype,
          size: zbwReq.file.size
        }
      },
      null,
      2
    )
  );

  try {
    const zbwFormData = new FormData();
    zbwFormData.append(
      'file',
      new Blob([zbwReq.file.buffer], { type: zbwReq.file.mimetype || 'audio/wav' }),
      zbwReq.file.originalname || 'audio.wav'
    );
    zbwFormData.append('model', ZBW_ASR_MODEL);

    const zbwResp = await fetch(ZBW_ASR_URL, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.QINIU_API_KEY
      },
      body: zbwFormData,
      signal: AbortSignal.timeout(90000)
    });

    const zbwResult = await zbwResp.json();

    // 控制台输出接收自大模型的数据
    console.log('===== [语音识别] 大模型返回的数据 =====');
    console.log(JSON.stringify(zbwResult, null, 2));

    if (!zbwResp.ok) {
      const zbwErrMsg =
        zbwResult.error && zbwResult.error.message
          ? zbwResult.error.message
          : '状态码 ' + zbwResp.status;

      const zbwMsg =
        zbwResult.error && zbwResult.error.code === 'ASR_RESPONSE_HAVE_NO_WORDS'
          ? '没有识别到有效语音，请靠近麦克风重新录制'
          : zbwErrMsg;

      return zbwRes.json({
        code: 1,
        msg: '识别失败：' + zbwMsg,
        data: null
      });
    }

    const zbwText = typeof zbwResult.text === 'string' ? zbwResult.text.trim() : '';

    if (!zbwText) {
      return zbwRes.json({
        code: 1,
        msg: '没有识别到有效语音，请重新录制',
        data: null
      });
    }

    zbwRes.json({
      code: 0,
      msg: '识别成功',
      data: {
        text: zbwText,
        seconds: zbwResult.usage && zbwResult.usage.seconds ? zbwResult.usage.seconds : null,
        model: ZBW_ASR_MODEL,
        audioSize: zbwReq.file.size
      }
    });
  } catch (zbwErr) {
    console.error('[语音识别异常]', zbwErr.name, zbwErr.message);

    zbwRes.json({
      code: 1,
      msg:
        zbwErr.name === 'TimeoutError'
          ? '语音识别超时，请稍后重试'
          : '语音识别异常：' + zbwErr.message,
      data: null
    });
  }
}

module.exports = {
  zbwTranscribe: zbwTranscribe
};
