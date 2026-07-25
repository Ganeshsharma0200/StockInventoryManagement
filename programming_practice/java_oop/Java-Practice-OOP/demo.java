//this is for make object then call its function.
class demo {
    private static int x;
    void f1()
    {
        x=5;
    }
}

class program{
public static void main(String []args)
{
    demo d1=new demo();
    d1.f1();
}
}
// this for call function without make object
class demo1 {
    private static int x;
    static void f1()
    {
        x=5;
    }
}

class program1{
public static void main(String []args)
{
    demo1.f1();
}
}