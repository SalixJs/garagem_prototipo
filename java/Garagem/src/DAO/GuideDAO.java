package DAO;

import Model.Guide;
import Util.ConnectionFactory;
import Util.Validation;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class GuideDAO {
    public void insert(Guide value) throws SQLException {
        Validation.guide(value);
        String sql = "INSERT INTO guides (title, description, category, estimated_cost, requires_regularization) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            bind(stm, value);
            stm.executeUpdate();
            try (ResultSet rs = stm.getGeneratedKeys()) {
                if (!rs.next()) throw new SQLException("Código não gerado.");
                value.setCode(rs.getLong(1));
            }
        }
    }

    public List<Guide> list() throws SQLException {
        List<Guide> result = new ArrayList<>();
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("SELECT id_guide, title, description, category, estimated_cost, requires_regularization FROM guides ORDER BY id_guide");
             ResultSet rs = stm.executeQuery()) {
            while (rs.next()) result.add(read(rs));
        }
        return result;
    }

    public Guide findById(long code) throws SQLException {
        Validation.id(code);
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("SELECT id_guide, title, description, category, estimated_cost, requires_regularization FROM guides WHERE id_guide = ?")) {
            stm.setLong(1, code);
            try (ResultSet rs = stm.executeQuery()) {
                return rs.next() ? read(rs) : null;
            }
        }
    }

    public void update(Guide value) throws SQLException {
        Validation.id(value.getCode());
        Validation.guide(value);
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("UPDATE guides SET title = ?, description = ?, category = ?, estimated_cost = ?, requires_regularization = ? WHERE id_guide = ?")) {
            bind(stm, value);
            stm.setLong(6, value.getCode());
            if (stm.executeUpdate() != 1) throw new SQLException("Registro não encontrado.");
        }
    }

    public void delete(long code) throws SQLException {
        Validation.id(code);
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("DELETE FROM guides WHERE id_guide = ?")) {
            stm.setLong(1, code);
            if (stm.executeUpdate() != 1) throw new SQLException("Registro não encontrado.");
        }
    }

    private void bind(PreparedStatement stm, Guide value) throws SQLException {
        stm.setString(1, value.getTitle());
        stm.setString(2, value.getDescription());
        stm.setString(3, value.getCategory());
        stm.setBigDecimal(4, value.getEstimatedCost());
        stm.setBoolean(5, value.getRequiresRegularization());
    }

    private Guide read(ResultSet rs) throws SQLException {
        return new Guide(rs.getLong("id_guide"), rs.getString("title"), rs.getString("description"), rs.getString("category"), rs.getBigDecimal("estimated_cost"), rs.getBoolean("requires_regularization"));
    }
}
