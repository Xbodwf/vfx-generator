// NeuModal 组件
const NeuModal = (function() {
    let modalRoot = null;
    let styleTag = null;

    const css = `
    .neu-modal-mask { position: fixed; left: 0; top: 0; right: 0; bottom: 0; background: rgba(30, 41, 59, 0.18); z-index: 1000; display: flex; align-items: center; justify-content: center; animation: modalMaskFadeIn 0.3s; }
    @keyframes modalMaskFadeIn { from { opacity: 0; } to { opacity: 1; } }
    .neu-modal { background: #f3f6fa; border-radius: 22px; box-shadow: 8px 8px 24px #d1d9e6, -8px -8px 24px #ffffff; padding: 36px 32px 28px 32px; min-width: 340px; display: flex; flex-direction: column; align-items: center; position: relative; animation: modalPopIn 0.35s cubic-bezier(.39,.575,.565,1); }
    @keyframes modalPopIn { 0% { opacity: 0; transform: scale(0.8) translateY(40px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }
    .neu-modal-title { font-size: 1.18rem; font-weight: 600; color: #374151; margin-bottom: 28px; letter-spacing: 1px; }
    .neu-modal-btns { display: flex; flex-direction: column; gap: 18px; width: 100%; margin-bottom: 18px; }
    .neu-modal-btn { width: 100%; padding: 13px 0; font-size: 1.05rem; font-weight: 500; color: #4f46e5; background: #f3f6fa; border: none; border-radius: 12px; box-shadow: 4px 4px 16px #d1d9e6, -4px -4px 16px #ffffff; cursor: pointer; transition: background 0.18s, color 0.18s, box-shadow 0.18s, transform 0.18s; outline: none; }
    .neu-modal-btn:hover { background: #e0e7ef; color: #6366f1; box-shadow: 0 6px 24px 0 #a5b4fc40; transform: translateY(-2px) scale(1.03); }
    .neu-modal-close {
        position: absolute;
        top: 12px;
        right: 16px;
        background: none;
        border: none;
        cursor: pointer;
        border-radius: 50%;
        width: 32px;
        height: 32px;
        transition: background 0.18s, color 0.18s;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .neu-modal-close:hover { background: #e0e7ef; color: #e11d48; }
    .neu-modal-close img { width: 20px; height: 20px; display: block; pointer-events: none; }
    `;

    function injectStyle() {
        if (!styleTag) {
            styleTag = document.createElement('style');
            styleTag.innerHTML = css;
            document.head.appendChild(styleTag);
        }
    }

    function show(options = {}) {
        injectStyle();
        if (!modalRoot) {
            modalRoot = document.createElement('div');
            document.body.appendChild(modalRoot);
        }
        // 支持自定义标题和按钮文字
        const title = options.title || "请选择谱面制作模式";
        const btn1 = options.btn1 || "制作VFXPro录制版本谱面文件（VFXPro模式）";
        const btn2 = options.btn2 || "制作VFX录制版本谱面文件（VFX模式）";
        modalRoot.innerHTML = `
        <div class="neu-modal-mask">
          <div class="neu-modal">
            <div class="neu-modal-title">${title}</div>
            <div class="neu-modal-btns">
              <button class="neu-modal-btn" id="vfxpro-mode">${btn1}</button>
              <button class="neu-modal-btn" id="vfx-mode">${btn2}</button>
            </div>
            <button class="neu-modal-close" id="neu-modal-close"><img src="../assets/close.png" alt="关闭" style="width:20px;height:20px;vertical-align:middle;"></button>
          </div>
        </div>`;
        document.getElementById('neu-modal-close').onclick = hide;
        if (options.onVFXPro) {
            document.getElementById('vfxpro-mode').onclick = options.onVFXPro;
        }
        if (options.onVFX) {
            document.getElementById('vfx-mode').onclick = options.onVFX;
        }
    }

    function hide() {
        if (modalRoot) {
            modalRoot.innerHTML = '';
        }
    }

    return { show, hide };
})();

if (typeof window !== 'undefined') {
    window.NeuModal = NeuModal;
} 