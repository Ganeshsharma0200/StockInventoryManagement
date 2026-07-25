#include<stdio.h>
#include<conio.h>
int main(){
    int arr[100],i,j,key,n;
    scanf("%d",&n);
    for (i = 0; i <=n; i++)
    {
        scanf("%d",&arr[i]);
    }
    printf("Enter key");
    scanf("%d",&key);
    for (j = 0; j <=n; j++)
    {
        if(key==arr[j])
        {
            break;
        }
    }
    printf("%d",j);    
}