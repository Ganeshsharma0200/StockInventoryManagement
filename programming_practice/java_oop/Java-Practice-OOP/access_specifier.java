class subDemoClass{
    void func() {
        int b = 60;
        System.out.println("value of b = " + b);
    }
}
public class access_specifier {
    public static void main(String[] args) {
        subDemoClass subc = new subDemoClass();
        subc.func();
    }
}