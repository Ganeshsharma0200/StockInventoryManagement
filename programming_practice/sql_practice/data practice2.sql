
-- CREATE TABLE emp2(
-- 	emp_id int PRIMARY KEY,
-- 	name VARCHAR(50) NOT NULL,
-- 	position VARCHAR(50),
-- 	Department VARCHAR(50),
-- 	Hire_date DATE,
-- 	SALARY NUMERIC(10,2)
-- );


-- INSERT INTO emp2(emp_id,name,position,department,hire_date,salary)
-- 	Values(101,'mohit','data engineer','r&d','2003-05-22',20000.00),
-- 			(102,'monu','data modify','data level','2006-05-02',40000.00),
-- 			(103,'ramu','machine engineer','machine','2004-08-22',30000.00),
-- 			(104,'shyam','model engineer','model','2009-08-12',10000.00),
-- 			(105,'sonu','fabric engineer','fabric','2005-07-22',30000.00),
-- 			(106,'manish','trumara engineer','trumara','2013-06-15',220000.00),
-- 			(107,'ganesh','mica engineer','mica','2023-05-12',880000.00);


-- DELETE FROM emp2
-- WHERE emp_id=105;
-- Alter table emp2
-- Drop column department;
select * from emp2;

-- drop table if exists emp3;