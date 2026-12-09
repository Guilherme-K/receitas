import { useState } from "react";
import defaultAvatar from "../assets/avatar-default.svg";
// Tamanhos disponíveis (classes do Tailwind)
const sizes = {
  sm: "h-8 w-8",
  md: "h-12 w-12",
  lg: "h-24 w-24",
};
// Imagem do usuário. Sem imagem (ou se ela não carregar), mostra a imagem padrão.
// - src: URL da imagem (campo avatarUrl do usuário; pode ainda não existir)
// - name: nome do usuário (texto alternativo)
// - size: "sm" | "md" | "lg"
export default function Avatar({ src, name, size = "md" }) {
  // Guarda QUAL url falhou: se o src mudar, a nova imagem é tentada de novo
  const [failedSrc, setFailedSrc] = useState(null);
  const imageSrc = src && src !== failedSrc ? src : defaultAvatar;
  return (
    <img
      src={imageSrc}
      alt={`Foto de ${name || "usuário"}`}
      onError={() => setFailedSrc(src)}
      className={`${sizes[size]} shrink-0 rounded-full object-cover`}
    />
  );
}
