import DAO.*;
import Model.*;
import Util.*;
import java.sql.*;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Base64;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

public class IntegrationTest {
    private static int checks;
    private static void check(boolean ok, String message) {
        if (!ok) throw new AssertionError(message);
        checks++;
    }
    private interface Operation { void run() throws Exception; }
    private static void fails(Operation operation, Class<? extends Exception> type) throws Exception {
        try { operation.run(); } catch (Exception e) {
            check(type.isInstance(e), "Exceção inesperada: " + e); return;
        }
        throw new AssertionError("Operação inválida foi aceita.");
    }
    private static long count(Connection conn, String sql) throws SQLException {
        try (Statement stm = conn.createStatement(); ResultSet rs = stm.executeQuery(sql)) {
            rs.next(); return rs.getLong(1);
        }
    }
    private static void execute(Connection conn, String sql) throws SQLException {
        try (Statement stm = conn.createStatement()) { stm.execute(sql); }
    }

    public static void main(String[] args) throws Exception {
        String url = System.getenv("DB_URL");
        if (url == null || !url.matches("jdbc:mysql://127\\.0\\.0\\.1:3308/garagem_java_test_[0-9]+(?:\\?.*)?"))
            throw new IllegalStateException("Use somente o banco temporário garagem_java_test_<número>, porta 3308.");
        String hash = PasswordHasher.hash("SenhaTeste123".toCharArray());
        PasswordHasher.validate(hash);
        check(!hash.contains("SenhaTeste123"), "Senha em texto puro.");
        check(!hash.equals(PasswordHasher.hash("SenhaTeste123".toCharArray())), "Salt não aleatório.");
        String[] parts = hash.split("\\$");
        PBEKeySpec spec = new PBEKeySpec("SenhaTeste123".toCharArray(), Base64.getDecoder().decode(parts[2]), Integer.parseInt(parts[1]), 256);
        check(Arrays.equals(SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded(), Base64.getDecoder().decode(parts[3])), "Hash não verificável.");
        spec.clearPassword();
        fails(() -> PasswordHasher.hash("curta".toCharArray()), IllegalArgumentException.class);
        fails(() -> PasswordHasher.validate("senha-pura"), IllegalArgumentException.class);
        check(Validation.validCnpj("11222333000181"), "CNPJ válido rejeitado.");
        check(!Validation.validCnpj("11111111111111"), "CNPJ repetido aceito.");
        check(!Validation.validCnpj("11222333000182"), "Dígito incorreto aceito.");

        UserDAO users = new UserDAO();
        WorkshopDAO workshops = new WorkshopDAO();
        GuideDAO guides = new GuideDAO();
        ReviewDAO reviews = new ReviewDAO();
        try (Connection conn = ConnectionFactory.getConnection()) {
            check(count(conn, "SELECT COUNT(*) FROM users") == 0, "O banco de teste deve estar vazio.");
            execute(conn, "ALTER TABLE users AUTO_INCREMENT = 3000000000");
            Enthusiast enthusiast = new Enthusiast(0, "Entusiasta teste", "entusiasta@example.test", hash, "Curitiba");
            new EnthusiastDAO().insert(enthusiast);
            check(enthusiast.getCode() > Integer.MAX_VALUE, "ID truncado.");
            check(users.findById(enthusiast.getCode()) instanceof Enthusiast, "Perfil entusiasta incorreto.");
            check(users.findById(enthusiast.getCode()).getPasswordHash() == null, "Consulta expõe hash.");
            Enthusiast duplicate = new Enthusiast(0, "Duplicado", "entusiasta@example.test", hash, "");
            fails(() -> new EnthusiastDAO().insert(duplicate), SQLException.class);
            check(duplicate.getCode() == 0 && users.list().size() == 1, "Cadastro duplicado deixou dados.");

            execute(conn, "CREATE TRIGGER test_fail_profile BEFORE INSERT ON workshop_owners FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Falha simulada'");
            WorkshopOwner failed = new WorkshopOwner(0, "Rollback", "rollback@example.test", hash, "Curitiba", "Rollback", "41999999999");
            try { fails(() -> new WorkshopOwnerDAO().insert(failed), SQLException.class); }
            finally { execute(conn, "DROP TRIGGER test_fail_profile"); }
            check(failed.getCode() == 0 && users.list().size() == 1, "Falha do perfil não reverteu usuário.");
            execute(conn, "CREATE TRIGGER test_fail_enthusiast BEFORE INSERT ON users FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Falha simulada'");
            try { fails(() -> new EnthusiastDAO().insert(new Enthusiast(0, "Falha", "falha@example.test", hash, "")), SQLException.class); }
            finally { execute(conn, "DROP TRIGGER test_fail_enthusiast"); }
            check(users.list().size() == 1, "Rollback de entusiasta falhou.");

            WorkshopOwner owner = new WorkshopOwner(0, "Responsável teste", "dono@example.test", hash, "Curitiba", "Responsável teste", "41999999999");
            new WorkshopOwnerDAO().insert(owner);
            check(((WorkshopOwner) users.findById(owner.getCode())).getTelephone().equals("41999999999"), "Telefone não persistido.");
            owner.setName("Responsável editado"); owner.setTelephone("41888888888"); owner.setPasswordHash(null);
            users.update(owner);
            users.update(owner);
            check(users.findById(owner.getCode()).getName().equals("Responsável editado"), "Update de usuário falhou.");
            check(count(conn, "SELECT COUNT(*) FROM users WHERE password_hash = '" + hash + "'") == 2, "Update sem senha alterou hash.");
            execute(conn, "CREATE TRIGGER test_fail_update BEFORE UPDATE ON workshop_owners FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Falha simulada'");
            owner.setName("Não deve persistir");
            try { fails(() -> users.update(owner), SQLException.class); }
            finally { execute(conn, "DROP TRIGGER test_fail_update"); }
            check(users.findById(owner.getCode()).getName().equals("Responsável editado"), "Update parcial persistiu.");
            owner.setName("Responsável editado");

            Workshop workshop = new Workshop(0,"Oficina teste","Oficina teste LTDA","11.222.333/0001-81","Teste","80000-000","Rua teste","10","","Centro","Curitiba","pr",owner.getCode());
            workshops.insert(workshop);
            check(workshops.list().size() == 1 && workshops.findById(workshop.getCode()).getCnpj().equals("11222333000181"), "Cadastro oficina falhou.");
            fails(() -> users.delete(owner.getCode()), SQLException.class);
            check(users.findById(owner.getCode()) != null, "Dono com oficina excluído.");
            workshop.setTradeName("Oficina editada"); workshops.update(workshop); workshops.update(workshop);
            check(workshops.findById(workshop.getCode()).getTradeName().equals("Oficina editada"), "Update oficina falhou.");
            workshop.setOwnerCode(enthusiast.getCode());
            fails(() -> workshops.update(workshop), SQLException.class);
            check(workshops.findById(workshop.getCode()).getOwnerCode() == owner.getCode(), "FK inválida persistiu.");

            Guide guide = new Guide(0,"Guia teste","Descrição","Motor",new BigDecimal("120.50"),true);
            guides.insert(guide);
            check(guides.list().size() == 1 && guides.findById(guide.getCode()).getRequiresRegularization(), "Cadastro guia falhou.");
            guide.setTitle("Guia editado"); guide.setEstimatedCost(null); guides.update(guide); guides.update(guide);
            check(guides.findById(guide.getCode()).getEstimatedCost() == null, "Custo opcional não é nulo.");
            guide.setEstimatedCost(new BigDecimal("1.001")); fails(() -> guides.update(guide), IllegalArgumentException.class);
            guide.setEstimatedCost(new BigDecimal("-1")); fails(() -> guides.update(guide), IllegalArgumentException.class);

            Review review = new Review(0,5,"Excelente",enthusiast.getCode(),workshop.getCode());
            reviews.insert(review);
            check(reviews.list().size() == 1 && reviews.findById(review.getCode()).getStars() == 5, "Cadastro avaliação falhou.");
            fails(() -> reviews.insert(new Review(0,4,"Repetida",enthusiast.getCode(),workshop.getCode())), SQLException.class);
            fails(() -> reviews.insert(new Review(0,6,"Inválida",enthusiast.getCode(),workshop.getCode())), IllegalArgumentException.class);
            fails(() -> reviews.insert(new Review(0,4,"Dono não é entusiasta",owner.getCode(),workshop.getCode())), SQLException.class);
            review.setEnthusiastCode(owner.getCode());
            fails(() -> reviews.update(review), SQLException.class);
            check(reviews.findById(review.getCode()).getEnthusiastCode() == enthusiast.getCode(), "Update aceitou dono como autor.");
            review.setEnthusiastCode(enthusiast.getCode());
            review.setStars(3); review.setDescription("Editada"); reviews.update(review); reviews.update(review);
            check(reviews.findById(review.getCode()).getStars() == 3, "Update avaliação falhou.");
            reviews.delete(review.getCode()); check(reviews.findById(review.getCode()) == null, "Exclusão avaliação falhou.");
            reviews.insert(new Review(0,5,"Cascata",enthusiast.getCode(),workshop.getCode()));
            workshops.delete(workshop.getCode()); check(reviews.list().isEmpty(), "Avaliação órfã após excluir oficina.");
            guides.delete(guide.getCode()); check(guides.list().isEmpty(), "Exclusão guia falhou.");
            users.delete(owner.getCode()); users.delete(enthusiast.getCode());
            check(users.list().isEmpty() && count(conn,"SELECT COUNT(*) FROM workshop_owners") == 0, "Perfis órfãos.");
            fails(() -> users.delete(owner.getCode()), SQLException.class);
            fails(() -> guides.findById(-1), IllegalArgumentException.class);
        }
        System.out.println("PASSOU: " + checks + " verificações de CRUD, validação, hash e transações.");
    }
}
