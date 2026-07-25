#include<stdio.h>
#include<conio.h>
int main(){
    int arr[100],i,j,key,mid,low,high,n;
    scanf("%d",&n);
    for (i = 0; i < n; i++)
    {
        scanf("%d",&arr[i]);
    }
    printf("Enter key");
    scanf("%d",&key);
    low=0;
    high=n-1;
    mid=(low+high)/2;
    for (j = 0; j < n; j++)
    {
        if(key==arr[mid])
        {   printf("%d",mid);
            break;
        }
        else if (key<arr[mid])
        {   high=mid;
            mid=(low+high)/2;
            if(key==arr[mid])
            {
                printf("%d",mid);
                break;
            }
        }
         else if (key>arr[mid])
        {   low=mid;
            mid=(low+high)/2;
            if(key==arr[mid])
            {
                printf("%d",mid);
                break;
            }
        }
        else
        {
            printf("no found");
        }
        
    }
    
    
}