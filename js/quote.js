(function () {
  "use strict";

  var form = document.getElementById("quote-form");
  if (!form) return;

  var steps = Array.prototype.slice.call(form.querySelectorAll("[data-step]"));
  var nextBtn = document.getElementById("quote-next");
  var backBtn = document.getElementById("quote-back");
  var submitBtn = document.getElementById("quote-submit");
  var progress = document.getElementById("quote-progress");
  var progressBar = document.getElementById("quote-progress-bar");
  var path = document.getElementById("quote-path");
  var review = document.getElementById("quote-review");
  var confirmBox = document.getElementById("quote-confirm");
  var formWrap = document.getElementById("quote-fields");
  var current = 0;
  var email = "contact@rhinovate.be";

  function selected(name) {
    return form.querySelector('input[name="' + name + '"]:checked');
  }

  function labelOf(input) {
    if (!input) return "";
    return input.getAttribute("data-label") || input.value;
  }

  function clearErrors(step) {
    step.querySelectorAll(".field-error").forEach(function (el) {
      el.textContent = "";
    });
    step.querySelectorAll("[aria-invalid]").forEach(function (el) {
      el.removeAttribute("aria-invalid");
    });
    var box = step.querySelector(".step-error");
    if (box) box.textContent = "";
  }

  function setError(step, message) {
    var box = step.querySelector(".step-error");
    if (box) box.textContent = message;
  }

  function invalidate(id, message) {
    var field = document.getElementById(id);
    var error = document.getElementById(id + "-error");
    if (field) field.setAttribute("aria-invalid", "true");
    if (error) error.textContent = message;
  }

  function syncJobs() {
    var trade = selected("trade");
    var tradeValue = trade ? trade.value : "";
    form.querySelectorAll('input[name="job"]').forEach(function (input) {
      var choice = input.closest(".choice");
      var show = !tradeValue || tradeValue === "plusieurs" || input.getAttribute("data-trade") === tradeValue;
      choice.hidden = !show;
      if (!show && input.checked) input.checked = false;
    });
    form.querySelectorAll(".group-label").forEach(function (label) {
      label.hidden = tradeValue !== "" && tradeValue !== "plusieurs";
    });
  }

  function updatePath() {
    var parts = [];
    var trade = selected("trade");
    var job = selected("job");
    if (trade) parts.push(labelOf(trade));
    if (job) parts.push(labelOf(job));
    var postal = document.getElementById("postal").value.trim();
    var city = document.getElementById("city").value.trim();
    if (postal || city) parts.push([postal, city].filter(Boolean).join(" "));
    path.textContent = parts.join(" · ");
  }

  function show(index, moveFocus) {
    current = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach(function (step, i) {
      step.classList.toggle("is-current", i === current);
    });
    backBtn.hidden = current === 0;
    var last = current === steps.length - 1;
    nextBtn.hidden = last;
    submitBtn.hidden = !last;
    progress.textContent = "Étape " + (current + 1) + " sur " + steps.length;
    if (progressBar) progressBar.style.width = ((current + 1) / steps.length) * 100 + "%";
    if (last) fillReview();
    updatePath();
    if (!moveFocus) return;
    var heading = steps[current].querySelector("legend, h3");
    if (!heading) return;
    if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
    heading.focus();
  }

  function isPostal(value) {
    return /^[1-9][0-9]{3}$/.test(value.trim());
  }

  function isPhone(value) {
    return /^(?:0\d{8,9}|\+32\d{8,9})$/.test(value.replace(/[\s./-]/g, ""));
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  function validate(index) {
    var step = steps[index];
    clearErrors(step);
    if (index === 0 && !selected("trade")) {
      setError(step, "Choisissez un métier.");
      return false;
    }
    if (index === 1 && !selected("job")) {
      setError(step, "Choisissez une intervention.");
      return false;
    }
    if (index === 2) {
      var housingOk = true;
      if (!selected("housing")) {
        setError(step, "Indiquez le type de logement.");
        housingOk = false;
      }
      if (!isPostal(document.getElementById("postal").value)) {
        invalidate("postal", "Entrez un code postal belge à 4 chiffres.");
        housingOk = false;
      }
      if (document.getElementById("city").value.trim().length < 2) {
        invalidate("city", "Indiquez la commune.");
        housingOk = false;
      }
      return housingOk;
    }
    if (index === 3) {
      var timingOk = true;
      if (!selected("timing")) {
        setError(step, "Indiquez le délai.");
        timingOk = false;
      }
      if (document.getElementById("details").value.trim().length < 15) {
        invalidate("details", "Décrivez le besoin en une ou deux phrases.");
        timingOk = false;
      }
      return timingOk;
    }
    if (index === 4) {
      var contactOk = true;
      if (document.getElementById("fullname").value.trim().length < 2) {
        invalidate("fullname", "Indiquez votre nom.");
        contactOk = false;
      }
      if (!isPhone(document.getElementById("phone").value)) {
        invalidate("phone", "Entrez un numéro belge, par exemple 0472 02 03 05.");
        contactOk = false;
      }
      if (!isEmail(document.getElementById("email").value)) {
        invalidate("email", "Entrez une adresse e-mail valide.");
        contactOk = false;
      }
      if (!selected("callback")) {
        setError(step, "Choisissez un créneau de rappel.");
        contactOk = false;
      }
      if (!document.getElementById("consent").checked) {
        invalidate("consent", "Cochez la case pour être recontacté.");
        contactOk = false;
      }
      return contactOk;
    }
    return true;
  }

  function validateAll() {
    var i;
    for (i = 0; i < steps.length - 1; i += 1) {
      if (!validate(i)) {
        show(i, true);
        return false;
      }
    }
    return true;
  }

  function fillReview() {
    var items = [
      ["Métier", labelOf(selected("trade")), 0],
      ["Intervention", labelOf(selected("job")), 1],
      ["Logement", labelOf(selected("housing")), 2],
      ["Lieu", document.getElementById("postal").value.trim() + " " + document.getElementById("city").value.trim(), 2],
      ["Délai", labelOf(selected("timing")), 3],
      ["Détail", document.getElementById("details").value.trim(), 3],
      ["Nom", document.getElementById("fullname").value.trim(), 4],
      ["Téléphone", document.getElementById("phone").value.trim(), 4],
      ["E-mail", document.getElementById("email").value.trim(), 4],
      ["Rappel", labelOf(selected("callback")), 4]
    ];
    review.innerHTML = "";
    items.forEach(function (item) {
      var wrap = document.createElement("div");
      wrap.className = "review-row";
      var term = document.createElement("dt");
      term.textContent = item[0];
      var value = document.createElement("dd");
      value.textContent = item[1];
      var edit = document.createElement("button");
      edit.type = "button";
      edit.className = "review-edit";
      edit.textContent = "Modifier";
      edit.addEventListener("click", function () {
        show(item[2], true);
      });
      wrap.appendChild(term);
      wrap.appendChild(value);
      wrap.appendChild(edit);
      review.appendChild(wrap);
    });
  }

  function makeRef() {
    var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var chars = "";
    var i;
    for (i = 0; i < 4; i += 1) {
      chars += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    }
    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, "0");
    var day = String(now.getDate()).padStart(2, "0");
    return "RH-" + now.getFullYear() + month + day + "-" + chars;
  }

  function buildBody(ref) {
    return [
      "Demande de devis Rhinovate",
      "Référence : " + ref,
      "",
      "Métier : " + labelOf(selected("trade")),
      "Intervention : " + labelOf(selected("job")),
      "Logement : " + labelOf(selected("housing")),
      "Code postal : " + document.getElementById("postal").value.trim(),
      "Commune : " + document.getElementById("city").value.trim(),
      "Délai : " + labelOf(selected("timing")),
      "Détail :",
      document.getElementById("details").value.trim(),
      "",
      "Nom : " + document.getElementById("fullname").value.trim(),
      "Téléphone : " + document.getElementById("phone").value.trim(),
      "E-mail : " + document.getElementById("email").value.trim(),
      "Rappel souhaité : " + labelOf(selected("callback")),
      "",
      "Demande sans engagement."
    ].join("\n");
  }

  function showConfirm(ref, body) {
    formWrap.hidden = true;
    confirmBox.hidden = false;
    document.getElementById("quote-ref").textContent = ref;
    document.getElementById("quote-copy-source").value = body;
    document.getElementById("quote-mailto").href = "mailto:" + email + "?subject=" + encodeURIComponent("Demande de devis " + ref) + "&body=" + encodeURIComponent(body);
    var title = document.getElementById("quote-confirm-title");
    if (title) title.focus();
  }

  form.addEventListener("change", function (event) {
    if (event.target.name === "trade") syncJobs();
    updatePath();
  });

  nextBtn.addEventListener("click", function () {
    if (!validate(current)) return;
    show(current + 1, true);
  });

  backBtn.addEventListener("click", function () {
    show(current - 1, true);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!validateAll()) return;
    var ref = makeRef();
    var body = buildBody(ref);
    try {
      sessionStorage.setItem("rhinovate-quote", JSON.stringify({ ref: ref, body: body }));
    } catch (error) {
      /* The recap stays on the page even if storage is blocked. */
    }
    showConfirm(ref, body);
    window.location.href = document.getElementById("quote-mailto").href;
  });

  document.getElementById("quote-copy").addEventListener("click", function () {
    var source = document.getElementById("quote-copy-source");
    var button = document.getElementById("quote-copy");
    function copied() {
      button.textContent = "Récapitulatif copié";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(source.value).then(copied).catch(function () {
        source.focus();
        source.select();
      });
      return;
    }
    source.focus();
    source.select();
  });

  document.getElementById("quote-reset").addEventListener("click", function () {
    form.reset();
    syncJobs();
    confirmBox.hidden = true;
    formWrap.hidden = false;
    document.getElementById("quote-copy").textContent = "Copier le récapitulatif";
    show(0, true);
  });

  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-quote-trade]");
    if (!trigger || !document.body.contains(trigger)) return;
    event.preventDefault();
    var trade = trigger.getAttribute("data-quote-trade");
    var job = trigger.getAttribute("data-quote-job");
    var tradeInput = form.querySelector('input[name="trade"][value="' + trade + '"]');
    if (tradeInput) tradeInput.checked = true;
    syncJobs();
    if (job) {
      var jobInput = form.querySelector('input[name="job"][value="' + job + '"]');
      if (jobInput && !jobInput.closest(".choice").hidden) jobInput.checked = true;
    }
    confirmBox.hidden = true;
    formWrap.hidden = false;
    show(trade && job ? 2 : (trade ? 1 : 0), true);
    var motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    document.getElementById("devis").scrollIntoView({ behavior: motion });
  });

  syncJobs();
  show(0, false);
})();
