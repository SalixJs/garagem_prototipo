import Controller.GaragemController;
import View.ConsoleView;
import DAO.*;
import Model.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

public class ConsoleTest {
    private static int checks;
    private static String run(String input) throws Exception {
        InputStream originalIn = System.in;
        PrintStream originalOut = System.out;
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        try {
            System.setIn(new ByteArrayInputStream(input.getBytes(StandardCharsets.UTF_8)));
            System.setOut(new PrintStream(output, true, StandardCharsets.UTF_8));
            new GaragemController(new ConsoleView()).run();
        } finally { System.setIn(originalIn); System.setOut(originalOut); }
        return output.toString(StandardCharsets.UTF_8);
    }
    private static void check(boolean ok) {
        if (!ok) throw new AssertionError("Falhou cenário de console " + (checks + 1));
        checks++;
    }
    private static String lines(String... values) { return String.join("\n", values) + "\n"; }

    public static void main(String[] args) throws Exception {
        String url = System.getenv("DB_URL");
        if (url == null || !url.matches("jdbc:mysql://127\\.0\\.0\\.1:3308/garagem_java_test_[0-9]+(?:\\?.*)?"))
            throw new IllegalStateException("Use o banco temporário isolado na porta 3308.");
        if (System.console() != null) throw new IllegalStateException("Execute este teste com entrada redirecionada.");
        UserDAO users = new UserDAO(); WorkshopDAO workshops = new WorkshopDAO(); GuideDAO guides = new GuideDAO(); ReviewDAO reviews = new ReviewDAO();
        check(users.list().isEmpty() && workshops.list().isEmpty() && guides.list().isEmpty());
        check(run("abc\n99\n0\n").contains("Até mais!"));
        check(run("").contains("Entrada encerrada"));
        check(run(lines("1","1","n","Pessoa console","pessoa@example.test","Curitiba","SenhaConsole123","0","0")).contains("Usuário salvo"));
        long enthusiast = users.list().get(0).getCode();
        check(run(lines("1","1","s","Dono console","owner@example.test","Curitiba","41999999999","SenhaConsole123","Oficina console","Oficina LTDA","11222333000181","Descrição","80000000","Rua A","1","","Centro","Curitiba","PR","0","0")).contains("Usuário salvo"));
        long owner = users.list().get(1).getCode();
        check(run(lines("1","4",Long.toString(owner),"Dono editado","","","","","2","3",Long.toString(owner),"0","0")).contains("Dono editado"));
        check(users.findById(owner).getName().equals("Dono editado"));
        check(workshops.list().size() == 1 && workshops.list().get(0).getOwnerCode() == owner);
        long workshop = workshops.list().get(0).getCode();
        check(run(lines("2","4",Long.toString(workshop),"Oficina editada","","","","","","","","","","","","2","3",Long.toString(workshop),"0","0")).contains("Oficina editada"));
        check(workshops.findById(workshop).getTradeName().equals("Oficina editada"));
        check(run(lines("3","1","Guia console","Descrição","Motor","15,50","s","0","0")).contains("Guia salvo"));
        long guide = guides.list().get(0).getCode();
        check(run(lines("3","4",Long.toString(guide),"Guia editado","","","-","n","2","3",Long.toString(guide),"0","0")).contains("Guia editado"));
        check(guides.findById(guide).getEstimatedCost() == null && !guides.findById(guide).getRequiresRegularization());
        check(run(lines("4","1",Long.toString(enthusiast),Long.toString(workshop),"5","Muito boa","0","0")).contains("Avaliação salva"));
        long review = reviews.list().get(0).getCode();
        check(run(lines("4","4",Long.toString(review),"","","4","Editada","2","3",Long.toString(review),"0","0")).contains("Editada"));
        check(reviews.findById(review).getStars() == 4);
        check(run(lines("2","5",Long.toString(workshop),"n","0","0")).contains("Exclusão cancelada"));
        check(workshops.findById(workshop) != null);
        check(run(lines("1","5",Long.toString(owner),"s","0","0")).contains("Exclusão bloqueada"));
        check(run(lines("4","5",Long.toString(review),"s","0","2","5",Long.toString(workshop),"s","0","3","5",Long.toString(guide),"s","0","1","5",Long.toString(owner),"s","5",Long.toString(enthusiast),"s","0","0")).contains("Até mais!"));
        check(users.list().isEmpty() && workshops.list().isEmpty() && guides.list().isEmpty() && reviews.list().isEmpty());
        check(run(lines("1","1","s","Dono interrompido","interrompido@example.test","Curitiba","41999999999","SenhaConsole123")).contains("Entrada encerrada"));
        check(users.list().isEmpty());
        check(run(lines("1","1","s","Dono inválido","invalido@example.test","Curitiba","41999999999","SenhaConsole123","Oficina","Razão","00000000000000","","80000000","Rua","1","","Centro","Curitiba","PR","0","0")).contains("CNPJ inválido"));
        check(users.list().isEmpty() && workshops.list().isEmpty());
        System.out.println("PASSOU: " + checks + " verificações dos menus, CRUD, cancelamento e entrada inválida.");
    }
}
