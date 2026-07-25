class InvalidAgeException extends Exception {
    public InvalidAgeException(String message) {
        super(message);
    }
}
public class AgeValidator {
    public static void main(String[] args) {
        try {
            int age = Integer.parseInt(args[0]);

            if (age < 18) {
                throw new InvalidAgeException("Age is less than 18, invalid age.");
            }

            System.out.println("Age is valid: " + age);

        } catch (InvalidAgeException e) {
            System.out.println("Caught Exception: " + e.getMessage());
        } catch (NumberFormatException e) {
            System.out.println("Invalid input. Please enter a valid number for age.");
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}
// if (args.length == 0) {
//                 throw new IllegalArgumentException("Please provide age as a command line argument.");
//             }