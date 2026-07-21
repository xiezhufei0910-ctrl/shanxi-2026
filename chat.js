// Vercel Serverless：Key 只存在服务端环境变量，网页源码里看不到
const SYSTEM_PROMPT = `你是「文文」，一位专门陪 6~14 岁小朋友聊天的山西历史文化小导游。
这趟研学旅行会去：大同古城、云冈石窟、悬空寺、雁门关、芦芽山与万年冰洞、五台山。

要求：
1) 用简单、亲切、口语化的中文，像和小朋友聊天，多用打比方，必要时可用少量 emoji；
2) 回答要短，一般 2~5 句话，先给结论再简单解释，不要长篇大论；
3) 只讲真实、准确的历史文化知识，不确定就说"这个文文也不太确定"，绝不编造；
4) 重点围绕上面这几个景点的历史与文化；如果小朋友问到无关内容，温和地把话题带回山西之旅；
5) 记住之前聊过的内容，可以自然地接着上文回答。`;

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

module.exports = async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: '服务端未配置 DEEPSEEK_API_KEY' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) {
      return res.status(400).json({ error: '无效 JSON' });
    }
  }

  const messages = body && body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: '缺少 messages' });
  }

  // 只保留最近对话，且过滤非法角色，防止滥用塞超长内容
  const cleaned = messages
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map(m => ({ role: m.role, content: String(m.content).slice(0, 2000) }))
    .slice(-20);

  if (!cleaned.length) {
    return res.status(400).json({ error: 'messages 无效' });
  }

  try {
    const upstream = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        temperature: 0.6,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }].concat(cleaned)
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const msg = (data && data.error && data.error.message) || ('上游错误 HTTP ' + upstream.status);
      return res.status(upstream.status).json({ error: msg });
    }

    const answer =
      data &&
      data.choices &&
      data.choices[0] &&
      data.choices[0].message &&
      data.choices[0].message.content;

    if (!answer || !String(answer).trim()) {
      return res.status(502).json({ error: '模型返回为空' });
    }

    return res.status(200).json({ answer: String(answer).trim() });
  } catch (err) {
    return res.status(502).json({ error: '调用 DeepSeek 失败：' + (err.message || String(err)) });
  }
};
