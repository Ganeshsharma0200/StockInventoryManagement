# n=456


# for i in range(n):
#     for j in range(n-i-1,0,-1):
#         print(" ",end="")
#     for x in range(2*i+1):
#         print("*",end="")
#     # for y in range(n-i-1,0,-1):
#     #     print(" ",end="")
#     print()
# for i in range(n):
#     for j in range(i):
#         print(" ",end="")
#     for x in range(2*n - (2*i+1)):
#         print("*",end="")
#     # for y in range(n-i-1,0,-1):
#     #     print(" ",end="")
#     print()


# for i in range(1,2*n):
#     # for j in range(i):
#     #     print(" ",end="")
#     star = i
#     if i>n:
#         star  = 2*n-i
#     for j in range(star):
#         print("*",end="")
#     # for y in range(n-i-1,0,-1):
#     #     print(" ",end="")
#     print()


# for i in range(n):
#     if i%2==0: start = 1
#     else: start = 0
#     for j in range(i+1):
#         print(start,end="")
#         start = 1-start
#     print()

# for i in range(1,n+1):
#     for j in range(1,i+1):
#         print(j,end="")
#     for s in range(2*n-2*i):
#         print(" ",end="")
#     for k in range(i,0,-1):
#         print(k,end="")
#     print()


# count = 0
# for i in range(1,n+1):
#     for j in range(i):
#         count+=1
#         print(count,end="")
#     print()


# for i in range(1,n+1):
#     ch = ord("A")                # ord are important for ascii code alphabet
#     for j in range(1,i+1):
#         print(chr(ch),end="")
#         ch += 1
#     print()

# for i in range(n):
#     ch = ord("A")
#     for j in range(n-i,0,-1):
#         print(chr(ch),end="")
#         ch +=1
#     print()


# ch = ord("A")
# for i in range(1,n+1):
#     for j in range(i):
#         print(chr(ch),end="")
#         ch +=1
#     print()


# for i in range(1,n+1):
#     ch = ord("A") + i - 1
#     for j in range(i):
#         print(chr(ch),end="")
#     print()


# for i in range(1,n+1):
#     for j in range(n-i):
#         print(" ",end="")
#     ch = ord("A")
#     for k in range(i):
#         print(chr(ch),end="")
#         ch +=1
#     ch -=2
#     for k in range(i-1):
#         print(chr(ch),end="")
#         ch-=1
#     print()


# for i in range(1,n+1):
#     ch = ord("A") + n - i               # ord are important for ascii code alphabet
#     for j in range(i):
#         print(chr(ch),end="")
#         ch += 1
#     print()

# for i in range(n, 0, -1):
#     for j in range(i):
#         print("*", end="")
#     for k in range(2 * (n - i)):
#         print(" ", end="")
#     for j in range(i):
#         print("*", end="")
#     print()
# for i in range(1,n+1):
#     for j in range(i):
#         print("*",end="")
#     for k in range(2*(n-i)):
#         print(" ",end="")
#     for j in range(i):
#         print("*",end="") 
#     print()

# for i in range(1,n+1):
#     for j in range(1,i+1):
#         print("*",end="")
#     for j in range(2*(n-i)):
#         print(" ",end="")
#     for j in range(i+1,1,-1):
#         print("*",end="")
#     print()
# for i in range(n-1,0,-1):
#     for j in range(i,0,-1):
#         print("*",end="")
#     for j in range(2*(n-i)):
#         print(" ",end="")
#     for j in range(i,0,-1):
#         print("*",end="")
#     print()



# for i in range(n):
#     for j in range(n):
#         if (i==0 or j ==0 or i==n-1 or j==n-1):
#             print("*",end="")
#         else:
#             print(" ",end="")
#     print()


# for i in range(2*n-1):
#     for j in range(2*n-1):
#         t = i
#         l = j
#         r= (2*n-2)-j
#         b = (2*n-2)-i
#         print(n-min(min(t,b),min(l,r)),end="")
#     print()


# from collections import Counter

# arr = [1,1,1,1,1, 2, 2, 3, 3, 3]

# cnt = Counter(arr)

# print(cnt[1])   # 2
# print(cnt[3])   # 3


# arr = [1,1,1,1,1, 2, 2, 3, 3, 3]

# freq = {}

# for x in arr:
#     freq[x] = freq.get(x, 0) + 1

# print(freq)

# t = str(n)
# print(int(t[::-1]))


# n1 = 10
# n2 = 6
# ans = 0                        gcd
# for i in range(1,max(n1,n2)+1):
#     if n1 % i == 0 and n2 % i == 0:
#         ans = i
# print(ans)


# n = 153
# t = n
# ans = 0
# while t>0:
#     d = t%10
#     ans += d**3
#     t //=10
# print(ans==n)

# n=8
# ls = []
# for i in range(1,n+1):
#     if n%i==0:
#         ls.append(i)
# print(ls)

# n = 8
# if n<=1:
#     print(False)
# else:
#     for i in range(2,n):
#         if  n % i == 0:
#             print(False)
#             break
#         else:
#             print(True)



