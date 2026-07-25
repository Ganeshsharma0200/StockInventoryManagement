
-- CREATE TABLE emp(
-- 	emp_id SERIAL PRIMARY KEY,
-- 	name VARCHAR(50) NOT NULL,
-- 	position VARCHAR(50),
-- 	Department VARCHAR(50),
-- 	Hire_date DATE,
-- 	SALARY NUMERIC(10,2)
-- );


-- ALTER TABLE emp
-- RENAME COLUMN position TO positions

TRUNCATE TABLE emp RESTART IDENTITY;
INSERT INTO emp(name,positions,department,hire_date,salary)
	Values('mohit','data engineer','r&d','2003-05-22',20000.00),
			('monu','data modify','data level','2006-05-02',40000.00),
			('ramu','machine engineer','machine','2004-08-22',30000.00),
			('shyam','model engineer','model','2009-08-12',10000.00),
			('sonu','fabric engineer','fabric','2005-07-22',30000.00),
			('manish','trumara engineer','trumara','2013-06-15',220000.00),
			('ganesh','mica engineer','mica','2023-05-12',880000.00);
			
select * from emp;

update emp
set salary = 2000
where name = 'monu'



update emp
set positions = 'data mate', department = 'ads'
where emp_id > 5;
select * from emp order by emp_id ASC;