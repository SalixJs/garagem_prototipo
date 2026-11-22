import DAO.*;
import Model.*;
import Util.*;
import java.sql.*;
import java.util.Base64;
import java.util.Arrays;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

public class WebIntegrationTest {
    public static void main(String[] args) throws Exception {
        try (Connection conn = ConnectionFactory.getConnection()) {
            if (!conn.getCatalog().matches("garagem_site_test_[0-9]+"))
                throw new IllegalStateException("Execute apenas no banco isolado de integração.");
            try (PreparedStatement stm = conn.prepareStatement("SELECT password_hash FROM users WHERE email=?")) {
                stm.setString(1, args[0]);
                try (ResultSet rs = stm.executeQuery()) {
                    if (!rs.next()) throw new AssertionError("Conta PHP não encontrada.");
                    String[] parts = rs.getString(1).split("\\$");
                    PBEKeySpec spec = new PBEKeySpec("SenhaTeste123".toCharArray(), Base64.getDecoder().decode(parts[2]), Integer.parseInt(parts[1]), 256);
                    byte[] derived = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
                    spec.clearPassword();
                    if (!Arrays.equals(derived, Base64.getDecoder().decode(parts[3]))) throw new AssertionError("Hash PHP incompatível com Java.");
                }
            }
            Enthusiast user = new Enthusiast(0,"Criado no Java","java.integration@example.test",PasswordHasher.hash("SenhaJava123".toCharArray()),"Curitiba");
            new EnthusiastDAO().insert(user);
            WorkshopDAO dao = new WorkshopDAO();
            Workshop w = dao.findById(Long.parseLong(args[1]));
            if (w == null) throw new AssertionError("Oficina PHP não encontrada no Java.");
            w.setDescription("Descrição atualizada no Java"); dao.update(w);
            new GuideDAO().insert(new Guide(0,"Guia criado no Java","Descrição do guia integrado","Motor",null,false));
            System.out.println("PASSOU: conta e oficina PHP lidas no Java; hash validado; conta, guia e edição Java gravados.");
        }
    }
}
