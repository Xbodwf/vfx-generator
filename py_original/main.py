import webview
import os
import sys
from scripts.make_video import process_video
from scripts.vvfxp import process_vvfxp
from scripts.vvfx import process_vvfx
from scripts.rvvfxp import process_vfxpro
from scripts.rvvfx import process_vfx
from scripts.output import export_map

# 添加资源路径处理函数
def resource_path(relative_path):
    """获取资源的绝对路径，兼容开发环境和PyInstaller打包后的环境"""
    try:
        # PyInstaller创建临时文件夹，将路径存储在_MEIPASS中
        base_path = sys._MEIPASS
    except Exception:
        # 不在打包环境中，使用当前目录
        base_path = os.path.abspath(os.path.dirname(__file__))
    return os.path.join(base_path, relative_path)

# 定义与前端交互的API类
class Api:
    def say_hello_py(self, x):
        print(f'来自前端的消息: {x}')
        return f'你好，前端！你发来: {x}'

    def process_vfxpro_file(self, input_path):
        base, ext = os.path.splitext(input_path)
        output_path = base + '_vvfxp_recording' + ext
        process_vfxpro(input_path, output_path)
        return {'success': True, 'output': output_path}

    def process_vfx_file(self, input_path):
        base, ext = os.path.splitext(input_path)
        output_path = base + '_vvfx_recording' + ext
        process_vfx(input_path, output_path)
        return {'success': True, 'output': output_path}

    def process_vvfx_file(self, input_path):
        base, ext = os.path.splitext(input_path)
        output_path = base + '_vvfx' + ext
        process_vvfx(input_path, output_path)
        return {'success': True, 'output': output_path}

    def process_vvfxp_file(self, input_path):
        base, ext = os.path.splitext(input_path)
        output_path = base + '_vvfxp' + ext
        process_vvfxp(input_path, output_path)
        return {'success': True, 'output': output_path}

    def process_make_video_file(self, input_path):
        base, ext = os.path.splitext(input_path)
        output_path = base + '_video' + ext
        process_video(input_path, output_path)
        return {'success': True, 'output': output_path}

    def select_file(self):
        file_types = [ "ADOFAI谱面 (*.adofai)" ]
        result = webview.windows[0].create_file_dialog(webview.OPEN_DIALOG, allow_multiple=False, file_types=file_types)
        if result:
            return result[0]
        else:
            return None

    def select_directory(self):
        result = webview.windows[0].create_file_dialog(webview.FOLDER_DIALOG)
        if result:
            return result[0]
        else:
            return None

    def export_map_file(self, ado_path=None, out_dir=None):
        # 前端应传入ado_path和out_dir
        if not ado_path or not out_dir:
            return {'success': False, 'error': '缺少参数'}
        try:
            export_map(ado_path, out_dir)
            return {'success': True, 'msg': '导出完成'}
        except Exception as e:
            return {'success': False, 'error': str(e)}
            
    def open_vfx_library(self):
        try:
            webview.create_window(
                'Video VFX谱面库',
                'https://vvfxchart.memsyslizi.cn/',
                width=1600,
                height=900
            )
            return {'success': True}
        except Exception as e:
            return {'success': False, 'error': str(e)}
            
    def open_online_submit(self):
        try:
            webview.create_window(
                'ADOFAI VFX Pro 谱面提交',
                'https://vvfxpromaker.memsyslizi.cn/',
                width=800,
                height=630
            )
            return {'success': True}
        except Exception as e:
            return {'success': False, 'error': str(e)}

if __name__ == '__main__':
    api = Api()
    window = webview.create_window(
        'ADOFAI VVFXPro Maker',
        resource_path('web/index.html'),
        width=595,
        height=770,
        js_api=api,
        resizable=False
    )
    webview.start()
