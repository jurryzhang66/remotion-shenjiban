import {SCENES} from "./config";
export const SEASON_RULES = [
  {season: "春", pillar: "戊寅日", note: "立春至立夏前"},
  {season: "夏", pillar: "甲午日", note: "立夏至立秋前"},
  {season: "秋", pillar: "戊申日", note: "立秋至立冬前"},
  {season: "冬", pillar: "甲子日", note: "立冬至立春前"},
] as const;
export const QUERY_STEPS = ["先确定当天所属季节", "查万年历的日柱（日干支）", "对照四组口诀，再结合事项判断"];
export const SUBTITLES = [
  [SCENES.hook[0], SCENES.hook[1], "天赦日不是万能通行证，先学会正确查询，再分清命局和日课。"],
  [SCENES.fixed[0], SCENES.fixed[1], "天赦日不是公历固定日期，要看季节和当天日干支。"],
  [SCENES.rules[0], SCENES.rules[1], "春戊寅，夏甲午，秋戊申，冬甲子。"],
  [SCENES.steps[0], SCENES.steps[1], "确定季节，查日柱，对照口诀，再结合具体事项。"],
  [SCENES.ming[0], SCENES.ming[1], "八字命局看一个人的出生信息与命局结构。"],
  [SCENES.ke[0], SCENES.ke[1], "择日日课看办事日期与时辰，还要参考八字、冲忌。"],
  [SCENES.summary[0], SCENES.summary[1], "命局看人，日课看事；天赦日只是参考，不是万能通行证。"],
] as const;
