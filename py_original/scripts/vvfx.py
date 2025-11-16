import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from adobase import ADOFAILevel

# VFX谱面处理
# - 删除所有AddDecoration装饰物
# - 删除所有eventType为Flash且plane为Background的事件
# - 删除所有eventType为CustomBackground的事件

def process_vvfx(input_path, output_path):
    level = ADOFAILevel.load(input_path)

    # 1. 删除所有AddDecoration装饰物
    try:
        level.remove_decoration(decoration_type="AddDecoration")
    except Exception:
        pass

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
