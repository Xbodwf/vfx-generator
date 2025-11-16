// 原有的发送消息功能
function sendMsg() {
    let msg = document.getElementById('msg').value;
    window.pywebview.api.say_hello_py(msg).then(function(ret) {
        document.getElementById('result').innerText = ret;
    });
}

// 选择文件工具
function selectAdoFile(callback) {
    if (window.pywebview && window.pywebview.api && window.pywebview.api.select_file) {
        window.pywebview.api.select_file().then(function(filePath) {
            if (filePath) {
                callback(filePath);
            }
        });
    } else {
        alert('当前环境不支持文件选择');
    }
}

// 直接使用window.NeuModal，兼容pywebview环境
document.getElementById('open-neu-modal').onclick = function() {
    if (window.NeuModal) {
        window.NeuModal.show({
            title: "请选择谱面制作模式",
            btn1: "制作VFXPro录制版本谱面文件（VFXPro模式）",
            btn2: "制作VFX录制版本谱面文件（VFX模式）",
            onVFXPro: function() {
                window.NeuModal.hide();
                selectAdoFile(function(filePath) {
                    window.pywebview.api.process_vfxpro_file(filePath).then(function(res) {
                        if (res.success) {
                            alert('处理成功！输出文件：' + res.output);
                        } else {
                            alert('处理失败：' + res.error);
                        }
                    });
                });
            },
            onVFX: function() {
                window.NeuModal.hide();
                selectAdoFile(function(filePath) {
                    window.pywebview.api.process_vfx_file(filePath).then(function(res) {
                        if (res.success) {
                            alert('处理成功！输出文件：' + res.output);
                        } else {
                            alert('处理失败：' + res.error);
                        }
                    });
                });
            }
        });
    } else {
        alert('NeuModal 组件未加载');
    }
};

// 新增：VFX谱面文件按钮逻辑
const openVvfxModalBtn = document.getElementById('open-vvfx-modal');
if (openVvfxModalBtn) {
    openVvfxModalBtn.onclick = function() {
        if (window.NeuModal) {
            window.NeuModal.show({
                title: "请选择VFX谱面类型",
                btn1: "制作VFXPro谱面文件",
                btn2: "制作VFX谱面文件",
                onVFXPro: function() {
                    window.NeuModal.hide();
                    selectAdoFile(function(filePath) {
                        window.pywebview.api.process_vvfxp_file(filePath).then(function(res) {
                            if (res.success) {
                                alert('处理成功！输出文件：' + res.output);
                            } else {
                                alert('处理失败：' + res.error);
                            }
                        });
                    });
                },
                onVFX: function() {
                    window.NeuModal.hide();
                    selectAdoFile(function(filePath) {
                        window.pywebview.api.process_vvfx_file(filePath).then(function(res) {
                            if (res.success) {
                                alert('处理成功！输出文件：' + res.output);
                            } else {
                                alert('处理失败：' + res.error);
                            }
                        });
                    });
                }
            });
        } else {
            alert('NeuModal 组件未加载');
        }
    };
}

// 纯特效视频按钮逻辑
const makeVideoBtn = document.getElementById('make-video-btn');
if (makeVideoBtn) {
    makeVideoBtn.onclick = function() {
        selectAdoFile(function(filePath) {
            window.pywebview.api.process_make_video_file(filePath).then(function(res) {
                if (res.success) {
                    alert('处理成功！输出文件：' + res.output);
                } else {
                    alert('处理失败：' + res.error);
                }
            });
        });
    };
}

// 导出谱面文件按钮逻辑
const exportMapBtn = document.getElementById('export-map-btn');
if (exportMapBtn) {
    exportMapBtn.onclick = async function() {
        // 1. 选择谱面文件
        let ado_path = await window.pywebview.api.select_file();
        if (!ado_path) {
            alert('未选择谱面文件');
            return;
        }
        // 2. 选择导出目录
        let out_dir = await window.pywebview.api.select_directory();
        if (!out_dir) {
            alert('未选择导出目录');
            return;
        }
        // 3. 调用后端API
        window.pywebview.api.export_map_file(ado_path, out_dir).then(function(res) {
            if (res.success) {
                alert('导出完成！');
            } else {
                alert('导出失败：' + res.error);
            }
        });
    };
}

// Video VFX谱面库按钮逻辑
const vfxLibBtn = document.querySelector('.main-btn.vfx');
if (vfxLibBtn) {
    vfxLibBtn.onclick = function() {
        window.pywebview.api.open_vfx_library().then(function(res) {
            if (!res.success) {
                alert('打开失败：' + res.error);
            }
        });
    };
}

// 在线提交按钮逻辑
const onlineSubmitLink = document.querySelector('.footer-link');
if (onlineSubmitLink) {
    onlineSubmitLink.onclick = function(e) {
        e.preventDefault();
        window.pywebview.api.open_online_submit().then(function(res) {
            if (!res.success) {
                alert('打开失败：' + res.error);
            }
        });
    };
} 