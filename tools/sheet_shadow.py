#!/usr/bin/env python3
# Единая тень на листе 2x2, цвета предметов не меняются: python3 tools/sheet_shadow.py вход выход.png
import sys
from grade_lib import *
C, b, s = shade(load(sys.argv[1])); save(C, b, ovals(b, s), sys.argv[2])
