# matplotlib:- it is a python library which is used for data visualization by using metplotlib you can make graphs,charts and plots in 2D dimension.

# import matplotlib.pyplot as plt
# a=[1,2,3]
# b=[4,5,1]

# plt.plot(a,b)
# plt.title("MY PLOT")
# plt.xlabel("X-Axis")
# plt.ylabel("Y-Axis")
# plt.show()

import matplotlib.pyplot as plt
from matplotlib import style

style.use("ggplot")
a=[5,8,10]
b=[12,16,6]
a2=[6,9,11]
b2=[6,15,7]
plt.plot(a,b,'r',label='line one',linewidth=5)
plt.plot(a2,b2,'g',label='line two',linewidth=5)
plt.legend()
plt.title("MY PLOT")
plt.xlabel("X-axis")
plt.ylabel("Y-axis")
plt.grid(True,color='k')
plt.show()
