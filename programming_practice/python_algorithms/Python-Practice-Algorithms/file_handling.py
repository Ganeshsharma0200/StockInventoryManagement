"""
file handling :- file handling is a concept in which we can perform file operation. in file handling we can perform write, read and append operations.

write operation:- in which operation we can store information into the file. when you perform write operation then old information of file is truncated and new information is stored.

NOTE:- when you perform write operation and file is not avaliable then new file is created.

read operation:- in read operation we can  contents of file and display on screen. for read operation file must be avaliable if file not avaliable then Filenotfounderror will genearated.

append operation :- append operation is just like write operation. when you perform append operation the new operation is added after old operation.

PRE-REQUISITE for file handling:-
open():- open () function in python is used to open file to perform file operation.

syntax = open("file name[string]","mode[string]") this function return information of file reference.

file operation                  open Mode
   write                            "W"
   read                             "r"
   append                           "a"

e.g l:- open("human.txt","w")

"""
# write():- write() function in python is used to write information given file.

# f=open("emp.txt","w")
# f.write("hello world")
# f.writelines(["hello", "how are you"])

# writelines():- writelines() function in python is also used to write information 


# read() :- read() function in python is used to read information from file from start to end.

# readline():- readline() function in python is used read information for file line by line.

# close():- close() function in python is used to close the file.


# WAP to take emp id, emp name, and salary as input now store these values in emp.txt

empid = int(input("Enter a employ ID: "))
empname = input("Enter employ name: ")
salary = float(input("Enter employ salary: "))
f = open("emp.txt","a")
f.write("Employee Id=" + str(empid) + "\n")
f.write("Employee name=" + empname + "\n")
f.write("Employee salary=" + str(salary) + "\n")
f.close()
print("employee information is saved")
