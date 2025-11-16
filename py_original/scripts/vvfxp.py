import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from adobase import ADOFAILevel

# VFXPro谱面处理
# - 删除所有depth>=0的AddDecoration装饰物
# - 删除所有eventType为Flash且plane为Background的事件
# - 删除所有eventType为CustomBackground的事件

def process_vvfxp(input_path, output_path):
    level = ADOFAILevel.load(input_path)

    # 1. 精准处理装饰物：只保留depth<0的AddDecoration，其它装饰全部保留
    decorations = level.data.get("decorations", [])
    new_decorations = []
    for deco in decorations:
        if deco.get("eventType") == "AddDecoration":
            if deco.get("depth", 0) < 0:
                new_decorations.append(deco)
        else:
            new_decorations.append(deco)
    level.data["decorations"] = new_decorations

    # 2. 直接处理actions，删除所有plane为Background的Flash事件
    actions = level.data.get("actions", [])
    new_actions = []
    for act in actions:
        if act.get("eventType") == "Flash" and act.get("plane") == "Background":
            continue  # 删除
        else:
            new_actions.append(act)
    level.data["actions"] = new_actions

    # 3. 删除所有CustomBackground事件
    try:
        level.remove_event(event_type="CustomBackground")
    except Exception:
        pass

    # 导出结果
    level.export(output_path, as_original=True)
