"""批量去除 12shengxiao 生肖图右下角水印(涂白), 输出到 12shengxiao-clean"""
import numpy as np
from PIL import Image
import glob, os

SRC = r'D:/remotion-test/public/12shengxiao'
DST = r'D:/remotion-test/public/12shengxiao-clean'
# 水印文字带统一矩形(经实测): x=[1660,2048) y=[1880,2048), 区域内无主体彩色像素
X0, Y0, X1, Y1 = 1660, 1880, 2048, 2048

os.makedirs(DST, exist_ok=True)
files = sorted(glob.glob(os.path.join(SRC, '*.png')))
done = skipped = 0
for f in files:
    name = os.path.basename(f)
    if name.startswith('生成12张'):
        skipped += 1
        continue
    im = Image.open(f).convert('RGB')
    arr = np.array(im)
    arr[Y0:Y1, X0:X1] = (255, 255, 255)
    Image.fromarray(arr).save(os.path.join(DST, name), 'PNG')
    done += 1
    print(f"cleaned: {name}  ({im.width}x{im.height})")

print(f"\nDone: {done} cleaned, {skipped} skipped (拼图预览图), output -> {DST}")
