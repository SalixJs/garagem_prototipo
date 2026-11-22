package Util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.io.IOException;
import java.io.Reader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.charset.StandardCharsets;
import java.util.Properties;

public class ConnectionFactory {
    public static Connection getConnection() throws SQLException{
        Properties config = new Properties();
        Path file = Path.of(System.getenv().getOrDefault("GARAGEM_DB_CONFIG",
                Path.of(System.getProperty("user.home"), ".garagem", "db.properties").toString()));
        if (Files.exists(file)) {
            try (Reader reader = Files.newBufferedReader(file, StandardCharsets.UTF_8)) { config.load(reader); }
            catch (IOException e) { throw new SQLException("Não foi possível ler a configuração local do Garagem.", e); }
        }
        try{
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e){
            throw new SQLException("Driver não encontrado. Adicione o MySQL Connector/J ao classpath.", e);
        }
        return DriverManager.getConnection(
                System.getenv().getOrDefault("DB_URL", config.getProperty("DB_URL", "jdbc:mysql://localhost:3306/garagem2")),
                System.getenv().getOrDefault("DB_USER", config.getProperty("DB_USER", "root")),
                System.getenv().getOrDefault("DB_PASSWORD", config.getProperty("DB_PASSWORD", "")));
    }
}
