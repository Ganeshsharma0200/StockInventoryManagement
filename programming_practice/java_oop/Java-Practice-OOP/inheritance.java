// inheritance ka program

class Naman {
    public void Nphone() {
        System.out.println("Naman ka phone!!");
    }
}

class Kartik extends Naman{
    public void Kphone() {
        System.out.println("Kartik ka phone!!");
    }
}

public class inheritance{
    public static void main(String[] args) {
        Kartik kartik = new Kartik();
        kartik.Kphone();
        kartik.Nphone();  
    }
}

// inheritance ka main motive hota h ki ek hi object se alag alag class ke methods ko bulaya ja sake

// jis class ke andar ke object se hum chahte h ki dusra method (jo ki alag class mai h) vo bhi aa jaye to hum object ki class ke andar hi extends keyword lgate h