import java.util.Scanner;
public class dis_fib {
    public static void main(String[] args) {
        float a=0,b=1,c,n,i;
        Scanner input = new Scanner(System.in);
        System.out.println("Enter the no. fib. you want print");
        n = input.nextFloat();
        System.out.println(a);
        System.out.println(b);
        for(i=3;i<=n;i++)
        {
            c=a+b;
            System.out.println(c);
            a=b;
            b=c;
        }
    }
}
