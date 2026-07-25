import cv2
import numpy as np
img = cv2.imread("dore.png") #image read
img2 = cv2.imread("dora.jpg") #image read
re_img = cv2.resize(img2,(200,150)) # resize image
dorah = np.hstack((re_img,re_img)) # horizontal stack to multiple image show horizontal line
dorav = np.vstack((dorah,dorah)) # vertical stack to multiple image into vertical line
cv2.imshow("dore",img) #image show
cv2.imshow("dora",dorav) #image show
cv2.waitKey(0) #image frame wait time - ms and 0 pass keyboard any key press
cv2.destroyAllWindows() # all windows close
# cv2.destroyWindow() # only one window close
# print(img)
# v=np.array(
#     [[1,2,3,1,2,3],[1,2,3,1,2,3]]
# )
