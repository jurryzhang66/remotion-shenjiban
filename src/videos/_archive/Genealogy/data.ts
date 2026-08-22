// 族谱动画数据工具：从 genealogy-data.json 提取世系与关键人物
import data from "../genealogy-data.json";

export const ZIBEI_SERIES = (data as any).字辈世系 as Array<{
  世: number;
  名: string;
  备注?: string;
}>;

export const PERSONS = (data as any).人物 as Array<{
  id: string;
  名讳: string;
  字号?: string;
  别名?: string;
  世代?: string;
  世数?: number;
  备注?: string;
  生年?: string;
  卒年?: string;
  原籍?: string;
  葬地?: string;
  配偶?: string[];
  子女?: string[];
}>;

export const MINGWU_40ZI = (data as any).字辈总述?.["銘伍派下字辈"] as string[];

export const KEY_FIGURES: Record<
  number,
  { title: string; subtitle: string; bio: string }
> = {
  1: { title: "青陽公", subtitle: "一世祖", bio: "即張揮，黃帝第九子，張姓得姓始祖" },
  73: { title: "子房", subtitle: "第七十三世", bio: "漢朝·張良，漢留侯，韓信同代謀士" },
  106: { title: "茂先", subtitle: "第一百六世", bio: "西晉·張華，中書相，博物洽聞" },
  146: { title: "銘伍公", subtitle: "南遷始祖", bio: "由江西龍南遷廣東連平，定下四十字字輩" },
  159: { title: "欽迎公", subtitle: "鵬化開基", bio: "乾隆五十年偕兄弟遠公運公遷廣西平南鵬化沙垌" },
};

export const MIGRATIONS = [
  { id: "m1", from: "江西龍南", to: "廣東連平", figure: "146世 銘伍公", year: "明正德年間" },
  { id: "m2", from: "廣東連平", to: "廣西鵬化", figure: "159世 欽遠·欽運·欽迎", year: "乾隆五十年" },
];

export const TIMELINE = {
  totalFrames: 2700,
  opening: { start: 0, end: 150 },
  ancient1: { start: 150, end: 450 },
  ancient2: { start: 450, end: 600 },
  zhangLiang: { start: 600, end: 750 },
  ancient3: { start: 750, end: 1050 },
  mingwu: { start: 1050, end: 1350 },
  zibei40: { start: 1350, end: 1560 },
  branch1: { start: 1560, end: 1950 },
  qinying: { start: 1950, end: 2340 },
  fuzi: { start: 2340, end: 2700 },
};

export const ROUTE_COORDS = {
  m1: [
    { x: 0.35, y: 0.45 },
    { x: 0.42, y: 0.55 },
    { x: 0.5, y: 0.62 },
  ],
  m2: [
    { x: 0.5, y: 0.62 },
    { x: 0.58, y: 0.68 },
    { x: 0.65, y: 0.72 },
  ],
};
