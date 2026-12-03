/* KS에너지 랜딩페이지 — 내비게이션과 무료 진단 폼 */
(function () {
  "use strict";

  /* ---------- Header / 내비게이션 ---------- */
  var header = document.getElementById("site-header");
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("primary-nav");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "메뉴 열기");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      if (open) {
        closeNav();
      } else {
        nav.classList.add("is-open");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "메뉴 닫기");
      }
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        if (nav.classList.contains("is-open")) {
          closeNav();
          toggle.focus();
        }
      }
    });
  }

  /* ---------- 폼 ---------- */
  var form = document.getElementById("diagnosis-form");
  if (!form) return;

  var statusBox = document.getElementById("form-status");
  var submitBtn = document.getElementById("submit-btn");
  var submitLabel = submitBtn ? submitBtn.querySelector(".btn-label") : null;
  var MESSAGES = {
    company: "회사·공장명을 입력해 주세요.",
    address: "공장 소재지를 입력해 주세요.",
    area: "지붕 면적을 선택해 주세요.",
    name: "담당자 성함을 입력해 주세요.",
    phone: "연락처를 입력해 주세요.",
    consent: "개인정보 수집·이용에 동의해 주세요."
  };

  function setStatus(kind, html) {
    if (!statusBox) return;
    statusBox.className = "form-status" + (kind ? " is-" + kind : "");
    statusBox.innerHTML = html;
  }

  function fieldWrap(el) {
    return el.closest(".field") || el.parentNode;
  }

  function markInvalid(el, invalid, message) {
    var wrap = fieldWrap(el);
    if (!wrap) return;
    var hint = wrap.querySelector(".field-error");
    if (invalid) {
      el.setAttribute("aria-invalid", "true");
      if (!hint) {
        hint = document.createElement("p");
        hint.className = "field-error hint";
        hint.setAttribute("role", "alert");
        wrap.appendChild(hint);
      }
      hint.textContent = message || "";
    } else {
      el.removeAttribute("aria-invalid");
      if (hint) hint.remove();
    }
  }

  function validate() {
    var firstInvalid = null;
    ["company", "address", "area", "name", "phone"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var value = (el.value || "").trim();
      var bad = value === "";
      if (id === "phone" && !bad) {
        var digits = value.replace(/[^0-9]/g, "");
        if (digits.length < 9) bad = true;
      }
      markInvalid(el, bad, bad ? MESSAGES[id] : "");
      if (bad && !firstInvalid) firstInvalid = el;
    });

    var consent = document.getElementById("consent");
    if (consent) {
      var consentBad = !consent.checked;
      markInvalid(consent, consentBad, consentBad ? MESSAGES.consent : "");
      if (consentBad && !firstInvalid) firstInvalid = consent;
    }
    return firstInvalid;
  }

  form.addEventListener("input", function (event) {
    var el = event.target;
    if (el && el.id && MESSAGES[el.id]) markInvalid(el, false);
  });
  form.addEventListener("change", function (event) {
    var el = event.target;
    if (el && el.id && MESSAGES[el.id]) markInvalid(el, false);
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    setStatus("", "");

    var firstInvalid = validate();
    if (firstInvalid) {
      setStatus("error", "입력하지 않았거나 형식이 맞지 않는 항목이 있습니다. 표시된 항목을 확인해 주세요.");
      firstInvalid.focus();
      return;
    }

    var honey = document.getElementById("company-website");
    if (honey && honey.value) {
      showSuccess();
      return;
    }

    var data = {};
    new FormData(form).forEach(function (value, key) {
      if (key !== "_honey") data[key] = value;
    });
    var body = JSON.stringify(data);
    var endpoint = form.getAttribute("action");

    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = "접수 중…";

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: body,
      redirect: "follow"
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; });
      })
      .then(function (json) {
        if (json && json.ok === true) {
          showSuccess();
          return;
        }
        throw new Error("submit_failed");
      })
      .catch(function () {
        // 응답을 읽지 못하는 환경을 위해 같은 내용을 한 번 더 보낸다.
        return fetch(endpoint, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: body
        })
          .then(function () {
            showSuccess();
          })
          .catch(function () {
            showFail();
          });
      })
      .then(function () {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = "무료 진단 신청하기";
      });
  });

  function showSuccess() {
    form.reset();
    setStatus(
      "success",
      "신청이 접수되었습니다. 담당자가 확인 후 입력하신 연락처로 연락드립니다. " +
        "급하시면 <a href=\"mailto:osung02012@gmail.com\">메일</a>로도 보내실 수 있습니다."
    );
    if (statusBox) statusBox.focus();
    if (submitBtn) submitBtn.disabled = false;
    if (submitLabel) submitLabel.textContent = "무료 진단 신청하기";
  }

  function showFail() {
    var mailBody =
      "회사명: \n" +
      "공장 주소: \n" +
      "지붕 면적: \n" +
      "담당자: \n" +
      "연락처: \n";
    var mailto =
      "mailto:osung02012@gmail.com" +
      "?subject=" + encodeURIComponent("[KS에너지] 지붕 태양광 무료 진단 신청") +
      "&body=" + encodeURIComponent(mailBody);
    setStatus(
      "error",
      "접수가 완료되지 않았습니다. 잠시 후 다시 시도하시거나 <a href=\"" + mailto +
        "\">이 메일로 직접 보내기</a>를 눌러 같은 내용을 보내 주세요."
    );
    if (statusBox) statusBox.focus();
    if (submitBtn) submitBtn.disabled = false;
    if (submitLabel) submitLabel.textContent = "무료 진단 신청하기";
  }
})();
