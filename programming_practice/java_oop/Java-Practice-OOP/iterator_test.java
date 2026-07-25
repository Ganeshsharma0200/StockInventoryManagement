import java.util.*;
public class iterator_test {
    public static void main(String[] args) {
        System.out.println("This is going to be an iterator example.");
        System.out.println("Enter your names in the input console and when you are done with input press 'q'.");
        ArrayList<String> arrayList = new ArrayList<>();
        try(Scanner scanner = new Scanner(System.in)){
            while(true){
                String input = scanner.nextLine();

                if (input.equals("q")){
                    break;
                }
                arrayList.add(input);
            }
            System.out.println();
            System.out.println("you entered: "+arrayList);
            

            while(true){
                System.out.println();
                System.out.println("If you want to\ndelete a element press 'y'\nor to exit press 'n'.");

                String choice = scanner.next();

                if(choice.equals("y")){
                    System.out.println();
                    System.out.println("Enter the name you want to delete.");

                    String delName = scanner.next();
                    arrayList.remove(delName);
                }
                else if(choice.equals("n")){
                    break;
                }
            }
            System.out.println();
            System.out.println("Now the Collection is: "+arrayList);   
        }
        System.out.println();
        System.out.println("You have reached at the end of the program.");
        System.out.println("Thanks for using our program service, take care.");
    }
}
