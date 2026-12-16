(function (global) {
  'use strict';

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  if (global.GHIBLI_RPG.ChatFilter) return;

  const MAX_GROUP_MEMBERS = 20;
  const MAX_MESSAGE_LEN = 160;
  const MAX_NOTE_LEN = 60;
  const MAX_GROUP_NAME_LEN = 24;

  const SECRET_WITH_SEP_RE = /\bemi[-_\s.:/\\|]+[a-z0-9]{4}[-_\s.:/\\|]+[a-z0-9]{4}\b/i;
  const SECRET_COMPACT_DIGIT_RE = /emi(?=[a-z0-9]*\d)[a-z0-9]{8}/i;
  const SECRET_TEST_RE = /\bemi[-_\s]?test[-_\s]?[a-z0-9]{4}\b/i;

  function containsSecretCode(text, ownUniqueId = '') {
    const s = String(text || '');
    if (!s) return false;
    if (SECRET_WITH_SEP_RE.test(s) || SECRET_TEST_RE.test(s)) return true;

    const compact = s.replace(/[\s\-_.:/\\|*]+/g, '');
    if (SECRET_COMPACT_DIGIT_RE.test(compact)) return true;

    const ownNorm = String(ownUniqueId || '').replace(/[^a-z0-9]/gi, '').toUpperCase();
    if (ownNorm.length >= 6 && compact.toUpperCase().includes(ownNorm)) {
      return true;
    }
    return false;
  }

  const SEVERE_EN_PHRASES = [
    /\bkys\b/i,
    /\bkill\s+(?:your\s*self|urself|ur\s*self)\b/i,
    /\bgo\s+die\b/i,
    /\b(?:send\s+)?nudes\b/i,
    /\bnude\s+pics?\b/i,
    /\bporn(?:hub|o)?\b/i,
    /\bhentai\b/i,
    /\bpedophile\b/i,
    /\brap(?:e|ist|ing)\b/i,
    /\bsuicide\b/i
  ];

  const SEVERE_ZH_TERMS = ['色情', '黄片', '裸照', '约炮', '去死', '自杀'];

  const EN_PROFANITY_EXACT = new Set([
    'fuck', 'fucker', 'fuckers', 'fucking', 'fucked', 'fucks', 'motherfucker', 'motherfucking', 'mofo',
    'shit', 'shits', 'shitty', 'shitting', 'bullshit', 'dipshit', 'horseshit', 'shithead',
    'bitch', 'bitches', 'bitching', 'bitchy', 'sonofabitch',
    'ass', 'asshole', 'assholes', 'dumbass', 'jackass', 'fatass', 'smartass',
    'bastard', 'bastards', 'cunt', 'cunts',
    'dick', 'dicks', 'dickhead', 'cock', 'cocks', 'cocksucker',
    'pussy', 'pussies', 'whore', 'whores', 'slut', 'sluts', 'slutty',
    'fag', 'fags', 'faggot', 'faggots',
    'nigger', 'niggers', 'nigga', 'niggas',
    'retard', 'retards', 'retarded',
    'wanker', 'wankers', 'twat', 'bollocks', 'prick', 'pricks',
    'stfu', 'gtfo', 'wtf', 'lmfao', 'omfg',
    'penis', 'vagina', 'boobs', 'tits', 'titties',
    'nazi', 'nazis', 'hitler',
    'idiot', 'idiots', 'moron', 'morons', 'imbecile'
  ]);

  const EN_PROFANITY_COLLAPSED = new Set([
    'fuk', 'fuker', 'fuking', 'fuked', 'fuks', 'motherfuker', 'motherfuking', 'mofo',
    'shit', 'shits', 'shity', 'shiting', 'bulshit', 'dipshit', 'shithead',
    'bich', 'biches', 'biching', 'bichy', 'bitch', 'bitches',
    'ashole', 'asholes', 'dumbas', 'jackas',
    'bastard', 'cunt', 'dik', 'dikhead', 'cok', 'coksucker',
    'pusy', 'pusies', 'whore', 'slut',
    'fagot', 'niger', 'niga', 'retard', 'retarded',
    'wanker', 'twat', 'boloks', 'prik',
    'stfu', 'gtfo', 'wtf', 'lmfao', 'omfg',
    'penis', 'vagina', 'bobs', 'tities', 'nazi', 'hitler', 'idiot', 'moron'
  ]);

  const EN_WILDCARD_PATTERNS = [
    /^f+[u*@#$!0-9._-]{1,3}c+k+(?:e?r?s?|ing|ed|s)?$/i,
    /^s+h+[i1!*@#$0-9._-]{1,2}t+(?:s|ty|ting|head)?$/i,
    /^b+[i1!*@#$0-9._-]{1,2}t+c+h+(?:es|ing|y)?$/i,
    /^a+[*$s5]{2,}h+[o0*]?l+e+s?$/i,
    /^d+[i1!*@#$]{1,2}c+k+(?:s|head)?$/i,
    /^c+[*u@#$]{1,2}n+t+s?$/i,
    /^p+[*u@#$]{1,2}s+s+y+$/i
  ];

  const EN_BAD_PHRASES = [
    /\bshut\s+(?:the\s+f+u*c*k*\s+)?up\b/gi,
    /\bfuck\s+you\b/gi,
    /\bfuck\s+off\b/gi,
    /\bpiece\s+of\s+shit\b/gi,
    /\bson\s+of\s+a\s+bitch\b/gi
  ];

  const ZH_BAD_TERMS = [
    '操你妈', '草泥马', '妈逼', '傻逼', '沙比', '煞笔', '牛逼', '装逼', '滚蛋',
    '废物', '白痴', '智障', '贱人', '婊子', '畜生', '狗娘', '王八蛋', '混蛋',
    '杂种', '他妈的', '你妈的', '我操', '卧槽', '妈的', '日你', '干你', '操你'
  ];

  const LEET_MAP = {
    '@': 'a',
    '4': 'a',
    '3': 'e',
    '1': 'i',
    '!': 'i',
    '|': 'i',
    '0': 'o',
    '$': 's',
    '5': 's',
    '7': 't',
    '+': 't',
    '8': 'b'
  };

  function decodeLeet(s) {
    let out = '';
    const lower = String(s || '').toLowerCase();
    for (let i = 0; i < lower.length; i++) {
      const ch = lower[i];
      out += LEET_MAP[ch] || ch;
    }
    return out;
  }

  function isEnglishProfaneToken(rawCore) {
    if (!rawCore) return false;
    if (EN_WILDCARD_PATTERNS.some((re) => re.test(rawCore))) return true;

    const stripped = rawCore.replace(/[.\-_/*'`~]+/g, '');
    if (!stripped || stripped.length < 3) return false;
    if (/^\d+$/.test(stripped)) return false;

    const decoded = decodeLeet(stripped).replace(/[^a-z]/g, '');
    if (decoded.length < 3) return false;

    if (EN_PROFANITY_EXACT.has(decoded)) return true;

    const collapsed = decoded.replace(/([a-z])\1+/g, '$1');
    if (EN_PROFANITY_EXACT.has(collapsed) || EN_PROFANITY_COLLAPSED.has(collapsed)) return true;

    const collapsed3 = decoded.replace(/([a-z])\1{2,}/g, '$1$1');
    if (EN_PROFANITY_EXACT.has(collapsed3)) return true;

    return false;
  }

  function filterChatText(rawText, { maxLen = MAX_MESSAGE_LEN, ownUniqueId = '' } = {}) {
    const cleaned = String(rawText || '')
      .replace(/[\u0000-\u001F\u007F\u200B-\u200D\uFEFF]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen);

    if (!cleaned) {
      return { ok: false, blocked: true, code: 'EMPTY_TEXT', filtered: false, text: '' };
    }

    if (containsSecretCode(cleaned, ownUniqueId)) {
      return { ok: false, blocked: true, code: 'SECRET_CODE_BLOCKED', filtered: false, text: '' };
    }

    const normalizedForSevere = decodeLeet(cleaned).replace(/[.\-_/*'`~]+/g, ' ');
    for (const re of SEVERE_EN_PHRASES) {
      if (re.test(cleaned) || re.test(normalizedForSevere)) {
        return { ok: false, blocked: true, code: 'SEVERE_CONTENT_BLOCKED', filtered: false, text: '' };
      }
    }
    for (const term of SEVERE_ZH_TERMS) {
      if (cleaned.includes(term)) {
        return { ok: false, blocked: true, code: 'SEVERE_CONTENT_BLOCKED', filtered: false, text: '' };
      }
    }

    let out = cleaned;
    let filtered = false;

    for (const re of EN_BAD_PHRASES) {
      out = out.replace(re, () => {
        filtered = true;
        return '***';
      });
    }

    out = out.replace(/\b([a-zA-Z@$!103457])(?:[\s.\-_]+([a-zA-Z@$!103457])){2,10}\b/g, (m) => {
      const joined = decodeLeet(m).replace(/[^a-z]/g, '');
      if (EN_PROFANITY_EXACT.has(joined) || EN_PROFANITY_COLLAPSED.has(joined.replace(/([a-z])\1+/g, '$1'))) {
        filtered = true;
        return '***';
      }
      return m;
    });

    const parts = out.split(/(\s+)/);
    for (let i = 0; i < parts.length; i++) {
      const tok = parts[i];
      if (!tok || /^\s+$/.test(tok)) continue;
      const leadMatch = tok.match(/^([("'\[{<]+)?([\s\S]*?)([)"'\]}>,?;:!.~]+)?$/);
      if (!leadMatch) continue;
      const lead = leadMatch[1] || '';
      const core = leadMatch[2] || '';
      const trail = leadMatch[3] || '';
      if (isEnglishProfaneToken(core)) {
        parts[i] = `${lead}***${trail}`;
        filtered = true;
      }
    }
    out = parts.join('');

    for (const term of ZH_BAD_TERMS) {
      if (out.includes(term)) {
        out = out.split(term).join('***');
        filtered = true;
      }
    }

    return {
      ok: true,
      blocked: false,
      filtered,
      text: out.slice(0, maxLen)
    };
  }

  const QUICK_PHRASES = [
    { id: 'qp_hi', zh: '👋 嗨，好久不见！', en: '👋 Hi there! Great to see you!' },
    { id: 'qp_boss', zh: '⚔️ 快来一起组队打 Boss！', en: '⚔️ Want to team up for a Boss battle?' },
    { id: 'qp_cottage', zh: '🏠 我去你小屋串门点赞啦！', en: '🏠 Coming to visit and like your cottage!' },
    { id: 'qp_garden', zh: '🌿 记得来我的后花园看看哦~', en: '🌿 Come check out my backyard garden!' },
    { id: 'qp_bazaar', zh: '🏮 糖巧集市有好东西，快去逛逛！', en: '🏮 Found cool gear in the Bazaar!' },
    { id: 'qp_thanks', zh: '💖 谢谢你，太开心啦！', en: '💖 Thank you so much!' },
    { id: 'qp_wait', zh: '⏳ 稍等我一下，马上就来！', en: '⏳ Wait a moment, on my way!' },
    { id: 'qp_gg', zh: '🎉 配合得太棒了！', en: '🎉 Awesome teamwork!' },
    { id: 'qp_fish', zh: '🎣 一起去鱼塘钓鱼吧！', en: '🎣 Let’s go fishing at the pond!' },
    { id: 'qp_bye', zh: '🌙 我先休息啦，下次再一起玩！', en: '🌙 Heading off now — catch you next time!' }
  ];

  const EMOJIS = [
    '😊', '😄', '🥰', '🥳', '😎', '🤩', '🤗', '👋',
    '👍', '💯', '👏', '💖', '✨', '🌟', '🎉', '🔥', '⚔️',
    '🛡️', '💎', '🌿', '🍓', '🍫', '🏠', '🎣', '🐉'
  ];

  global.GHIBLI_RPG.ChatFilter = {
    MAX_GROUP_MEMBERS,
    MAX_MESSAGE_LEN,
    MAX_NOTE_LEN,
    MAX_GROUP_NAME_LEN,
    QUICK_PHRASES,
    EMOJIS,
    containsSecretCode,
    filterChatText
  };
})(window);
