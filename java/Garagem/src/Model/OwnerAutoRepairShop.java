package Model;

public class OwnerAutoRepairShop extends WorkshopOwner {
    public OwnerAutoRepairShop(long code, String name, String email, String passwordHash,
                               String city, String nameInCharge, String telephone) {
        super(code, name, email, passwordHash, city, nameInCharge, telephone);
    }
}
