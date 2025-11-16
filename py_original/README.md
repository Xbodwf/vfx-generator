# ADOFAI VVFXPro Maker

一款用于处理ADOFAI（A Dance of Fire and Ice）游戏谱面文件的工具，专注于VFX和VFXPro谱面的制作与处理。

## 功能介绍

本工具提供以下核心功能：

1. **制作录制版本谱面文件**
   - VFXPro录制版本：保留深度≥0的装饰，删除特定事件
   - VFX录制版本：保留所有装饰，删除特定事件

2. **制作VFX谱面文件**
   - VFXPro谱面：只保留深度<0的装饰
   - VFX谱面：删除所有装饰

3. **制作纯特效视频谱面**
   - 生成用于录制纯特效视频的谱面文件

4. **导出谱面及资源文件**
   - 将谱面文件及其所有依赖的资源文件（图片、音频等）导出到指定目录

5. **在线功能**
   - Video VFX谱面库：浏览现有的VFX谱面
   - 在线提交谱面：提交谱面以获取VFXPro处理服务

## 使用方法

### 安装

1. 确保已安装Python 3.6+
2. 安装依赖：
   ```
   pip install pywebview
   ```

### 运行

1. 运行主程序：
   ```
   python main.py
   ```
2. 在打开的界面中选择所需功能：
   - 点击"制作录制版本谱面文件"，选择VFXPro或VFX模式，然后选择谱面文件
   - 点击"制作VFX谱面文件"，选择VFXPro或VFX模式，然后选择谱面文件
   - 点击"导出谱面文件"，选择谱面文件和导出目录
   - 点击"制作纯特效视频"，选择谱面文件
   - 点击"Video VFX谱面库"，浏览在线谱面库
   - 点击"性能不够？点击在线提交想制作的谱面"，提交谱面获取在线处理

### 文件说明

- `main.py`：主程序入口，包含GUI界面和API定义
- `scripts/`：各种处理脚本
  - `rvvfxp.py`：制作VFXPro录制版本谱面
  - `rvvfx.py`：制作VFX录制版本谱面
  - `vvfxp.py`：制作VFXPro谱面
  - `vvfx.py`：制作VFX谱面
  - `make_video.py`：制作纯特效视频谱面
  - `output.py`：导出谱面及资源文件
- `web/`：前端界面文件
  - `index.html`：主界面
  - `main.js`：前端逻辑
  - `style.css`：样式表
  - `components/neu-modal.js`：拟态对话框组件

## 开发过程中遇到的问题及解决方案

### 1. 子进程环境问题

**问题**：使用`subprocess.run()`运行Python脚本时，子进程无法正确找到导入的模块。

**解决方案**：
- 使用`sys.executable`获取当前Python解释器路径
- 在子脚本中添加`sys.path.append`确保能找到项目根目录
```python
import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
```

### 2. 文件选择器API调用问题

**问题**：初始实现中，文件选择器无法正确返回选中的文件路径。

**解决方案**：
- 确保在主线程中调用`create_file_dialog`
- 正确处理返回值（返回的是列表）：
```python
result = webview.windows[0].create_file_dialog(webview.OPEN_DIALOG, allow_multiple=False)
if result:
    return result[0]
```

### 3. JSON处理效率问题

**问题**：最初使用ADOBase类的方法处理谱面文件时，对大型谱面处理效率较低。

**解决方案**：
- 直接操作JSON数据结构，避免多次解析
- 优化事件和装饰物的筛选逻辑，减少循环次数

### 4. 资源文件导出路径问题

**问题**：导出资源文件时未保持原目录结构，导致谱面无法正确加载资源。

**解决方案**：
- 在复制资源文件时保持原有的相对路径结构：
```python
dst_path = os.path.join(dst_dir, rel_path)
os.makedirs(os.path.dirname(dst_path), exist_ok=True)
shutil.copy2(src_path, dst_path)
```

### 5. PyWebView窗口管理问题

**问题**：创建多个窗口时出现窗口管理和事件处理混乱。

**解决方案**：
- 使用异步方式创建新窗口
- 确保每个窗口有独立的事件处理逻辑

## 未来计划

- 添加批量处理功能
- 优化界面设计
- 增加更多自定义选项
- 支持更多ADOFAI事件类型

## 贡献

欢迎提交问题报告和功能建议！

## 许可

本项目采用MIT许可证。 