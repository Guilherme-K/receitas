import { httpClient } from "./httpClient.js";

async function getPagina() {

    const paginaWeb = await httpClient.get("http://127.0.0.1:5000/api/users");
    
    console.log(paginaWeb);
}
getPagina();