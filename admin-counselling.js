(function () {
  const esc = window.escapeHtml || ((v) => String(v || ""));
  const callApi = window.callBackendEndpoint;
  const showView = window.showView;
  const speakText = window.speakText || (() => {});

  function pickChip(chipEl, targetInputId, valueText) {
    const input = document.getElementById(targetInputId);
    if (input) {
      input.value = valueText;
      input.focus();
    }
    const wrap = chipEl && chipEl.parentElement;
    if (wrap) {
      wrap.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    }
    if (chipEl) chipEl.classList.add("active");
  }
  window.pickChip = pickChip;

  function buildRoadmap(comfort, goal) {
    const c = String(comfort || "").toLowerCase();
    const g = String(goal || "").toLowerCase();

    if (c.indexOf("beginner") !== -1 || c.indexOf("झिझक") !== -1) {
      return {
        badge: "Foundation First",
        badgeClass: "badge-warn",
        step1: "पहले छोटे वाक्य (2–3 शब्द) बोलने और सुनने की आदत बनाएं — बिना व्याकरण या गलती के डर के।",
        why1: "जब तक बोलने की झिझक कम नहीं होगी और रोज़ की आदत नहीं बनेगी, तब तक लंबे वाक्य या इंटरव्यू की तैयारी में अटकन आएगी।",
        step2: "रोज़ 10–15 मिनट अपनी दिनचर्या और परिचय के छोटे वाक्य बोलकर अभ्यास करें।",
        step3: g.indexOf("interview") !== -1
          ? "आत्मविश्वास आने के बाद Self-Introduction और आसान Interview प्रश्नों का अभ्यास करें।"
          : "नियमित बातचीत और स्पष्ट उच्चारण (Clarity) के साथ आगे बढ़ें।"
      };
    }

    return {
      badge: "Ready for Admission",
      badgeClass: "badge-ok",
      step1: "पहले रोज़ाना 15 मिनट लगातार बोलने (Speaking Fluency) और सही वाक्य संरचना पर ध्यान दें।",
      why1: "बेसिक समझ होने के बाद नियमित बोलने का अभ्यास ही असली आत्मविश्वास और गति लाता है।",
      step2: "हर दिन एक नया विषय या स्थिति चुनकर 1–2 मिनट लगातार बोलने का प्रयास करें।",
      step3: g.indexOf("interview") !== -1
        ? "Mock Answers और स्पष्टता के साथ Interview Readiness पूरी करें।"
        : "आत्मविश्वास के साथ रोज़मर्रा और समूह बातचीत में भाग लें।"
    };
  }

  function submitStandaloneAdmission() {
    const nameEl = document.getElementById("saName");
    const mobileEl = document.getElementById("saMobile");
    const eduEl = document.getElementById("saEducation");
    const slotEl = document.getElementById("saSlot");
    const comfortEl = document.getElementById("saComfort");
    const goalEl = document.getElementById("saGoal");
    const btn = document.getElementById("saSubmitBtn");
    const resBox = document.getElementById("saResultBox");

    const name = (nameEl && nameEl.value.trim()) || "";
    const mobile = ((mobileEl && mobileEl.value) || "").replace(/\D/g, "");
    const education = (eduEl && eduEl.value) || "";
    const preferredSlot = (slotEl && slotEl.value) || "";
    const englishComfort = (comfortEl && comfortEl.value) || "";
    const goal = (goalEl && goalEl.value) || "";

    if (!name) {
      alert("कृपया अपना पूरा नाम लिखें।");
      if (nameEl) nameEl.focus();
      return;
    }
    if (mobile.length < 10) {
      alert("कृपया सही 10 अंकों का मोबाइल नंबर लिखें।");
      if (mobileEl) mobileEl.focus();
      return;
    }

    const roadmap = buildRoadmap(englishComfort, goal);
    const fallbackRef =
      "ADM-" +
      new Date().toISOString().slice(0, 10).replace(/-/g, "") +
      "-" +
      String(Math.floor(1000 + Math.random() * 9000));

    if (btn) {
      btn.disabled = true;
      btn.textContent = "सेव हो रहा है...";
    }

    const payload = {
      name,
      mobile,
      education,
      preferredSlot,
      englishComfort,
      goal,
      readinessStatus: roadmap.badge,
      learningPathSummary: roadmap.step1 + " | " + roadmap.step2 + " | " + roadmap.step3,
      source: "front_dedicated",
      timestamp: new Date().toISOString()
    };

    const renderResult = (refId) => {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "स्क्रीनिंग सबमिट करें →";
      }
      if (!resBox) return;
      resBox.classList.remove("hidden");
      resBox.innerHTML =
        '<div class="roadmap-box">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
        '<strong>✅ स्क्रीनिंग दर्ज हो गई</strong>' +
        '<span class="badge ' + esc(roadmap.badgeClass) + '">' + esc(roadmap.badge) + "</span>" +
        "</div>" +
        '<div style="font-size:0.82rem; color:#334155; margin-top:4px;">Reference ID: <b>' + esc(refId) + "</b></div>" +
        '<h4 style="margin:10px 0 4px;">Pehle Ye Seekhein (आपका सीखने का क्रम):</h4>' +
        '<div class="step-item"><b>Step 1 (सबसे पहले यह सीखें):</b> ' + esc(roadmap.step1) +
        '<div style="font-size:0.8rem; color:#475569; margin-top:3px;"><i>क्यों ज़रूरी है:</i> ' + esc(roadmap.why1) + "</div></div>" +
        '<div class="step-item"><b>Step 2 (अगला चरण):</b> ' + esc(roadmap.step2) + "</div>" +
        '<div class="step-item"><b>Step 3 (लक्ष्य):</b> ' + esc(roadmap.step3) + "</div>" +
        "</div>";
      speakText("स्क्रीनिंग पूरी हुई। सबसे पहले यह सीखें: " + roadmap.step1);
    };

    if (typeof callApi === "function") {
      callApi(
        "saveAdmissionScreening",
        payload,
        (res) => renderResult((res && res.referenceId) || fallbackRef),
        () => renderResult(fallbackRef)
      );
    } else {
      renderResult(fallbackRef);
    }
  }
  window.submitStandaloneAdmission = submitStandaloneAdmission;

  function submitStandaloneCounselling() {
    const nameEl = document.getElementById("scName");
    const idEl = document.getElementById("scIdentifier");
    const barrierEl = document.getElementById("scBarrier");
    const customTopicEl = document.getElementById("scCustomTopic");
    const afterEl = document.getElementById("scAfterMindset");
    const confEl = document.getElementById("scConfidence");
    const readyEl = document.getElementById("scReadiness");
    const timeEl = document.getElementById("scDailyTime");
    const stepEl = document.getElementById("scNextStep");
    const btn = document.getElementById("scSubmitBtn");
    const resBox = document.getElementById("scResultBox");

    const name = (nameEl && nameEl.value.trim()) || "";
    const identifier = (idEl && idEl.value.trim()) || "";
    const beforeMindset = (barrierEl && barrierEl.value) || "";
    const checkedTopics = Array.from(
      document.querySelectorAll("#scTopicsGrid input[type='checkbox']:checked")
    ).map((cb) => cb.value);
    const customTopic = (customTopicEl && customTopicEl.value.trim()) || "";
    if (customTopic) checkedTopics.push(customTopic);

    const afterMindset = (afterEl && afterEl.value.trim()) || "";
    const confidenceRating = (confEl && confEl.value) || "";
    const readinessOutcome = (readyEl && readyEl.value) || "";
    const dailyTime = (timeEl && timeEl.value) || "";
    const actionStep = (stepEl && stepEl.value.trim()) || "";

    if (!name && !identifier) {
      alert("कृपया अपना नाम या Student ID / मोबाइल नंबर लिखें।");
      if (nameEl) nameEl.focus();
      return;
    }
    if (!actionStep) {
      alert("कृपया आज का 1 तुरंत अगला कदम चुनें या लिखें।");
      if (stepEl) stepEl.focus();
      return;
    }

    const topicsText = checkedTopics.length ? checkedTopics.join(", ") : "General Mindset";
    const guidance =
      "सबसे पहले '" +
      actionStep +
      "' (" +
      dailyTime +
      ") से शुरुआत करें; इसके बाद धीरे-धीरे रोज़ बोलने का अभ्यास बढ़ाएँ।";

    if (btn) {
      btn.disabled = true;
      btn.textContent = "सेव हो रहा है...";
    }

    const payload = {
      name: name || identifier,
      studentId: identifier,
      mobile: /^\d{10}$/.test(identifier) ? identifier : "",
      barrier: beforeMindset,
      beforeMindset,
      afterMindset: afterMindset || "Positive & Ready to Try",
      counsellingTopics: topicsText,
      confidenceRating,
      readinessOutcome,
      dailyTime,
      actionStep,
      guidanceSummary: guidance,
      source: "front_dedicated",
      timestamp: new Date().toISOString()
    };

    const doneView = (summaryMsg) => {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "💾 Counselling चेक-इन सेव करें →";
      }
      if (!resBox) return;
      resBox.classList.remove("hidden");
      resBox.innerHTML =
        '<div class="roadmap-box">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
        "<strong>✅ Counselling सेव हो गई</strong>" +
        '<span class="badge badge-ok">' + esc(readinessOutcome) + "</span>" +
        "</div>" +
        '<div style="font-size:0.86rem; margin-top:8px;"><b>Before → After:</b> ' +
        esc(beforeMindset) + " → " + esc(afterMindset || "Positive & Ready to Try") + "</div>" +
        '<div style="font-size:0.86rem; margin-top:4px;"><b>Topics:</b> ' + esc(topicsText) + "</div>" +
        '<div class="step-item"><b>Pehle Ye Seekhein:</b> ' + esc(summaryMsg) + "</div>" +
        '<button class="btn btn-outline" style="margin-top:10px;" onclick="showView(\'viewHome\')">← Home पर जाएँ</button>' +
        "</div>";
      speakText(summaryMsg);
    };

    if (typeof callApi === "function") {
      callApi(
        "saveDedicatedCounselling",
        payload,
        (res) => doneView((res && res.guidanceSummary) || guidance),
        () => doneView(guidance)
      );
    } else {
      doneView(guidance);
    }
  }
  window.submitStandaloneCounselling = submitStandaloneCounselling;

  function openAdminGate() {
    if (typeof showView === "function") showView("viewAdmin");
    loadRecentScreeningAndCounselling();
  }
  window.openAdminGate = openAdminGate;

  function switchAdminTab(tabName, btnEl) {
    const recTab = document.getElementById("adminTabRecords");
    const healthTab = document.getElementById("adminTabHealth");
    if (recTab) recTab.classList.toggle("hidden", tabName !== "records");
    if (healthTab) healthTab.classList.toggle("hidden", tabName !== "health");

    const parent = btnEl && btnEl.parentElement;
    if (parent) {
      parent.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    }
    if (btnEl) btnEl.classList.add("active");

    if (tabName === "health") {
      runAdminSystemCheck();
    } else {
      loadRecentScreeningAndCounselling();
    }
  }
  window.switchAdminTab = switchAdminTab;

  function loadRecentScreeningAndCounselling() {
    const btn = document.getElementById("btnRefreshScreeningCounselling");
    const scrBox = document.getElementById("adminScreeningTableBox");
    const couBox = document.getElementById("adminCounsellingTableBox");
    const countersEl = document.getElementById("adminAlertCounters");
    const topicsEl = document.getElementById("adminAlertTopics");

    if (btn) btn.disabled = true;
    if (scrBox) scrBox.innerHTML = "<div style='padding:10px;'>Loading...</div>";
    if (couBox) couBox.innerHTML = "<div style='padding:10px;'>Loading...</div>";

    const renderData = (data) => {
      if (btn) btn.disabled = false;
      const d = data || {};
      const screening = Array.isArray(d.screening) ? d.screening : [];
      const counselling = Array.isArray(d.counselling) ? d.counselling : [];
      const alert = d.alertSummary || {};

      const totalScr = alert.totalScreening != null ? alert.totalScreening : screening.length;
      const readyScr = alert.readyForAdmissionCount != null ? alert.readyForAdmissionCount : 0;
      const totalCou = alert.totalCounselling != null ? alert.totalCounselling : counselling.length;
      const readyCou = alert.counsellingMadeReadyCount != null ? alert.counsellingMadeReadyCount : 0;

      const topTopicsList = Array.isArray(alert.topTopics) ? alert.topTopics : [];
      const topicsSummary = topTopicsList.length
        ? "Top Topics: " +
          topTopicsList
            .map((t) => (typeof t === "string" ? t : (t.topic || t.name || "") + " (" + (t.count || 1) + ")"))
            .join(", ")
        : "Top Topics: अभी डेटा उपलब्ध नहीं";

      const alertText =
        alert.alertText ||
        "FEA Batch 233304B Alert: Screening=" +
          totalScr +
          " (Ready=" +
          readyScr +
          "), Counselling=" +
          totalCou +
          " (Ready=" +
          readyCou +
          "). " +
          topicsSummary;

      if (window.AppState) window.AppState.latestAlertText = alertText;

      if (countersEl) {
        countersEl.innerHTML =
          '<span class="stat-pill">📋 Screening: ' + esc(totalScr) + "</span>" +
          '<span class="stat-pill">✅ Ready: ' + esc(readyScr) + "</span>" +
          '<span class="stat-pill">🤝 Counselling: ' + esc(totalCou) + "</span>" +
          '<span class="stat-pill">🌱 Made Ready: ' + esc(readyCou) + "</span>";
      }
      if (topicsEl) topicsEl.textContent = topicsSummary;

      if (scrBox) {
        if (!screening.length) {
          scrBox.innerHTML = "<div style='padding:10px;'>No screening records found.</div>";
        } else {
          const rows = screening
            .map((r) => {
              const step1 =
                r.step1 ||
                String(r.learningPathSummary || r.englishComfort || "").split("|")[0].trim();
              return (
                "<tr>" +
                "<td>" + esc(r.timestamp || "") + "</td>" +
                "<td>" + esc(r.name || "") + "</td>" +
                "<td>" + esc(r.mobile || "") + "</td>" +
                "<td>" + esc(r.readinessStatus || "—") + "</td>" +
                "<td>" + esc(step1) + "</td>" +
                "<td>" + esc(r.goal || "") + "</td>" +
                "<td>" + esc(r.referenceId || "") + "</td>" +
                "</tr>"
              );
            })
            .join("");
          scrBox.innerHTML =
            "<table><thead><tr><th>Time</th><th>Name</th><th>Mobile</th><th>Readiness</th><th>Step 1 (Learn First)</th><th>Goal</th><th>Ref ID</th></tr></thead><tbody>" +
            rows +
            "</tbody></table>";
        }
      }

      if (couBox) {
        if (!counselling.length) {
          couBox.innerHTML = "<div style='padding:10px;'>No counselling records found.</div>";
        } else {
          const rows = counselling
            .map((c) => {
              const beforeTxt = c.beforeMindset || c.barrier || "—";
              const afterTxt = c.afterMindset || "—";
              return (
                "<tr>" +
                "<td>" + esc(c.timestamp || "") + "</td>" +
                "<td>" + esc(c.name || c.studentId || c.mobile || "") + "</td>" +
                "<td>" + esc(beforeTxt + " → " + afterTxt) + "</td>" +
                "<td>" + esc(c.counsellingTopics || "") + "</td>" +
                "<td>" + esc(c.readinessOutcome || "") + "</td>" +
                "<td>" + esc(c.dailyTime || "") + "</td>" +
                "<td>" + esc(c.actionStep || "") + "</td>" +
                "</tr>"
              );
            })
            .join("");
          couBox.innerHTML =
            "<table><thead><tr><th>Time</th><th>Name/ID</th><th>Before → After</th><th>Topics</th><th>Outcome</th><th>Daily Time</th><th>Next Step</th></tr></thead><tbody>" +
            rows +
            "</tbody></table>";
        }
      }
    };

    if (typeof callApi === "function") {
      callApi(
        "getRecentScreeningAndCounselling",
        { limit: 20 },
        renderData,
        () => renderData({ screening: [], counselling: [] })
      );
    } else {
      renderData({ screening: [], counselling: [] });
    }
  }
  window.loadRecentScreeningAndCounselling = loadRecentScreeningAndCounselling;

  function copyAlertSummary() {
    const text = (window.AppState && window.AppState.latestAlertText) || "";
    const btn = document.getElementById("btnCopyAlertSummary");
    if (!text) return;

    const markCopied = () => {
      if (!btn) return;
      const old = btn.textContent;
      btn.textContent = "✅ Copied!";
      setTimeout(() => {
        btn.textContent = old || "📋 Copy Summary";
      }, 2000);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(() => fallbackCopy(text, markCopied));
    } else {
      fallbackCopy(text, markCopied);
    }
  }
  window.copyAlertSummary = copyAlertSummary;

  function fallbackCopy(text, cb) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      if (cb) cb();
    } catch (_) {}
  }

  function runAdminSystemCheck() {
    const btn = document.getElementById("btnRunSystemCheck");
    const box = document.getElementById("systemCheckResults");
    if (btn) btn.disabled = true;
    if (box) box.innerHTML = "Checking system components...";

    const localChecks = [
      {
        label: "Frontend GitHub Pages & Responsive UI",
        state: "OK",
        detail: "index.html, app-core.js और admin-counselling.js लोड हो चुके हैं।"
      },
      {
        label: "Microphone / Speech API",
        state:
          window.SpeechRecognition || window.webkitSpeechRecognition ? "OK" : "WARN",
        detail:
          window.SpeechRecognition || window.webkitSpeechRecognition
            ? "इस ब्राउज़र में SpeechRecognition उपलब्ध है (टाइप फ़ॉलबैक भी चालू है)।"
            : "इस ब्राउज़र में SpeechRecognition उपलब्ध नहीं — टाइप फ़ॉलबैक सक्रिय है।"
      }
    ];

    const renderChecks = (backendRes) => {
      if (btn) btn.disabled = false;
      const remoteChecks =
        backendRes && Array.isArray(backendRes.checks) ? backendRes.checks : [];
      const all = localChecks.concat(remoteChecks);

      if (!box) return;
      box.innerHTML = all
        .map((item) => {
          const isOk = String(item.state || "").toUpperCase() === "OK";
          return (
            '<div class="step-item" style="border-left-color:' +
            (isOk ? "#15803d" : "#b45309") +
            ';">' +
            '<div style="display:flex; justify-content:space-between; align-items:center;">' +
            "<b>" + esc(item.label || "Check") + "</b>" +
            '<span class="badge ' + (isOk ? "badge-ok" : "badge-warn") + '">' +
            esc(item.state || "WARN") +
            "</span>" +
            "</div>" +
            '<div style="font-size:0.82rem; color:#475569; margin-top:4px;">' +
            esc(item.detail || "") +
            "</div>" +
            "</div>"
          );
        })
        .join("");
    };

    if (typeof callApi === "function") {
      callApi(
        "runFullSystemCheck",
        {},
        renderChecks,
        () =>
          renderChecks({
            checks: [
              {
                label: "Apps Script Backend Connection",
                state: "WARN",
                detail:
                  "बैकएंड से तुरंत उत्तर नहीं मिला — कृपया /exec deployment में 'Who has access: Anyone' और doPost राउटिंग जांचें।"
              }
            ]
          })
      );
    } else {
      renderChecks(null);
    }
  }
  window.runAdminSystemCheck = runAdminSystemCheck;
})();
