import { userService } from "./userService.js";

async function listaUsers() {
    const users = await userService.list();
    console.log(users);
}
listaUsers();