package DAO;

import Model.User;
import Model.Enthusiast;
import Model.WorkshopOwner;
import Util.ConnectionFactory;
import Util.PasswordHasher;
import Util.Validation;
import java.util.ArrayList;
import java.util.List;

import java.sql.*;

public class UserDAO {
    public long insert(Connection conn, User user) throws SQLException{
        Validation.user(user);
        PasswordHasher.validate(user.getPasswordHash());
        String sql = "insert into users(name, email, password_hash, city) values (?,?,?,?)";
        try (PreparedStatement stm = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)){
            stm.setString(1 , user.getName());
            stm.setString(2, user.getEmail());
            stm.setString(3, user.getPasswordHash());
            stm.setString(4, user.getCity());
            stm.executeUpdate();

            try(ResultSet rs = stm.getGeneratedKeys()){
                if (rs.next()) return rs.getLong(1);
                throw new SQLException("User ID not generated");
            }
        }
    }

    private static final String SELECT = "SELECT u.id_user, u.name, u.email, u.city, o.id_owner, o.phone, e.id_enthusiast "
            + "FROM users u LEFT JOIN workshop_owners o ON o.id_owner = u.id_user "
            + "LEFT JOIN enthusiast e ON e.id_enthusiast = u.id_user";

    public List<User> list() throws SQLException {
        List<User> users = new ArrayList<>();
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement(SELECT + " ORDER BY u.id_user");
             ResultSet rs = stm.executeQuery()) {
            while (rs.next()) users.add(read(rs));
        }
        return users;
    }

    public User findById(long code) throws SQLException {
        Validation.id(code);
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement(SELECT + " WHERE u.id_user = ?")) {
            stm.setLong(1, code);
            try (ResultSet rs = stm.executeQuery()) { return rs.next() ? read(rs) : null; }
        }
    }

    public void update(User user) throws SQLException {
        Validation.id(user.getCode());
        Validation.user(user);
        boolean changePassword = user.getPasswordHash() != null && !user.getPasswordHash().isEmpty();
        if (changePassword) PasswordHasher.validate(user.getPasswordHash());
        String sql = "UPDATE users SET name = ?, email = ?, city = ?"
                + (changePassword ? ", password_hash = ?" : "") + " WHERE id_user = ?";
        try (Connection conn = ConnectionFactory.getConnection()) {
            conn.setAutoCommit(false);
            try {
                try (PreparedStatement stm = conn.prepareStatement(sql)) {
                    stm.setString(1, user.getName());
                    stm.setString(2, user.getEmail());
                    stm.setString(3, user.getCity());
                    int index = 4;
                    if (changePassword) stm.setString(index++, user.getPasswordHash());
                    stm.setLong(index, user.getCode());
                    if (stm.executeUpdate() != 1) throw new SQLException("Usuário não encontrado.");
                }
                if (user instanceof WorkshopOwner) {
                    try (PreparedStatement stm = conn.prepareStatement("UPDATE workshop_owners SET phone = ? WHERE id_owner = ?")) {
                        stm.setString(1, ((WorkshopOwner) user).getTelephone());
                        stm.setLong(2, user.getCode());
                        if (stm.executeUpdate() != 1) throw new SQLException("Perfil de dono não encontrado.");
                    }
                }
                conn.commit();
            } catch (SQLException e) {
                try { conn.rollback(); } catch (SQLException rollback) { e.addSuppressed(rollback); }
                throw e;
            }
        }
    }

    public void delete(long code) throws SQLException {
        Validation.id(code);
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("DELETE FROM users WHERE id_user = ?")) {
            stm.setLong(1, code);
            if (stm.executeUpdate() != 1) throw new SQLException("Usuário não encontrado.");
        }
    }

    private User read(ResultSet rs) throws SQLException {
        long code = rs.getLong("id_user");
        String name = rs.getString("name"), email = rs.getString("email"), city = rs.getString("city");
        if (rs.getObject("id_owner") != null)
            return new WorkshopOwner(code, name, email, null, city, name, rs.getString("phone"));
        if (rs.getObject("id_enthusiast") != null)
            return new Enthusiast(code, name, email, null, city);
        return new User(code, name, email, null, city);
    }
}
