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
  var copied = false;
  var email = "contact@rhinovate.be";

  function t(key, vars) {
    return window.Rhinovate.t(key, vars);
  }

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
    progress.textContent = t("quote.step", { n: current + 1, total: steps.length });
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
      setError(step, t("err.trade"));
      return false;
    }
    if (index === 1 && !selected("job")) {
      setError(step, t("err.job"));
      return false;
    }
    if (index === 2) {
      var housingOk = true;
      if (!selected("housing")) {
        setError(step, t("err.housing"));
        housingOk = false;
      }
      if (!isPostal(document.getElementById("postal").value)) {
        invalidate("postal", t("err.postal"));
        housingOk = false;
      }
      if (document.getElementById("city").value.trim().length < 2) {
        invalidate("city", t("err.city"));
        housingOk = false;
      }
      return housingOk;
    }
    if (index === 3) {
      var timingOk = true;
      if (!selected("timing")) {
        setError(step, t("err.timing"));
        timingOk = false;
      }
      if (document.getElementById("details").value.trim().length < 15) {
        invalidate("details", t("err.details"));
        timingOk = false;
      }
      return timingOk;
    }
    if (index === 4) {
      var contactOk = true;
      if (document.getElementById("fullname").value.trim().length < 2) {
        invalidate("fullname", t("err.name"));
        contactOk = false;
      }
      if (!isPhone(document.getElementById("phone").value)) {
        invalidate("phone", t("err.phone"));
        contactOk = false;
      }
      if (!isEmail(document.getElementById("email").value)) {
        invalidate("email", t("err.email"));
        contactOk = false;
      }
      if (!selected("callback")) {
        setError(step, t("err.callback"));
        contactOk = false;
      }
      if (!document.getElementById("consent").checked) {
        invalidate("consent", t("err.consent"));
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
      [t("review.trade"), labelOf(selected("trade")), 0],
      [t("review.job"), labelOf(selected("job")), 1],
      [t("review.housing"), labelOf(selected("housing")), 2],
      [t("review.place"), document.getElementById("postal").value.trim() + " " + document.getElementById("city").value.trim(), 2],
      [t("review.timing"), labelOf(selected("timing")), 3],
      [t("review.details"), document.getElementById("details").value.trim(), 3],
      [t("review.name"), document.getElementById("fullname").value.trim(), 4],
      [t("review.phone"), document.getElementById("phone").value.trim(), 4],
      [t("review.email"), document.getElementById("email").value.trim(), 4],
      [t("review.callback"), labelOf(selected("callback")), 4]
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
      edit.textContent = t("review.edit");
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
      t("mail.title"),
      t("mail.ref") + " " + ref,
      "",
      t("mail.trade") + " " + labelOf(selected("trade")),
      t("mail.job") + " " + labelOf(selected("job")),
      t("mail.housing") + " " + labelOf(selected("housing")),
      t("mail.postal") + " " + document.getElementById("postal").value.trim(),
      t("mail.city") + " " + document.getElementById("city").value.trim(),
      t("mail.timing") + " " + labelOf(selected("timing")),
      t("mail.details"),
      document.getElementById("details").value.trim(),
      "",
      t("mail.name") + " " + document.getElementById("fullname").value.trim(),
      t("mail.phone") + " " + document.getElementById("phone").value.trim(),
      t("mail.email") + " " + document.getElementById("email").value.trim(),
      t("mail.callback") + " " + labelOf(selected("callback")),
      "",
      t("mail.footer")
    ].join("\n");
  }

  function showConfirm(ref, body) {
    formWrap.hidden = true;
    confirmBox.hidden = false;
    copied = false;
    document.getElementById("quote-copy").textContent = t("quote.copy");
    document.getElementById("quote-ref").textContent = ref;
    document.getElementById("quote-copy-source").value = body;
    document.getElementById("quote-mailto").href = "mailto:" + email + "?subject=" + encodeURIComponent(t("mail.subject", { ref: ref })) + "&body=" + encodeURIComponent(body);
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
    function markCopied() {
      copied = true;
      button.textContent = t("quote.copied");
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(source.value).then(markCopied).catch(function () {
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
    copied = false;
    document.getElementById("quote-copy").textContent = t("quote.copy");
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

  window.Rhinovate.onChange(function () {
    var step = steps[current];
    var errorBox = step.querySelector(".step-error");
    var hadError = (errorBox && errorBox.textContent !== "") || step.querySelector("[aria-invalid]");
    show(current, false);
    if (hadError) validate(current);
    document.getElementById("quote-copy").textContent = t(copied ? "quote.copied" : "quote.copy");
  });

  syncJobs();
  show(0, false);
})();
