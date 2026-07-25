#include<stdio.h>
#include<conio.h>
int main()
{  // clrscr();
    float a[3][3],b[3][3],c[3][3];
    printf("Enter the matrix 1 value \n");
    for (int i = 1; i <= 3; i++)
    {
        for (int j = 1; j <= 3; j++)
        {
        printf("Enter %d%d\n",i,j);
        scanf("%f",&a[i][j]);
        }
        
    }
    printf("Enter the matrix 2 value\n");
    for (int i = 0; i < 3; i++)
    {
        for (int j = 0; j < 3; j++)
        {
        printf("Enter %d%d\n",i+1,j+1);
        scanf("%f",&b[i][j]);
        }
        
    }
    printf("added m1 + m 2\n");
    for (int i = 0; i < 3; i++)
    {
        for (int j = 0; j < 3; j++)
        {
        c[i][j]=a[i][j] + b[i][j];
        }
        
    }
    for (int i = 0; i < 3; i++)
    {
        for (int j = 0; j < 3; j++)
        {
        printf("%f\n",c[i][j]);
        }
        
    }
    return 0;
}