"""临时分析脚本：精确区分右下角水印文字带与主体灰色部分"""
import cv2
import numpy as np
import glob, os

files = sorted(glob.glob(r'D:/remotion-test/public/12shengxiao/*.png'))
for f in files:
    data = np.fromfile(f, dtype=np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_UNCHANGED)
    if img is None:
        continue
    bgr = img[:, :, :3].astype(np.int32)
    h, w = bgr.shape[:2]
    colorness = np.abs(bgr[:, :, 0] - bgr[:, :, 1]) + np.abs(bgr[:, :, 1] - bgr[:, :, 2]) + np.abs(bgr[:, :, 2] - bgr[:, :, 0])
    nonwhite = (255 - bgr.max(axis=2)) > 10
    grayish = nonwhite & (colorness < 60)

    # 区域A: 右下角文字带 x>1660, y>1880
    A = grayish[1880:h, 1660:w]
    ysA, xsA = np.where(A)
    # 区域B: x in [1126,1660], y in [1536,1880] 的连通块
    B_mask = grayish[1536:1880, 1126:1660].astype(np.uint8) * 255
    B_mask = cv2.morphologyEx(B_mask, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, _, stats, _ = cv2.connectedComponentsWithStats(B_mask, 8)
    big_blocks = [(s[0]+1126, s[1]+1536, s[2], s[3], s[4]) for i, s in enumerate(stats) if i > 0 and s[4] >= 500]

    name = os.path.basename(f)
    if ysA.size:
        bx0, by0 = xsA.min()+1660, ysA.min()+1880
        bx1, by1 = xsA.max()+1660, ysA.max()+1880
        print(f"=== {name}")
        print(f"    WM text band bbox = ({bx0},{by0})-({bx1},{by1})  {bx1-bx0}x{by1-by0}")
    else:
        print(f"=== {name}  no gray text in text-band")
    print(f"    regionB big blocks (subject?): {big_blocks[:4] if big_blocks else 'none'}")
