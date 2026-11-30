package DAO;

import Model.Enthusiast;
import Util.ConnectionFactory;

import java.sql.*;

public class EnthusiastDAO {
    public void insert (Enthusiast enthusiast) throws SQLException{
        try (Connection conn = ConnectionFactory.getConnection()) {
            conn.setAutoCommit(false);

            try {
                long id = new UserDAO().insert(conn, enthusiast);

                conn.commit();
                enthusiast.setCode(id);
            } catch (SQLException e) {
                try { conn.rollback(); } catch (SQLException rollback) { e.addSuppressed(rollback); }
                throw e;
            }
        }
    }


}
