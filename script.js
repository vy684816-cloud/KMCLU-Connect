let realOTP = "";

function openLogin() {
  document.getElementById("loginBox").style.display = "flex";
}

function closeLogin() {
  document.getElementById("loginBox").style.display = "none";
}

function sendOTP() {
  let num = document.getElementById("mobile").value;
  let msg = document.getElementById("msg");

  if (num.length != 10 || isNaN(num)) {
    msg.style.color = "#ff6b6b";
    msg.innerText = "Sahi 10-digit mobile number dalein!";
    return;
  }

  realOTP = Math.floor(1000 + Math.random() * 9000);
  alert("Aapka KMCLU OTP hai: " + realOTP);
  msg.style.color = "#4ade80";
  msg.innerText = "OTP bhej diya gaya hai!";
}

 function checkLogin() {
  let userOTP = document.getElementById("otpInput").value;
  let num = document.getElementById("mobile").value;
  let msg = document.getElementById("msg");

  if (userOTP == realOTP && realOTP != "") {
    localStorage.setItem("studentMobile", num);
    msg.style.color = "#4ade80";
    msg.innerText = "Login Successful! Opening Dashboard...";
    setTimeout(function () {
      window.location.href = "dashboard.html";
    }, 1000);
  } else {
    msg.style.color = "#ff6b6b";
    msg.innerText = "Galat OTP! Dobara check karein.";
  }
}
