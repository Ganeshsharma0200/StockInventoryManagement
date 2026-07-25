import java.util.Scanner;
public class patternprint {
    public static void main(String[] args) {
        int i,j,n;
        Scanner input = new Scanner(System.in);
        System.out.println("Enter no. you want to print");
        n = input.nextInt();
        for(i=1;i<=n;i++)
    {
        for(j=1;j<=i-1;j++);
        {
            System.out.print(j);
        }
        System.out.println();
    }
    }
}
