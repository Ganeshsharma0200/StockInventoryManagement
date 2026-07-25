#include<stdio.h>
#include<conio.h>
int main(){
    int arr[100],i,j,n,k,temp;
    printf("Enter the value you want to insert in array\n");
    scanf("%d",&n);
    printf("Enter data you insert\n");
    for (i = 0; i < n; i++)
    {
        scanf("%d",&arr[i]);
    }
    for (i = 0; i < n; i++)
    {
    for (k = 0; k < n-1; k++)
    {
        if(arr[k]>arr[k+1])
        {
            temp=arr[k];
            arr[k]=arr[k+1];
            arr[k+1]=temp;
        }
    }
    }
    printf("sorted\n");
    for (j = 0; j <n; j++)
    {
        printf("%d\n",arr[j]);
    }
    
    
}