#include <stdio.h>
#include <conio.h>
#include <math.h>
#define PI 3.14

int main() {
   int n, Cylinder_plane;
   float a,R,r,l,b,h,curved_surface_area,total_area,volume,plane_area;
   // This extra float created for (Case 4) hollow cylinder pipe.
   float internal_curved_surface_area,external_curved_surface_area,external_plane_area,internal_plane_area,external_volume,internal_volume,total_Volume;
   float top_plane,bottom_plane;
   printf("1.Cuboid\n");
   printf("2.Cube\n");
   printf("3.Right Circular Cylinder \n");
   printf("4.Hollow cylinder (pipe)\n");
   printf("5.Cone\n");
   printf("6.Frustum\n");
   printf("7.Sphere\n");
   printf("8.Hemisphere\n");
   printf("9.Spherical shell\n");
   scanf("%d",&n);
   switch(n)
   {
   
   case 1 : printf("(Cuboid)\n");
   printf("Enter the value of Length, Breath, Height\n");
   scanf("%f%f%f",&l,&b,&h);
   curved_surface_area = 2*h*(l+b);
   plane_area = 2*l*b;
   total_area = 2*(l*b + b*h + h*l);
   volume = l*b*h;
   printf("Curved surface area = %.2f\n Plane_area = %.2f \n Total area = %.2f\n Volume = %.2f",curved_surface_area,plane_area,total_area,volume);
   break;
    
    
    case 2 : printf("(Cube)\n");
   printf("Enter the value of Side\n");
   scanf("%f",&a);
   curved_surface_area = 4*pow(a,2);
   plane_area = 2*pow(a,2);
   total_area = 6*pow(a,2);
   volume = pow(a,3);
   printf("Curved surface area = %.2f\n Plane_area = %.2f \n Total area = %.2f\n Volume = %.2f",curved_surface_area,plane_area,total_area,volume);
   break;
    
    
    case 3 : printf("(Right circular cylinder)\n");
    printf("Enter the Radius and Height\n");
    scanf("%f %f",&r,&h);
    // Plane also called as face of cylinder top face and bottom.
    printf("Enter plane for cylinder [one plane (1) or both plane (2)]\n");
    scanf("%d",&Cylinder_plane);
   if (Cylinder_plane==1)
   {
    plane_area = PI*pow(r,2);
   total_area = PI*r*(2*h + r);
   }
   else if (Cylinder_plane==2)
   {
    plane_area = 2*PI*pow(r,2);
    total_area = 2*PI*r*(r+h);
   }
   else
   {
    printf("no plane");
   }
   curved_surface_area = 2*PI*r*h;
   volume = PI*pow(r,2)*h;
   printf("Curved surface area = %.2f\n Plane_area = %.2f \n Total surface area = %.2f\n Volume = %.2f",curved_surface_area,plane_area,total_area,volume);
   break;
   
   
   case 4 : printf("(Hollow Cylinder (pipe))\n");
   // R is outer part of the Hollow Cylinder.
   // r is inner part of the Hollow Cylinder. 
   printf("Enter the value of External Radius(R) , Internal Radius(r) , Height(h)\n");
   scanf("%f %f %f",&R,&r,&h);
   external_curved_surface_area = 2*PI*R*h;
   internal_curved_surface_area = 2*PI*r*h;
   external_plane_area = PI*(pow(R,2)-pow(r,2));
   //external plane and internal plane area both are equal formula.
   total_area = 2*PI*(R+r)*(h+R+r);
   external_volume = PI*pow(R,2)*h;
   internal_volume = PI*pow(r,2)*h;
   total_Volume = external_volume - internal_volume;
   printf("external_curved_surface_area = %.2f\n internal_curved_surface_area = %.2f\n external_plane_area = internal_plane_area = %.2f\n total_area = %.2f\n external_volume = %.2f\n internal_volume = %.2f\n total_volume = %.2f",external_curved_surface_area,internal_curved_surface_area,external_plane_area,total_area,external_volume,internal_volume,total_Volume);
   break;
   

   case 5: printf("(Cone)\n");
   printf("Enter the value of Radius(r) , height(h)\n");
   scanf("%f %f",&r,&h);
   // l is the slant height of cone.
   l = sqrt(pow(h,2)+pow(r,2));
   curved_surface_area = PI*r*l;
   plane_area = PI*pow(r,2);
   total_area = PI*r*(r+l);
   volume = 0.33*PI*pow(r,2)*h;
   printf("curved_surface_area = %.2f\n plane_area = %.2f\n total_area = %.2f\n volume = %.2f",curved_surface_area,plane_area,total_area,volume);
   break;


   case 6 : printf("(Frustum)\n");
   printf("Enter the value of Radius of top face(r),Radius of base(R),height(h)\n");
   scanf("%f %f %f",&r,&R,&h);
   l = sqrt(pow(h,2) + pow(R-r,2));
   curved_surface_area = PI*l*(R+r);
   top_plane = PI*pow(r,2);
   bottom_plane = PI*pow(R,2);
   total_area = PI*pow(r,2) + PI*pow(R,2)+PI*l*(R+r);
   volume = 0.33*PI*h*(pow(r,2) + pow(R,2)+r*R);
   printf("curved_surface_area = %.2f\n top_plane = %.2f\n bottom_plane = %.2f\n total_area = %.2f\n volume = %.2f",curved_surface_area,top_plane,bottom_plane,total_area,volume);
   break;
   

   case 7 : printf("(Sphere)\n");
   printf("Enter the value of radius(r)\n");
   scanf("%f",&r);
   curved_surface_area = 4*PI*pow(r,2);
   total_area = curved_surface_area;
   volume = 4*0.33*PI*pow(r,3);
   printf("Curved_surface_area = %.2f\n total_area = %.2f\n volume = %.2f",curved_surface_area,total_area,volume);
   break;
   

   case 8 : printf("(Hemisphere)\n");
   printf("Enter the value of Radius(r)\n");
   scanf("%f",&r);
   curved_surface_area = 2*PI*pow(r,2);
   plane_area = PI*pow(r,2);
   total_area = 3*PI*pow(r,3);
   volume = 2*0.33*PI*pow(r,3);
   printf("Curved_surface_area = %.2f\n plane_area = %.2f\n total _plane = %.2f\n volume = %.2f",curved_surface_area,plane_area,total_area,volume);
   break;


   case 9 : printf("(Spherical shell)\n");
   printf("Enter the value of radius of outer shell (R) and Radius of inner shell (r)");
   scanf("%f %f",&R,&r);
   external_curved_surface_area = 4*PI*pow(R,2);
   internal_curved_surface_area = 4*PI*pow(r,2);
   total_area = 4*PI*(pow(R,2)+pow(r,2));
   volume = 4*0.33*(pow(R,3) - pow(r,3));
   printf("external_curved_surface_area = %.2f\n internal_curved_surface_area = %.2f\n total_area = %.2f\n volume = %.2f",external_curved_surface_area,internal_curved_surface_area,total_area,volume);
   break;

   default: printf("Kuch tho garbar hai (Ganesh)");
   }
 return 0;
}