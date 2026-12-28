# лист гостя в размере листа мальчика (2576×1104) → v2/sheet.png: сетка у них общая, поэтому голова и руки встают на те же места
from PIL import Image; import sys
Image.open(sys.argv[1]).convert('RGB').resize((2576,1104),Image.LANCZOS).save('v2/sheet.png')
