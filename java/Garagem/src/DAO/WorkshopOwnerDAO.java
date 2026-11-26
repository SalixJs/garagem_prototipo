package DAO;

import Model.WorkshopOwner;
import Model.Workshop;
import Util.ConnectionFactory;

import java.sql.*;

public class WorkshopOwnerDAO {
    public void insert (WorkshopOwner workshopOwner) throws SQLException {
        insert(workshopOwner, null);
    }

    public void insert(WorkshopOwner workshopOwner, Workshop workshop) throws SQLException {
        long previousOwner = workshop == null ? 0 : workshop.getOwnerCode();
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

                long workshopId = 0;
                if (workshop != null) {
                    workshop.setOwnerCode(id);
                    workshopId = new WorkshopDAO().insert(conn, workshop);
                }
                conn.commit();
                if (workshop != null) workshop.setCode(workshopId);
                workshopOwner.setCode(id);
            } catch (SQLException | RuntimeException e) {
                try { conn.rollback(); } catch (SQLException rollback) { e.addSuppressed(rollback); }
                if (workshop != null) workshop.setOwnerCode(previousOwner);
                throw e;
            }
        }
    }
}
