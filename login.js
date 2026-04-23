function login() {
    const usuario = document.getElementById("usuario").value;
    const password = document.getElementById("password").value;
    const errorMsg = document.getElementById("error");


    if (usuario === "admin" && password === "1234") {
        alert("¡Bienvenido!");
        window.location.href = "index BACKUP.html"; 
    } else {
        errorMsg.innerText = "Usuario o contraseña incorrectos";
    }
}