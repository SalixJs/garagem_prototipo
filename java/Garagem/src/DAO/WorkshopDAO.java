package DAO;

import Model.Workshop;
import Util.ConnectionFactory;
import Util.Validation;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class WorkshopDAO {
    public void insert(Workshop value) throws SQLException {
        try (Connection conn = ConnectionFactory.getConnection()) {
            value.setCode(insert(conn, value));
        }
    }

    public long insert(Connection conn, Workshop value) throws SQLException {
        Validation.workshop(value);
        String sql = "INSERT INTO workshops (trade_name, legal_name, cnpj, description, postal_code, street, address_number, complement, neighborhood, city, state_code, fk_owner) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (PreparedStatement stm = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            bind(stm, value);
            stm.executeUpdate();
            try (ResultSet rs = stm.getGeneratedKeys()) {
                if (!rs.next()) throw new SQLException("Código não gerado.");
                return rs.getLong(1);
            }
        }
    }

    public List<Workshop> list() throws SQLException {
        List<Workshop> result = new ArrayList<>();
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("SELECT id_workshop, trade_name, legal_name, cnpj, description, postal_code, street, address_number, complement, neighborhood, city, state_code, fk_owner FROM workshops ORDER BY id_workshop");
             ResultSet rs = stm.executeQuery()) {
            while (rs.next()) result.add(read(rs));
        }
        return result;
    }

    public Workshop findById(long code) throws SQLException {
        Validation.id(code);
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("SELECT id_workshop, trade_name, legal_name, cnpj, description, postal_code, street, address_number, complement, neighborhood, city, state_code, fk_owner FROM workshops WHERE id_workshop = ?")) {
            stm.setLong(1, code);
            try (ResultSet rs = stm.executeQuery()) {
                return rs.next() ? read(rs) : null;
            }
        }
    }

    public void update(Workshop value) throws SQLException {
        Validation.id(value.getCode());
        Validation.workshop(value);
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("UPDATE workshops SET trade_name = ?, legal_name = ?, cnpj = ?, description = ?, postal_code = ?, street = ?, address_number = ?, complement = ?, neighborhood = ?, city = ?, state_code = ?, fk_owner = ? WHERE id_workshop = ?")) {
            bind(stm, value);
            stm.setLong(13, value.getCode());
            if (stm.executeUpdate() != 1) throw new SQLException("Registro não encontrado.");
        }
    }

    public void delete(long code) throws SQLException {
        Validation.id(code);
        try (Connection conn = ConnectionFactory.getConnection();
             PreparedStatement stm = conn.prepareStatement("DELETE FROM workshops WHERE id_workshop = ?")) {
            stm.setLong(1, code);
            if (stm.executeUpdate() != 1) throw new SQLException("Registro não encontrado.");
        }
    }

    private void bind(PreparedStatement stm, Workshop value) throws SQLException {
        stm.setString(1, value.getTradeName());
        stm.setString(2, value.getLegalName());
        stm.setString(3, value.getCnpj());
        stm.setString(4, value.getDescription());
        stm.setString(5, value.getPostalCode());
        stm.setString(6, value.getStreet());
        stm.setString(7, value.getAddressNumber());
        stm.setString(8, value.getComplement());
        stm.setString(9, value.getNeighborhood());
        stm.setString(10, value.getCity());
        stm.setString(11, value.getStateCode());
        stm.setLong(12, value.getOwnerCode());
    }

    private Workshop read(ResultSet rs) throws SQLException {
        return new Workshop(rs.getLong("id_workshop"), rs.getString("trade_name"), rs.getString("legal_name"), rs.getString("cnpj"), rs.getString("description"), rs.getString("postal_code"), rs.getString("street"), rs.getString("address_number"), rs.getString("complement"), rs.getString("neighborhood"), rs.getString("city"), rs.getString("state_code"), rs.getLong("fk_owner"));
    }
}
