import java.util.Scanner;
public class patternprint2 {
public static void main(String[] args) {
    int i,j,n,k=0;
    Scanner input = new Scanner(System.in);
    System.out.println("Enter no. you want to print");
    n=input.nextInt();
    for(i=n;i>=1;i--)
    {   
        for(k=n;k>i;k++)
        {
            System.out.println("");
        }
        for(j=i;j>=1;j--)
        {
            System.out.print(j);
        }

    }

    
}
}