# Relational Database Fundamentals

## Table of contents

- [Relational Database Fundamentals](#relational-database-fundamentals)
  - [Table of contents](#table-of-contents)
  - [1. From logical to physical data model](#1-from-logical-to-physical-data-model)
  - [2. DDL introduction](#2-ddl-introduction)
  - [3. CREATE TABLE](#3-create-table)
    - [3.1 Names](#31-names)
    - [3.2 Data types](#32-data-types)
    - [3.3 DEFAULT values](#33-default-values)
    - [3.4 Constraints](#34-constraints)
  - [4. DML: INSERT, UPDATE, DELETE](#4-dml-insert-update-delete)
    - [4.1 INSERT](#41-insert)
    - [4.2 UPDATE](#42-update)
    - [4.3 DELETE](#43-delete)
    - [4.4 DML and constraints](#44-dml-and-constraints)
  - [5. TRUNCATE and DROP TABLE](#5-truncate-and-drop-table)
  - [6. ALTER TABLE](#6-alter-table)
    - [6.1 Columns and constraints](#61-columns-and-constraints)
    - [6.2 ALTER COLUMN](#62-alter-column)
    - [6.3 NOT VALID, VALIDATE and RENAME](#63-not-valid-validate-and-rename)
    - [6.4 Identity columns](#64-identity-columns)
  - [7. Set operators](#7-set-operators)
  - [8. Conditional functions](#8-conditional-functions)

---

## 1. From logical to physical data model

Design has three phases: **conceptual** (all data of the organization, independent of any DBMS), **logical** (adapted to the data model, here relational; business rules defined) and **physical** (implementation: the target DBMS, here PostgreSQL, is chosen and performance decisions are made).

The logical model says **what** to store; the physical model says **how** it is stored in a specific DBMS.

| Aspect       | Logical data model              | Physical data model                          |
| ------------ | ------------------------------- | -------------------------------------------- |
| Entity names | Singular, capital: `Department` | **Plural, lower case**: `departments`        |
| Data types   | None                            | Vendor-specific: `NUMERIC(2)`, `VARCHAR(20)` |

**Translating to tables:** a table per entity, a column (with data type) per attribute, the primary keys, the relationships (an employee belongs to a department, so `employees` gets a `department_id`), then the constraints, with business rules as `CHECK` constraints. Indexes, views and security come later.

**Transformation rules:**

- **Strong entity** → table; the identifier becomes the PK.
- **Weak entity** → PK = its partial key + the PK of its owner, e.g. `OrderLines = (order_no, line_no, item_no, quantity)`.
- **1:N relationship** → foreign key on the **"many"** side. (1:1 is not applied in the first year.)

**Delete rules:** _restricted_ (fails if child rows exist), _cascading_ (child rows are deleted too) or _nullifying_ (child foreign keys become `NULL`). The same three exist for updating a parent's primary key. In SQL they return as the `ON DELETE` options.

---

## 2. DDL introduction

SQL instructions are grouped: **DDL** (`CREATE`, `DROP`, `ALTER`, `TRUNCATE`), **DML** (`INSERT`, `UPDATE`, `DELETE`), **DQL** (`SELECT`), transaction control (`COMMIT`, `ROLLBACK`) and **DCL** (`GRANT`, `REVOKE`).

Objects can be listed with `SELECT * FROM information_schema.<object>;` (e.g. `tables`, `views`, `columns`, `table_constraints`, `check_constraints`, `referential_constraints`).

The integrity rules of the relational model are built into `CREATE TABLE`, so the DBMS checks them automatically: **key constraint** (a PK is unique), **entity integrity** (a PK is never `NULL`) and **referential integrity** (every FK value exists as a PK value in the referenced table).

---

## 3. CREATE TABLE

```sql
CREATE TABLE table_name (
    attribute_name data_type
        [DEFAULT value]
        [column_constraint ...]
    , ...
    , [table_constraint]
);
```

### 3.1 Names

- Table names are **plural** and must be **unique within a schema**; attribute names must be unique within their table.
- KdG agreements for both: max **63 characters** (PostgreSQL), start with a letter, allowed characters are letters, numbers, `_`, `@`, `$`, `#` (the slides add: use "quotes"), white space is allowed, **no SQL keywords**.

### 3.2 Data types

Required: `CHAR`, `VARCHAR`, `NUMERIC`, `DATE`, `TIME`, `TIMESTAMP`, `INTERVAL`.

| Type                              | Use                                                         | Behaviour                                                                     |
| --------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `CHAR(n)`                         | **Fixed** length (`article_code CHAR(7)`); only if certain. | Shorter: padded with blanks at the end. Longer: error.                        |
| `VARCHAR(n)`                      | **Variable** length (`name VARCHAR(50)`).                   | Only the needed space is used. Longer than `n`: error.                        |
| `NUMERIC(n)`                      | Integers, `n` digits.                                       | Decimals are **rounded**. More than `n` digits: error.                        |
| `NUMERIC(n, m)` / `DECIMAL(n, m)` | `n` = total digits, `m` = decimal places.                   | More than `m` decimals: **rounded**. More than `n - m` integer digits: error. |
| `NUMERIC`                         | Size unknown.                                               | Unlimited digits, up to 38 decimals (as stated in the course).                |

Value `1234.567`: `NUMERIC(8)` → `1235`; `NUMERIC(4)` → `1235`; `NUMERIC(3)` → **error**; `NUMERIC` → `1234.567`; `NUMERIC(5,2)` → **error**; `NUMERIC(6,2)` → `1234.57`; `NUMERIC(6,-2)` → `1200`.

**DATE** (resolution of 1 day): reading a text value depends on the `datestyle` setting, so **avoid text literals and always use `TO_DATE`**: `INSERT INTO dt_dates VALUES (TO_DATE('2026/01/05', 'YYYY/MM/DD'));`. E.g. `'1/8/1999'` is January 8 in MDY mode but August 1 in DMY mode. Control the output with `TO_CHAR`.

**TIME(n):** up to `n` decimals for the seconds, default 6 (resolution of 1 microsecond), `TIME(0)` has none. `'23:59:59.1234567'` is stored as `23:59:59.123457`. In `TO_CHAR` fractions of a second use `US` (microseconds), `MS` (milliseconds) or `FF6`: `TO_CHAR(starttime, 'HH24:MI:SS.US')`.

**TIMESTAMP(n):** date and time combined, 6 decimals by default. `CURRENT_TIMESTAMP` is the current date and time; inserted into a `DATE` or `TIME` column it keeps only that part.

**INTERVAL:** a length of time, i.e. the difference between two dates. Written as `INTERVAL '<input>'`, and also the **result of a calculation**:

```sql
SELECT INTERVAL '3 years 2.5 months 12:13:14';   -- 3 years 2 mons 15 days 12:13:14
SELECT INTERVAL 'P1Y2M3DT4H5M6S';                -- 1 years 2 mons 3 days 4 hours 5 mins 6 secs
SELECT CURRENT_TIMESTAMP - 'Jul 21, 1831';       -- days + time
SELECT AGE(CURRENT_TIMESTAMP, 'Jul 21, 1831');   -- years, months, days + time
```

**Special values** as input: `epoch` (1970-01-01 00:00:00), `infinity`, `-infinity`, `now`, `today`, `tomorrow`, `yesterday` and `allballs` (`time` only: 00:00:00.00 UTC).

### 3.3 DEFAULT values

A default is assigned when an `INSERT` supplies no value for the attribute.

```sql
CREATE TABLE employees (
    employee_id CHAR(9),
    start_date  DATE          DEFAULT CURRENT_DATE,
    first_name  VARCHAR(25)   DEFAULT 'UNKNOWN',
    salary      NUMERIC(7, 2) DEFAULT 10000.00
);
```

- **No value supplied** → the default is used.
- **`NULL` supplied** → `NULL` is stored; the default is **not** used.

### 3.4 Constraints

A **column constraint** (inline) applies to one column and is written with it. A **table constraint** (out of line) involves a combination of columns and is written at the end of the table definition.

- **Always name a constraint** (course agreement): `CONSTRAINT name ...`. The name must be **unique within the schema**.

**Column constraints:**

| Constraint    | Syntax                                                         | Notes                                                                                 |
| ------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `PRIMARY KEY` | `CONSTRAINT pk_students PRIMARY KEY`                           | Automatically creates a **unique index** and a **`NOT NULL`** constraint.             |
| `NOT NULL`    | `CONSTRAINT nn_last_name NOT NULL`                             | PostgreSQL does not keep a name for `NOT NULL`: a given name is ignored.              |
| `CHECK`       | `CONSTRAINT ch_salary CHECK (salary <= 25000)`                 | Defines the allowed values (domain).                                                  |
| `UNIQUE`      | `CONSTRAINT uq_phone UNIQUE`                                   | No duplicates, but the column **may be `NULL`**.                                      |
| `FOREIGN KEY` | `CONSTRAINT fk_dept_id REFERENCES departments (department_id)` | Value must exist as a PK value in the referenced table. Optional `ON DELETE` (below). |

```sql
CREATE TABLE employees (
    employee_id   CHAR(9)
        CONSTRAINT pk_employees PRIMARY KEY,
    last_name     VARCHAR(25)                      -- several constraints: list them after each other
        CONSTRAINT nn_last_name NOT NULL
        CONSTRAINT ch_last_name CHECK (last_name = UPPER(last_name)),
    department_id NUMERIC(2)
        CONSTRAINT fk_dept_id REFERENCES departments (department_id)
);
```

`CHECK` takes the conditions known from `WHERE` (comparators, `BETWEEN`, `IN`, `UPPER`/`LOWER`, calculations). `BETWEEN` includes both limits and needs the lower one first. Text is case-sensitive, hence `CHECK (attr = UPPER(attr))` to force upper case.

**Table constraints** (more than one attribute of the same table, separated by a comma; the syntax can differ from the column version):

| Constraint    | Syntax                                                                                                     |
| ------------- | ---------------------------------------------------------------------------------------------------------- |
| `PRIMARY KEY` | `CONSTRAINT pk_tasks PRIMARY KEY (employee_id, project_id)`                                                |
| `NOT NULL`    | **Can never be a table constraint.**                                                                       |
| `CHECK`       | `CONSTRAINT tbl_ch_salary_commission CHECK (salary + commission < 100000)`                                 |
| `UNIQUE`      | `CONSTRAINT uq_employee_id_parkingspot UNIQUE (employee_id, parking_spot)`: the **combination** is unique. |
| `FOREIGN KEY` | `CONSTRAINT name FOREIGN KEY (attr1, attr2) REFERENCES table_name (attr_i, attr_j) [ON DELETE ...]`        |

- Any column constraint except `NOT NULL` can also be written as a table constraint, so **learn both spellings**. Class agreement: a constraint on **one** column is a column constraint, unless an exercise asks otherwise.
- A constraint on **several** attributes can **not** be a column constraint: a composite primary key needs one table constraint (`PRIMARY KEY` on each of the two columns does not work).

**`ON DELETE`** is added after `REFERENCES` and decides what happens to child rows when a parent row is deleted:

| Option                                   | Result                                                                  |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| _(not present)_ `NO ACTION` / `RESTRICT` | **Default.** The delete is rejected while dependent rows exist.         |
| `ON DELETE CASCADE`                      | The dependent child rows are deleted as well.                           |
| `ON DELETE SET NULL`                     | The foreign key in the child rows becomes `NULL` (the child rows stay). |

**Caution:** `SET NULL` must be possible. In `tasks`, `project_id` is part of the primary key and can not be `NULL`, so deleting a project that has tasks still fails.

---

## 4. DML: INSERT, UPDATE, DELETE

### 4.1 INSERT

```sql
INSERT INTO table_name (attrib1, attrib2, ...)
VALUES (value1, value2, ...),
       (value_x, value_y, ...);   -- several rows: separate the value lists with commas
```

- Without a column list, **all** attributes need a value, in the **order of the table**: `INSERT INTO departments VALUES (5, 'Sales', '999444444', TO_DATE('22-05-2026', 'DD-MM-YYYY'));`
- With a column list you can fill some attributes in your own order, but **all `NOT NULL` attributes must be included**.
- Numbers without quotes; text and dates in single quotes; dates in the correct format (`TO_DATE`).

### 4.2 UPDATE

```sql
UPDATE table_name
SET attribute = new_value, ...
WHERE condition;
```

Only rows that meet the condition change. The new value can be a constant, a calculation or a `SELECT`.

**With a second table:** it goes in `FROM` and the **join condition goes in `WHERE`**. `ON` does **not** work for the join with the updated table.

```sql
-- departments with id > 8 whose manager has parking spot 3
UPDATE departments d
SET mgr_start_date = current_date - interval '1 day'
FROM employees e
WHERE d.manager_id = e.employee_id
  AND d.department_id > 8
  AND e.parking_spot = 3;
```

**With three or more tables:** `ON` still works for joins **between the other tables** in `FROM`; only the join with the **updated table** goes in `WHERE`.

```sql
-- departments with id > 7 whose manager has a relationship 'SON'
UPDATE departments d
SET mgr_start_date = current_date - interval '2 day'
FROM employees e
JOIN family_members fm ON e.employee_id = fm.employee_id
WHERE d.manager_id = e.employee_id
  AND d.department_id > 7
  AND fm.relationship = 'SON';
```

### 4.3 DELETE

`DELETE FROM table_name WHERE condition;` works **per row**. Without a condition all rows are removed (foreign keys still block rows that are referenced).

**With other tables (PostgreSQL `USING`):** the join condition goes in `WHERE`, again no `ON`.

```sql
DELETE FROM departments d
USING employees e
WHERE d.department_id = e.department_id
  AND LOWER(first_name) = 'suzan';
```

`USING` only helps to select rows: the dependent rows in `employees` are **not** deleted. A department can only be deleted if no employees work for it any more.

### 4.4 DML and constraints

The DBMS refuses a DML statement that violates a constraint and gives an error.

| Statement                       | On the parent table                                           | On the child table                                                        |
| ------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `INSERT`                        | Always OK if the parent key value is unique.                  | OK only if the foreign key value exists in the parent table or is `NULL`. |
| `UPDATE` (no action)            | Allowed if no child rows are left without a parent key value. | Allowed if the new foreign key value still refers to a valid key.         |
| `DELETE` (no action)            | Allowed if no rows refer to the parent key value.             | Always OK.                                                                |
| `DELETE` `CASCADE` / `SET NULL` | Always OK.                                                    | Always OK.                                                                |

---

## 5. TRUNCATE and DROP TABLE

**`TRUNCATE TABLE tablename;`** empties the whole table. `DELETE` is a **row-level** operation (marks every matching row as deleted: slow on billions of rows). `TRUNCATE` is **table-level**: it starts a new data file and needs no `WHERE` check per row, so it is faster. Use it to quickly and permanently empty a very large table.

- `CASCADE` is needed if other tables have a foreign key to it (default `RESTRICT`: refused).
- `RESTART IDENTITY` restarts the sequences of identity columns; `CONTINUE IDENTITY` (default) leaves them.
- Expert note: in PostgreSQL a `TRUNCATE` can be undone as long as the transaction is not closed.

**`DROP TABLE`** removes the table itself:

```sql
DROP TABLE [IF EXISTS] table_name [, ...] [CASCADE | RESTRICT];
```

- `IF EXISTS` (recommended): no error if the table does not exist.
- `RESTRICT` (default): error if another object or constraint refers to the table, even a foreign key with `ON DELETE CASCADE` (`DROP TABLE projects;` fails while `tasks` refers to it). `CASCADE` also removes those linked objects (views, indexes, triggers, referencing constraints); the other table itself stays.

---

## 6. ALTER TABLE

`ALTER TABLE [IF EXISTS] tablename` followed by one or more **actions** separated by commas: `ADD`, `DROP [IF EXISTS]`, `ALTER COLUMN`, `VALIDATE CONSTRAINT`, `RENAME`.

### 6.1 Columns and constraints

```sql
ALTER TABLE [IF EXISTS] tablename
    ADD [COLUMN] [IF NOT EXISTS] attributename datatype [column_constraint ...],
    DROP [COLUMN] [IF EXISTS] attributename [RESTRICT | CASCADE],
    ADD table_constraint [NOT VALID],
    DROP CONSTRAINT [IF EXISTS] constraint_name [RESTRICT | CASCADE];
```

- A new column is added at the **back** of the table.
- `RESTRICT` (default): error if another object or constraint refers to it; `CASCADE` removes those too.
- A one-column constraint can be added as a table constraint, except `NOT NULL` (use `SET NOT NULL`).

```sql
ALTER TABLE employees
    ADD COLUMN food_allergy VARCHAR(30)
        CONSTRAINT ch_emp_food_all CHECK (food_allergy = UPPER(food_allergy)),
    ADD COLUMN diet VARCHAR(30);

ALTER TABLE employees
    DROP CONSTRAINT IF EXISTS ch_emp_food_all,
    DROP COLUMN IF EXISTS food_allergy CASCADE,
    DROP diet;
```

**Changing a constraint:** drop it and add it again **in the same statement**:

```sql
ALTER TABLE employees
    DROP CONSTRAINT ch_emp_lastname,
    ADD CONSTRAINT ch_emp_lastname CHECK (last_name = INITCAP(last_name));
```

### 6.2 ALTER COLUMN

| Action                  | Syntax (after `ALTER [COLUMN] attributename`) | Notes                                                                              |
| ----------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------- |
| Change the data type    | `[SET DATA] TYPE datatype`                    | Indexes and simple constraints are recalculated for the new type.                  |
| Set a default           | `SET DEFAULT expression`                      | Only for **new** (`INSERT`) or **modified** (`UPDATE`) rows; existing values stay. |
| Remove the default      | `DROP DEFAULT`                                | The default becomes `NULL`; existing values stay.                                  |
| Require / allow a value | `SET NOT NULL` / `DROP NOT NULL`              | `SET` only works if the column contains no `NULL` values yet.                      |

```sql
ALTER TABLE employees ALTER COLUMN parking_spot SET DATA TYPE NUMERIC(5);   -- widen 4 to 5 digits
ALTER TABLE employees ALTER COLUMN salary SET DEFAULT 0;
```

### 6.3 NOT VALID, VALIDATE and RENAME

`ADD ... NOT VALID` adds a foreign key or check constraint **without checking the existing rows**. `VALIDATE CONSTRAINT` activates it afterwards; if rows still violate it, that gives an error, so correct the data first.

```sql
ALTER TABLE employees
    ADD CONSTRAINT ch_emp_lastname CHECK (last_name = UPPER(last_name)) NOT VALID;
ALTER TABLE employees VALIDATE CONSTRAINT ch_emp_lastname;
```

`RENAME` changes the name of a table, column or constraint, without effect on the data:

```sql
ALTER TABLE IF EXISTS departments RENAME TO department;
ALTER TABLE employees RENAME COLUMN department_id TO apple;
ALTER TABLE projects RENAME CONSTRAINT pk_projects TO pk_sleutel_projects;
```

### 6.4 Identity columns

**Problem:** how do you guarantee a unique primary key for every new row? Looking up the last value yourself is manual, and **sequences are out of scope** (outdated, not allowed in this course). The solution is an **identity column**:

```sql
CREATE TABLE employees3 (
    employee_id INTEGER
        GENERATED ALWAYS AS IDENTITY
        CONSTRAINT pk_emp3 PRIMARY KEY,
    last_name VARCHAR(25)
        CONSTRAINT nn_last_name NOT NULL
);
```

Syntax: `GENERATED { ALWAYS | BY DEFAULT } AS IDENTITY [(sequence_options)]`

- The column must be `smallint`, `bigint` or `integer` (so not `NUMERIC`). An implicit sequence supplies the values and the column is implicitly `NOT NULL`. A table can have several identity columns.
- **`ALWAYS`:** any `INSERT`/`UPDATE` that supplies a value for the column is **rejected**.
- **`BY DEFAULT`:** the value you supply takes **precedence**; the column can be updated normally. `NULL` is not the same as `DEFAULT`: inserting `NULL` is a not-null error.

```sql
INSERT INTO employees3 (last_name) VALUES ('Johnson');                    -- employee_id = 1
INSERT INTO employees3 (employee_id, last_name) VALUES (100, 'Johnson');  -- ALWAYS: error, BY DEFAULT: id 100
```

**Sequence options:** `INCREMENT [BY] n` (default 1, negative lowers the sequence), `MINVALUE`/`MAXVALUE n` (default: limits of the data type; `NO MINVALUE`/`NO MAXVALUE` resets), `START [WITH] n` and `[NO] CYCLE` (with `CYCLE` the sequence returns to the minimum after the maximum; default `NO CYCLE`: error at the maximum).

**Changing an existing column** (`CREATE` is not possible, the table exists):

```sql
-- Identity column starting at 5: first INTEGER and NOT NULL, then add the identity
ALTER TABLE IF EXISTS family_members3
    ALTER COLUMN family_id SET DATA TYPE INTEGER,
    ALTER COLUMN family_id SET NOT NULL,
    ALTER COLUMN family_id ADD GENERATED ALWAYS AS IDENTITY (START WITH 5);

-- Change ALWAYS/BY DEFAULT, sequence options or restart (must already be an identity column)
ALTER TABLE IF EXISTS family_members3
    ALTER COLUMN family_id SET GENERATED BY DEFAULT RESTART WITH 10;

-- Back to a normal column (only affects new or changed rows)
ALTER TABLE IF EXISTS family_members3
    ALTER COLUMN family_id DROP IDENTITY IF EXISTS;   -- IF EXISTS: a message instead of an error
```

---

## 7. Set operators

Set operators combine the result tables of two or more queries.

| Operator      | Result                                                                     | Duplicates                     |
| ------------- | -------------------------------------------------------------------------- | ------------------------------ |
| `UNION [ALL]` | All rows of both queries in one table (composition).                       | Removed, unless `ALL` is used. |
| `INTERSECT`   | Rows that appear in **both** result tables (intersection).                 | Removed.                       |
| `EXCEPT`      | Rows of the **first** query that do not appear in the second (difference). | Removed.                       |

```sql
SELECT location FROM employees
UNION                            -- or UNION ALL / INTERSECT / EXCEPT
SELECT location FROM locations
ORDER BY location DESC;          -- ORDER BY goes at the very end
```

Here `UNION` lists all places once, `UNION ALL` keeps duplicates, `INTERSECT` lists employee residences where departments are also located, and `EXCEPT` lists employee residences where **no** department is located.

- **Requirements** (_union compatible_): the same **number of columns** and **matching data types**, otherwise `ERROR: UNION types character and numeric cannot be matched`.
- The select list of the **first** query determines the result table.
- Each query may contain `WHERE`, `GROUP BY [HAVING]`, joins and subqueries.
- Like `DISTINCT`, set operators treat `Maastricht` and `maastricht` as **different** values.
- Combine several set operators and force the order of execution with **round brackets**: `SELECT1 UNION (SELECT2 EXCEPT SELECT3)`.

---

## 8. Conditional functions

**`GREATEST(value [, ...])` / `LEAST(value [, ...])`** return the largest / smallest value of a list. A `NULL` is skipped: in the course example an employee without a manager gets its own `employee_id` from both.

```sql
SELECT employee_id, manager_id, GREATEST(employee_id, manager_id), LEAST(employee_id, manager_id)
FROM employees;
```

**`CASE`** works like `IF ... ELSE IF ... ELSE`: the first `WHEN` that is true gives its `THEN` result and the `CASE` is left. If none is true the `ELSE` result is used; **without `ELSE` the result is `NULL`**.

```sql
-- Simple CASE: compares one expression with values
SELECT employee_id, province,
       CASE province
           WHEN 'NB' THEN 'Noord Brabant'
           WHEN 'LI' THEN 'Limburg'
           ELSE province
       END "Full name"
FROM employees;

-- Searched CASE: every WHEN has its own condition
SELECT f.name || ' is the ' ||
       CASE
           WHEN f.gender = 'M' AND relationship = 'PARTNER' THEN 'husband'
           WHEN f.gender = 'F' AND relationship = 'PARTNER' THEN 'wife'
           ELSE LOWER(relationship)
       END || ' of ' || e.last_name AS family
FROM family_members f
JOIN employees e ON f.employee_id = e.employee_id;
```

**`COALESCE(value [, ...])`** returns the **first parameter that is not `NULL`** (at least 2 parameters; `NULL` if all are `NULL`).

```sql
SELECT COALESCE(NULL, NULL, 'AAA', 'BBB');                                -- AAA
SELECT employee_id, project_id, COALESCE(hours, 0) FROM tasks;            -- NULL hours shown as 0
SELECT name, COALESCE(businessphone, cellphone, homephone) contact_phone  -- first number available
FROM contact_info;
```

**`NULLIF(value1, value2)`** returns `NULL` if both are equal, otherwise the **first** parameter. The second parameter is evaluated first: `NULLIF(1234, 1234)` → `NULL`; `NULLIF(1234, 123+4)` → `1234` (127 is not equal).
