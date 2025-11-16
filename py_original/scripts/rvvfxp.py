import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from adobase import ADOFAILevel

# 需要处理的事件类型
REMOVE_EVENTS = [
    "ColorTrack", "RecolorTrack", "AnimateTrack",
    "SetFilter", "SetFilterAdvanced", "Bloom",
    "ScreenTile", "ScreenScroll", "ScalePlanets"
]

# 需要添加的事件
ADD_EVENTS = [
    {"floor": 0, "eventType": "MoveTrack", "startTile": [0, "Start"], "endTile": [100000000, "Start"], "gapLength": 0, "duration": 0, "positionOffset": [None, None], "opacity": 0, "angleOffset": 0, "ease": "Linear", "eventTag": ""},
    {"floor": 0, "eventType": "ScalePlanets", "duration": 0, "targetPlanet": "All", "scale": 0, "angleOffset": 0, "ease": "Linear", "eventTag": ""},
    {"floor": 0, "eventType": "Hide", "hideJudgment": True, "hideTileIcon": True}
]

def process_vfxpro(input_path, output_path):
    level = ADOFAILevel.load(input_path)

    # 1. 删除指定类型事件（不包括Flash）
    for event_type in REMOVE_EVENTS:
        try:
            level.remove_event(event_type=event_type)
        except Exception:
            pass

    # 1.5 直接处理actions，删除所有plane为Foreground的Flash事件
    actions = level.data.get("actions", [])
    new_actions = []
    for act in actions:
        if act.get("eventType") == "Flash" and act.get("plane") == "Foreground":
            continue  # 删除
        else:
            new_actions.append(act)
    level.data["actions"] = new_actions

    # 2. 在第0个砖块添加指定事件
    for event in ADD_EVENTS:
        kwargs = event.copy()
        event_type = kwargs.pop("eventType")
        floor = kwargs.pop("floor")
        level.add_event(floor, event_type, **kwargs)

    # 3. 修改所有MoveTrack事件的opacity为0
    level.batch_edit_event("MoveTrack", opacity=0)

    # 4. 精准处理装饰物：只保留depth>=0的AddDecoration，删除AddText/AddObject/AddParticle，其它装饰保留
    decorations = level.data.get("decorations", [])
    new_decorations = []
    for deco in decorations:
        if deco.get("eventType") == "AddDecoration":
            if deco.get("depth", 0) >= 0:
                new_decorations.append(deco)
        elif deco.get("eventType") in ["AddText", "AddObject", "AddParticle"]:
            continue  # 删除这三类
        else:
            new_decorations.append(deco)
    level.data["decorations"] = new_decorations

    # 导出结果
    level.export(output_path, as_original=True)
