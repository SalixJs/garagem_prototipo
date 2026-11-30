package DAO;

import Model.Review;
import Util.ConnectionFactory;
import Util.Validation;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ReviewDAO {
    public void insert(Review value) throws SQLException {
        Validation.review(value);
        String sql = "INSERT INTO reviews (stars, description, fk_user, fk_workshop) VALUES (?, ?, ?, ?)";
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            bind(stm, value);
            stm.executeUpdate();
            try (ResultSet rs = stm.getGeneratedKeys()) {
                if (!rs.next()) throw new SQLException("CÃ³digo nÃ£o gerado.");
                value.setCode(rs.getLong(1));
            }
        }
    }

    public List<Review> list() throws SQLException {
        List<Review> result = new ArrayList<>();
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("SELECT id_review, stars, description, fk_user, fk_workshop FROM reviews ORDER BY id_review");
             ResultSet rs = stm.executeQuery()) {
            while (rs.next()) result.add(read(rs));
        }
        return result;
    }

    public Review findById(long code) throws SQLException {
        Validation.id(code);
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("SELECT id_review, stars, description, fk_user, fk_workshop FROM reviews WHERE id_review = ?")) {
            stm.setLong(1, code);
            try (ResultSet rs = stm.executeQuery()) {
                return rs.next() ? read(rs) : null;
            }
        }
    }

    public void update(Review value) throws SQLException {
        Validation.id(value.getCode());
        Validation.review(value);
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("UPDATE reviews SET stars = ?, description = ?, fk_user = ?, fk_workshop = ? WHERE id_review = ?")) {
            bind(stm, value);
            stm.setLong(5, value.getCode());
            if (stm.executeUpdate() != 1) throw new SQLException("Registro nÃ£o encontrado.");
        }
    }

    public void delete(long code) throws SQLException {
        Validation.id(code);
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("DELETE FROM reviews WHERE id_review = ?")) {
            stm.setLong(1, code);
            if (stm.executeUpdate() != 1) throw new SQLException("Registro nÃ£o encontrado.");
        }
    }

    private void bind(PreparedStatement stm, Review value) throws SQLException {
        // A FK agora aponta para users; a restricao de perfil fica na aplicacao.
        try (PreparedStatement owner = stm.getConnection().prepareStatement("SELECT id_owner FROM workshop_owners WHERE id_owner = ?")) {
            owner.setLong(1, value.getEnthusiastCode());
            try (ResultSet rs = owner.executeQuery()) {
                if (rs.next()) throw new SQLException("Apenas entusiastas podem avaliar oficinas.");
            }
        }
        stm.setInt(1, value.getStars());
        stm.setString(2, value.getDescription());
        stm.setLong(3, value.getEnthusiastCode());
        stm.setLong(4, value.getWorkshopCode());
    }

    private Review read(ResultSet rs) throws SQLException {
        return new Review(rs.getLong("id_review"), rs.getInt("stars"), rs.getString("description"), rs.getLong("fk_user"), rs.getLong("fk_workshop"));
    }
}
