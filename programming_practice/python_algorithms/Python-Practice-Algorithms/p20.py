# tuple is the collection in python which store multiple value of different data type
# list is mutable(changeable) where as tuple is immutable(non changeable)

# how to ceate tuple?
# WAP to create a tuple and display of its element
tup1=("c","c++","java","python")

# type():- tyoe function in python is used to find a data type of given variable
print(type(tup1))
print(tup1)


tup2=("name","age","rollno.","class")
print(tup2)

# traveser element
for i in tup1:
    print(i)
for i in tup2:
    print(i)
# sum():- sum function is used to find sum of values of given collection.
# max():- max function is to find the max value given collection.
# min():- min function is to find the min value given collection.
# len():- len function is to find the length of a collection.

tup3 = (10,20,30,40,50)
print(sum(tup3))
print(max(tup3))
print(min(tup3))
print(len(tup3))