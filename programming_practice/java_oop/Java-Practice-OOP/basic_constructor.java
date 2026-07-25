// default constructor (non - parameterized) 
// parameterized constructor

public class basic_constructor {
    String Save_name;
    public basic_constructor(){
        Save_name = "Kartik";
    }
    public basic_constructor(String User_name){
        this.Save_name = User_name;
    }
    public void name(){
        System.out.println("This is my name "+ Save_name);
    }
    public static void main(String[] args) {
        basic_constructor bc = new basic_constructor("Naman");
        bc.name();
    }
}
 // CLASS_NAME OBJ_NAME(user choice) = new(Keyword) CONSTRUCTOR_NAME();

        // java mai jis bhi cheez ke samne () lga diya jata h to vo ek function bn jata h..


