-- Source system (what should be loaded)
CREATE TABLE source_orders (
    order_id    INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL,
    order_date  TEXT    NOT NULL,
    amount      REAL    NOT NULL,
    status      TEXT    NOT NULL
);

-- Target system (what the ETL loaded). No primary key on purpose,
-- so a duplicate load can be reproduced and detected.
CREATE TABLE target_orders (
    order_id    INTEGER,
    customer_id INTEGER,
    order_date  TEXT,
    amount      REAL,
    status      TEXT
);

INSERT INTO source_orders VALUES
 (1, 101, '2026-01-05', 250.00, 'SHIPPED'),
 (2, 102, '2026-01-06', 120.50, 'SHIPPED'),
 (3, 103, '2026-01-07',  75.00, 'PENDING'),
 (4, 104, '2026-01-08', 310.25, 'SHIPPED'),
 (5, 105, '2026-01-09',  45.00, 'CANCELLED'),
 (6, 106, '2026-01-10', 980.00, 'SHIPPED'),
 (7, 107, '2026-01-11', 199.99, 'PENDING'),
 (8, 108, '2026-01-12',  60.00, 'SHIPPED'),
 (9, 109, '2026-01-13', 410.10, 'SHIPPED'),
 (10,110, '2026-01-14',  88.80, 'PENDING');

-- Target contains deliberately planted defects (documented in docs/defect_log.csv):
--   DEF-01  order 5 is missing in target            (completeness)
--   DEF-02  order 3 is loaded twice                  (uniqueness)
--   DEF-03  order 7 amount is 119.99 instead of 199.99 (accuracy)
--   DEF-04  order 9 has NULL customer_id             (completeness / validity)
--   DEF-05  order 10 has status 'UNKNOWN'            (validity)
INSERT INTO target_orders VALUES
 (1, 101, '2026-01-05', 250.00, 'SHIPPED'),
 (2, 102, '2026-01-06', 120.50, 'SHIPPED'),
 (3, 103, '2026-01-07',  75.00, 'PENDING'),
 (3, 103, '2026-01-07',  75.00, 'PENDING'),
 (4, 104, '2026-01-08', 310.25, 'SHIPPED'),
 (6, 106, '2026-01-10', 980.00, 'SHIPPED'),
 (7, 107, '2026-01-11', 119.99, 'PENDING'),
 (8, 108, '2026-01-12',  60.00, 'SHIPPED'),
 (9, NULL,'2026-01-13', 410.10, 'SHIPPED'),
 (10,110, '2026-01-14',  88.80, 'UNKNOWN');
