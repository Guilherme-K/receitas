import { Link } from "react-router-dom";

// Cartão da lista de receitas: foto, nome, cozinha e dificuldade.
function CartaoReceita({ id, nome, cozinha, dificuldade, imagem }) {
  return (
    <Link
      to={`/receitas/${id}`}
      className="block overflow-hidden rounded-lg bg-white shadow transition hover:shadow-md"
    >
      {imagem ? (
        <img src={imagem} alt={nome} className="h-40 w-full object-cover" />
      ) : (
        <div className="flex h-40 items-center justify-center bg-stone-200 text-stone-500">
          Sem foto
        </div>
      )}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900">{nome}</h3>
        <p className="text-sm text-gray-600">
          {cozinha} · {dificuldade}
        </p>
      </div>
    </Link>
  );
}

export default CartaoReceita;
