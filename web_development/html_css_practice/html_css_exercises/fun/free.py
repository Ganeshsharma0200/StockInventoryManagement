nums1 = [1,2]
nums2 = [3,4]
num3=nums1+nums2
x=len(num3)
if x % 2 == 0:  # Even length: Average of two middle elements
    med = (num3[x // 2 - 1] + num3[x // 2]) / 2
else:  # Odd length: Middle element
    med = num3[x // 2] 
print(med)