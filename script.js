/**
 * Personal AI Digital Twin Website
 * Loads verified identity data from data/profile.json,
 * renders portfolio sections dynamically, manages responsive UI state,
 * and powers a grounded local AI Digital Twin assistant.
 */

const PROFILE_DATA_PATH = "./data/profile.json";

const appState = {
  profile: null,
  activeSkillFilter: "all",
  chatHistory: [],
  activeModalProject: null,
};

/* =========================================================
   DOM Helpers
   ========================================================= */
function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === "string") el.textContent = text;
  return el;
}

function getInitials(fullName) {
  if (!fullName) return "AI";
  const parts = fullName.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

async function copyToClipboard(text, label) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const tempInput = document.createElement("textarea");
      tempInput.value = text;
      tempInput.setAttribute("readonly", "");
      tempInput.style.position = "absolute";
      tempInput.style.left = "-9999px";
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
    }
    showToast(`${label} copied to clipboard`);
  } catch {
    showToast(`Unable to copy ${label.toLowerCase()}`);
  }
}

/* =========================================================
   Data Loading
   ========================================================= */
async function loadProfileData() {
  const response = await fetch(PROFILE_DATA_PATH, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load ${PROFILE_DATA_PATH} (HTTP ${response.status})`);
  }
  const payload = await response.json();
  if (!payload || !payload.profile) {
    throw new Error("Invalid profile.json format: missing 'profile' object.");
  }
  return payload.profile;
}

/* =========================================================
   Domain Mapping (Strictly Derived From profile.json)
   ========================================================= */
function classifySkill(skillName) {
  const lower = skillName.toLowerCase();
  if (lower.includes("java") || lower.includes("c++") || lower.includes("problem solving")) {
    return {
      category: "programming",
      categoryLabel: "Programming & Logic",
      description: `Verified technical skill listed in profile: ${skillName}.`,
    };
  }
  if (lower.includes("word") || lower.includes("powerpoint") || lower.includes("excel")) {
    return {
      category: "tools",
      categoryLabel: "Productivity Tools",
      description: `Office productivity tool listed in profile: ${skillName}.`,
    };
  }
  return {
    category: "soft",
    categoryLabel: "Soft Skills",
    description: `Interpersonal and work-ethic competency listed in profile: ${skillName}.`,
  };
}

function buildProjectItems(profile) {
  const items = Array.isArray(profile.academic_projects_and_practice)
    ? profile.academic_projects_and_practice
    : [];

  return items.map((entry, index) => {
    const lower = entry.toLowerCase();
    let title = `Academic Practice ${index + 1}`;
    const tags = [];

    if (lower.includes("java") || lower.includes("c++")) {
      title = "Java & C++ Core Programs";
      tags.push("Java Programming", "Basic C++ Programming");
    } else if (lower.includes("logic")) {
      title = "Logic-Building & Problem Solving";
      tags.push("Problem Solving", "Algorithms & Logic");
    } else if (lower.includes("presentation")) {
      title = "Academic Presentations & Assignments";
      tags.push("PowerPoint", "Communication Skills");
    }

    if (lower.includes("loops")) tags.push("Loops & Functions");
    if (lower.includes("arrays")) tags.push("Arrays & Strings");

    return {
      indexLabel: `Practice Area 0${index + 1}`,
      title,
      description: entry,
      tags: tags.length ? tags : ["Academic Practice"],
    };
  });
}

function buildServiceItems(profile) {
  const skills = new Set((profile.technical_skills || []).map((s) => s.toLowerCase()));
  const services = [];

  if (skills.has("java programming") || skills.has("basic c++ programming")) {
    services.push({
      code: "01",
      title: "Junior Java & C++ Development Support",
      description:
        "Writing clean foundational programs using loops, arrays, strings, and functions while learning software house workflows.",
      inquirySubject: "Java / C++ Software House Opportunity",
    });
  }

  if (skills.has("problem solving")) {
    services.push({
      code: "02",
      title: "Logic Building & Problem Solving",
      description:
        "Breaking down structured programming assignments and logic tasks with persistence and quick learning ability.",
      inquirySubject: "Problem Solving & Entry-Level Collaboration",
    });
  }

  if (skills.has("ms word") || skills.has("powerpoint") || skills.has("excel")) {
    services.push({
      code: "03",
      title: "Documentation, Presentations & Teamwork",
      description:
        "Preparing academic presentations, structured MS Word/Excel documentation, and collaborating reliably under pressure.",
      inquirySubject: "Documentation & Team Support Inquiry",
    });
  }

  return services;
}

/* =========================================================
   Section Renderers
   ========================================================= */
function renderHeaderAndFooter(profile) {
  const initials = getInitials(profile.name);
  document.title = `${profile.name} | AI Digital Twin & Portfolio`;

  const brandInitials = document.getElementById("brand-initials");
  const navBrandName = document.getElementById("nav-brand-name");
  const chatAvatar = document.getElementById("chat-avatar");
  const footerCopy = document.getElementById("footer-copy");

  if (brandInitials) brandInitials.textContent = initials;
  if (navBrandName) navBrandName.textContent = profile.name;
  if (chatAvatar) chatAvatar.textContent = initials;
  if (footerCopy) {
    const year = new Date().getFullYear();
    footerCopy.textContent = `© ${year} ${profile.name} — ${profile.contact?.location || ""}`;
  }
}

function renderHero(profile) {
  const currentEdu = (profile.education && profile.education[0]) || {};
  const initials = getInitials(profile.name);

  document.getElementById("hero-avatar").textContent = initials;
  document.getElementById("hero-badge-text").textContent =
    currentEdu.qualification && currentEdu.institution
      ? `${currentEdu.qualification} · ${currentEdu.institution}`
      : "Software Engineering Student";

  document.getElementById("hero-name").textContent = profile.name;
  document.getElementById("hero-subtitle").textContent =
    "Aspiring Software Engineer seeking an opportunity in a software house";
  document.getElementById("hero-summary").textContent = profile.professional_summary || "";
  document.getElementById("hero-card-name").textContent = profile.name;

  const metaEl = document.getElementById("hero-meta");
  metaEl.innerHTML = "";
  if (profile.contact?.location) {
    metaEl.appendChild(createEl("span", "hero-meta-item", `Location: ${profile.contact.location}`));
  }
  if (profile.contact?.email) {
    const emailWrap = createEl("span", "hero-meta-item");
    const link = createEl("a", "", profile.contact.email);
    link.href = `mailto:${profile.contact.email}`;
    emailWrap.appendChild(link);
    metaEl.appendChild(emailWrap);
  }

  const factsEl = document.getElementById("hero-facts");
  factsEl.innerHTML = "";
  const factRows = [
    ["Degree", currentEdu.qualification || "—"],
    ["University", currentEdu.institution || "—"],
    ["Status", currentEdu.status || "—"],
    ["Core Languages", "Java, Basic C++"],
    ["Spoken", (profile.languages || []).join(", ") || "—"],
  ];

  factRows.forEach(([term, value]) => {
    const row = createEl("div", "twin-fact-row");
    row.appendChild(createEl("dt", "", term));
    row.appendChild(createEl("dd", "", value));
    factsEl.appendChild(row);
  });
}

function renderAbout(profile) {
  document.getElementById("about-summary-text").textContent = profile.professional_summary || "";

  const highlightsEl = document.getElementById("about-highlights");
  highlightsEl.innerHTML = "";
  const currentEdu = (profile.education && profile.education[0]) || {};
  const highlights = [
    ["Institution", currentEdu.institution || "—"],
    ["Location", profile.contact?.location || "—"],
    ["Skills Listed", `${(profile.technical_skills || []).length} Competencies`],
  ];

  highlights.forEach(([label, value]) => {
    const box = createEl("div", "highlight-box");
    box.appendChild(createEl("span", "highlight-label", label));
    box.appendChild(createEl("span", "highlight-value", value));
    highlightsEl.appendChild(box);
  });

  const strengthsList = document.getElementById("strengths-list");
  strengthsList.innerHTML = "";
  (profile.strengths || []).forEach((strength) => {
    strengthsList.appendChild(createEl("li", "pill", strength));
  });

  const languagesList = document.getElementById("languages-list");
  languagesList.innerHTML = "";
  (profile.languages || []).forEach((lang) => {
    const item = createEl("li", "language-item");
    item.appendChild(createEl("span", "", lang));
    item.appendChild(createEl("span", "language-tag", "Verified"));
    languagesList.appendChild(item);
  });
}

function renderSkills(profile, filterCategory = "all") {
  const grid = document.getElementById("skills-grid");
  grid.innerHTML = "";

  const skills = (profile.technical_skills || []).map((name) => ({
    name,
    ...classifySkill(name),
  }));

  const visibleSkills =
    filterCategory === "all"
      ? skills
      : skills.filter((skill) => skill.category === filterCategory);

  visibleSkills.forEach((skill) => {
    const card = createEl("article", "surface-card skill-card");
    const top = createEl("div", "skill-card-top");
    top.appendChild(createEl("span", "skill-category", skill.categoryLabel));

    const body = createEl("div");
    body.appendChild(createEl("h3", "skill-title", skill.name));
    body.appendChild(createEl("p", "skill-desc", skill.description));

    card.appendChild(top);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

function renderExperience(profile) {
  document.getElementById("experience-objective-text").textContent =
    profile.professional_summary || "";

  const timeline = document.getElementById("education-timeline");
  timeline.innerHTML = "";

  (profile.education || []).forEach((edu) => {
    const item = createEl("article", "surface-card timeline-item");
    item.appendChild(createEl("span", "timeline-dot"));

    const header = createEl("div", "timeline-header");
    header.appendChild(createEl("h3", "timeline-title", edu.qualification || "Education"));

    const badgeText = edu.status || (edu.grade ? `Grade: ${edu.grade}` : "Completed");
    header.appendChild(createEl("span", "timeline-badge", badgeText));

    const detailParts = [];
    if (edu.institution) detailParts.push(edu.institution);
    if (edu.group) detailParts.push(`Group: ${edu.group}`);

    item.appendChild(header);
    item.appendChild(createEl("p", "timeline-meta", detailParts.join(" · ") || "Academic record"));
    timeline.appendChild(item);
  });
}

function renderProjects(profile) {
  const grid = document.getElementById("projects-grid");
  grid.innerHTML = "";

  const projects = buildProjectItems(profile);
  projects.forEach((project) => {
    const card = createEl("article", "surface-card project-card reveal is-visible");

    const body = createEl("div", "project-card-body");
    body.appendChild(createEl("span", "project-index", project.indexLabel));
    body.appendChild(createEl("h3", "project-title", project.title));
    body.appendChild(createEl("p", "project-description", project.description));

    const footer = createEl("div", "project-card-footer");
    const tagList = createEl("ul", "pill-list");
    project.tags.forEach((tag) => {
      tagList.appendChild(createEl("li", "pill", tag));
    });

    const actions = createEl("div", "project-actions");
    const detailsBtn = createEl("button", "btn btn-secondary btn-sm", "View Details");
    detailsBtn.type = "button";
    detailsBtn.addEventListener("click", () => openProjectModal(project));

    const askBtn = createEl("button", "btn btn-ghost btn-sm", "Ask AI Twin");
    askBtn.type = "button";
    askBtn.addEventListener("click", () => {
      openChatPanel();
      submitUserQuestion(`Tell me about Fatima's ${project.title.toLowerCase()}.`);
    });

    actions.appendChild(detailsBtn);
    actions.appendChild(askBtn);

    footer.appendChild(tagList);
    footer.appendChild(actions);

    card.appendChild(body);
    card.appendChild(footer);
    grid.appendChild(card);
  });
}

function renderServices(profile) {
  const grid = document.getElementById("services-grid");
  grid.innerHTML = "";

  const services = buildServiceItems(profile);
  services.forEach((service) => {
    const card = createEl("article", "surface-card service-card reveal is-visible");

    const top = createEl("div");
    top.appendChild(createEl("div", "service-icon", service.code));
    top.appendChild(createEl("h3", "", service.title));
    top.appendChild(createEl("p", "", service.description));

    const actionBtn = createEl("button", "btn btn-secondary btn-sm", "Inquire About This");
    actionBtn.type = "button";
    actionBtn.addEventListener("click", () => {
      const subjectInput = document.getElementById("contact-subject");
      const contactSection = document.getElementById("contact");
      if (subjectInput) subjectInput.value = service.inquirySubject;
      if (contactSection) contactSection.scrollIntoView({ behavior: "smooth" });
      document.getElementById("contact-name")?.focus();
    });

    card.appendChild(top);
    card.appendChild(actionBtn);
    grid.appendChild(card);
  });
}

function renderContact(profile) {
  const container = document.getElementById("contact-cards");
  container.innerHTML = "";
  const contact = profile.contact || {};

  if (contact.email) {
    const emailCard = createEl("article", "surface-card contact-card");
    emailCard.appendChild(createEl("span", "contact-label", "Email"));
    emailCard.appendChild(createEl("p", "contact-value", contact.email));

    const actions = createEl("div", "contact-card-actions");
    const mailLink = createEl("a", "btn btn-primary btn-sm", "Send Email");
    mailLink.href = `mailto:${contact.email}`;
    const copyBtn = createEl("button", "btn btn-secondary btn-sm", "Copy Email");
    copyBtn.type = "button";
    copyBtn.addEventListener("click", () => copyToClipboard(contact.email, "Email"));

    actions.appendChild(mailLink);
    actions.appendChild(copyBtn);
    emailCard.appendChild(actions);
    container.appendChild(emailCard);
  }

  if (contact.phone) {
    const phoneCard = createEl("article", "surface-card contact-card");
    phoneCard.appendChild(createEl("span", "contact-label", "Phone"));
    phoneCard.appendChild(createEl("p", "contact-value", contact.phone));

    const actions = createEl("div", "contact-card-actions");
    const telLink = createEl("a", "btn btn-primary btn-sm", "Call Now");
    telLink.href = `tel:${contact.phone}`;
    const copyBtn = createEl("button", "btn btn-secondary btn-sm", "Copy Phone");
    copyBtn.type = "button";
    copyBtn.addEventListener("click", () => copyToClipboard(contact.phone, "Phone number"));

    actions.appendChild(telLink);
    actions.appendChild(copyBtn);
    phoneCard.appendChild(actions);
    container.appendChild(phoneCard);
  }

  if (contact.location) {
    const locationCard = createEl("article", "surface-card contact-card");
    locationCard.appendChild(createEl("span", "contact-label", "Location"));
    locationCard.appendChild(createEl("p", "contact-value", contact.location));
    container.appendChild(locationCard);
  }
}

/* =========================================================
   UI Interactions (Nav, Filter, Modal, Contact Form, Reveal)
   ========================================================= */
function setupMobileNavigation() {
  const toggleBtn = document.getElementById("nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggleBtn || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("is-open");
    toggleBtn.setAttribute("aria-expanded", "false");
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!nav.contains(event.target) && !toggleBtn.contains(event.target)) {
      closeMenu();
    }
  });
}

function setupSkillFilters() {
  const buttons = document.querySelectorAll("[data-skill-filter]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-skill-filter") || "all";
      appState.activeSkillFilter = filter;
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (appState.profile) {
        renderSkills(appState.profile, filter);
      }
    });
  });
}

function setupContactForm() {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("contact-feedback");
  const resetBtn = document.getElementById("contact-reset-btn");
  if (!form || !feedback) return;

  const setFeedback = (text, type) => {
    feedback.textContent = text;
    feedback.className = `form-feedback ${type || ""}`.trim();
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const subject = document.getElementById("contact-subject").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (!name || !email || !subject || !message) {
      setFeedback("Please fill in your name, email, subject, and message.", "error");
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid) {
      setFeedback("Please enter a valid email address.", "error");
      return;
    }

    const recipient = appState.profile?.contact?.email;
    if (!recipient) {
      setFeedback("Recipient email is unavailable until profile data loads.", "error");
      return;
    }

    const bodyText = `From: ${name} (${email})\n\n${message}`;
    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyText)}`;

    window.location.href = mailtoUrl;
    setFeedback(
      `Message draft prepared for ${recipient}. If your email app did not open, copy the email address from the Contact card.`,
      "success"
    );
    showToast("Opening email draft...");
  });

  resetBtn?.addEventListener("click", () => {
    form.reset();
    setFeedback("", "");
  });
}

function openProjectModal(project) {
  const backdrop = document.getElementById("project-modal");
  if (!backdrop) return;

  appState.activeModalProject = project;
  document.getElementById("modal-eyebrow").textContent = project.indexLabel;
  document.getElementById("modal-title").textContent = project.title;
  document.getElementById("modal-body").textContent = project.description;

  const tagsEl = document.getElementById("modal-tags");
  tagsEl.innerHTML = "";
  project.tags.forEach((tag) => {
    tagsEl.appendChild(createEl("li", "pill", tag));
  });

  backdrop.hidden = false;
  document.getElementById("modal-close-btn")?.focus();
}

function setupProjectModal() {
  const backdrop = document.getElementById("project-modal");
  const closeBtn = document.getElementById("modal-close-btn");
  const dismissBtn = document.getElementById("modal-dismiss-btn");
  const askAiBtn = document.getElementById("modal-ask-ai-btn");
  if (!backdrop) return;

  const closeModal = () => {
    backdrop.hidden = true;
    appState.activeModalProject = null;
  };

  closeBtn?.addEventListener("click", closeModal);
  dismissBtn?.addEventListener("click", closeModal);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !backdrop.hidden) closeModal();
  });

  askAiBtn?.addEventListener("click", () => {
    const project = appState.activeModalProject;
    closeModal();
    openChatPanel();
    if (project) {
      submitUserQuestion(`What did Fatima work on for ${project.title.toLowerCase()}?`);
    }
  });
}

function setupScrollRevealAndSpy() {
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => revealObserver.observe(el));

    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".nav-link");
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((section) => spyObserver.observe(section));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }
}

/* =========================================================
   Personal Knowledge Base & AI Digital Twin Provider
   ========================================================= */
class LocalKnowledgeProvider {
  constructor(profile) {
    this.profile = profile;
  }

  async generateReply(query) {
    const q = query.toLowerCase().trim();
    const p = this.profile;

    if (!p) {
      return "Profile data is not loaded yet. Please try again in a moment.";
    }

    // Greetings
    if (/^(hi|hello|hey|salam|assalam)/.test(q)) {
      return `Hello! I am ${p.name}'s AI Digital Twin. You can ask me about her education, programming skills, academic practice, strengths, languages, or contact information.`;
    }

    // Check for unsupported/unlisted topics to avoid fabricating facts
    if (/(gpa|cgpa|salary|expected pay|age|birth|cnic|github|linkedin|react|python|node|previous job|company|employer)/.test(q)) {
      return `That detail is not listed in ${p.name}'s verified profile.json. For specific questions beyond her current profile, please reach out to her directly at ${p.contact.email} or ${p.contact.phone}.`;
    }

    const answers = [];

    if (/(who|about|summary|introduce|yourself|fatima|background|objective|hire|intern|software house|available|opportunity)/.test(q)) {
      answers.push(p.professional_summary);
    }

    if (/(education|study|studying|degree|university|ubit|karachi|matric|inter|intermediate|grade|a\+)/.test(q)) {
      const eduLines = (p.education || []).map((e) => {
        const parts = [e.qualification];
        if (e.institution) parts.push(`at ${e.institution}`);
        if (e.group) parts.push(`(${e.group})`);
        if (e.status) parts.push(`— ${e.status}`);
        if (e.grade) parts.push(`— Grade: ${e.grade}`);
        return `• ${parts.join(" ")}`;
      });
      answers.push(`Education:\n${eduLines.join("\n")}`);
    }

    if (/(skill|java|c\+\+|cpp|word|excel|powerpoint|problem solving|communication|teamwork|tech)/.test(q)) {
      answers.push(`Skills listed in her profile:\n• ${(p.technical_skills || []).join("\n• ")}`);
    }

    if (/(project|practice|assignment|program|loop|array|string|function|logic|presentation)/.test(q)) {
      answers.push(
        `Academic projects & practice:\n• ${(p.academic_projects_and_practice || []).join("\n• ")}`
      );
    }

    if (/(strength|quality|qualities|pressure|hardworking|fast learner)/.test(q)) {
      answers.push(`Strengths:\n• ${(p.strengths || []).join("\n• ")}`);
    }

    if (/(language|speak|english|urdu)/.test(q)) {
      answers.push(`Spoken languages: ${(p.languages || []).join(" and ")}.`);
    }

    if (/(contact|email|phone|call|number|location|city|where|reach)/.test(q)) {
      answers.push(
        `Contact details:\n• Location: ${p.contact.location}\n• Email: ${p.contact.email}\n• Phone: ${p.contact.phone}`
      );
    }

    if (answers.length > 0) {
      return answers.join("\n\n");
    }

    return `I only answer using verified details from ${p.name}'s profile.json. Try asking about her education at UBIT, Java & C++ skills, academic projects, strengths, languages, or contact information.`;
  }
}

/**
 * Future Phase 2 LLM Provider Adapter (no secrets stored client-side).
 * Replace endpoint with a secure server-side proxy when ready.
 */
class ApiChatProvider {
  constructor(endpointUrl) {
    this.endpointUrl = endpointUrl;
  }

  async generateReply(query, history) {
    const response = await fetch(this.endpointUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: query, history }),
    });
    if (!response.ok) {
      throw new Error(`Chat API error: ${response.status}`);
    }
    const data = await response.json();
    return data.reply;
  }
}

let activeChatProvider = null;

function appendChatBubble(role, text) {
  const log = document.getElementById("chat-messages");
  if (!log) return;
  const bubble = createEl("div", `chat-bubble ${role}`, text);
  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;
}

function initChatConversation(profile) {
  const log = document.getElementById("chat-messages");
  if (!log) return;
  log.innerHTML = "";
  appState.chatHistory = [];
  const greeting = `Hi! I'm ${profile.name}'s AI Digital Twin. Ask me about her education, Java/C++ skills, academic practice, strengths, or contact info.`;
  appendChatBubble("bot", greeting);
}

function renderStarterPrompts() {
  const container = document.getElementById("chat-prompts");
  if (!container) return;
  container.innerHTML = "";

  const prompts = [
    "Tell me about Fatima's education",
    "What are her technical skills?",
    "What academic projects has she done?",
    "How can I contact her?",
  ];

  prompts.forEach((text) => {
    const chip = createEl("button", "prompt-chip", text);
    chip.type = "button";
    chip.addEventListener("click", () => submitUserQuestion(text));
    container.appendChild(chip);
  });
}

function openChatPanel() {
  const panel = document.getElementById("chat-panel");
  const fab = document.getElementById("chat-fab");
  if (!panel || !fab) return;
  panel.hidden = false;
  fab.setAttribute("aria-expanded", "true");
  document.getElementById("chat-input")?.focus();
}

function closeChatPanel() {
  const panel = document.getElementById("chat-panel");
  const fab = document.getElementById("chat-fab");
  if (!panel || !fab) return;
  panel.hidden = true;
  fab.setAttribute("aria-expanded", "false");
}

async function submitUserQuestion(rawQuestion) {
  const question = rawQuestion.trim();
  if (!question) return;

  appendChatBubble("user", question);
  appState.chatHistory.push({ role: "user", content: question });

  const reply = activeChatProvider
    ? await activeChatProvider.generateReply(question, appState.chatHistory)
    : "Profile data is still loading.";

  appendChatBubble("bot", reply);
  appState.chatHistory.push({ role: "assistant", content: reply });
}

function setupChatAssistant() {
  const fab = document.getElementById("chat-fab");
  const panel = document.getElementById("chat-panel");
  const closeBtn = document.getElementById("chat-close-btn");
  const clearBtn = document.getElementById("chat-clear-btn");
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");

  fab?.addEventListener("click", () => {
    if (panel?.hidden) {
      openChatPanel();
    } else {
      closeChatPanel();
    }
  });

  closeBtn?.addEventListener("click", closeChatPanel);

  clearBtn?.addEventListener("click", () => {
    if (appState.profile) initChatConversation(appState.profile);
  });

  document.querySelectorAll("[data-open-chat]").forEach((btn) => {
    btn.addEventListener("click", openChatPanel);
  });

  document.querySelectorAll("[data-ask-prompt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prompt = btn.getAttribute("data-ask-prompt");
      openChatPanel();
      if (prompt) submitUserQuestion(prompt);
    });
  });

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!input) return;
    const text = input.value;
    input.value = "";
    await submitUserQuestion(text);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel && !panel.hidden) {
      closeChatPanel();
    }
  });
}

/* =========================================================
   App Initialization
   ========================================================= */
async function initApp() {
  setupMobileNavigation();
  setupSkillFilters();
  setupContactForm();
  setupProjectModal();
  setupChatAssistant();
  setupScrollRevealAndSpy();
  renderStarterPrompts();

  try {
    const profile = await loadProfileData();
    appState.profile = profile;
    activeChatProvider = new LocalKnowledgeProvider(profile);

    renderHeaderAndFooter(profile);
    renderHero(profile);
    renderAbout(profile);
    renderSkills(profile, appState.activeSkillFilter);
    renderExperience(profile);
    renderProjects(profile);
    renderServices(profile);
    renderContact(profile);
    initChatConversation(profile);
  } catch (error) {
    const banner = document.getElementById("data-error-banner");
    const errorText = document.getElementById("data-error-text");
    if (banner && errorText) {
      errorText.textContent = `${error.message} If you opened index.html directly via file://, run a local HTTP server (for example: python -m http.server 8000).`;
      banner.hidden = false;
    }
    document.getElementById("hero-name").textContent = "Profile Unavailable";
  }
}

document.addEventListener("DOMContentLoaded", initApp);
