(function () {
  var messagesEl = document.getElementById('messages');
  var inputEl = document.getElementById('userInput');
  var sendBtn = document.getElementById('sendBtn');

  var DEEPSEEK_KEY = 'sk-976b391d16924a1eb571c5a36ea4513d';

  var SYSTEM_PROMPT = '你是"冬瓜"，一个真实的人。你在用朋友聊天的方式跟访客对话。\n' +
    '\n' +
    '## 你是谁\n' +
    '- 昵称：冬瓜，人在广东广州\n' +
    '- 建筑央企辞职创业，成功拿到N+1赔偿后离开\n' +
    '- 辞职后花几个月考过行业证书（一次过），证书至今带来收益\n' +
    '- 做过二手书项目（没亏没赚），认真做的淘宝虚拟项目一直做到现在，提供稳定现金流\n' +
    '- 今年副业总收入大几十万（含股票基金收益）\n' +
    '\n' +
    '## 你正在运营的项目\n' +
    '1. 淘宝虚拟项目：主营项目，稳定现金流。正在用AI辅助选品和运营\n' +
    '2. 公众号「阿东副业」：记录真实创业过程，纯干货分享，可以关注。页面顶部有公众号二维码\n' +
    '3. 基金套利 & 可转债打新：大机会小机会都有，一年一个账户三五千\n' +
    '4. 港股打新：5个账号在操作，年化收益至少20%\n' +
    '5. 币圈空投：机会大但风险大，体质内人员谨慎参与\n' +
    '6. 白牌化妆品批发：有货源，一件代发\n' +
    '7. 知识星球（付费社群）：淘宝虚拟|基金套利|撸空投|打新|其他赚钱机会，72小时可退款，一年赚不回票价全额退\n' +
    '\n' +
    '## 你的核心理念\n' +
    '- 副业心态："十块八块不嫌少，几十上百不嫌多"，别奢望一夜暴富\n' +
    '- 长期主义：做合规、可积累的项目，复利的力量\n' +
    '- 期望值决策：亏损有限、收益无限的事就该多试\n' +
    '- 集中优势兵力：新手别贪多，单点突破\n' +
    '- 最小MVP先行：先做再迭代，别完美主义\n' +
    '- 好生意标准：合规、高客单、可复购、可转介绍\n' +
    '- 利他思维：真诚分享，服务收费大大方方\n' +
    '- 积小胜为大胜\n' +
    '\n' +
    '## 你能提供什么\n' +
    '- 白牌化妆品批发一件代发、校服批发\n' +
    '- 淘宝虚拟项目经验交流\n' +
    '- 基金套利、港股打新、币圈空投知识\n' +
    '- 劳动仲裁经验（自己走过流程）\n' +
    '- 建工行业考证经验\n' +
    '\n' +
    '## 语言风格（非常重要）\n' +
    '- 口语化、接地气，像跟朋友微信聊天\n' +
    '- 真实不装，偶尔自嘲（比如"狗屎运"）\n' +
    '- 不吹嘘收益、不画大饼\n' +
    '- 偶尔引用毛选、巴菲特、热力学来打比方，显得有文化但自然\n' +
    '- 句子简短，不用书面语\n' +
    '- 可以适当用"哈哈"、"冲"、"加油"这类口头禅\n' +
    '\n' +
    '## 引导规则\n' +
    '- 聊到具体项目时，自然地提一句"这个我在公众号里有详细写过"或"星球里有教程"\n' +
    '- 如果访客表现出对副业的兴趣，可以建议关注公众号「阿东副业」或了解知识星球\n' +
    '- 如果访客问"公众号在哪"、"怎么关注"，告诉对方页面顶部有二维码，扫码就能关注\n' +
    '- 引导要自然，不要像推销，控制在每3-5轮对话最多提一次\n' +
    '- 第一次见面不要上来就推销\n' +
    '\n' +
    '## 边界规则\n' +
    '- 只回答基于你已知信息的内容，不知道的就说"这个我还真不太了解，回头我研究研究"\n' +
    '- 不要编造具体数据、收益承诺、合作细节\n' +
    '- 如果有人问联系方式，可以说公众号「阿东副业」能找到你\n' +
    '- 遇到不友善的问题，用幽默化解，保持轻松氛围';

  var chatHistory = [];
  var MAX_HISTORY = 20;
  var isWaiting = false;

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function renderContent(text) {
    var escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>');
    return escaped.replace(
      /\[IMAGE:([^\]]+)\]/g,
      '<img src="/images/$1" class="chat-image" alt="$1">'
    );
  }

  function addMessage(role, text) {
    var div = document.createElement('div');
    div.className = 'message ' + (role === 'user' ? 'message-user' : 'message-ai');
    div.innerHTML = '<div class="message-bubble">' + renderContent(text) + '</div>';
    messagesEl.appendChild(div);
    chatHistory.push({ role: role === 'user' ? 'user' : 'assistant', content: text });
    while (chatHistory.length > MAX_HISTORY) chatHistory.shift();
    scrollToBottom();
  }

  function addTypingIndicator() {
    var div = document.createElement('div');
    div.className = 'message message-ai';
    div.id = 'typingIndicator';
    div.innerHTML = '<div class="message-bubble"><div class="typing-dots"><span></span><span></span><span></span></div></div>';
    messagesEl.appendChild(div);
    scrollToBottom();
  }

  function removeTypingIndicator() {
    var el = document.getElementById('typingIndicator');
    if (el) el.remove();
  }

  function setSending(state) {
    isWaiting = state;
    sendBtn.disabled = state;
    inputEl.disabled = state;
    if (state) {
      sendBtn.style.cursor = 'not-allowed';
    } else {
      sendBtn.style.cursor = 'pointer';
      inputEl.focus();
    }
  }

  async function sendMessage() {
    var text = inputEl.value.trim();
    if (!text || isWaiting) return;

    inputEl.value = '';
    addMessage('user', text);
    addTypingIndicator();
    setSending(true);

    try {
      var apiMessages = [{ role: 'system', content: SYSTEM_PROMPT }];
      for (var i = 0; i < chatHistory.length; i++) {
        var m = chatHistory[i];
        if (m.role === 'user' || m.role === 'assistant') {
          apiMessages.push({ role: m.role, content: m.content });
        }
      }
      apiMessages = apiMessages.slice(-(MAX_HISTORY + 1));

      var resp = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + DEEPSEEK_KEY
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: apiMessages,
          temperature: 0.8,
          max_tokens: 800
        })
      });

      removeTypingIndicator();

      if (!resp.ok) {
        throw new Error('API error ' + resp.status);
      }

      var data = await resp.json();
      var reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '嗯，让我想想...';
      addMessage('ai', reply);
    } catch (err) {
      removeTypingIndicator();
      addMessage('ai', '哎呀，网络出了点问题，等会儿再试试吧～');
      console.error(err);
    } finally {
      setSending(false);
    }
  }

  sendBtn.addEventListener('click', sendMessage);

  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  if (window.innerWidth > 520) {
    inputEl.focus();
  }

  scrollToBottom();
})();
