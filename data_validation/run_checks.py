"""
Source-to-target data validation using SQL (SQLite, no installation needed).

Each check is a SQL query that returns the offending rows.
0 rows  -> PASS
>0 rows -> FAIL (rows are printed as evidence)

Run:  python data_validation/run_checks.py
"""
import sqlite3
import sys
from pathlib import Path

HERE = Path(__file__).parent

# (id, data-quality dimension, description, SQL returning offending rows)
CHECKS = [
    ("DQ-01", "Completeness", "Orders in source but missing in target",
     """SELECT s.order_id FROM source_orders s
        LEFT JOIN target_orders t ON s.order_id = t.order_id
        WHERE t.order_id IS NULL"""),

    ("DQ-02", "Completeness", "Orders in target but not in source (unexpected rows)",
     """SELECT DISTINCT t.order_id FROM target_orders t
        LEFT JOIN source_orders s ON s.order_id = t.order_id
        WHERE s.order_id IS NULL"""),

    ("DQ-03", "Uniqueness", "Duplicate order_id in target",
     """SELECT order_id, COUNT(*) AS copies FROM target_orders
        GROUP BY order_id HAVING COUNT(*) > 1"""),

    ("DQ-04", "Accuracy", "Amount differs between source and target",
     """SELECT s.order_id, s.amount AS source_amount, t.amount AS target_amount
        FROM source_orders s JOIN target_orders t ON s.order_id = t.order_id
        WHERE ROUND(s.amount, 2) <> ROUND(t.amount, 2)
        GROUP BY s.order_id"""),

    ("DQ-05", "Completeness", "NULL in mandatory column customer_id (target)",
     """SELECT order_id FROM target_orders WHERE customer_id IS NULL"""),

    ("DQ-06", "Validity", "Status outside allowed list (target)",
     """SELECT order_id, status FROM target_orders
        WHERE status NOT IN ('PENDING','SHIPPED','CANCELLED')"""),

    ("DQ-07", "Validity", "Negative or zero amount (target)",
     """SELECT order_id, amount FROM target_orders WHERE amount <= 0"""),

    ("DQ-08", "Consistency", "Row count: source vs target",
     """SELECT (SELECT COUNT(*) FROM source_orders) AS source_rows,
               (SELECT COUNT(*) FROM target_orders) AS target_rows
        WHERE source_rows <> target_rows"""),

    ("DQ-09", "Consistency", "Total amount reconciliation: source vs target",
     """SELECT ROUND((SELECT SUM(amount) FROM source_orders), 2) AS source_total,
               ROUND((SELECT SUM(amount) FROM target_orders), 2) AS target_total
        WHERE source_total <> target_total"""),
]


def main() -> int:
    conn = sqlite3.connect(":memory:")
    conn.executescript((HERE / "seed.sql").read_text())

    failed = 0
    print(f"{'ID':<7}{'DIMENSION':<14}{'RESULT':<8}DESCRIPTION")
    print("-" * 78)
    details = []

    for cid, dim, desc, sql in CHECKS:
        cur = conn.execute(sql)
        cols = [c[0] for c in cur.description]
        bad = cur.fetchall()
        status = "PASS" if not bad else "FAIL"
        failed += bool(bad)
        print(f"{cid:<7}{dim:<14}{status:<8}{desc}")
        if bad:
            details.append((cid, cols, bad))

    print("\nEvidence for failed checks:")
    for cid, cols, bad in details:
        print(f"  {cid}: columns={cols}")
        for row in bad:
            print(f"        {row}")

    print(f"\nSummary: {len(CHECKS) - failed} passed, {failed} failed "
          f"(5 planted defects in seed.sql; DQ-09 fails as a consequence of them)")
    return 0  # exit 0 so CI shows the report; change to `failed > 0` to gate a pipeline


if __name__ == "__main__":
    sys.exit(main())
