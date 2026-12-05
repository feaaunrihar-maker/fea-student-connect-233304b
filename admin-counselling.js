(function () {
  const esc = window.escapeHtml || ((v) => String(v || ""));
  const callApi = window.callBackendEndpoint;
  const showView = window.showView;
  const speakText = window.speakText || (() => {});

  const PERSONAL_PROFILES = {
    "Shyness & Fear of Mistakes": {
      q3Title: "{name}, बोलते समय सबसे ज़्यादा किस बात का डर लगता है?",
      q3Sub: "गलती होना सीखने का सामान्य हिस्सा है। नीचे से चुनें या अपनी बात लिखें।",
      detailLabel: "किस स्थिति में ज़्यादा झिझक होती है?",
      placeholder: "जैसे: सामने बोलने में, या गलत शब्द निकलने के डर से...",
      chips: [
        { label: "🤐 सामने बोलने में डर", val: "सामने बोलने में झिझक होती है" },
        { label: "🔤 गलत शब्द निकलने का डर", val: "गलत इंग्लिश बोलने का डर लगता है" },
        { label: "👥 सबके बीच अटकन", val: "ग्रुप या क्लास में बोलते समय अटकता हूँ" }
      ],
      q4Title: "{name}, अब थोड़ा हल्का महसूस हो रहा है?",
      q4Sub: "बड़ा बदलाव एक साथ नहीं, छोटे कदम से आता है।",
      nextStepLabel: "आज की एक छोटी शुरुआत",
      nextChips: [
        { label: "🗣️ आईने या साथी के आगे 2 लाइन बोलना", val: "आज 2 छोटे वाक्य बोलकर अभ्यास करना" },
        { label: "👂 पहले ध्यान से सुनना और समझना", val: "आज ध्यान से सुनकर 1 लाइन बोलना" },
        { label: "🤝 टीचर से अपनी झिझक साझा करना", val: "अपनी झिझक के बारे में खुलकर बात करना" }
      ]
    },
    "Attendance / Timing Issue": {
      q3Title: "{name}, क्लास या आने-जाने के समय में क्या अड़चन आती है?",
      q3Sub: "हम ऐसा रास्ता देखते हैं जो आपके रोज़ के समय के साथ तालमेल बिठा सके।",
      detailLabel: "समय या आने-जाने की मुख्य वजह",
      placeholder: "जैसे: घर के काम, कॉलेज/सफ़र का समय, या सुबह/शाम का स्लॉट...",
      chips: [
        { label: "🚌 आने-जाने में समय लगता है", val: "आने-जाने में समय लग जाता है" },
        { label: "🏡 घर के काम या ज़िम्मेदारी", val: "घर के काम या परिवार की ज़िम्मेदारी रहती है" },
        { label: "⏰ क्लास टाइमिंग से तालमेल नहीं", val: "वर्तमान क्लास समय थोड़ा मुश्किल पड़ता है" }
      ],
      q4Title: "{name}, अब समय को लेकर चीज़ें कुछ साफ़ हुईं?",
      q4Sub: "नियमितता का मतलब बिना रुके दौड़ना नहीं, अपनी लय बनाए रखना है।",
      nextStepLabel: "आज समय संभालने का 1 आसान कदम",
      nextChips: [
        { label: "📲 देरी या छुट्टी से पहले सूचना देना", val: "देरी या छुट्टी होने पर पहले ही बता देना" },
        { label: "🕒 अपना सबसे पक्का 15 मिनट तय करना", val: "रोज़ का अपना 15 मिनट का समय पक्का करना" },
        { label: "💬 बैच टाइमिंग पर मार्गदर्शन लेना", val: "अपने समय के अनुसार सही स्लॉट तय करना" }
      ]
    },
    "No Practice Partner at Home": {
      q3Title: "{name}, घर पर अभ्यास के लिए कैसी स्थिति रहती है?",
      q3Sub: "अगर घर में माहौल नहीं भी है, तब भी अकेले अभ्यास के आसान तरीके हैं।",
      detailLabel: "घर के माहौल के बारे में बताएं",
      placeholder: "जैसे: कोई इंग्लिश नहीं बोलता, शोर रहता है, या फ़ोन का समय सीमित है...",
      chips: [
        { label: "🏠 घर में इंग्लिश बोलने वाला कोई नहीं", val: "घर में इंग्लिश में बात करने वाला कोई नहीं है" },
        { label: "📢 घर में शोर या व्यस्तता रहती है", val: "घर पर शांत समय मिलना मुश्किल होता है" },
        { label: "📱 अभ्यास का तरीका साफ़ नहीं है", val: "घर पर कैसे प्रैक्टिस करें, यह स्पष्ट नहीं है" }
      ],
      q4Title: "{name}, अब घर पर अभ्यास को लेकर क्या सोचते हैं?",
      q4Sub: "बिना साथी के भी छोटे-छोटे अभ्यास से आदत बन जाती है।",
      nextStepLabel: "घर के लिए आज का 1 सरल कदम",
      nextChips: [
        { label: "📝 दिनभर की 3 बातें मन या कॉपी में लिखना", val: "आज की 3 छोटी बातें लिखकर दोहराना" },
        { label: "🎙️ फ़ोन या आवाज़ से 1 मिनट बोलना", val: "खुद को रिकॉर्ड करके या बोलकर 1 मिनट अभ्यास करना" },
        { label: "👥 क्लास में किसी साथी से जुड़ना", val: "क्लास में एक प्रैक्टिस साथी चुनना" }
      ]
    },
    "No Barrier - Ready to Grow": {
      q3Title: "{name}, आगे बढ़ने के लिए अभी किस चीज़ को और मज़बूत करना चाहते हैं?",
      q3Sub: "जब रुकावट कम हो, तब सही दिशा में आगे बढ़ना सबसे आसान होता है।",
      detailLabel: "अपना अगला फोकस चुनें या लिखें",
      placeholder: "जैसे: आत्मविश्वास से बोलना, इंटरव्यू की तैयारी, या रोज़ की रफ़्तार...",
      chips: [
        { label: "💬 बिना रुके लगातार बोलना", val: "लगातार और आत्मविश्वास के साथ बोलना" },
        { label: "🎯 इंटरव्यू और करियर की तैयारी", val: "इंटरव्यू और काम के लिए खुद को तैयार करना" },
        { label: "⚡ रोज़ की आदत और गति बढ़ाना", val: "रोज़ के अभ्यास की गति और स्पष्टता बढ़ाना" }
      ],
      q4Title: "{name}, अब आगे के कदम को लेकर कैसा लग रहा है?",
      q4Sub: "एक स्पष्ट लक्ष्य के साथ छोटा-सा दैनिक कदम आपकी रफ़्तार बढ़ाएगा।",
      nextStepLabel: "आज आगे बढ़ने का 1 कदम",
      nextChips: [
        { label: "🗣️ आज 2 मिनट लगातार बोलने का अभ्यास", val: "आज किसी एक विषय पर 2 मिनट बोलना" },
        { label: "📚 आज का एक नया टॉपिक पूरा करना", val: "आज का निर्धारित विषय ध्यान से पूरा करना" },
        { label: "🤝 दूसरों की भी मदद और चर्चा करना", val: "साथियों के साथ मिलकर अभ्यास करना" }
      ]
    }
  };

  function getStudentFirstName() {
    const el = document.getElementById("scName");
    const raw = (el && el.value.trim()) || "";
    if (!raw) return "दोस्त";
    return raw.split(/\s+/)[0];
  }

  function getSelectedBarrier() {
    const sel = document.getElementById("scBarrier");
    return (sel && sel.value) || "Shyness & Fear of Mistakes";
  }

  function startScreeningWizard() {
    if (typeof showView === "function") showView("viewScreening");
    goScreeningStep(1);
  }
  window.startScreeningWizard = startScreeningWizard;

  function goScreeningStep(stepNum) {
    const s1 = document.getElementById("scrStep1");
    const s2 = document.getElementById("scrStep2");
    const lbl = document.getElementById("scrStepLabel");
    const cap = document.getElementById("scrStepCaption");
    const fill = document.getElementById("scrProgressFill");
    const titleEl = document.getElementById("scrPersonalizedTitle");

    if (stepNum === 2) {
      const nameEl = document.getElementById("saName");
      const mobEl = document.getElementById("saMobile");
      const name = (nameEl && nameEl.value.trim()) || "";
      const mobile = ((mobEl && mobEl.value) || "").replace(/\D/g, "");
      if (!name) {
        alert("कृपया पहले अपना नाम लिखें।");
        if (nameEl) nameEl.focus();
        return;
      }
      if (mobile.length < 10) {
        alert("कृपया 10 अंकों का मोबाइल नंबर लिखें।");
        if (mobEl) mobEl.focus();
        return;
      }
      const first = name.split(/\s+/)[0];
      if (titleEl) {
        titleEl.textContent = first + ", अब आपकी बोलने की आदत और लक्ष्य समझते हैं";
      }
    }

    if (s1) s1.classList.toggle("hidden", stepNum !== 1);
    if (s2) s2.classList.toggle("hidden", stepNum !== 2);
    if (lbl) lbl.textContent = "Step " + stepNum + " of 2";
    if (cap) cap.textContent = stepNum === 1 ? "आपका परिचय" : "बोलने की आदत व लक्ष्य";
    if (fill) fill.style.width = stepNum === 1 ? "50%" : "100%";
  }
  window.goScreeningStep = goScreeningStep;

  function startCounsellingWizard() {
    if (typeof showView === "function") showView("viewCounselling");
    goCounsellingStep(1);
  }
  window.startCounsellingWizard = startCounsellingWizard;

  function selectBarrierChoice(btnEl) {
    if (!btnEl) return;
    const val = btnEl.getAttribute("data-val") || "";
    const sel = document.getElementById("scBarrier");
    if (sel) sel.value = val;

    const stack = document.getElementById("couBarrierChoices");
    if (stack) {
      stack.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("selected"));
    }
    btnEl.classList.add("selected");
  }
  window.selectBarrierChoice = selectBarrierChoice;

  function applyPersonalizedCounsellingPrompts(stepNum) {
    const first = getStudentFirstName();
    const barrier = getSelectedBarrier();
    const prof = PERSONAL_PROFILES[barrier] || PERSONAL_PROFILES["Shyness & Fear of Mistakes"];

    const q2Title = document.getElementById("couQ2Title");
    if (q2Title) {
      q2Title.textContent = first + ", अभी सबसे ज़्यादा किस चीज़ में अटकन महसूस होती है?";
    }

    if (stepNum === 3) {
      const q3Title = document.getElementById("couQ3Title");
      const q3Sub = document.getElementById("couQ3Sub");
      const detailLbl = document.getElementById("couDetailLabel");
      const detailInp = document.getElementById("scDetailNote");
      const chipWrap = document.getElementById("couDetailChips");

      if (q3Title) q3Title.textContent = prof.q3Title.replace("{name}", first);
      if (q3Sub) q3Sub.textContent = prof.q3Sub;
      if (detailLbl) detailLbl.textContent = prof.detailLabel;
      if (detailInp) detailInp.placeholder = prof.placeholder;

      if (chipWrap) {
        chipWrap.innerHTML = prof.chips
          .map(
            (c) =>
              '<button type="button" class="chip" onclick="pickChip(this, \'scDetailNote\', \'' +
              esc(c.val).replace(/'/g, "\\'") +
              "')\">" +
              esc(c.label) +
              "</button>"
          )
          .join("");
      }
    }

    if (stepNum === 4) {
      const q4Title = document.getElementById("couQ4Title");
      const q4Sub = document.getElementById("couQ4Sub");
      const stepLbl = document.getElementById("couStepLabelInput");
      const stepChipsWrap = document.getElementById("stepChips");

      if (q4Title) q4Title.textContent = prof.q4Title.replace("{name}", first);
      if (q4Sub) q4Sub.textContent = prof.q4Sub;
      if (stepLbl) stepLbl.textContent = prof.nextStepLabel + " *";

      if (stepChipsWrap) {
        stepChipsWrap.innerHTML = prof.nextChips
          .map(
            (c) =>
              '<button type="button" class="chip" onclick="pickChip(this, \'scNextStep\', \'' +
              esc(c.val).replace(/'/g, "\\'") +
              "')\">" +
              esc(c.label) +
              "</button>"
          )
          .join("");
      }
    }
  }

  function goCounsellingStep(stepNum) {
    if (stepNum > 1) {
      const nameEl = document.getElementById("scName");
      const idEl = document.getElementById("scIdentifier");
      const name = (nameEl && nameEl.value.trim()) || "";
      const ident = (idEl && idEl.value.trim()) || "";
      if (!name && !ident) {
        alert("कृपया पहले अपना नाम लिखें।");
        if (nameEl) nameEl.focus();
        return;
      }
    }

    [1, 2, 3, 4].forEach((n) => {
      const el = document.getElementById("couStep" + n);
      if (el) el.classList.toggle("hidden", n !== stepNum);
    });

    applyPersonalizedCounsellingPrompts(stepNum);

    const lbl = document.getElementById("couStepLabel");
    const cap = document.getElementById("couStepCaption");
    const fill = document.getElementById("couProgressFill");

    const captions = {
      1: "परिचय",
      2: "अटकन की पहचान",
      3: "आपकी बात व विषय",
      4: "नया भरोसा व आज का कदम"
    };

    if (lbl) lbl.textContent = "Step " + stepNum + " of 4";
    if (cap) cap.textContent = captions[stepNum] || "";
    if (fill) fill.style.width = stepNum * 25 + "%";
  }
  window.goCounsellingStep = goCounsellingStep;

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
        badge: "शुरुआती आधार (Foundation)",
        badgeClass: "badge-warn",
        step1: "पहले छोटे वाक्य (2–3 शब्द) बोलने और सुनने की आदत बनाएं — बिना व्याकरण या गलती के डर के।",
        why1: "जब तक बोलने की झिझक कम नहीं होगी और रोज़ की आदत नहीं बनेगी, तब तक लंबे वाक्य या इंटरव्यू की तैयारी में अटकन आएगी।",
        step2: "रोज़ 10–15 मिनट अपनी दिनचर्या और परिचय के छोटे वाक्य बोलकर अभ्यास करें।",
        step3:
          g.indexOf("interview") !== -1
            ? "आत्मविश्वास आने के बाद Self-Introduction और आसान Interview प्रश्नों का अभ्यास करें।"
            : "नियमित बातचीत और स्पष्ट उच्चारण (Clarity) के साथ आगे बढ़ें।"
      };
    }

    return {
      badge: "आगे बढ़ने के लिए तैयार",
      badgeClass: "badge-ok",
      step1: "पहले रोज़ाना 15 मिनट लगातार बोलने और सही वाक्य संरचना पर ध्यान दें।",
      why1: "बेसिक समझ होने के बाद नियमित बोलने का अभ्यास ही असली आत्मविश्वास और गति लाता है।",
      step2: "हर दिन एक नया विषय या स्थिति चुनकर 1–2 मिनट लगातार बोलने का प्रयास करें।",
      step3:
        g.indexOf("interview") !== -1
          ? "आसान जवाबों और स्पष्टता के साथ इंटरव्यू की तैयारी को आगे बढ़ाएँ।"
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

    if (!name || mobile.length < 10) {
      goScreeningStep(1);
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
      btn.textContent = "रोडमैप तैयार हो रहा है...";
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
      source: "front_dedicated_wizard",
      timestamp: new Date().toISOString()
    };

    const renderResult = (refId) => {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "मेरा रोडमैप दिखाएँ →";
      }
      if (!resBox) return;
      const first = name.split(/\s+/)[0];
      resBox.classList.remove("hidden");
      resBox.innerHTML =
        '<div class="roadmap-box">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">' +
        "<strong>" + esc(first) + ", आपका शुरुआती रास्ता तैयार है</strong>" +
        '<span class="badge ' + esc(roadmap.badgeClass) + '">' + esc(roadmap.badge) + "</span>" +
        "</div>" +
        '<div style="font-size:0.8rem; color:#475569; margin-top:4px;">कोड: <b>' + esc(refId) + "</b></div>" +
        '<h4 style="margin:10px 0 4px;">पहले यह सीखें (Pehle Ye Seekhein):</h4>' +
        '<div class="step-item"><b>पहला कदम (सबसे पहले):</b> ' + esc(roadmap.step1) +
        '<div style="font-size:0.8rem; color:#475569; margin-top:3px;"><i>क्यों ज़रूरी है:</i> ' + esc(roadmap.why1) + "</div></div>" +
        '<div class="step-item"><b>दूसरा कदम:</b> ' + esc(roadmap.step2) + "</div>" +
        '<div class="step-item"><b>तीसरा कदम:</b> ' + esc(roadmap.step3) + "</div>" +
        "</div>";
      speakText(first + ", सबसे पहले यह सीखें: " + roadmap.step1);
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
    const detailEl = document.getElementById("scDetailNote");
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
    const detailNote = (detailEl && detailEl.value.trim()) || "";

    const checkedTopics = Array.from(
      document.querySelectorAll("#scTopicsGrid input[type='checkbox']:checked")
    ).map((cb) => cb.value);
    const customTopic = (customTopicEl && customTopicEl.value.trim()) || "";
    if (customTopic) checkedTopics.push(customTopic);

    const afterMindset = (afterEl && afterEl.value.trim()) || "";
    const confidenceRating = (confEl && confEl.value) || "Medium Hesitation";
    const readinessOutcome = (readyEl && readyEl.value) || "Counselling Completed - Ready";
    const dailyTime = (timeEl && timeEl.value) || "10-15 mins daily";
    const actionStep = (stepEl && stepEl.value.trim()) || "";

    if (!name && !identifier) {
      goCounsellingStep(1);
      return;
    }
    if (!actionStep) {
      alert("कृपया आज का एक आसान कदम चुनें या लिखें।");
      if (stepEl) stepEl.focus();
      return;
    }

    const first = (name || identifier).split(/\s+/)[0];
    const topicsText = checkedTopics.length ? checkedTopics.join(", ") : "बातचीत व मार्गदर्शन";
    const guidance =
      first +
      ", आज बस '" +
      actionStep +
      "' (" +
      dailyTime +
      ") से शुरुआत करें। छोटे-छोटे कदम आगे ले जाते हैं।";

    if (btn) {
      btn.disabled = true;
      btn.textContent = "सेव हो रहा है...";
    }

    const payload = {
      name: name || identifier,
      studentId: identifier,
      mobile: /^\d{1
