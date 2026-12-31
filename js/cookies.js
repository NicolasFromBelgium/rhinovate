(function () {
  "use strict";

  var banner = document.getElementById("cookie-banner");
  var accept = document.getElementById("cookie-accept");
  if (!banner || !accept || !window.Rhinovate) return;

  function hide() {
    banner.hidden = true;
    document.documentElement.classList.add("cookie-set");
  }

  if (window.Rhinovate.hasCookie()) hide();

  accept.addEventListener("click", function () {
    window.Rhinovate.acceptCookie();
    hide();
  });
})();
