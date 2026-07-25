#include<stdio.h>
void main() {
    int ch,a,b,c;
    printf("simple calculator");
    scanf("%d%d",&a,&b);
    switch(ch)
    case '+': c=a+b;
    printf("addition of two number%d",c);
    break;
    case '-': c=(a-b)?(b-a);
    printf("substraction of two number%d",c);
    break;
    case '/': c=a/b
    printf("division of two number%d",c);
    break;
    case '*': c=a*b
    printf("multiplication of two number%d",c);
    break;
    default: printf("error");
    return 0;
}