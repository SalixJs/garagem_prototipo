package DAO;

import Model.WorkshopOwner;
import Util.ConnectionFactory;

import java.sql.*;

public class WorkshopOwnerDAO {
    public void insert (WorkshopOwner workshopOwner) throws SQLException {
        try (Connection conn = ConnectionFactory.getConnection()) {
            conn.setAutoCommit(false);

            try {
                long id = new UserDAO().insert(conn, workshopOwner);

                String sql = "insert into workshop_owners(id_owner, phone) values (?, ?)";
                try (PreparedStatement stm = conn.prepareStatement(sql)) {
                    stm.setLong(1, id);
                    stm.setString(2, workshopOwner.getTelephone());
                    stm.executeUpdate();
                }

                conn.commit();
                workshopOwner.setCode(id);
            } catch (SQLException e) {
                try { conn.rollback(); } catch (SQLException rollback) { e.addSuppressed(rollback); }
                throw e;
            }
        }
    }
}
