//nokia1 is a parent class
class nokia1 {
    int mic;
    int speaker;
    int radio;
    void setdata(){

    }
    void display(){
System.out.println("parent funcioon display");
    }
    nokia1(){
        System.out.println("parent constructor");
    }
}
//nokia2 is a child class
class nokia2 extends nokia1{
    int sensor;
    int music;
    void f1()
    {

    }
    void f2()
    {
System.out.println("child function");
    }
    nokia2(){
        System.out.println("child constructor ");
    }
}

class MAX{
    public static void main(String[] args) {
        nokia2 n2=new nokia2();
        n2.f2();
        n2.display();
    }
}