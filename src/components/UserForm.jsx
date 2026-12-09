import { useState } from "react";
const emptyUser = { name: "", email: "", password: "" };
// Formulário reaproveitado no criar, no atualizar e no perfil.
// - initialValues: dados iniciais (vazio no criar, usuário carregado no atualizar)
// - onSubmit: recebe os dados do formulário
// - passwordRequired: false na edição -> senha em branco mantém a senha atual
// - onCancel: se informado, exibe o botão "Cancelar"
export default function UserForm({
  initialValues,
  onSubmit,
  submitLabel = "Salvar",
  passwordRequired = true,
  onCancel,
}) {
  const [form, setForm] = useState({
    name: initialValues?.name ?? emptyUser.name,
    email: initialValues?.email ?? emptyUser.email,
    password: emptyUser.password, // a senha nunca vem preenchida
  });
  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }
  function handleSubmit(event) {
    event.preventDefault();
    // Monta os dados que serão enviados (payload)
    const data = { ...form };
    if (!data.password) delete data.password; // senha em branco = manter a atual
    onSubmit(data);
  }
  const inputClass =
    "w-full rounded border border-gray-300 p-2 focus:border-blue-500 focus:outline-none";
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Nome</span>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">E-mail</span>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          required
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium">
          {passwordRequired ? "Senha" : "Nova senha"}
          {!passwordRequired && (
            <span className="font-normal text-gray-500">
              {" "}
              (deixe em branco para manter)
            </span>
          )}
        </span>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          required={passwordRequired}
          className={inputClass}
        />
      </label>
      <div className="flex gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded border border-gray-300 p-2 font-medium
 hover:bg-gray-50"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className="flex-1 rounded bg-blue-600 p-2 font-medium
 text-white hover:bg-blue-700"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
