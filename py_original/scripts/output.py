import sys
import os
import shutil
# import tkinter as tk
# from tkinter import filedialog, messagebox
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from adobase import ADOFAILevel

def get_resource_files(level: ADOFAILevel):
    files = set()
    info = level.get_level_info()
    # 关卡基础资源
    for key in ["previewImage", "previewIcon", "songFilename", "bgImage", "bgVideo"]:
        val = info.get(key)
        if val and isinstance(val, str) and val.strip():
            files.add(val)
    # 事件资源
    actions = level.data.get("actions", [])
    for act in actions:
        if act.get("eventType") == "ColorTrack":
            tex = act.get("trackTexture")
            if tex and isinstance(tex, str) and tex.strip():
                files.add(tex)
        if act.get("eventType") == "MoveDecorations":
            img = act.get("decorationImage")
            if img and isinstance(img, str) and img.strip():
                files.add(img)
        if act.get("eventType") == "CustomBackground":
            bgimg = act.get("bgImage")
            if bgimg and isinstance(bgimg, str) and bgimg.strip():
                files.add(bgimg)
    # 装饰资源
    decorations = level.data.get("decorations", [])
    for deco in decorations:
        if deco.get("eventType") in ["AddDecoration", "AddParticle"]:
            img = deco.get("decorationImage")
            if img and isinstance(img, str) and img.strip():
                files.add(img)
    return files

def copy_resources(resource_files, src_dir, dst_dir):
    for rel_path in resource_files:
        src_path = os.path.join(src_dir, rel_path)
        dst_path = os.path.join(dst_dir, rel_path)
        if os.path.exists(src_path):
            os.makedirs(os.path.dirname(dst_path), exist_ok=True)
            shutil.copy2(src_path, dst_path)
        else:
            print(f"警告：资源文件未找到 {src_path}")

def export_map(ado_path, out_dir):
    level = ADOFAILevel.load(ado_path)
    resource_files = get_resource_files(level)
    shutil.copy2(ado_path, os.path.join(out_dir, os.path.basename(ado_path)))
    src_dir = os.path.dirname(ado_path)
    copy_resources(resource_files, src_dir, out_dir)
    return True
