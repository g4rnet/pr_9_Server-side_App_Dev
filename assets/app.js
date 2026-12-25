(function () {
  var flash = document.getElementById("flash");
  if (flash) {
    setTimeout(function () {
      flash.style.opacity = "0";
    }, 4000);
    setTimeout(function () {
      flash.style.display = "none";
    }, 4600);
  }

  var url = new URL(window.location.href);
  if (url.searchParams.has("msg")) {
    url.searchParams.delete("msg");
    window.history.replaceState(null, "", url.pathname + url.search);
  }

  document.querySelectorAll("form.js-noenter").forEach(function (form) {
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName === "INPUT") {
        e.preventDefault();
      }
    });
  });
})();
