import Controller.GaragemController;
import View.ConsoleView;

public class Main {
    public static void main(String[] args){
        new GaragemController(new ConsoleView()).run();
    }
}
