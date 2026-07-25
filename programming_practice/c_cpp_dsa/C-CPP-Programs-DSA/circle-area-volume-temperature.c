#include <stdio.h>

int main()
{
    int radius = 10;
    float pi = 3.14;
    printf("the area of circle is %f \n", pi * radius * radius);
    int height = 10;
    printf("the volume of cylinder is %f \n", pi * radius * radius * height);
    int c = 25;
    float celsius1;
    printf("Enter the value of celsius to farhenheit\n");
    scanf("%f",&celsius1);
    printf("Farhenheit is %f \n",(celsius1 * 9 / 5) + 32);
    float celsius;
    printf("Enter the value of celsius to kelvin \n");
    scanf("%f", &celsius);
    printf("kelvin is %f\n",celsius + 273);
    return 0;
}