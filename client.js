window.__ModuleLoader__.load({
  id: 'dsh-plugin-luck-choice',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useCallback, useRef } = React

    const NS = 'luck-choice'
    const API_URL = '/api/luck-choice/dream'
    const MAX_DREAM = 3000

    const ZH = {
      'launcher.label': '运气选择',
      'header.title': '运气选择',
      'header.subtitle': '当你在两个方向之间打转，把这一票交给一点运气。',
      'close.label': '关闭',
      'left.eyebrow': '命运硬币',
      'left.title': '二选一，各占一半',
      'left.desc': '选项从第一次起就写在这里。每次投掷都独立进行，两边各 50% 概率。',
      'option.follow.title': '依随自己欲望',
      'option.follow.sub': '顺着此刻最想要的方向走',
      'option.follow.sign': '顺',
      'option.oppose.title': '按照自己欲望相反的决定',
      'option.oppose.sub': '有意识地朝相反方向迈一步',
      'option.oppose.sign': '逆',
      'option.prob': '50%',
      'coin.idle': '运',
      'coin.flipping': '…',
      'draw.initial': '投一次硬币',
      'draw.again': '再投一次',
      'draw.spinning': '硬币正在打转…',
      'result.eyebrow': '这次落下来的是',
      'result.source.initial': '初次抽取',
      'result.source.reconfirm': '梦境后的二次确认',
      'result.reconfirmNote': '这是重新独立投出的一票，用来给刚才的解读做二次确认。',
      'result.note': '两项各 50%，本次结果不会记住上一次。',
      'result.empty': '还没有落定。让硬币替你打破僵局。',
      'right.eyebrow': '运气小贴士',
      'right.title': '把昨晚的梦说给我听',
      'right.desc': '写下醒来后还记得的片段。AI 会把它当作一面象征的镜子，回你一则梦境分析和决策提示。',
      'dream.label': '昨晚的梦',
      'dream.placeholder': '例如：我梦见自己站在一扇很高的门前，手里握着一把钥匙，却一直不敢推开……',
      'dream.counter': '{count} / {max}',
      'clear.label': '清空',
      'analyze.idle': '请 AI 解读这个梦',
      'analyze.loading': '正在翻看你的梦…',
      'analyze.again': '重新解读这个梦',
      'error.empty': '先写下一段梦，再请 AI 解读。',
      'error.tooLong': '梦境内容有些长，请控制在 {max} 字以内。',
      'error.auth': 'AI 还没连好。请先在设置里配置一个可用模型，再回来试一次。',
      'error.rateLimit': 'AI 此刻有点忙，稍等一会儿再问一次。',
      'error.quota': '模型额度暂时用完了，稍后再试，或换一个可用模型。',
      'error.timeout': '这个梦有点长，AI 还没读完。可以精简一下再试。',
      'error.busy': '上一段梦还在解读，稍等片刻。',
      'error.badResponse': 'AI 的回应有点模糊，请再解读一次。',
      'error.generic': '这次解读没有等到回应，请再试一次。',
      'analysis.title': '梦境回信',
      'analysis.thinking': '正在读懂梦里的画面…',
      'analysis.thinkingNote': 'AI 正在把象征、情绪和那一点犹疑拼在一起。',
      'analysis.impressionLabel': '梦的画面',
      'analysis.symbolsLabel': '反复出现的线索',
      'analysis.decisionLabel': '给你的决策提示',
      'analysis.decisionNote': '把这句话当作镜子，不必当作命令。',
      'analysis.guidanceLabel': '运气小贴士',
      'analysis.questionLabel': '留给醒着的你',
      'analysis.reconfirm': '再让运气确认一次',
      'analysis.reconfirmBusy': '硬币正在打转…',
      'analysis.reconfirmHint': '重新抽一次，两项仍各占 50%。',
      'analysis.empty': '还没解读。写下梦的片段后，让 AI 递来一面镜子。',
      'footer.note': '运气只负责打破僵局，不替你承担选择。梦境解读是一面象征性的镜子，不是预言或诊断。',
      'status.spinning': '硬币正在打转，结果还没揭晓。',
    }

    const EN = {
      'launcher.label': 'Luck choice',
      'header.title': 'Luck choice',
      'header.subtitle': 'When two directions keep pulling at you, hand this one vote to chance.',
      'close.label': 'Close',
      'left.eyebrow': 'Coin of fate',
      'left.title': 'Two options. Even odds.',
      'left.desc': 'Both options are fixed from the start. Every draw is independent, with a 50% chance for each side.',
      'option.follow.title': 'Follow your desire',
      'option.follow.sub': 'Move in the direction you want most right now',
      'option.follow.sign': 'F',
      'option.oppose.title': 'Decide the opposite of your desire',
      'option.oppose.sub': 'Take a deliberate step against that pull',
      'option.oppose.sign': 'O',
      'option.prob': '50%',
      'coin.idle': '?',
      'coin.flipping': '…',
      'draw.initial': 'Flip the coin',
      'draw.again': 'Flip again',
      'draw.spinning': 'The coin is spinning…',
      'result.eyebrow': 'This time it landed on',
      'result.source.initial': 'First draw',
      'result.source.reconfirm': 'Second confirmation after the dream',
      'result.reconfirmNote': 'This is a fresh, independent draw to confirm the reading above.',
      'result.note': 'Each option stays at 50%. This draw does not remember the last one.',
      'result.empty': 'Nothing has landed yet. Let the coin break the tie.',
      'right.eyebrow': 'Luck notes',
      'right.title': "Tell me last night's dream",
      'right.desc': 'Write down what you still remember. The AI treats it as a symbolic mirror and returns a dream reflection with a decision cue.',
      'dream.label': "Last night's dream",
      'dream.placeholder': 'For example: I stood before a very tall door, holding a key, but I kept hesitating to push it open…',
      'dream.counter': '{count} / {max}',
      'clear.label': 'Clear',
      'analyze.idle': 'Ask AI to read this dream',
      'analyze.loading': 'Reading your dream…',
      'analyze.again': 'Read this dream again',
      'error.empty': 'Write a dream first, then ask the AI.',
      'error.tooLong': 'That dream is a little long. Keep it within {max} characters.',
      'error.auth': 'AI is not connected yet. Set up a working model in Settings, then come back.',
      'error.rateLimit': 'AI is a little busy right now. Try again in a moment.',
      'error.quota': 'The model quota is temporarily used up. Try again later or switch to another model.',
      'error.timeout': 'This dream is taking a while. Try shortening it and asking again.',
      'error.busy': 'Another dream is still being read. Give it a moment.',
      'error.badResponse': "The AI's answer came back a little blurry. Please ask again.",
      'error.generic': 'No answer came back this time. Please try again.',
      'analysis.title': 'Dream reply',
      'analysis.thinking': 'Reading the pictures in your dream…',
      'analysis.thinkingNote': 'The AI is gathering the symbols, the feelings, and that small knot of hesitation.',
      'analysis.impressionLabel': "The dream's picture",
      'analysis.symbolsLabel': 'Recurring clues',
      'analysis.decisionLabel': 'Your decision cue',
      'analysis.decisionNote': 'Use it as a mirror, not as an order.',
      'analysis.guidanceLabel': 'Luck notes',
      'analysis.questionLabel': 'A question for the awake you',
      'analysis.reconfirm': 'Let luck confirm once more',
      'analysis.reconfirmBusy': 'The coin is spinning…',
      'analysis.reconfirmHint': 'A fresh draw, still 50% for each option.',
      'analysis.empty': 'No reading yet. Write a dream, and let the AI hand you a mirror.',
      'footer.note': 'Luck only breaks the tie; it does not carry the choice for you. A dream reading is a symbolic mirror, not a prophecy or a diagnosis.',
      'status.spinning': 'The coin is spinning; the result is not in yet.',
    }

    const OPTION_META = [
      { id: 'follow', titleKey: 'option.follow.title', subKey: 'option.follow.sub', signKey: 'option.follow.sign' },
      { id: 'oppose', titleKey: 'option.oppose.title', subKey: 'option.oppose.sub', signKey: 'option.oppose.sign' },
    ]

    const ERROR_KEYS = {
      EMPTY: 'error.empty',
      TOO_LONG: 'error.tooLong',
      DREAM_TOO_LONG: 'error.tooLong',
      NO_MODEL: 'error.auth',
      AUTH: 'error.auth',
      RATE_LIMIT: 'error.rateLimit',
      QUOTA: 'error.quota',
      TIMEOUT: 'error.timeout',
      BUSY: 'error.busy',
      BAD_RESPONSE: 'error.badResponse',
    }

    const CSS = `
      .lc-overlay {
        position: fixed;
        inset: 0;
        z-index: 1200;
        display: flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        padding: 20px;
        overflow-y: auto;
        overscroll-behavior: contain;
        background: rgba(10, 9, 7, 0.46);
        backdrop-filter: blur(4px);
        pointer-events: auto;
        color: var(--dsw-alias-label-primary);
        font-family: inherit;
        text-align: left;
      }
      .lc-dialog {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        width: min(980px, 100%);
        max-height: calc(100vh - 40px);
        max-height: calc(100dvh - 40px);
        margin: auto;
        overflow: hidden;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 18px;
        background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-base));
        color: var(--dsw-alias-label-primary);
        box-shadow: 0 24px 80px rgba(0, 0, 0, 0.28), 0 2px 10px rgba(0, 0, 0, 0.12);
        outline: none;
      }
      .lc-dialog *, .lc-dialog *::before, .lc-dialog *::after { box-sizing: border-box; }
      .lc-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
        padding: 20px 24px 17px;
        border-bottom: 1px solid var(--dsw-alias-border-l1);
        flex: none;
      }
      .lc-heading { display: flex; align-items: center; gap: 13px; min-width: 0; }
      .lc-heading-icon {
        width: 40px;
        height: 40px;
        flex: none;
        display: grid;
        place-items: center;
        border-radius: 12px;
        background: var(--dsw-alias-bg-layer-2);
        border: 1px solid var(--dsw-alias-border-l1);
      }
      .lc-title {
        margin: 0;
        font-size: 20px;
        line-height: 1.25;
        font-weight: 680;
        letter-spacing: 0.02em;
        color: var(--dsw-alias-label-primary);
      }
      .lc-subtitle {
        margin: 5px 0 0;
        font-size: 13px;
        line-height: 1.55;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-close {
        appearance: none;
        flex: none;
        width: 32px;
        height: 32px;
        display: grid;
        place-items: center;
        padding: 0;
        border: 1px solid transparent;
        border-radius: 9px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }
      .lc-close:hover {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        border-color: var(--dsw-alias-border-l1);
      }
      .lc-body {
        display: grid;
        grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
        gap: 18px;
        align-items: start;
        padding: 20px 24px 22px;
        overflow-y: auto;
        min-height: 0;
      }
      .lc-pane {
        min-width: 0;
        display: flex;
        flex-direction: column;
        padding: 18px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 14px;
        background: var(--dsw-alias-bg-layer-1);
      }
      .lc-eyebrow {
        margin: 0 0 5px;
        font-size: 11px;
        line-height: 1.4;
        font-weight: 650;
        letter-spacing: 0.09em;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-pane-title {
        margin: 0;
        font-size: 16px;
        line-height: 1.4;
        font-weight: 650;
        color: var(--dsw-alias-label-primary);
      }
      .lc-pane-desc {
        margin: 6px 0 0;
        font-size: 12.5px;
        line-height: 1.65;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-pane-divider {
        height: 1px;
        margin: 14px 0;
        background: var(--dsw-alias-border-l1);
        flex: none;
      }
      .lc-coin-stage {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 148px;
        padding: 6px 0 12px;
      }
      .lc-coin-halo {
        position: absolute;
        width: 148px;
        height: 148px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(219, 164, 56, 0.22) 0%, rgba(219, 164, 56, 0.06) 46%, transparent 70%);
        pointer-events: none;
      }
      .lc-coin {
        position: relative;
        width: 112px;
        height: 112px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: radial-gradient(circle at 34% 28%, #ffe9a8 0%, #f2c35b 38%, #d99a2b 78%, #b97a1e 100%);
        box-shadow: inset 0 0 0 6px rgba(124, 79, 9, 0.26), inset 0 0 0 9px rgba(255, 238, 176, 0.45), 0 10px 24px rgba(126, 76, 10, 0.28);
        color: #6e4308;
        transform-style: preserve-3d;
      }
      .lc-coin::after {
        content: "";
        position: absolute;
        inset: 15px;
        border-radius: 50%;
        border: 1px dashed rgba(122, 73, 7, 0.42);
        pointer-events: none;
      }
      .lc-coin-glyph {
        position: relative;
        z-index: 1;
        font-family: "Noto Serif SC", "Songti SC", "STSong", Georgia, serif;
        font-size: 36px;
        line-height: 1;
        font-weight: 800;
        letter-spacing: 0;
      }
      .lc-coin--spinning { animation: lc-flip 0.82s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
      @keyframes lc-flip {
        0% { transform: rotateY(0deg) scale(0.96); }
        45% { transform: rotateY(720deg) scale(1.05); }
        100% { transform: rotateY(1080deg) scale(1); }
      }
      .lc-options {
        list-style: none;
        display: grid;
        gap: 8px;
        margin: 0 0 14px;
        padding: 0;
      }
      .lc-option {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 11px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 11px;
        background: var(--dsw-alias-bg-layer-2);
        transition: border-color 0.18s ease, background 0.18s ease;
      }
      .lc-option--active { border-color: var(--dsw-alias-brand-primary); }
      .lc-option-sign {
        flex: none;
        width: 27px;
        height: 27px;
        display: grid;
        place-items: center;
        border-radius: 8px;
        border: 1px solid var(--dsw-alias-border-l2);
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        font-weight: 700;
        line-height: 1;
      }
      .lc-option-text { flex: 1; min-width: 0; }
      .lc-option-title {
        display: block;
        font-size: 13.5px;
        line-height: 1.4;
        font-weight: 620;
        color: var(--dsw-alias-label-primary);
        overflow-wrap: anywhere;
      }
      .lc-option-sub {
        display: block;
        margin-top: 2px;
        font-size: 11.5px;
        line-height: 1.45;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-option-prob {
        flex: none;
        align-self: flex-start;
        padding: 2px 7px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 999px;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        line-height: 1.45;
        font-variant-numeric: tabular-nums;
      }
      .lc-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 38px;
        padding: 8px 14px;
        border: 1px solid transparent;
        border-radius: 11px;
        font: inherit;
        font-size: 13px;
        line-height: 1.4;
        font-weight: 640;
        cursor: pointer;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease, opacity 0.16s ease, transform 0.08s ease;
      }
      .lc-btn:active:not(:disabled) { transform: translateY(1px); }
      .lc-btn:disabled { cursor: not-allowed; opacity: 0.55; }
      .lc-btn--block { width: 100%; }
      .lc-btn--primary {
        background: var(--dsw-alias-label-primary);
        color: var(--dsw-alias-bg-base);
        border-color: var(--dsw-alias-label-primary);
      }
      .lc-btn--primary:hover:not(:disabled) { opacity: 0.88; }
      .lc-btn--secondary {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        border-color: var(--dsw-alias-border-l2);
      }
      .lc-btn--secondary:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); }
      .lc-btn--confirm { width: 100%; }
      .lc-result {
        margin-top: 2px;
        padding: 13px 14px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 12px;
        background: var(--dsw-alias-bg-layer-2);
        min-height: 92px;
      }
      .lc-result-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px 10px;
      }
      .lc-result-eyebrow {
        font-size: 11px;
        line-height: 1.4;
        font-weight: 650;
        letter-spacing: 0.08em;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-result-source {
        padding: 2px 7px;
        border-radius: 999px;
        border: 1px solid var(--dsw-alias-border-l2);
        font-size: 10.5px;
        line-height: 1.45;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-result-source--confirm {
        border-color: var(--dsw-alias-brand-primary);
        color: var(--dsw-alias-brand-primary);
      }
      .lc-result-choice {
        display: flex;
        align-items: center;
        gap: 9px;
        margin-top: 8px;
        font-size: 17px;
        line-height: 1.4;
        font-weight: 720;
        color: var(--dsw-alias-label-primary);
        overflow-wrap: anywhere;
      }
      .lc-result-sign {
        flex: none;
        width: 28px;
        height: 28px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: #e9b64c;
        border: 1px solid #b77a20;
        color: #6e4308;
        font-size: 13px;
        line-height: 1;
        font-weight: 800;
      }
      .lc-result-note {
        margin: 7px 0 0;
        font-size: 12px;
        line-height: 1.6;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-result-empty {
        margin: 9px 0 0;
        font-size: 12.5px;
        line-height: 1.65;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-field { display: block; }
      .lc-field-label {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin: 0 0 7px;
        font-size: 12px;
        line-height: 1.4;
        font-weight: 620;
        color: var(--dsw-alias-label-primary);
      }
      .lc-textarea {
        display: block;
        width: 100%;
        min-height: 132px;
        max-height: 280px;
        padding: 11px 12px;
        resize: vertical;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 11px;
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 13px;
        line-height: 1.65;
        outline: none;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }
      .lc-textarea::placeholder { color: var(--dsw-alias-label-secondary); opacity: 0.78; }
      .lc-textarea:focus {
        border-color: var(--dsw-alias-brand-primary);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent);
      }
      .lc-form-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        min-height: 26px;
        margin: 5px 0 8px;
      }
      .lc-count {
        font-size: 11.5px;
        line-height: 1.4;
        color: var(--dsw-alias-label-secondary);
        font-variant-numeric: tabular-nums;
      }
      .lc-count--warn { color: var(--dsw-alias-state-warn-primary); }
      .lc-clear {
        appearance: none;
        padding: 4px 7px;
        border: 0;
        border-radius: 7px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        font-size: 12px;
        line-height: 1.4;
        cursor: pointer;
      }
      .lc-clear:hover:not(:disabled) {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
      .lc-clear:disabled { opacity: 0.45; cursor: default; }
      .lc-alert {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin: 10px 0 0;
        padding: 9px 11px;
        border: 1px solid var(--dsw-alias-state-error-primary);
        border-radius: 10px;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        font-size: 12.5px;
        line-height: 1.6;
      }
      .lc-alert-icon {
        flex: none;
        margin-top: 2px;
        color: var(--dsw-alias-state-error-primary);
      }
      .lc-analysis {
        margin-top: 13px;
        padding-top: 14px;
        border-top: 1px solid var(--dsw-alias-border-l1);
        animation: lc-rise 0.24s ease-out both;
      }
      @keyframes lc-rise {
        from { opacity: 0; transform: translateY(5px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .lc-analysis--loading {
        padding: 14px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 12px;
        background: var(--dsw-alias-bg-layer-2);
      }
      .lc-analysis-head {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 9px;
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 1.4;
        font-weight: 650;
      }
      .lc-analysis-head svg { color: var(--dsw-alias-brand-primary); flex: none; }
      .lc-analysis-empty {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        margin-top: 13px;
        padding: 14px;
        border: 1px dashed var(--dsw-alias-border-l2);
        border-radius: 12px;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-analysis-empty-icon {
        flex: none;
        width: 28px;
        height: 28px;
        display: grid;
        place-items: center;
        border-radius: 9px;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-brand-primary);
      }
      .lc-analysis-empty p { margin: 2px 0 0; font-size: 12.5px; line-height: 1.65; }
      .lc-loading-note { margin: 0 0 15px; font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-secondary); }
      .lc-skeleton {
        height: 10px;
        margin-top: 9px;
        border-radius: 6px;
        background: var(--dsw-alias-border-l1);
        animation: lc-breathe 1.5s ease-in-out infinite;
      }
      .lc-skeleton--wide { width: 94%; }
      .lc-skeleton--short { width: 58%; }
      @keyframes lc-breathe {
        0%, 100% { opacity: 0.5; }
        50% { opacity: 1; }
      }
      .lc-block-label {
        margin: 0 0 5px;
        font-size: 11px;
        line-height: 1.4;
        font-weight: 650;
        letter-spacing: 0.08em;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-analysis-section { margin-top: 12px; }
      .lc-analysis-section:first-of-type { margin-top: 0; }
      .lc-impression, .lc-guidance, .lc-question-text {
        margin: 0;
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 1.75;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .lc-symbol-list {
        list-style: none;
        display: grid;
        gap: 7px;
        margin: 0;
        padding: 0;
      }
      .lc-symbol {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        padding: 8px 10px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 10px;
        background: var(--dsw-alias-bg-layer-2);
      }
      .lc-symbol-mark {
        flex: none;
        margin-top: 4px;
        color: #c8922d;
      }
      .lc-symbol-text { min-width: 0; }
      .lc-symbol-image {
        display: block;
        font-size: 12.5px;
        line-height: 1.5;
        font-weight: 630;
        color: var(--dsw-alias-label-primary);
        overflow-wrap: anywhere;
      }
      .lc-symbol-meaning {
        display: block;
        margin-top: 2px;
        font-size: 12px;
        line-height: 1.6;
        color: var(--dsw-alias-label-secondary);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .lc-verdict {
        display: flex;
        align-items: flex-start;
        gap: 11px;
        margin-top: 13px;
        padding: 12px 13px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 12px;
        background: var(--dsw-alias-bg-layer-2);
      }
      .lc-verdict-sign {
        flex: none;
        width: 31px;
        height: 31px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: #e9b64c;
        border: 1px solid #b77a20;
        color: #6e4308;
        font-size: 14px;
        line-height: 1;
        font-weight: 800;
      }
      .lc-verdict-body { min-width: 0; }
      .lc-verdict-choice {
        margin-top: 1px;
        font-size: 16px;
        line-height: 1.45;
        font-weight: 720;
        color: var(--dsw-alias-label-primary);
        overflow-wrap: anywhere;
      }
      .lc-verdict-note {
        margin: 5px 0 0;
        font-size: 11.5px;
        line-height: 1.55;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-question {
        margin-top: 13px;
        padding-left: 12px;
        border-left: 2px solid var(--dsw-alias-brand-primary);
      }
      .lc-question .lc-block-label { margin-bottom: 4px; }
      .lc-reconfirm {
        margin-top: 16px;
        padding-top: 13px;
        border-top: 1px solid var(--dsw-alias-border-l1);
      }
      .lc-hint {
        margin: 7px 0 0;
        text-align: center;
        font-size: 11px;
        line-height: 1.5;
        color: var(--dsw-alias-label-secondary);
      }
      .lc-footer {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        flex: none;
        padding: 11px 24px 13px;
        border-top: 1px solid var(--dsw-alias-border-l1);
        color: var(--dsw-alias-label-secondary);
        font-size: 11.5px;
        line-height: 1.6;
      }
      .lc-footer svg { flex: none; margin-top: 2px; color: #c8922d; }
      .lc-footer p { margin: 0; }
      .lc-launcher {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        height: 34px;
        padding: 0 9px;
        border: 1px solid transparent;
        border-radius: 9px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        font-size: 12.5px;
        line-height: 1.4;
        font-weight: 560;
        white-space: nowrap;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }
      .lc-launcher:hover {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
      .lc-launcher--wide { width: 100%; justify-content: flex-start; padding: 0 10px; }
      .lc-launcher--rail { width: 34px; margin: 0 auto; padding: 0; }
      .lc-launcher-icon { display: grid; place-items: center; flex: none; width: 20px; height: 20px; }
      .lc-launcher-label { overflow: hidden; text-overflow: ellipsis; }
      .lc-sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .lc-btn:focus-visible, .lc-close:focus-visible, .lc-launcher:focus-visible, .lc-clear:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      @media (max-width: 820px) {
        .lc-overlay { padding: 10px; align-items: flex-start; }
        .lc-dialog { max-height: calc(100vh - 20px); max-height: calc(100dvh - 20px); border-radius: 15px; }
        .lc-header { padding: 15px 16px 13px; }
        .lc-heading-icon { width: 36px; height: 36px; border-radius: 10px; }
        .lc-title { font-size: 18px; }
        .lc-subtitle { font-size: 12px; }
        .lc-body { grid-template-columns: minmax(0, 1fr); gap: 13px; padding: 14px 14px 16px; }
        .lc-pane { padding: 15px; }
        .lc-footer { padding: 10px 16px 11px; font-size: 11px; }
        .lc-coin-stage { min-height: 132px; }
        .lc-coin { width: 98px; height: 98px; }
        .lc-coin-glyph { font-size: 32px; }
      }
      @media (max-width: 420px) {
        .lc-overlay { padding: 0; }
        .lc-dialog { width: 100%; max-height: 100vh; max-height: 100dvh; border-radius: 0; border-left: 0; border-right: 0; }
        .lc-header { padding: 13px 14px 12px; }
        .lc-body { padding: 12px 12px 14px; }
        .lc-pane { padding: 13px; }
        .lc-title { font-size: 17px; }
        .lc-btn { min-height: 40px; }
        .lc-footer { padding: 9px 14px 10px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .lc-coin--spinning { animation: none; }
        .lc-analysis { animation: none; }
        .lc-skeleton { animation: none; opacity: 0.75; }
        .lc-btn, .lc-close, .lc-launcher, .lc-option, .lc-textarea { transition: none; }
      }
    `

    function createStore(initial) {
      let value = initial
      const listeners = new Set()
      return {
        get() { return value },
        set(next) {
          if (Object.is(next, value)) return
          value = next
          for (const listener of Array.from(listeners)) {
            try { listener() } catch { /* one bad listener must not stop the rest */ }
          }
        },
        subscribe(listener) {
          listeners.add(listener)
          return () => listeners.delete(listener)
        },
      }
    }

    const openStore = createStore(false)

    function useStore(store) {
      const [value, setValue] = useState(() => store.get())
      useEffect(() => store.subscribe(() => setValue(store.get())), [store])
      return value
    }

    function useLocaleRevision(ctx) {
      const [, setRevision] = useState(0)
      useEffect(() => {
        if (!ctx.locale || typeof ctx.locale.subscribe !== 'function') return undefined
        return ctx.locale.subscribe(() => setRevision((revision) => revision + 1))
      }, [ctx])
    }

    function optionMeta(choice) {
      return choice === 'oppose' ? OPTION_META[1] : OPTION_META[0]
    }

    function prefersReducedMotion() {
      try {
        return typeof window !== 'undefined'
          && typeof window.matchMedia === 'function'
          && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      } catch {
        return false
      }
    }

    function flipBit() {
      try {
        const source = (typeof window !== 'undefined' && window.crypto) || globalThis.crypto
        if (source && typeof source.getRandomValues === 'function') {
          const buffer = new Uint32Array(1)
          source.getRandomValues(buffer)
          return buffer[0] & 1
        }
      } catch {
        // fall through to Math.random
      }
      return Math.random() < 0.5 ? 0 : 1
    }

    function CoinIcon(props) {
      const size = props && props.size ? props.size : 24
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': 'true',
        focusable: 'false',
      },
        h('circle', { cx: 12, cy: 12, r: 9.3, fill: '#E9B64C' }),
        h('circle', { cx: 12, cy: 12, r: 9.3, stroke: '#B77A20', strokeWidth: 1.4 }),
        h('circle', { cx: 12, cy: 12, r: 6.4, stroke: '#FFF0BD', strokeWidth: 0.9, opacity: 0.85 }),
        h('path', {
          d: 'M12 6.6L13.2 10.4L17 11.6L13.2 12.8L12 16.6L10.8 12.8L7 11.6L10.8 10.4Z',
          fill: '#7A4A0A',
        }),
      )
    }

    function SparkleIcon(props) {
      const size = props && props.size ? props.size : 16
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': 'true',
        focusable: 'false',
      },
        h('path', {
          d: 'M12 3.2L14.3 9.7L20.8 12L14.3 14.3L12 20.8L9.7 14.3L3.2 12L9.7 9.7L12 3.2Z',
          fill: 'currentColor',
        }),
      )
    }

    function CloseIcon() {
      return h('svg', {
        width: 16,
        height: 16,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': 'true',
        focusable: 'false',
      },
        h('path', {
          d: 'M6 6L18 18M18 6L6 18',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
        }),
      )
    }

    function AlertIcon() {
      return h('svg', {
        width: 15,
        height: 15,
        viewBox: '0 0 24 24',
        fill: 'none',
        'aria-hidden': 'true',
        focusable: 'false',
      },
        h('circle', { cx: 12, cy: 12, r: 9, stroke: 'currentColor', strokeWidth: 1.7 }),
        h('path', { d: 'M12 7.3V13', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' }),
        h('circle', { cx: 12, cy: 16.4, r: 1, fill: 'currentColor' }),
      )
    }

    function Launcher(props) {
      const ctx = props.ctx
      useLocaleRevision(ctx)
      const t = ctx.locale.bind(NS)
      const label = t('launcher.label')
      const wide = !!props.wide
      return h('button', {
        type: 'button',
        className: 'lc-launcher ' + (wide ? 'lc-launcher--wide' : 'lc-launcher--rail'),
        title: label,
        'aria-label': label,
        'aria-haspopup': 'dialog',
        onClick: () => openStore.set(true),
      },
        h('span', { className: 'lc-launcher-icon' }, h(CoinIcon, { size: 20 })),
        wide ? h('span', { className: 'lc-launcher-label' }, label) : null,
      )
    }

    function Overlay(props) {
      const ctx = props.ctx
      useLocaleRevision(ctx)
      const t = ctx.locale.bind(NS)
      const open = useStore(openStore)
      const [dream, setDream] = useState('')
      const [analysis, setAnalysis] = useState(null)
      const [errorCode, setErrorCode] = useState(null)
      const [analyzing, setAnalyzing] = useState(false)
      const [spinning, setSpinning] = useState(false)
      const [result, setResult] = useState(null)
      const [spinKey, setSpinKey] = useState(0)
      const dialogRef = useRef(null)
      const coinStageRef = useRef(null)
      const timerRef = useRef(null)
      const abortRef = useRef(null)

      const options = OPTION_META.map((meta) => ({
        id: meta.id,
        title: t(meta.titleKey),
        sub: t(meta.subKey),
        sign: t(meta.signKey),
      }))

      const close = useCallback(() => {
        if (timerRef.current) {
          clearTimeout(timerRef.current)
          timerRef.current = null
        }
        setSpinning(false)
        if (abortRef.current) {
          abortRef.current.abort()
          abortRef.current = null
        }
        setAnalyzing(false)
        openStore.set(false)
      }, [])

      useEffect(() => () => {
        if (timerRef.current) clearTimeout(timerRef.current)
        if (abortRef.current) abortRef.current.abort()
      }, [])

      useEffect(() => {
        if (!open) return undefined
        const previous = document.activeElement
        const focusTimer = setTimeout(() => {
          try { if (dialogRef.current) dialogRef.current.focus() } catch { /* ignore */ }
        }, 0)

        const onKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            close()
            return
          }
          if (event.key !== 'Tab') return
          const root = dialogRef.current
          if (!root) return
          const focusable = Array.from(root.querySelectorAll(
            'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          )).filter((element) => element.getClientRects().length > 0)
          if (focusable.length === 0) {
            event.preventDefault()
            root.focus()
            return
          }
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          const active = document.activeElement
          const inside = root.contains(active)
          if (event.shiftKey) {
            if (!inside || active === first || active === root) {
              event.preventDefault()
              last.focus()
            }
          } else if (!inside || active === last) {
            event.preventDefault()
            first.focus()
          }
        }

        window.addEventListener('keydown', onKeyDown, true)
        return () => {
          clearTimeout(focusTimer)
          window.removeEventListener('keydown', onKeyDown, true)
          try {
            if (previous && previous.isConnected && typeof previous.focus === 'function') {
              previous.focus({ preventScroll: true })
            }
          } catch { /* ignore */ }
        }
      }, [open, close])

      const drawChoice = useCallback((source) => {
        if (spinning) return
        const choice = flipBit() === 0 ? 'follow' : 'oppose'
        if (timerRef.current) {
          clearTimeout(timerRef.current)
          timerRef.current = null
        }
        setResult(null)
        setSpinning(true)
        setSpinKey((key) => key + 1)
        const delay = prefersReducedMotion() ? 300 : 820
        timerRef.current = setTimeout(() => {
          timerRef.current = null
          setResult({ choice, source })
          setSpinning(false)
          if (source === 'reconfirm') {
            try {
              if (coinStageRef.current && typeof coinStageRef.current.scrollIntoView === 'function') {
                coinStageRef.current.scrollIntoView({
                  block: 'center',
                  behavior: prefersReducedMotion() ? 'auto' : 'smooth',
                })
              }
            } catch { /* ignore */ }
          }
        }, delay)
      }, [spinning])

      const handleDreamChange = useCallback((event) => {
        const value = event && event.target ? event.target.value : ''
        if (abortRef.current) {
          abortRef.current.abort()
          abortRef.current = null
          setAnalyzing(false)
        }
        setDream(value)
        setAnalysis(null)
        setErrorCode(null)
      }, [])

      const handleClear = useCallback(() => {
        if (abortRef.current) {
          abortRef.current.abort()
          abortRef.current = null
          setAnalyzing(false)
        }
        setDream('')
        setAnalysis(null)
        setErrorCode(null)
      }, [])

      const analyzeDream = useCallback(async () => {
        if (abortRef.current) return
        const value = dream.trim()
        if (!value) {
          setErrorCode('EMPTY')
          return
        }
        if (value.length > MAX_DREAM) {
          setErrorCode('TOO_LONG')
          return
        }
        const controller = new AbortController()
        abortRef.current = controller
        setErrorCode(null)
        setAnalysis(null)
        setAnalyzing(true)
        try {
          const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dream: value }),
            signal: controller.signal,
          })
          let payload = null
          try { payload = await response.json() } catch { payload = null }
          if (!response.ok || !payload || payload.ok !== true) {
            const code = payload && payload.error && typeof payload.error.code === 'string'
              ? payload.error.code
              : 'UPSTREAM'
            if (abortRef.current === controller) setErrorCode(code)
            return
          }
          const data = payload.data
          if (!data || typeof data.impression !== 'string' || typeof data.guidance !== 'string'
            || (data.decision !== 'follow' && data.decision !== 'oppose')) {
            if (abortRef.current === controller) setErrorCode('BAD_RESPONSE')
            return
          }
          const symbols = []
          for (const item of Array.isArray(data.symbols) ? data.symbols : []) {
            if (symbols.length >= 3) break
            if (!item || typeof item !== 'object') continue
            const image = typeof item.image === 'string' ? item.image : ''
            const meaning = typeof item.meaning === 'string' ? item.meaning : ''
            if (image) symbols.push({ image, meaning })
          }
          if (abortRef.current === controller) {
            setAnalysis({
              impression: data.impression,
              symbols,
              decision: data.decision,
              guidance: data.guidance,
              question: typeof data.question === 'string' ? data.question : '',
            })
            setErrorCode(null)
          }
        } catch (error) {
          if (error && error.name === 'AbortError') return
          if (abortRef.current === controller) setErrorCode('NETWORK')
        } finally {
          if (abortRef.current === controller) {
            abortRef.current = null
            setAnalyzing(false)
          }
        }
      }, [dream])

      if (!open) return h('style', null, CSS)

      const currentOption = result ? options.find((option) => option.id === result.choice) : null
      const coinGlyph = spinning
        ? t('coin.flipping')
        : currentOption
          ? currentOption.sign
          : t('coin.idle')

      const errorKey = errorCode ? ERROR_KEYS[errorCode] : null
      const errorText = errorKey
        ? (errorCode === 'TOO_LONG' || errorCode === 'DREAM_TOO_LONG'
          ? t(errorKey, { max: MAX_DREAM })
          : t(errorKey))
        : null

      const decisionOption = analysis
        ? options.find((option) => option.id === analysis.decision)
        : null

      const renderAnalysis = () => {
        if (analyzing) {
          return h('div', { className: 'lc-analysis lc-analysis--loading', 'aria-busy': 'true' },
            h('div', { className: 'lc-analysis-head' },
              h(SparkleIcon, { size: 16 }),
              h('span', null, t('analysis.thinking')),
            ),
            h('p', { className: 'lc-loading-note' }, t('analysis.thinkingNote')),
            h('div', { className: 'lc-skeleton lc-skeleton--wide' }),
            h('div', { className: 'lc-skeleton' }),
            h('div', { className: 'lc-skeleton lc-skeleton--short' }),
            h('div', { className: 'lc-skeleton lc-skeleton--short' }),
          )
        }
        if (!analysis) {
          return h('div', { className: 'lc-analysis-empty' },
            h('div', { className: 'lc-analysis-empty-icon' }, h(SparkleIcon, { size: 18 })),
            h('p', null, t('analysis.empty')),
          )
        }
        return h('article', { className: 'lc-analysis' },
          h('div', { className: 'lc-analysis-head' },
            h(SparkleIcon, { size: 16 }),
            h('span', null, t('analysis.title')),
          ),
          h('div', { className: 'lc-analysis-section' },
            h('div', { className: 'lc-block-label' }, t('analysis.impressionLabel')),
            h('p', { className: 'lc-impression' }, analysis.impression),
          ),
          analysis.symbols.length > 0
            ? h('div', { className: 'lc-analysis-section' },
              h('div', { className: 'lc-block-label' }, t('analysis.symbolsLabel')),
              h('ul', { className: 'lc-symbol-list' },
                analysis.symbols.map((symbol, index) => h('li', { className: 'lc-symbol', key: index },
                  h('span', { className: 'lc-symbol-mark', 'aria-hidden': 'true' }, '◆'),
                  h('span', { className: 'lc-symbol-text' },
                    h('span', { className: 'lc-symbol-image' }, symbol.image),
                    symbol.meaning ? h('span', { className: 'lc-symbol-meaning' }, symbol.meaning) : null,
                  ),
                )),
              ),
            )
            : null,
          h('div', { className: 'lc-verdict' },
            h('div', { className: 'lc-verdict-sign', 'aria-hidden': 'true' }, decisionOption ? decisionOption.sign : ''),
            h('div', { className: 'lc-verdict-body' },
              h('div', { className: 'lc-block-label' }, t('analysis.decisionLabel')),
              h('div', { className: 'lc-verdict-choice' }, decisionOption ? decisionOption.title : ''),
              h('p', { className: 'lc-verdict-note' }, t('analysis.decisionNote')),
            ),
          ),
          h('div', { className: 'lc-analysis-section' },
            h('div', { className: 'lc-block-label' }, t('analysis.guidanceLabel')),
            h('p', { className: 'lc-guidance' }, analysis.guidance),
          ),
          analysis.question
            ? h('div', { className: 'lc-question' },
              h('div', { className: 'lc-block-label' }, t('analysis.questionLabel')),
              h('p', { className: 'lc-question-text' }, analysis.question),
            )
            : null,
          h('div', { className: 'lc-reconfirm' },
            h('button', {
              type: 'button',
              className: 'lc-btn lc-btn--secondary lc-btn--confirm',
              onClick: () => drawChoice('reconfirm'),
              disabled: spinning,
              'aria-describedby': 'lc-reconfirm-hint',
            },
              h(SparkleIcon, { size: 15 }),
              h('span', null, spinning ? t('analysis.reconfirmBusy') : t('analysis.reconfirm')),
            ),
            h('p', { id: 'lc-reconfirm-hint', className: 'lc-hint' }, t('analysis.reconfirmHint')),
          ),
        )
      }

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('div', {
          className: 'lc-overlay',
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) close()
          },
        },
          h('div', {
            className: 'lc-dialog',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': 'lc-title',
            'aria-describedby': 'lc-subtitle',
            tabIndex: -1,
            ref: dialogRef,
          },
            h('header', { className: 'lc-header' },
              h('div', { className: 'lc-heading' },
                h('div', { className: 'lc-heading-icon', 'aria-hidden': 'true' }, h(CoinIcon, { size: 29 })),
                h('div', null,
                  h('h2', { className: 'lc-title', id: 'lc-title' }, t('header.title')),
                  h('p', { className: 'lc-subtitle', id: 'lc-subtitle' }, t('header.subtitle')),
                ),
              ),
              h('button', {
                type: 'button',
                className: 'lc-close',
                'aria-label': t('close.label'),
                title: t('close.label'),
                onClick: close,
              }, h(CloseIcon)),
            ),
            h('div', { className: 'lc-body' },
              h('section', { className: 'lc-pane', 'aria-label': t('left.eyebrow') },
                h('div', { className: 'lc-eyebrow' }, t('left.eyebrow')),
                h('h3', { className: 'lc-pane-title' }, t('left.title')),
                h('p', { className: 'lc-pane-desc' }, t('left.desc')),
                h('div', { className: 'lc-pane-divider' }),
                h('div', { className: 'lc-coin-stage', ref: coinStageRef },
                  h('div', { className: 'lc-coin-halo', 'aria-hidden': 'true' }),
                  h('div', {
                    key: spinKey,
                    className: 'lc-coin' + (spinning ? ' lc-coin--spinning' : ''),
                    'aria-hidden': 'true',
                  }, h('span', { className: 'lc-coin-glyph' }, coinGlyph)),
                ),
                h('ul', { className: 'lc-options' },
                  options.map((option) => h('li', {
                    key: option.id,
                    className: 'lc-option' + (currentOption && currentOption.id === option.id ? ' lc-option--active' : ''),
                  },
                    h('span', { className: 'lc-option-sign', 'aria-hidden': 'true' }, option.sign),
                    h('span', { className: 'lc-option-text' },
                      h('span', { className: 'lc-option-title' }, option.title),
                      h('span', { className: 'lc-option-sub' }, option.sub),
                    ),
                    h('span', { className: 'lc-option-prob' }, t('option.prob')),
                  )),
                ),
                h('button', {
                  type: 'button',
                  className: 'lc-btn lc-btn--primary lc-btn--block',
                  onClick: () => drawChoice('initial'),
                  disabled: spinning,
                },
                  h(SparkleIcon, { size: 15 }),
                  h('span', null, spinning
                    ? t('draw.spinning')
                    : result
                      ? t('draw.again')
                      : t('draw.initial')),
                ),
                h('div', { className: 'lc-result', role: 'status', 'aria-live': 'polite' },
                  currentOption
                    ? h(React.Fragment, null,
                      h('div', { className: 'lc-result-head' },
                        h('span', { className: 'lc-result-eyebrow' }, t('result.eyebrow')),
                        h('span', {
                          className: 'lc-result-source'
                            + (result.source === 'reconfirm' ? ' lc-result-source--confirm' : ''),
                        }, t(result.source === 'reconfirm' ? 'result.source.reconfirm' : 'result.source.initial')),
                      ),
                      h('div', { className: 'lc-result-choice' },
                        h('span', { className: 'lc-result-sign', 'aria-hidden': 'true' }, currentOption.sign),
                        h('span', null, currentOption.title),
                      ),
                      h('p', { className: 'lc-result-note' }, t(
                        result.source === 'reconfirm' ? 'result.reconfirmNote' : 'result.note',
                      )),
                    )
                    : h('p', { className: 'lc-result-empty' }, spinning ? t('status.spinning') : t('result.empty')),
                ),
              ),
              h('section', { className: 'lc-pane', 'aria-label': t('right.eyebrow') },
                h('div', { className: 'lc-eyebrow' }, t('right.eyebrow')),
                h('h3', { className: 'lc-pane-title' }, t('right.title')),
                h('p', { className: 'lc-pane-desc' }, t('right.desc')),
                h('div', { className: 'lc-pane-divider' }),
                h('label', { className: 'lc-field-label', htmlFor: 'lc-dream' }, t('dream.label')),
                h('textarea', {
                  id: 'lc-dream',
                  className: 'lc-textarea',
                  value: dream,
                  maxLength: MAX_DREAM,
                  placeholder: t('dream.placeholder'),
                  onChange: handleDreamChange,
                  'aria-describedby': 'lc-dream-counter',
                }),
                h('div', { className: 'lc-form-foot' },
                  h('span', {
                    id: 'lc-dream-counter',
                    className: 'lc-count' + (dream.length > MAX_DREAM - 200 ? ' lc-count--warn' : ''),
                  }, t('dream.counter', { count: dream.length, max: MAX_DREAM })),
                  h('button', {
                    type: 'button',
                    className: 'lc-clear',
                    onClick: handleClear,
                    disabled: dream.length === 0 && !analysis && !errorCode && !analyzing,
                  }, t('clear.label')),
                ),
                h('button', {
                  type: 'button',
                  className: 'lc-btn lc-btn--primary lc-btn--block',
                  onClick: analyzeDream,
                  disabled: analyzing,
                },
                  h(SparkleIcon, { size: 15 }),
                  h('span', null, analyzing
                    ? t('analyze.loading')
                    : analysis
                      ? t('analyze.again')
                      : t('analyze.idle')),
                ),
                errorText
                  ? h('div', { className: 'lc-alert', role: 'alert' },
                    h('span', { className: 'lc-alert-icon' }, h(AlertIcon)),
                    h('span', null, errorText),
                  )
                  : null,
                renderAnalysis(),
              ),
            ),
            h('footer', { className: 'lc-footer' },
              h(SparkleIcon, { size: 13 }),
              h('p', null, t('footer.note')),
            ),
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => {
          const disposers = []
          for (const [language, dictionary] of [['zh', ZH], ['en', EN]]) {
            try {
              const dispose = ctx.locale.register(NS, language, dictionary)
              if (typeof dispose === 'function') disposers.push(dispose)
            } catch (error) {
              console.warn('[luck-choice] locale registration failed', language, error)
            }
          }
          return () => {
            for (const dispose of disposers) {
              try { dispose() } catch { /* ignore */ }
            }
          }
        })

        const LauncherEntry = (slotProps) => h(Launcher, { ...(slotProps || {}), ctx })
        const OverlayEntry = (slotProps) => h(Overlay, { ...(slotProps || {}), ctx })

        ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action',
          id: 'luck-choice.launcher',
          order: 10,
          label: ctx.locale.bind(NS)('launcher.label'),
        }, LauncherEntry))

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'luck-choice.overlay',
          order: 80,
        }, OverlayEntry))
      },
    }
  },
})
