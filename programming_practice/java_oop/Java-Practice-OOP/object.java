class Ganesh
{
    int x; // instance(object) member variable
    int y;
    void fun1() //instance (object) member function
    {
        System.out.println("FUN1");
    }
    void fun2()
    {
        System.out.println("FUN2");
    }
}
class object {
    public static void main(String []args)
    { 
        Ganesh obj = new Ganesh();
        obj.x=10;
        System.out.println(obj.x);
        System.out.println(obj.y);
    }
}
