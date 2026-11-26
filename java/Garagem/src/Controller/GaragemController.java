package Controller;

import DAO.*;
import Model.*;
import View.ConsoleView;
import java.sql.SQLException;
import java.util.NoSuchElementException;

public class GaragemController {
    private final ConsoleView view;
    private final UserDAO users = new UserDAO();
    private final WorkshopDAO workshops = new WorkshopDAO();
    private final GuideDAO guides = new GuideDAO();
    private final ReviewDAO reviews = new ReviewDAO();

    public GaragemController(ConsoleView view) { this.view = view; }

    public void run() {
        view.message("GARAGEM — console administrativo local\nAcesso aos dados permitido ao operador do banco configurado.");
        try {
            while (true) {
                try {
                    view.message("\n1 Usuários | 2 Oficinas | 3 Guias | 4 Avaliações | 0 Sair");
                    long area = view.number("Área");
                    if (area == 0) break;
                    if (area < 1 || area > 4) { view.message("Área inválida."); continue; }
                    menu((int) area);
                } catch (IllegalArgumentException e) { view.message("Entrada inválida: " + e.getMessage()); }
                catch (SQLException e) { databaseError(e); }
            }
        } catch (NoSuchElementException e) { view.message("\nEntrada encerrada."); }
        view.message("Até mais!");
    }

    private void menu(int area) throws SQLException {
        while (true) {
            try {
                view.message("\n1 Cadastrar | 2 Listar | 3 Consultar | 4 Editar | 5 Excluir | 0 Voltar");
                long action = view.number("Ação");
                if (action == 0) return;
                if (action < 1 || action > 5) { view.message("Ação inválida."); continue; }
                if (action == 2) { list(area); continue; }
                long code = action == 1 ? 0 : view.number("Código");
                if (action == 5) { delete(area, code); continue; }
                if (area == 1) user((int) action, code);
                else if (area == 2) workshop((int) action, code);
                else if (area == 3) guide((int) action, code);
                else review((int) action, code);
            } catch (IllegalArgumentException e) { view.message("Entrada inválida: " + e.getMessage()); }
            catch (SQLException e) { databaseError(e); }
        }
    }

    private void list(int area) throws SQLException {
        if (area == 1) {
            var items = users.list();
            for (User u : items) view.message(u.getCode() + " | " + u.getName() + " | " + u.getEmail() + " | " + u.getCity() + " | " + role(u));
            view.message(items.size() + " usuário(s).");
        } else if (area == 2) {
            var items = workshops.list();
            for (Workshop w : items) view.message(w.getCode() + " | " + w.getTradeName() + " | " + w.getCnpj() + " | " + w.getCity() + " | dono " + w.getOwnerCode());
            view.message(items.size() + " oficina(s).");
        } else if (area == 3) {
            var items = guides.list();
            for (Guide g : items) view.message(g.getCode() + " | " + g.getTitle() + " | " + g.getCategory() + " | R$ " + g.getEstimatedCost());
            view.message(items.size() + " guia(s).");
        } else {
            var items = reviews.list();
            for (Review r : items) view.message(r.getCode() + " | " + r.getStars() + " estrela(s) | entusiasta " + r.getEnthusiastCode() + " | oficina " + r.getWorkshopCode() + " | " + r.getDescription());
            view.message(items.size() + " avaliação(ões).");
        }
    }

    private String role(User u) { return u instanceof WorkshopOwner ? "Dono de oficina" : u instanceof Enthusiast ? "Entusiasta" : "Usuário"; }

    private void user(int action, long code) throws SQLException {
        User old = action == 1 ? null : users.findById(code);
        if (action != 1 && old == null) { view.message("Usuário não encontrado."); return; }
        if (action == 3) {
            view.message(old.getCode() + " | " + old.getName() + " | " + old.getEmail() + " | " + old.getCity() + " | " + role(old));
            if (old instanceof WorkshopOwner) view.message("Telefone: " + ((WorkshopOwner) old).getTelephone());
            return;
        }
        boolean owner = old == null ? view.yes("Dono de oficina? (n cadastra entusiasta)") : old instanceof WorkshopOwner;
        String name = field("Nome do usuário/responsável", old == null ? null : old.getName(), action);
        String email = field("E-mail", old == null ? null : old.getEmail(), action);
        String city = field("Cidade", old == null ? null : old.getCity(), action);
        String phone = owner ? field("Telefone", old == null ? null : ((WorkshopOwner) old).getTelephone(), action) : null;
        String hash = view.password(action == 4);
        User value = owner ? new WorkshopOwner(code, name, email, hash, city, name, phone)
                : old == null || old instanceof Enthusiast ? new Enthusiast(code, name, email, hash, city)
                : new User(code, name, email, hash, city);
        if (action == 4) users.update(value);
        else if (owner) {
            view.message("Agora preencha os dados da oficina desse responsável.");
            Workshop w = new Workshop(0,"","","","","","","","","","","",0);
            workshopFields(w, 1);
            new WorkshopOwnerDAO().insert((WorkshopOwner) value, w);
            view.message("Oficina salva. Código: " + w.getCode());
        }
        else new EnthusiastDAO().insert((Enthusiast) value);
        view.message("Usuário salvo. Código: " + value.getCode());
    }

    private String field(String label, String current, int action) {
        return action == 4 ? view.edit(label, current) : view.read(label);
    }

    private void workshop(int action, long code) throws SQLException {
        Workshop w = action == 1 ? new Workshop(0,"","","","","","","","","","","",0) : workshops.findById(code);
        if (w == null) { view.message("Oficina não encontrada."); return; }
        if (action == 3) {
            view.message(w.getTradeName() + " | " + w.getLegalName() + " | CNPJ " + w.getCnpj() + " | dono " + w.getOwnerCode());
            view.message(w.getStreet() + ", " + w.getAddressNumber() + " " + w.getComplement() + " | " + w.getNeighborhood() + " | " + w.getCity() + "/" + w.getStateCode() + " | CEP " + w.getPostalCode());
            view.message(w.getDescription()); return;
        }
        workshopFields(w, action);
        w.setOwnerCode(action == 4 ? view.editNumber("Código do dono", w.getOwnerCode()) : view.number("Código do dono cadastrado"));
        if (action == 4) workshops.update(w); else workshops.insert(w);
        view.message("Oficina salva. Código: " + w.getCode());
    }

    private void workshopFields(Workshop w, int action) {
        w.setTradeName(field("Nome fantasia", w.getTradeName(), action));
        w.setLegalName(field("Razão social", w.getLegalName(), action));
        w.setCnpj(field("CNPJ numérico", w.getCnpj(), action));
        w.setDescription(field("Descrição", w.getDescription(), action));
        w.setPostalCode(field("CEP", w.getPostalCode(), action));
        w.setStreet(field("Logradouro", w.getStreet(), action));
        w.setAddressNumber(field("Número", w.getAddressNumber(), action));
        w.setComplement(field("Complemento", w.getComplement(), action));
        w.setNeighborhood(field("Bairro", w.getNeighborhood(), action));
        w.setCity(field("Cidade", w.getCity(), action));
        w.setStateCode(field("UF", w.getStateCode(), action));
    }

    private void guide(int action, long code) throws SQLException {
        Guide g = action == 1 ? new Guide(0,"","","",null,false) : guides.findById(code);
        if (g == null) { view.message("Guia não encontrado."); return; }
        if (action == 3) {
            view.message(g.getTitle() + " | " + g.getCategory() + " | Custo: " + g.getEstimatedCost() + " | Exige regularização: " + g.getRequiresRegularization());
            view.message(g.getDescription()); return;
        }
        g.setTitle(field("Título", g.getTitle(), action));
        g.setDescription(field("Descrição", g.getDescription(), action));
        g.setCategory(field("Categoria", g.getCategory(), action));
        g.setEstimatedCost(view.money(field("Custo estimado (opcional; sem separador de milhar)", g.getEstimatedCost() == null ? "" : g.getEstimatedCost().toPlainString(), action)));
        g.setRequiresRegularization(action == 4 ? view.editYes("Exige regularização", g.getRequiresRegularization()) : view.yes("Exige regularização"));
        if (action == 4) guides.update(g); else guides.insert(g);
        view.message("Guia salvo. Código: " + g.getCode());
    }

    private void review(int action, long code) throws SQLException {
        Review r = action == 1 ? new Review(0, 1, "", 0, 0) : reviews.findById(code);
        if (r == null) { view.message("Avaliação não encontrada."); return; }
        if (action == 3) {
            view.message(r.getStars() + " estrela(s) | entusiasta " + r.getEnthusiastCode() + " | oficina " + r.getWorkshopCode() + "\n" + r.getDescription()); return;
        }
        r.setEnthusiastCode(action == 4 ? view.editNumber("Código do entusiasta", r.getEnthusiastCode()) : view.number("Código do entusiasta"));
        r.setWorkshopCode(action == 4 ? view.editNumber("Código da oficina", r.getWorkshopCode()) : view.number("Código da oficina"));
        long stars = action == 4 ? view.editNumber("Estrelas (1 a 5)", r.getStars()) : view.number("Estrelas (1 a 5)");
        if (stars < 1 || stars > 5) throw new IllegalArgumentException("Estrelas: de 1 a 5.");
        r.setStars((int) stars);
        r.setDescription(field("Descrição", r.getDescription(), action));
        if (action == 4) reviews.update(r); else reviews.insert(r);
        view.message("Avaliação salva. Código: " + r.getCode());
    }

    private void delete(int area, long code) throws SQLException {
        String impact = area == 1 ? "Preferências, histórico e avaliações serão removidos. Dono com oficina não pode ser excluído."
                : area == 2 ? "Avaliações, fotos cadastradas e vínculos de serviços serão removidos."
                : area == 3 ? "Histórico, legalizações e etapas vinculadas serão removidos." : "A avaliação será removida.";
        view.message(impact);
        if (!view.yes("Confirma excluir código " + code)) { view.message("Exclusão cancelada."); return; }
        if (area == 1) users.delete(code);
        else if (area == 2) workshops.delete(code);
        else if (area == 3) guides.delete(code);
        else reviews.delete(code);
        view.message("Registro excluído.");
    }

    private void databaseError(SQLException e) {
        if (e.getCause() instanceof ClassNotFoundException) view.message("Driver MySQL ausente. Adicione o JAR da pasta lib às dependências do IntelliJ ou execute abrir.cmd.");
        else if (e.getErrorCode() == 1062) view.message("Já existe registro com este e-mail, CNPJ ou par entusiasta/oficina.");
        else if (e.getErrorCode() == 1451) view.message("Exclusão bloqueada: existem registros vinculados. Remova ou transfira as oficinas primeiro.");
        else if (e.getErrorCode() == 1452) view.message("Vínculo inválido: confira se o dono, entusiasta ou oficina existe no perfil correto.");
        else view.message("Não foi possível concluir a operação. Confira o schema, o driver e DB_URL/DB_USER/DB_PASSWORD. SQLState: " + e.getSQLState() + "; código: " + e.getErrorCode());
    }
}
