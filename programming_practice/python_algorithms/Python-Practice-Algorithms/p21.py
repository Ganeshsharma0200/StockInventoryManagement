# dictionary is a collection in python in which an element are stored in key or value pair. in each element key must be unique. anyone data type can be used in key and value.
# dictionary is mutable.
# WAP to create a dictionary and display it's element.
dict1 = {"id":1000 , "name": "Ganesh sharma", "salary": 10000.0}
print(type(dict1))
print(dict1)

for k,v in dict1.items():
    print(k, "=" , v)
