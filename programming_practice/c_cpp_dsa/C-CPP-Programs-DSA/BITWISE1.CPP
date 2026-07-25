#include <stdio.h>
#include <conio.h>
int main(){
clrscr();
 int a=7,b;
 b=a+1<<2;
 printf("%d\n",b);
 int c=8,d;
 d=c+2>>2;
 printf("%d\n",d);
 int e=9,f;
 f=~e-3;
 printf("%d\n",f);
 // comma operator
 int g=5,h,j;
 h=(g++,++g,g<<3);
 j=g++,++g,g<<3;
 printf("%d g\n",g);
 printf("%d h\n",h);
 printf("%d j",j);
getch();
}