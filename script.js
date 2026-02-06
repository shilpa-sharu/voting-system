function register() {
  fetch("/register", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({
      username: user.value,
      password: pass.value
    })
  }).then(res => res.text()).then(alert);
}

function login() {
  fetch("/login", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({
      username: user.value,
      password: pass.value
    })
  }).then(res => res.text()).then(msg => {
    alert(msg);
    if (msg.includes("successful"))
      location.href = "dashboard.html";
  });
}

function vote(candidate) {
  fetch("/vote", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ candidate })
  }).then(res => res.text()).then(alert);
}

function loadResults() {
  fetch("/results")
    .then(res => res.json())
    .then(data => {
      results.innerHTML = "";
      data.forEach(r => {
        results.innerHTML += `<li>${r.candidate} : ${r.total}</li>`;
      });
    });
}
