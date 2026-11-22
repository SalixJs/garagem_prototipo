package View;

import java.io.Console;
import java.util.Scanner;
import java.util.NoSuchElementException;
import java.math.BigDecimal;
import java.util.Arrays;
import Util.PasswordHasher;

public class ConsoleView {
    private final Console console = System.console();
    private final Scanner scanner = new Scanner(System.in);

    public void message(String text) { System.out.println(text); }

    public String read(String label) {
        if (console != null) {
            String value = console.readLine("%s: ", label);
            if (value == null) throw new NoSuchElementException();
            return value.trim();
        }
        System.out.print(label + ": ");
        return scanner.nextLine().trim();
    }

    public String edit(String label, String current) {
        String value = read(label + " [" + (current == null ? "" : current) + "] (Enter mantém; - limpa)");
        return value.isEmpty() ? current : value.equals("-") ? "" : value;
    }

    public long number(String label) { return Long.parseLong(read(label)); }
    public long editNumber(String label, long current) { return Long.parseLong(edit(label, Long.toString(current))); }

    public boolean yes(String label) {
        while (true) {
            String value = read(label + " (s/n)");
            if (value.equalsIgnoreCase("s")) return true;
            if (value.equalsIgnoreCase("n")) return false;
            message("Digite s ou n.");
        }
    }

    public boolean editYes(String label, boolean current) {
        while (true) {
            String value = read(label + " [" + (current ? "s" : "n") + "] (s/n; Enter mantém)");
            if (value.isEmpty()) return current;
            if (value.equalsIgnoreCase("s")) return true;
            if (value.equalsIgnoreCase("n")) return false;
            message("Digite s ou n.");
        }
    }

    public BigDecimal money(String value) {
        return value == null || value.isEmpty() ? null : new BigDecimal(value.replace(',', '.'));
    }

    public String password(boolean editing) {
        String label = editing ? "Nova senha (Enter mantém)" : "Senha (8 a 128 caracteres)";
        char[] value;
        if (console != null) {
            value = console.readPassword("%s: ", label);
            if (value == null) throw new NoSuchElementException();
        } else {
            message("O console da IDE exibe a senha. Use o terminal para ocultá-la.");
            System.out.print(label + ": ");
            value = scanner.nextLine().toCharArray();
        }
        try { return editing && value.length == 0 ? null : PasswordHasher.hash(value); }
        finally { Arrays.fill(value, '\0'); }
    }
}
