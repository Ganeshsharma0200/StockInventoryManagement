// write a program that checks weather the number is greater than zero and even using try catch method 
// if the number is failing the conditions throw a custom exception named bekar_number.
// The custom exception should have diffrent-diffrent messages for every failed condition by the number. 



class bekar_number extends Exception{
    public bekar_number(String message){
        super(message);
    }
}
public class try_catch{
    public void check(int x) throws bekar_number{
        if(x%2 == 0){
            if(x>0){
                System.out.println("This is a great number");
            }
            else{
                throw new bekar_number("The number is less than zero");
            }
        }
        else{
            throw new bekar_number("The number is not even");
        }
    }
    public static void main(String[] args) throws bekar_number{
        try_catch t1 = new try_catch();
        try {
            t1.check(25);
        } 
        catch (bekar_number e) {
            System.out.println("Error: "+ e.getMessage());
        }  
    }
}