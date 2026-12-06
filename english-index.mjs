export const englishTopics = {
    run: ['Basic SQL queries', 'Read query results, select columns, and use aliases.', 'SELECT · FROM'],
    functions: ['Data types and functions', 'Oracle data types and functions for text, dates, and conversion.', 'NUMBER · VARCHAR2 · DATE'],
    schema: ['Tables, keys, and constraints', 'Create and alter tables. Identify keys, relationships, and constraints.', 'PRIMARY KEY · FOREIGN KEY'],
    data: ['Data changes and transactions', 'Insert, update, and delete rows. Commit or undo changes.', 'INSERT · UPDATE · DELETE'],
    queries: ['Filtering and joins', 'Filter and sort rows, and join employee and department data.', 'WHERE · ORDER BY · JOIN'],
    aggregate: ['Aggregating rows', 'Count rows, add values, and filter groups.', 'COUNT · GROUP BY · HAVING'],
    blocks: ['PL/SQL blocks, conditions, and loops', 'Declare variables, print values, and trace execution.', 'DECLARE · IF · LOOP'],
    lookup: ['Single-row queries and exceptions', 'Trace what happens when a query returns one, zero, or multiple rows.', 'SELECT INTO · EXCEPTION'],
    cursor: ['Cursors', 'Trace multiple rows, explicit cursors, and nested loops.', 'Cursor FOR LOOP'],
    objects: ['Views and stored procedures', 'Save a query as a view, then create and run a stored procedure.', 'CREATE VIEW · PROCEDURE'],
    bank: ['Final banking exercise', 'Apply keys, joins, aggregation, and cursors to the worksheet.', 'CUSTOMER · ACCOUNT · DEPOSITOR'],
};

const lessons = {
    run: {
        skills: [
            'Start with SELECT and FROM and give an output column an alias. Try an expression on DUAL, then display two columns from EMP. Check the columns and the number of rows returned.',
            'In the lecture transcripts, SQL> is the SQL*Plus prompt. DESCRIBE shows a table’s structure. SELECT runs a query in the database.',
        ],
        practice: 'Run SELECT ename, sal FROM emp. Then evaluate a numeric expression on DUAL and explain why it returns one row.',
        references: ['Evaluate an expression on DUAL', 'Display the system date'],
    },
    functions: {
        skills: [
            'Review NUMBER, VARCHAR2, and DATE. Use TO_DATE to convert text to a date, TO_CHAR to format a value as text, and TO_NUMBER to convert to a number. Practice SYSDATE, arithmetic, and concatenation with ||.',
            'Try LENGTH, INSTR, SUBSTR, UPPER, and LOWER. Use a compatible replacement value with NVL. For a text label in place of a missing number, convert the number with TO_CHAR first.',
            "Extract the part after the first space with SUBSTR(ename, INSTR(ename, ' ') + 1). In AMAL HADDAD the space is at position 5, so the result starting at position 6 is HADDAD. In OMAR the search returns 0, so extraction starts at position 1 and returns OMAR.",
        ],
        practice: 'Convert a date written as text, format it for display, and extract the word after the first space in a name.',
        references: ['Display part of a date', 'Find text within text', 'NVL with text and numbers', 'TO_DATE format', 'Convert a value before NVL'],
    },
    schema: {
        skills: [
            'Use CREATE TABLE and ALTER TABLE. Apply PRIMARY KEY, FOREIGN KEY, NOT NULL, and CHECK. Decide when to use a single-column key or a composite key.',
            'In DEPT and EMP, the department number identifies a department and connects each employee row to an existing department. Inspect columns with DESC and read constraint names and types from USER_CONSTRAINTS.',
            'When adding a required column to a populated table, add the column, fill the required values, then apply NOT NULL.',
        ],
        practice: 'Design a department table and an employee table. Identify each primary key and the column that links the tables.',
        references: ['Create a table', 'Query constraints', 'Apply a CHECK constraint', 'Add a column', 'Define a table with foreign keys'],
    },
    data: {
        skills: [
            'Specify the column list in INSERT. Use WHERE with UPDATE and DELETE to choose the affected rows. Distinguish NULL from a text value, and inspect changes before committing.',
            'Insert a parent row before its dependent row. ORA-00001 indicates a duplicate unique value. ORA-02291 indicates a missing parent key. ORA-02292 indicates that child rows prevent deletion of a parent.',
            'Practice COMMIT, ROLLBACK, and SAVEPOINT on training data. Compare the results of SELECT in the same session before committing and after rolling back.',
        ],
        practice: 'Update a single practice row and display it. Run ROLLBACK and check that the old value is restored.',
        references: ['Column order in INSERT', 'Missing parent key', 'Delete a row with dependents', 'Update data', 'Duplicate key'],
    },
    queries: {
        skills: [
            'Use WHERE to choose rows, ORDER BY to sort them, and DISTINCT to return unique combinations. Decide whether the query should return one row per employee or one per department.',
            'Practice the course’s comma-style join with FROM EMP, DEPT and EMP.DEPTNO = DEPT.DEPTNO in WHERE. Add aliases to distinguish columns with the same name.',
            'Try NOT EXISTS to find rows without a match, such as departments with no employees.',
        ],
        practice: 'Display every employee’s name and department name. Then return each department with employees just once.',
        references: ['Sort query results', 'Use DISTINCT', 'Join EMP and DEPT'],
    },
    aggregate: {
        skills: [
            'Use COUNT, SUM, MIN, and MAX. Choose the grouping column before writing GROUP BY. The lecture example returns headcount and the lowest and highest salary per department.',
            'WHERE filters rows before grouping. HAVING filters groups afterward. COUNT(*) counts rows and COUNT(column) counts the non-null values in that column.',
            'Give calculated expressions aliases so you can read the result by name and use it in an aggregate cursor.',
        ],
        practice: 'Count the employees per department, then keep only departments with more than one employee. Identify where the count condition belongs.',
        references: ['COUNT with GROUP BY', 'Choose the grouped columns', 'Sum values', 'Employee counts and salary statistics'],
    },
    blocks: {
        skills: [
            'Declare variables in DECLARE, write executable steps after BEGIN, and close the block with END. Use := to assign a value and %TYPE to use the data type of a column.',
            'Enable output in SQL*Plus with SET SERVEROUTPUT ON and print with DBMS_OUTPUT.PUT_LINE. In the transcripts, a slash on its own runs the block.',
            'Practice IF, ELSIF, and ELSE, then LOOP with EXIT WHEN, WHILE, and FOR. The grades example lets you trace a condition without a table.',
        ],
        practice: 'Trace a block that classifies a grade and prints the result. Test the boundary values, then trace a loop that prints 1 through 10.',
        references: ['Enable output', 'Conditions in the grades example', 'Use a column’s data type', 'Exit a loop', 'Numeric FOR loop', 'WHILE loop'],
    },
    lookup: {
        skills: [
            'SELECT INTO assigns selected columns to variables in order. One row lets the block continue. Zero rows raises NO_DATA_FOUND. Multiple rows raises TOO_MANY_ROWS.',
            'Use EXCEPTION for expected errors and place WHEN OTHERS after specific handlers. Trace when execution transfers to a handler and when it returns to the outer block.',
            'A COUNT(*) query without GROUP BY returns one row even when the count is zero. The returned value tells you whether any rows matched.',
        ],
        practice: 'Trace SELECT INTO on EMP using an existing employee number, a missing number, and a condition that matches multiple employees. Predict each result before running it.',
        references: ['Handle multiple rows', 'Assign two columns to two variables', 'No matching row', 'More than one matching row', 'General exception handler'],
    },
    cursor: {
        skills: [
            'Declare a CURSOR and use %ROWTYPE for its row record. In a loop, use OPEN and FETCH, then check cursor%NOTFOUND before reading or printing the record. Use CLOSE after the loop.',
            'Practice filtered and aggregate cursors. A cursor FOR loop opens the cursor, reads each row, and closes it automatically.',
            'In nested cursors, link the inner query to the current outer row. The lecture example visits each department, prints its employees, and calculates salary statistics.',
        ],
        practice: 'Trace a cursor that prints employees. Then follow an outer loop for departments and an inner loop for employees in the current department. Find the join condition and the fetch exit condition.',
        references: ['Explicit cursor on EMP', 'Cursor FOR loop', 'Fetch the department name inside a loop', 'Declare a cursor', 'Additional query inside a loop', 'Filter the inner cursor by department', 'Department statistics'],
    },
    objects: {
        skills: [
            'A view names a saved query. Review CREATE VIEW, view column names, and when a view can be modified. CREATE TABLE AS SELECT creates a table from query results.',
            'Review CREATE OR REPLACE PROCEDURE and run the procedure with EXEC. Revisit the example after practicing anonymous blocks.',
        ],
        practice: 'Explain how a view lets you reuse a query. Identify where procedure XX is defined and where it is called.',
        references: ['Create a filtered view', 'Create a table from a query', 'Define procedure ZZ', 'Define procedure XX', 'Call the procedure'],
    },
    bank: {
        skills: [
            'Create CUSTOMER, ACCOUNT, and DEPOSITOR and load the worksheet data. Review the many-to-many relationship and the composite key. Confirm the counts of nine customers, five accounts, and six links.',
            'Start with the course’s joins across the three tables. Count depositors, find joint accounts, and total balances. Then use explicit and nested cursors to display accounts for each customer.',
            'Finish with the deposit block. Check the customer, the account, and the (CID, ACC_NO) pair using the values being inserted. Report a duplicate pair, or insert a new pair after both parent checks pass.',
        ],
        practice: 'Trace an existing link, a valid new link, a missing customer, and a missing account. Identify which branch runs and the effect on the table.',
        references: ['Define DEPOSITOR', 'Link the cursor to the customer', 'Inner account loop', 'Inner account cursor', 'Another inner loop', 'Check the customer', 'Detect an existing pair', 'Insert a new link'],
    },
};

const fileDescriptions = {
    '450926': 'A department cursor with an inner employee cursor. Links employees by department number and uses COUNT, MIN, and MAX for salary statistics.',
    '449832': 'Checks the customer, account, and deposit pair with SELECT INTO. Covers nested exception blocks, NO_DATA_FOUND, and conditional insertion.',
    '449375': 'Creates and populates CUSTOMER, ACCOUNT, and DEPOSIT. Checks whether records exist with SELECT INTO and NO_DATA_FOUND.',
    worksheet: 'Banking practice on table design, data checks, joins, cursors, and exceptions. The question map covers items 1–25.',
    '448926-c': 'First PL/SQL block, variable declarations, output, concatenation, and grading examples with IF, ELSIF, and ELSE.',
    '448926-a': 'Banking tables, keys, insert order, type and constraint errors, single-row checks, nested checks, and conditional insertion.',
    '448926-b': 'An explicit EMP cursor, %ROWTYPE, %NOTFOUND, a cursor FOR loop, EMP–DEPT joins, and a SELECT INTO department lookup.',
    '336744': 'CREATE TABLE, DESC, INSERT column lists, primary keys, NULL, DATE, and COMMIT. DUAL, SYSDATE, arithmetic, and concatenation.',
    '336745': 'A DEPOSITOR table with a composite key and two foreign keys. Type compatibility, ALTER TABLE, CHECK, and USER_CONSTRAINTS.',
    '336746': 'Anonymous PL/SQL blocks, variables, %TYPE, output, IF, ELSIF, ELSE, and LOOP, WHILE, and FOR.',
    '336747': 'SELECT INTO, NO_DATA_FOUND, and TOO_MANY_ROWS. Checks customer and account keys before insertion and shows duplicate and foreign-key errors.',
    '336748': 'Conditional DEPOSITOR inserts, ordinary and filtered explicit cursors, COUNT with GROUP BY, and an account lookup with SELECT INTO.',
    '336749': 'Nested cursors and cursor FOR loops over customers and their accounts. Filters the inner query with CNO and removes duplicate customers with DISTINCT.',
    '336750': 'Create a view, name its columns, query it, and review inserts through it. Also covers CREATE TABLE AS SELECT and date formatting with TO_CHAR.',
    '336751': 'POWER, TO_CHAR, INSTR, SUBSTR, LENGTH, UPPER, LOWER, NVL, and a short stored procedure example.',
    '336757': 'Banking tables and keys, CHECK, USER_CONSTRAINTS, insert order, ALTER and UPDATE for DOB, DUAL, SYSDATE, and DISTINCT.',
    '336758': 'PL/SQL blocks, conditions, loops, sorting a cursor FOR loop, and matching SELECT INTO columns to variables.',
    '336759': 'SELECT INTO with multiple variables, NO_DATA_FOUND, TOO_MANY_ROWS, WHEN OTHERS, and foreign-key checks before deposit inserts.',
    '336760': 'Explicit cursors with %ROWTYPE and %NOTFOUND, COUNT and GROUP BY, nested customer and account cursors, and a value lookup inside a loop.',
    '336761': 'Nested cursor FOR loops, account counts and balances, CREATE OR REPLACE PROCEDURE, EXEC, views, and date formatting.',
    '336762': 'TO_CHAR, TO_NUMBER, TO_DATE, text and numeric functions, and handling NULL with NVL.',
};

const worksheetQuestions = [
    'Create all three tables with the required constraints', 'Inspect table definitions and constraints',
    'Explain the many-to-many relationship and the link table', 'Insert data into all three tables',
    'Inspect the rows and counts, then commit', 'Test a duplicate pair and an invalid foreign key',
    'Sort customers and accounts', 'Filter by name and salary', 'Join customer, account, and balance details',
    'Display each account holder once', 'Count depositors per account', 'Find joint accounts with HAVING',
    'Find customers with no accounts', 'Find accounts with no depositors', 'Total balances per customer',
    'List customers with a cursor', 'Use a filtered explicit cursor', 'Count depositors with an aggregate cursor',
    'Look up a balance with SELECT INTO inside a cursor', 'Trace two nested explicit cursors',
    'Rewrite the example with two cursor FOR loops', 'Print each customer heading once',
    'Check keys before inserting a deposit link', 'Match the checked values to the inserted values',
    'Trace FETCH, the %NOTFOUND check, and output in order',
];

function translateTopicLinks(container) {
    for (const link of container.querySelectorAll('a[href^="#"]')) {
        const id = link.getAttribute('href').slice(1);
        if (englishTopics[id]) link.textContent = englishTopics[id][0];
        if (id === 'worksheet') link.textContent = 'Worksheet question map';
    }
}

function labelByOrder(elements, labels) {
    if (elements.length !== labels.length) throw new Error('The English index needs a translation for an updated section.');
    elements.forEach((element, index) => { element.textContent = labels[index]; });
}

export function translateExamIndex(original) {
    for (const article of original.querySelectorAll('#lessons article, #worksheet article')) {
        const topic = lessons[article.id];
        article.querySelector('h3').textContent = englishTopics[article.id][0];
        labelByOrder(article.querySelectorAll(':scope > ul > li'), topic.skills);
        article.querySelector('.checkpoint').replaceChildren(`Practice. ${topic.practice}`);
        labelByOrder(article.querySelectorAll('details li > a'), topic.references);
        for (const location of article.querySelectorAll('details li .meta')) {
            const [lecture, line] = [...location.querySelectorAll('bdi')].map((value) => value.textContent);
            const keyword = location.querySelector('code');
            location.replaceChildren(` — ${lecture}, line ${line}. Find `, keyword);
        }
    }

    const sources = original.querySelector('#sources');
    labelByOrder(sources.querySelectorAll('h3'), ['2026 lectures', 'Worksheet', 'Lectures folder', '2018 lectures', '2019 lectures']);
    sources.querySelector('p').textContent = 'The midterm list contains 20 lecture files and one worksheet. The October 14, 2019 lecture is listed under its saved filename, 14101980.txt.';
    for (const table of sources.querySelectorAll('table')) labelByOrder(table.querySelectorAll('thead th'), ['Source', 'File', 'What to study']);
    for (const row of sources.querySelectorAll('tbody tr')) {
        const description = row.cells[2];
        const links = description.querySelector('.meta');
        const text = fileDescriptions[row.id.slice('file-'.length)];
        description.replaceChildren(text, original.createElement('br'), links);
    }
    translateTopicLinks(sources);

    const worksheet = original.querySelector('#worksheet');
    worksheet.querySelector(':scope > h3').textContent = 'Practice worksheet questions and related skills';
    worksheet.querySelector(':scope > p a').textContent = 'Open the Customer, Account, and Depositor worksheet';
    labelByOrder(worksheet.querySelectorAll('thead th'), ['Question', 'Skill to practice', 'Study topic']);
    labelByOrder(worksheet.querySelectorAll('tbody tr > td:first-of-type'), worksheetQuestions);
    translateTopicLinks(worksheet);

    const difference = original.querySelector('#difference');
    difference.querySelector('h3').textContent = 'The same task in SQL and PL/SQL';
    labelByOrder(difference.querySelectorAll('p'), [
        'A database course introduces design, relationships, keys, and constraints. Database Tools applies those ideas in Oracle. You run commands, inspect the output, and diagnose problems with queries and data.',
        'SQL specifies the data you want to retrieve or change. PL/SQL lets you run SQL inside a program with variables, conditions, loops, exception handlers, and cursors.',
        'To count employees, run this query in SQL.',
        'To use the count in later steps, store it in a PL/SQL variable. This block saves the count and prints it.',
    ]);
}
