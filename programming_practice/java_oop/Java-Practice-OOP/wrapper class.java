class wrappercl{
    public static void main(String []args) {
        int x=Integer.parseInt("123");
        Double x2=Double.valueOf("56");
        Integer x1=Integer.valueOf("101100",2); //binary 10100 and 2 is base
        int y=x1.intValue();
        System.out.println(x);
        System.out.println(y);
        System.out.println(x2);

    }
}
