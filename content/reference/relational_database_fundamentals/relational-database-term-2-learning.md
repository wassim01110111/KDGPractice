# Relational Database · Term 2 Learning Path

This path turns the Term 2 material into a sequence of short introductions, repeated syntax practice, gradual combinations and independent checkpoints. Term 1 knowledge is treated as a prerequisite: you should already recognize `SELECT`, `WHERE`, `ORDER BY`, `GROUP BY`, `HAVING`, joins, keys, NULL tests, basic functions and aggregate functions. Those skills reappear in context rather than being retaught as a separate course.

The companion JSON package contains the practice databases, exercise instructions, two progressive hints per exercise, explanations and reference SQL solutions. Work through the exercises in their listed order.

## How progress works

Correctly solving an exercise records exercise progress. Each learning section also has its own study-complete toggle. Mark a section complete only when you understand its material and can explain the queries independently; completing its exercises alone is not a substitute for understanding.

## Recommended study routine

1. Read the section purpose and understand the new concept.
2. Review the basic syntax and example.
3. Complete the easy exercises.
4. Continue to medium and hard exercises.
5. Revisit exercises that required hints.
6. Complete the integration checkpoint.
7. Mark the section as studied once you can explain the queries independently.

---

## Section 01 — From logical to physical data model

**Purpose:** Translate a logical design into a PostgreSQL physical structure. Understand conceptual, logical and physical design; map strong and weak entities to tables; place a 1:N foreign key on the many side; recognize that 1:1 is not applied in this first-year material; and choose the restricted, cascading or nullifying delete rule.

**Learning sequence:** Start with strong entities and their identifiers; practise one-to-many relationships; then model weak entities with composite keys; finally compare the three `ON DELETE` behaviours and complete an order/line design. The summary notes that the same restricted, cascading and nullifying rule types also exist for updates to a parent key.

**Practice database:** From logical to physical model (`model_departments`, `model_employees`, `model_orders`, `model_order_lines`). The reference rows illustrate a department/employee relationship and an order with dependent lines.

**Checkpoint:** Design an order and order-line physical model. Use the owner key plus the line's partial key in a composite primary key, and place the foreign key on the line table.

## Section 02 — DDL introduction

**Purpose:** Recognize the purpose of Data Definition Language (`CREATE`, `DROP`, `ALTER`, `TRUNCATE`) and distinguish it from DML (`INSERT`, `UPDATE`, `DELETE`), DQL (`SELECT`), transaction control (`COMMIT`, `ROLLBACK`) and DCL (`GRANT`, `REVOKE`). Learn that the DBMS enforces key integrity (a primary key is unique), entity integrity (a primary key is never NULL) and referential integrity (a foreign key refers to an existing key), and use `information_schema` to inspect database objects.

**Learning sequence:** Review the SQL instruction groups; inspect public tables; then inspect columns, table constraints, CHECK constraints and referential constraints. Build toward a compact metadata review.

**Practice database:** DDL introduction and database metadata (`departments`, `employees`, `projects`, `tasks`; view `department_directory`). The tables contain primary keys, foreign keys and a CHECK constraint for metadata inspection; the view is available for the views catalogue exercise.

**Checkpoint:** Produce a metadata report for a table and identify the public tables that have primary-key constraints.

## Section 03 — CREATE TABLE

**Purpose:** Create PostgreSQL tables from physical designs. Practise naming conventions, CHAR/VARCHAR, NUMERIC precision and scale, DATE/TIME/TIMESTAMP/INTERVAL values and special inputs, DEFAULT values, column and table constraints, composite keys, foreign keys and `ON DELETE` actions.

**Learning sequence:** Begin with one data type at a time (`CHAR`, `VARCHAR`, `NUMERIC`, `DATE`, `TIME`, `TIMESTAMP`, `INTERVAL`); add defaults; practise PK, NOT NULL, CHECK, UNIQUE and FK separately; then combine table constraints, composite keys and delete rules in complete designs. Use named constraints; remember that `NOT NULL` is column-level only, while other single-column constraints can also be expressed as table constraints.

**Practice database:** CREATE TABLE, data types, defaults and constraints (`departments`, `course_sections`). These provide existing parent keys for foreign-key and composite-key practice.

**Checkpoint:** Design a constrained 1:N employee model and a weak order-line model with a composite primary key, foreign key and positive-quantity rule.

## Section 04 — DML: INSERT, UPDATE, DELETE

**Purpose:** Add, change and remove rows while preserving constraints. Use explicit column lists, multiple-row INSERT, defaults and `TO_DATE`; update constants, calculations and SELECT-derived values; use PostgreSQL UPDATE ... FROM and DELETE ... USING; and understand how constraints affect parent and child DML.

**Learning sequence:** Practise simple INSERTs, multiple rows, omitted defaults and explicit NULL; move to basic UPDATE and calculations; then introduce UPDATE ... FROM and DELETE ... USING; finish with valid FK changes and multi-table conditions.

**Practice database:** INSERT, UPDATE, DELETE and constraint enforcement (`regions`, `departments`, `employees`, `projects`, `tasks`, `project_notes`). The data includes valid relationships, defaults, a UNIQUE parking spot and a nullable salary.

**Checkpoint:** Insert a valid task, update a group of employees based on department/region data, and delete selected notes through their employee relationship.

## Section 05 — TRUNCATE and DROP TABLE

**Purpose:** Distinguish emptying a table from deleting selected rows or removing the table object. Practise TRUNCATE, multiple targets, CASCADE, RESTART/CONTINUE IDENTITY, and DROP TABLE with IF EXISTS, RESTRICT and CASCADE.

**Learning sequence:** Start by truncating one table, then several; practise identity sequence behaviour and FK dependencies; then drop independent tables and finally drop a referenced parent with CASCADE.

**Practice database:** TRUNCATE and DROP TABLE (`staging_rows`, `import_batches`, `temp_departments`, `temp_employees`, `projects`, `tasks`, `archived_notes`). The dependencies and identity column support the relevant options.

**Checkpoint:** Empty an identity table with its sequence restarted, truncate a referenced parent using CASCADE, and drop a referenced table while preserving the referencing table itself.

## Section 06 — ALTER TABLE

**Purpose:** Modify an existing table without recreating it. Add and drop columns and constraints; alter data types, defaults and nullability; use NOT VALID and VALIDATE; rename tables, columns and constraints; and create or modify identity columns.

**Learning sequence:** Practise one ALTER action at a time; combine actions in one statement; replace a constraint; change type/default/NOT NULL; add and validate a constraint; rename objects; then practise ALWAYS/BY DEFAULT identity columns, CYCLE/NO CYCLE options, mode changes, restart and DROP IDENTITY.

**Practice database:** ALTER TABLE and identity columns (`employee_profiles`, `identity_imports`, `identity_always_records`, `identity_default_records`). The profile data supports changes to columns and constraints; the identity tables support generation practice.

**Checkpoint:** Apply several schema changes in one ALTER TABLE statement, then independently convert an existing integer column to an identity column and change its generation behaviour.

## Section 07 — Set operators

**Purpose:** Combine the result tables of compatible SELECT statements with UNION, UNION ALL, INTERSECT and EXCEPT. Understand duplicate handling, compatible column counts and types, first-query output names, case-sensitive text differences, ordering and parentheses.

**Learning sequence:** Introduce each operator separately; compare UNION with UNION ALL; practise intersection and directional difference; add final ordering; then combine multiple set operations with parentheses and independent reasoning.

**Practice database:** Set operators (`employee_locations`, `office_locations`, `project_locations`). The values include repeated locations and differently capitalized text for duplicate-handling practice.

**Checkpoint:** Find employee locations that do not occur in either office or project locations, using compatible result sets and correctly ordered set operations.

## Section 08 — Conditional functions

**Purpose:** Use GREATEST and LEAST to compare values, CASE to select a result based on values or conditions, COALESCE to return the first non-NULL value, and NULLIF to return NULL when two expressions are equal.

**Learning sequence:** Practise GREATEST and LEAST individually; introduce simple CASE, then searched CASE and ordered conditions; use COALESCE with one and several fallbacks; practise NULLIF; finally combine conditional functions with a familiar join and text concatenation.

**Practice database:** Conditional functions (`employees`, `family_members`, `contact_info`, `tasks`). The records include NULL manager, province, phone and hours values for meaningful conditional results.

**Checkpoint:** Build a family relationship description with a searched CASE and join, then produce a contact report using COALESCE and CASE to classify missing phone data.

## Completion standard

After completing this learning path, you should be able to translate the Term 2 logical-model rules into physical PostgreSQL table designs; create and modify tables with the taught data types, defaults, keys and constraints; use INSERT, UPDATE, DELETE, TRUNCATE and DROP appropriately; inspect database metadata; combine compatible query results with set operators; and use GREATEST, LEAST, CASE, COALESCE and NULLIF. You should be able to write and explain these statements independently, including how key, entity and referential integrity affect the result.
