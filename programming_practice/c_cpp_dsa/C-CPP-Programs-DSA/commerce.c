#include <stdio.h>

int main()
{
    float principal, rate, years;
    printf("Find simple interest\n");
    printf("Enter the principal value\n");
    scanf("%f", &principal);
    printf("Enter the rate value\n");
    scanf("%f", &rate);
    printf("Enter the years value\n");
    scanf("%f", &years);
    printf("Simple interest is %f \n", principal * rate * 0.01 * years);
    return 0;
}