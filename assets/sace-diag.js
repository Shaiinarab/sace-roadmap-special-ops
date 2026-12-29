// @ts-check
/* Shared SACE diagnostic engine.
 * This is a short orientation self-check, not a standardized assessment.
 * Text is rendered with textContent/createElement; external links must be HTTPS.
 */
(function () {
  const cfg = window.SACE_DIAG;
  const root = document.getElementById("sace-diag");
  if (!cfg || !root || !Array.isArray(cfg.stages) || cfg.stages.length === 0) return;

  const config = cfg;
  const container = root;

  /** @type {Record<string, number>} */
  const answers = {};
  /** @type {Array<{stageIndex: number, question: SaceQuestion}>} */
  const items = [];
  config.stages.forEach(function (stage, stageIndex) {
    stage.qs.forEach(function (question) {
      items.push({ stageIndex: stageIndex, question: question });
    });
  });

  let index = 0;
  let finished = false;

  /** @param {number | string} value */
  function fa(value) {
    return String(value).replace(/\d/g, function (digit) {
      return "۰۱۲۳۴۵۶۷۸۹"[Number(digit)];
    });
  }

  /**
   * @param {keyof HTMLElementTagNameMap} tag
   * @param {string} className
   * @param {string} value
   */
  function textElement(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    return element;
  }

  /**
   * @param {string} label
   * @param {string} className
   * @param {() => void} onClick
   * @param {boolean} [disabled]
   */
  function makeButton(label, className, onClick, disabled) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.disabled = Boolean(disabled);
    button.addEventListener("click", onClick);
    return button;
  }

  /** @param {string} raw @returns {string | null} */
  function safeHref(raw) {
    if (typeof raw !== "string" || raw.trim() === "") return null;
    try {
      const url = new URL(raw, window.location.href);
      const sameOrigin = url.origin === window.location.origin;
      if (url.username || url.password) return null;
      if (url.protocol !== "https:" && !sameOrigin) return null;
      if (url.protocol !== "https:" && url.protocol !== "http:") return null;
      return url.href;
    } catch {
      return null;
    }
  }

  function render() {
    if (finished) {
      renderResult();
      return;
    }

    const item = items[index];
    if (!item) {
      finished = true;
      renderResult();
      return;
    }

    const stage = config.stages[item.stageIndex];
    if (!stage) {
      finished = true;
      renderResult();
      return;
    }
    const question = item.question;
    const key = "q" + index;
    const currentAnswer = answers[key];
    const percent = Math.round((index / items.length) * 100);

    container.replaceChildren();

    const eyebrow = textElement("p", "sace-eyebrow", "SACE SELF-CHECK · " + fa(index + 1) + " / " + fa(items.length));
    const heading = textElement("h2", "", config.title);
    heading.tabIndex = -1;
    const intro = textElement("p", "sace-sub", config.intro);

    const progress = document.createElement("div");
    progress.className = "bar";
    progress.setAttribute("role", "progressbar");
    progress.setAttribute("aria-label", "پیشرفت خودارزیابی");
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", "100");
    progress.setAttribute("aria-valuenow", String(percent));
    const progressFill = document.createElement("i");
    progressFill.style.width = percent + "%";
    progress.append(progressFill);

    const questionCard = document.createElement("div");
    questionCard.className = "sace-q";
    questionCard.append(
      textElement("p", "stage", "STAGE " + stage.num + " · " + stage.title),
      textElement("h3", "", question.q)
    );

    const options = document.createElement("div");
    options.className = "sace-opts";
    options.setAttribute("role", "group");
    options.setAttribute("aria-label", "گزینه‌های پاسخ");

    const next = makeButton(index === items.length - 1 ? "دیدن پیشنهاد شروع" : "سوال بعد", "sace-btn", function () {
      if (answers[key] === undefined) return;
      if (index === items.length - 1) {
        finished = true;
        renderResult();
      } else {
        index += 1;
        render();
      }
    }, currentAnswer === undefined);

    /**
     * @param {number} value
     * @param {HTMLButtonElement} selectedButton
     */
    function selectAnswer(value, selectedButton) {
      answers[key] = value;
      Array.from(options.querySelectorAll("button")).forEach(function (candidate) {
        const selected = candidate === selectedButton;
        candidate.classList.toggle("sel", selected);
        candidate.setAttribute("aria-pressed", String(selected));
      });
      next.disabled = false;
    }

    question.opts.forEach(function (option, optionIndex) {
      const selected = currentAnswer === optionIndex;
      const button = makeButton(option, "sace-opt" + (selected ? " sel" : ""), function () {
        selectAnswer(optionIndex, button);
      });
      button.setAttribute("aria-pressed", String(selected));
      options.append(button);
    });

    const skipSelected = currentAnswer === -1;
    const skip = makeButton("نمی‌دانم — رد شو", "sace-opt" + (skipSelected ? " sel" : ""), function () {
      selectAnswer(-1, skip);
    });
    skip.setAttribute("aria-pressed", String(skipSelected));
    options.append(skip);
    questionCard.append(options);

    const nav = document.createElement("div");
    nav.className = "sace-nav";
    nav.append(next);
    if (index > 0) {
      nav.append(makeButton("سوال قبل", "sace-btn ghost", function () {
        index -= 1;
        render();
      }));
    }
    nav.append(textElement("span", "sace-count",
      "سوال " + fa(index + 1) + " از " + fa(items.length) + "؛ نتیجه فقط نقطه شروع پیشنهادی است، نه سنجش رسمی تسلط."
    ));

    container.append(eyebrow, heading, intro, progress, questionCard, nav);
    heading.focus({ preventScroll: true });
  }

  function renderResult() {
    /** @type {Array<{stage: SaceStage, right: number, total: number, passedAllItems: boolean, firstMiss: string | null}>} */
    const perStage = [];
    let itemOffset = 0;

    config.stages.forEach(function (stage) {
      let right = 0;
      /** @type {string | null} */
      let firstMiss = null;
      stage.qs.forEach(function (question) {
        if (answers["q" + itemOffset] === question.a) {
          right += 1;
        } else if (firstMiss === null) {
          firstMiss = question.concept || question.q;
        }
        itemOffset += 1;
      });
      perStage.push({
        stage: stage,
        right: right,
        total: stage.qs.length,
        passedAllItems: right === stage.qs.length,
        firstMiss: firstMiss
      });
    });

    const firstUnpassed = perStage.findIndex(function (result) {
      return !result.passedAllItems;
    });
    const allCorrect = firstUnpassed === -1;
    const missedStages = perStage.filter(function (result) {
      return !result.passedAllItems;
    });

    let verdict;
    let detail;
    if (allCorrect) {
      verdict = "به همه پرسش‌های این خودارزیابی کوتاه پاسخ درست دادی.";
      detail = "این نتیجه گواهی تسلط یا ارزیابی استاندارد نیست. قدم بعدی، ساخت یک پروژه واقعی و ثبت ارزیابی آن است.";
    } else {
      const suggested = perStage[firstUnpassed];
      verdict = "نقطه شروع پیشنهادی: مرحله " + suggested.stage.num + " — " + suggested.stage.title;
      detail = "این پیشنهاد بر اساس چند پرسش کوتاه است، نه آزمون استاندارد یا تخمین قطعی توانایی. اگر تجربه قبلی داری، می‌توانی با مرور منابع و خروجی واقعی خودت نقطه شروع را بازبینی کنی.";
    }

    container.replaceChildren();
    const eyebrow = textElement("p", "sace-eyebrow", "SACE SELF-CHECK · RESULT");
    const heading = textElement("h2", "", "پیشنهاد نقطه شروع");
    heading.tabIndex = -1;

    const resultCard = document.createElement("div");
    resultCard.className = "sace-result";
    resultCard.append(
      textElement("h3", "verdict", verdict),
      textElement("p", "", detail)
    );

    if (missedStages.length > 0) {
      const first = missedStages[0];
      resultCard.append(textElement("p", "", "موضوع پیشنهادی برای مرور: " + first.stage.title + " — " + (first.firstMiss || "مفاهیم این مرحله")));
    }

    const otherMisses = missedStages.slice(1);
    if (otherMisses.length > 0) {
      resultCard.append(textElement("p", "", "مرحله‌های دیگری که در این خودارزیابی نیاز به مرور داشتند: " +
        otherMisses.map(function (result) { return result.stage.title; }).join("، ")));
    }

    const stageList = document.createElement("ul");
    stageList.className = "sace-stages";
    perStage.forEach(function (result) {
      const row = document.createElement("li");
      const label = textElement("span", "", result.stage.num + " · " + result.stage.title);
      const status = textElement(
        "span",
        result.passedAllItems ? "ok" : "gap",
        (result.passedAllItems ? "✓ پاسخ درست " : "برای مرور ") +
          fa(result.right) + "/" + fa(result.total) +
          (result.passedAllItems ? "" : " — " + (result.firstMiss || "مرور مفاهیم"))
      );
      row.append(label, status);
      stageList.append(row);
    });
    resultCard.append(stageList);

    const links = document.createElement("div");
    links.className = "sace-links";
    (config.nextLinks || []).forEach(function (link) {
      const href = safeHref(link.href);
      if (!href) return;
      const anchor = document.createElement("a");
      anchor.className = "sace-link";
      anchor.href = href;
      anchor.rel = "noopener noreferrer";
      anchor.append(
        textElement("b", "", link.t),
        textElement("span", "", link.d)
      );
      links.append(anchor);
    });
    if (links.childElementCount > 0) resultCard.append(links);

    const nav = document.createElement("div");
    nav.className = "sace-nav";
    nav.append(makeButton("شروع دوباره", "sace-btn ghost", function () {
      index = 0;
      finished = false;
      Object.keys(answers).forEach(function (key) { delete answers[key]; });
      render();
    }));
    resultCard.append(nav);
    container.append(eyebrow, heading, resultCard);
    heading.focus({ preventScroll: true });
  }

  render();
})();
