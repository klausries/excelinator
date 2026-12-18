# SPDX-License-Identifier: MIT OR Apache-2.0
"""xlframes: Excel workbooks as lazy Polars frames that keep their formats, in pure Python.

import xlframes as xf
lf = xf.scan_xlsx("plan.xlsx", sheet="Daten")
lf = lf.filter(xf.col("region") == "Nord").with_columns(umsatz=xf.col("menge") * xf.col("preis"))
df = lf.collect()
df.select(xf.col("preis").look.fill_color)        # colours as Excel shows them
df.write_xlsx("plan.xlsx")                         # back into the workbook; the rest stays
"""

from xlframes.frame import XlExpr, XlFrame, XlLazyFrame, col, from_polars, read_cells, read_excel, scan_xlsx

__version__ = "0.3.1"
__all__ = ["XlExpr", "XlFrame", "XlLazyFrame", "__version__", "col", "from_polars", "read_cells", "read_excel",
           "scan_xlsx"]  # fmt: skip
