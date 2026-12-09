import { Link } from "react-router-dom";
import Aviso from "../components/Aviso.jsx";

function NaoEncontrada() {
  return (
    <section>
      <Aviso codigo="R-44" />
      <Link to="/receitas" className="font-semibold text-emerald-700">
        Ir para as receitas
      </Link>
    </section>
  );
}

export default NaoEncontrada;
