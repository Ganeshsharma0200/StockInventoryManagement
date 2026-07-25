class demo{
    int x,y;
    void f1()
    {
x=5;
y=9;
    }
    void f2()
    {

    }
    demo(int p,int q){
x=10;
y=20;
    }
}
class constructor {
    public static void main(String[] args) {
        demo d1=new demo(6,7);
        demo d2=new demo(4,6);
        demo d3=new demo(5,6);
        d1.f2();
        System.out.println(d1.x);
        System.out.println(d2.y);
    }
}
