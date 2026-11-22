package Model;

public class WorkshopOwner extends User{
    private String telephone;

    public WorkshopOwner(long code, String name, String email, String passwordHash, String city, String nameInCharge, String telephone) {
        super(code, name, email, passwordHash, city);
        // O responsável é o próprio usuário; não há coluna duplicada no banco.
        this.telephone = telephone;
    }
    public String getTelephone() {
        return telephone;
    }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    public String getNameInCharge() { return getName(); }
}
