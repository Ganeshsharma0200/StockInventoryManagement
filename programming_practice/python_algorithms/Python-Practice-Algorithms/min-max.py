n=int(input("enter\n"))
a=[]
for j in range(n):
    s=int(input())
    a.append(s)
max=a[0]
min=a[0]
for i in range(2,n):
    if a[i]>max:
        max=a[i]
    if a[i]<min:
        min=a[i]
print(max,min)