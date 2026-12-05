(function () {
  const APPS_SCRIPT_API_URL =
    "https://script.google.com/macros/s/AKfycbwHhgV_iA4S-XP6uoiRqJcWlIyCB9j0ao76h4ecK8d_rE8ionRsrCYdbf4TImPSXceA/exec";

  const AppState = {
    lang: "mix",
    ttsEnabled: true,
    student: null,
    recognition: null,
    isListening: false,
    latestAlertText: ""
  };

  window.AppState = AppState;

  function escapeHtml(val) {
    return String(val === null || val === undefined ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  window.escapeHtml = escapeHtml;

  function speakText(text) {
    try {
      if (!AppState.ttsEnabled || !("speechSynthesis" in window) || !text) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text));
      utter.lang = AppState.lang === "en" ? "en-IN" : "hi-IN";
      utter.rate = 0.96;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }
  window.speakText = speakText;

  function toggleTTS() {
    AppState.ttsEnabled = !AppState.ttsEnabled;
    const btn = document.getElementById("voiceToggleBtn");
    if (btn) btn.textContent = AppState.ttsEnabled ? "🔊" : "🔇";
    if (!AppState.ttsEnabled && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }
  window.toggleTTS = toggleTTS;

  function changeAppLang(langVal) {
    AppState.lang = langVal || "mix";
    const welcome = document.getElementById("homeWelcomeText");
    const loginBtn = document.getElementById("btnMainLogin");
    const lblName = document.getElementById("lblFullName");
    const lblMob = document.getElementById("lblMobile");

    if (AppState.lang === "en") {
      if (welcome) welcome.innerHTML = "Welcome! 😊 <b>Student Entry</b> — Enter your name and mobile number (or Student ID) to begin.";
      if (loginBtn) loginBtn.textContent = "Continue →";
      if (lblName) lblName.textContent = "Full Name *";
      if (lblMob) lblMob.textContent = "Mobile Number *";
    } else if (AppState.lang === "hi") {
      if (welcome) welcome.innerHTML = "नमस्ते! 😊 <b>छात्र प्रवेश</b> — अपना नाम और मोबाइल नंबर (या छात्र आईडी) भरकर आगे बढ़ें।";
      if (loginBtn) loginBtn.textContent = "आगे बढ़ें →";
      if (lblName) lblName.textContent = "पूरा नाम *";
      if (lblMob) lblMob.textContent = "मोबाइल नंबर *";
    } else {
      if (welcome) welcome.innerHTML = "नमस्ते! 😊 <b>Student Entry</b> — अपना नाम और मोबाइल नंबर (या Student ID) डालकर तुरंत शुरू करें।";
      if (loginBtn) loginBtn.textContent = "आगे बढ़ें →";
      if (lblName) lblName.textContent = "पूरा नाम (Full Name) *";
      if (lblMob) lblMob.textContent = "मोबाइल नंबर (Mobile Number) *";
    }
  }
  window.changeAppLang = changeAppLang;

  function showView(viewId) {
    const views = [
      "viewHome",
      "viewStudentHub",
      "viewScreening",
      "viewCounselling",
      "viewAdmin"
    ];
    views.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("hidden", id !== viewId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  window.showView = showView;

  function switchHubTab(tabName, btnEl) {
    const speakTab = document.getElementById("hubTabSpeak");
    const planTab = document.getElementById("hubTabPlan");
    if (speakTab) speakTab.classList.toggle("hidden", tabName !== "speak");
    if (planTab) planTab.classList.toggle("hidden", tabName !== "plan");

    const parent = btnEl && btnEl.parentElement;
    if (parent) {
      parent.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    }
    if (btnEl) btnEl.classList.add("active");
  }
  window.switchHubTab = switchHubTab;

  function callBackendEndpoint(actionName, payload, onSuccess, onFailure) {
    const safePayload = payload || {};

    if (
      window.google &&
      window.google.script &&
      window.google.script.run &&
      typeof window.google.script.run[actionName] === "function"
    ) {
      try {
        window.google.script.run
          .withSuccessHandler((res) => {
            if (typeof onSuccess === "function") onSuccess(res);
          })
          .withFailureHandler((err) => {
            const msg = (err && err.message) || String(err || "Backend error");
            if (typeof onFailure === "function") onFailure(msg);
          })[actionName](safePayload);
        return;
      } catch (e) {
        if (typeof onFailure === "function") onFailure(e.message || "Script run failed");
        return;
      }
    }

    if (!APPS_SCRIPT_API_URL || APPS_SCRIPT_API_URL.indexOf("PASTE_YOUR_") === 0) {
      if (typeof onFailure === "function") {
        onFailure("Apps Script API URL not configured.");
      }
      return;
    }

    fetch(APPS_SCRIPT_API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: actionName, payload: safePayload })
    })
      .then((resp) => resp.text())
      .then((txt) => {
        let parsed = null;
        try {
          parsed = JSON.parse(txt);
        } catch (_) {
          parsed = { status: "ok", raw: txt };
        }
        if (parsed && parsed.status === "error") {
          if (typeof onFailure === "function") onFailure(parsed.message || "Request failed");
          return;
        }
        if (typeof onSuccess === "function") onSuccess(parsed);
      })
      .catch((err) => {
        if (typeof onFailure === "function") {
          onFailure((err && err.message) || "Network error while connecting to backend.");
        }
      });
  }
  window.callBackendEndpoint = callBackendEndpoint;

  function handleMainEntry() {
    const nameEl = document.getElementById("loginName");
    const mobileEl = document.getElementById("loginMobile");
    const admittedEl = document.getElementById("loginAdmitted");
    const sidEl = document.getElementById("loginStudentId");
    const btn = document.getElementById("btnMainLogin");

    const name = (nameEl && nameEl.value.trim()) || "";
    const mobile = ((mobileEl && mobileEl.value) || "").replace(/\D/g, "");
    const admitted = (admittedEl && admittedEl.value) || "yes";
    const studentId = (sidEl && sidEl.value.trim()) || "";

    if (!name) {
      alert("कृपया अपना पूरा नाम लिखें।");
      if (nameEl) nameEl.focus();
      return;
    }
    if (mobile.length < 10) {
      alert("कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।");
      if (mobileEl) mobileEl.focus();
      return;
    }

    AppState.student = { name, mobile, admitted, studentId };
    const greeting = document.getElementById("hubStudentGreeting");
    if (greeting) {
      greeting.textContent = "नमस्ते, " + name + " (" + mobile + ")";
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = "खुल रहा है...";
    }

    const actionName = admitted === "yes" ? "submitExistingStudent" : "submitNewAdmission";
    callBackendEndpoint(
      actionName,
      { name, mobile, admitted, studentId, batch: "233304B", center: "Aunrihar, Ghazipur" },
      () => {
        if (btn) {
          btn.disabled = false;
          btn.textContent = "आगे बढ़ें →";
        }
        showView("viewStudentHub");
        speakText("नमस्ते " + name + ", आइए आज का अभ्यास शुरू करते हैं।");
      },
      () => {
        if (btn) {
          btn.disabled = false;
          btn.textContent = "आगे बढ़ें →";
        }
        showView("viewStudentHub");
      }
    );
  }
  window.handleMainEntry = handleMainEntry;

  function toggleSpeechMic() {
    const statusEl = document.getElementById("micStatusText");
    const btnEl = document.getElementById("btnStartMic");
    const inputEl = document.getElementById("studentPracticeText");

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec || !window.isSecureContext) {
      if (statusEl) statusEl.textContent = "Mic उपलब्ध नहीं — नीचे टाइप करें।";
      if (inputEl) inputEl.focus();
      return;
    }

    if (AppState.isListening && AppState.recognition) {
      AppState.recognition.stop();
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = AppState.lang === "en" ? "en-IN" : "hi-IN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        AppState.isListening = true;
        if (btnEl) btnEl.textContent = "⏹️ रोकें (Stop Mic)";
        if (statusEl) statusEl.textContent = "सुन रहे हैं... बोलिए";
      };

      rec.onresult = (event) => {
        const transcript =
          event.results &&
          event.results[0] &&
          event.results[0][0] &&
          event.results[0][0].transcript
            ? event.results[0][0].transcript
            : "";
        if (transcript && inputEl) {
          inputEl.value = inputEl.value ? inputEl.value + " " + transcript : transcript;
        }
        if (statusEl) statusEl.textContent = "आवाज़ दर्ज हो गई ✓";
      };

      rec.onerror = (ev) => {
        AppState.isListening = false;
        if (btnEl) btnEl.textContent = "🎙️ बोलना शुरू करें (Start Mic)";
        if (statusEl) {
          statusEl.textContent =
            ev && ev.error === "not-allowed"
              ? "Mic अनुमति नहीं मिली — नीचे टाइप करें।"
              : "Mic में दिक्कत — नीचे टाइप करें।";
        }
        if (inputEl) inputEl.focus();
      };

      rec.onend = () => {
        AppState.isListening = false;
        if (btnEl) btnEl.textContent = "🎙️ बोलना शुरू करें (Start Mic)";
      };

      AppState.recognition = rec;
      rec.start();
    } catch (_) {
      if (statusEl) statusEl.textContent = "Mic शुरू नहीं हो सका — नीचे टाइप करें।";
      if (inputEl) inputEl.focus();
    }
  }
  window.toggleSpeechMic = toggleSpeechMic;

  function submitPracticeResponse() {
    const textEl = document.getElementById("studentPracticeText");
    const boxEl = document.getElementById("practiceFeedbackBox");
    const btn = document.getElementById("btnSavePractice");
    const responseText = (textEl && textEl.value.trim()) || "";

    if (!responseText) {
      alert("कृपया बोलें या अपना जवाब लिखें।");
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = "सेव हो रहा है...";
    }

    const payload = {
      student: AppState.student || { name: "Learner", mobile: "" },
      responseText,
      lang: AppState.lang,
      timestamp: new Date().toISOString()
    };

    callBackendEndpoint(
      "saveStudentPractice",
      payload,
      () => {
        if (btn) {
          btn.disabled = false;
          btn.textContent = "✅ अभ्यास सेव करें";
        }
        if (boxEl) {
          boxEl.classList.remove("hidden");
          boxEl.innerHTML =
            "<b>अच्छा प्रयास!</b> आपका जवाब सेव हो गया है। कल भी 10 मिनट ऐसे ही छोटे वाक्यों का अभ्यास जारी रखें।";
        }
      },
      () => {
        if (btn) {
          btn.disabled = false;
          btn.textContent = "✅ अभ्यास सेव करें";
        }
        if (boxEl) {
          boxEl.classList.remove("hidden");
          boxEl.innerHTML =
            "<b>अभ्यास दर्ज किया गया।</b> छोटे वाक्यों में बोलना जारी रखें और रोज़ का लक्ष्य पूरा करें।";
        }
      }
    );
  }
  window.submitPracticeResponse = submitPracticeResponse;
})();
