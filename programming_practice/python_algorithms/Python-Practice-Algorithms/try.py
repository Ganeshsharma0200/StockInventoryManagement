import numpy as np
list = []
n= int(input("Enter the no. Elements of array\n"))
for i in range(n):
    print("Enter number",i+1,"Elements")
    e=input()
    list.insert(i,e)
arr = np.array(list)
print(arr)

for i in range(0,n):
    min = i
    for j in range(i+1,n):
        if(arr[j]<arr[min]):
            min = j

if(min!=i):
    temp = arr[i]
    arr[i]= arr[min]
    arr[min] = temp

print(arr)