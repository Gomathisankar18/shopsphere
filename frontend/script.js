function logoutUser(){

localStorage.removeItem("loggedIn");
localStorage.removeItem("userId");
localStorage.removeItem("cartTotal");

window.location.href =
"login.html";

}

function checkLogin(){

if(
localStorage.getItem("loggedIn")
!== "true"
){

window.location.href =
"login.html";

}

}
