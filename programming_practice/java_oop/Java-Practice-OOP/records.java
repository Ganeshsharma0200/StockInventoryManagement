record Veichle(String model, int year){
    public void message(){
        System.out.println("These are the car details.");
    }
}
public class records{
    public static void main(String[] args) {
        Veichle veichle = new Veichle("G_WAGON_R", 2014);

        veichle.message();
        System.out.println(veichle.model());
        System.out.println(veichle.year());
        System.out.println(veichle.toString());

    }
}