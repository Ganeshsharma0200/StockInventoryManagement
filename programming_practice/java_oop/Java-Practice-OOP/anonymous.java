interface Sayble {
    void Say();
}
public class anonymous{
    public anonymous(){
        System.out.println("This is the diffrent method.");
    }
    public static void main(String[] args) {
        Sayble sayble = anonymous::new;
        sayble.Say();
    }
}