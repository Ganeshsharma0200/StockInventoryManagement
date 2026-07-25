#include<stdio.h>
#include<conio.h>
int main(){
    int n,size=10,stack[size],i,j,k,top=-1,item,pop;
    printf("Eneter no eleemnts");
    scanf("%d",&n);
    for (i = 0; i <n; i++)
    {   top=top+1;
        scanf("%d",&stack[i]);
        
    }
scanf("%d",&item);
        if(top==-1)
        {
            printf("Stack in underflow");
            top=top+1;
            stack[top]=item;
        }
        else if (top=size-1)
        {
            printf("stack is overflow");
            pop=stack[top];
            top=top-1;
        }
        printf
    
    
}