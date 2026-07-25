// predefined exception handeling


// public class try_basic {
//     public static void main(String[] args) {
//         int x = 10, y = 1;
//         try {
//             System.out.println("The answer is: "+(x/y));
//         }
//         catch (ArithmeticException e) {
//             System.out.println("Error : "+ e.getMessage());
//         }
//         finally{
//             System.out.println("This program is done...");
//         }
//     }
// }


// User Defined Exception handeling
class AgeExeption extends Exception{
    public AgeExeption(String message){
        super(message);
    }
}
public class try_basic{
    public void CheckAge(int age) throws AgeExeption{
        if (age<=18){
            throw new AgeExeption("The age is shorter than the mark age.");
        }
        else{
            System.out.println("Your age is upto the mark age.");
        }
    }
    public static void main(String[] args) throws AgeExeption{
        try_basic tb = new try_basic();
        try {
            tb.CheckAge(21);
        } catch (AgeExeption e) {
            System.out.println("Error: "+ e.getMessage());
        }
    }
}



// try :- ye ek aaisa block h jiske andar hum apna logic part likhte h or agar kisi bhi line mai kahi bhi exception aa jati h to use seedha catch ke pass bhej diya jata h , agar exception wali line ke baad bhi try ke andar kuch bacha hua h to vo execute nhi hoga.

// catch:- catch ek aaisa block h jismai hum aayi hui exception ko handle karte h or usske liye hume jo bhi karna h , vo isi catch block ke andar dala jata h.

// (Note):- ek try ke pass kam se kam ek catch to hona hi chaiye , jyada kitne bhi ho sakte h.

// finally:- ye ek aaisa keyword h jisko try catch likhne ke baad hi use kiya ja sakta h , or iske anadar ka code humesha chalta hi h(Phir chahe try pura execute ho ya phir thoda execute hokar -> catch execute ho).

// throw:-throw keyword ka use kiya jata h jab hume koi nyi exception bnakar uski defination deni ho.

// throws:- ye ek aaisa keyword h jo hume btata h ki is method mai ya is class mai humare dwara bnaya gya koi exception throw kiya ja bhi sakta h or nhi bhi kiya ja sakta h tab wha par hum throws keyword ka use karte h.

// (Note):- agar hum apni main class mai(jiske andar main method h) usmai agar apni exception check kar rhe h. Agar hum try catch blocks ka use karte h to vo throws keyword ko use nhi karegi , or agar hum bina try catch block lgaye apne exception wale method ko test kar rhe h tab hume wha par throws keyword lgana hoga.
