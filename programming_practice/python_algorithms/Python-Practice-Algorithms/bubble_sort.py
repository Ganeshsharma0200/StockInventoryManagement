import numpy as np
list = []
n= int(input("Enter the no. Elements of array\n"))
for i in range(n):
    print("Enter number",i+1,"Elements")
    e=input()
    list.insert(i,e)
arr = np.array(list)
print(arr)

for i in range(n,1,-1):
    for j in range(0,i-1,1):
        if (arr[j]>arr[j+1]):
            temp = arr[j]
            arr[j] = arr[j+1]
            arr[j+1] = temp
print(arr)