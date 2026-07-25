class nokia
{
    private int mic;
    private int cam;
    void setValue()
    {
        mic=2;
        cam=6;
    }
    void display()
    {
        System.out.println(mic);
        System.out.println(cam);
    }
}
class classesandobject {
    public static void main(String[] args) {
        nokia max=new nokia();
        max.display();
        max.setValue();
        max.display();
    }
}
