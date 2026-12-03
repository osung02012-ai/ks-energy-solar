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
    address: "설치 대상지(소재지)를 입력해 주세요.",
    area: "대상 면적을 선택해 주세요.",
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

  var pending = false;
  var fallbackTimer = 0;
  var sinkName = "ks-form-sink";
  var sink = document.createElement("iframe");
  sink.name = sinkName;
  sink.title = "접수 전송";
  sink.setAttribute("aria-hidden", "true");
  sink.tabIndex = -1;
  sink.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;border:0;opacity:0;";
  document.body.appendChild(sink);
  form.setAttribute("target", sinkName);
  sink.addEventListener("load", function () {
    if (!pending) return;
    pending = false;
    window.clearTimeout(fallbackTimer);
    showSuccess();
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

    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = "접수 중…";

    // 응답을 읽을 필요 없이 브라우저의 기본 폼 전송으로 보낸다.
    pending = true;
    window.clearTimeout(fallbackTimer);
    fallbackTimer = window.setTimeout(function () {
      if (pending) {
        pending = false;
        showFail();
      }
    }, 12000);

    form.submit();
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
      "설치 대상지: \n" +
      "대상 면적: \n" +
      "담당자: \n" +
      "연락처: \n";
    var mailto =
      "mailto:osung02012@gmail.com" +
      "?subject=" + encodeURIComponent("[KS에너지] 지붕·대지 태양광 무료 진단 신청") +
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
