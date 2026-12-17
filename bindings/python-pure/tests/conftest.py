# SPDX-License-Identifier: MIT OR Apache-2.0
"""Every annotation of xlframes is checked at every call while the tests run."""

import sys

from beartype.claw import beartype_package

# Every checked call adds a frame of beartype's: the parser's limit of 200 levels needs more room.
sys.setrecursionlimit(5000)

beartype_package("xlframes")
