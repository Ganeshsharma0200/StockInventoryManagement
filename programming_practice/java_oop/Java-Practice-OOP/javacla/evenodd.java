import java.util.Scanner;
public class evenodd {
    public static void main(String[] args) {
        int a;
        Scanner input = new Scanner(System.in);
        System.out.println("Enter a no.");
        a= input.nextInt();
        if(a%2==0)
        {
            System.out.println("It is even no. " + a);
        }
        else{
            System.out.println("It is odd no. "+a);
        }
    }
}
