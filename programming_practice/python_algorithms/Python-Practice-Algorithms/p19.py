# WAP to create a list by taking of input from user
list1=[] #blank list
n=int(input(print("How many element you want to store")))
print("Enter",n,"elements")
for i in range(n):
    e=input()
    list1.insert(i,e)
print("Elements of lists")
for e in list1:
    print(e)