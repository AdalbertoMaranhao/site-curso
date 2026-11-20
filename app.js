const TYPE_LABELS = {
  document: "Documento",
  slides: "Slides",
  code: "Código",
  notebook: "Notebook",
  link: "Link",
  video: "Vídeo",
};

const TYPE_FORMATS = {
  document: "PDF",
  slides: "PPT",
  code: "CODE",
  notebook: "NB",
  link: "LINK",
  video: "PLAY",
};

const searchInput = document.querySelector("#search");
const typeFilter = document.querySelector("#type-filter");
const catalogContent = document.querySelector("#catalog-content");
const resultsCount = document.querySelector("#results-count");
const courseNav = document.querySelector("#course-nav");
let courses = [];
let courseIds = [];

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

function slugify(value) {
  return normalize(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function computeCourseIds(courseList) {
  const used = new Set();
  return courseList.map((course, index) => {
    const base = slugify(course?.title) || `curso-${index + 1}`;
    let candidate = base;
    let suffix = 2;
    while (used.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    used.add(candidate);
    return candidate;
  });
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

function createMaterialLink(material) {
  const title = typeof material?.title === "string" ? material.title.trim() : "";
  const href = typeof material?.href === "string" ? material.href.trim() : "";
  const isExternal = /^https?:\/\//i.test(href);
  const isLocal =
    href.startsWith("./") &&
    href.length > 2 &&
    !href.startsWith(".//") &&
    !href.includes("\\") &&
    !href.split("/").includes("..");

  if (!title || (!isExternal && !isLocal)) {
    console.warn(`Material ignorado por endereço ou título inválido: "${title || "(sem título)"}"`);
    return null;
  }

  const link = makeElement("a", "material-link");
  link.href = href;
  link.dataset.type = material.type;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.title = material.description || title;
  link.setAttribute("aria-label", `${title} (${TYPE_LABELS[material.type] || material.type})`);

  link.append(makeElement("span", "material-icon", material.format || TYPE_FORMATS[material.type] || "ARQ"));
  link.append(makeElement("span", "", title));
  return link;
}

function matchingMaterials(lesson, contextMatches, query, selectedType) {
  const lessonMaterials = Array.isArray(lesson?.materials) ? lesson.materials : [];
  return lessonMaterials.filter((material) => {
    const typeMatches = !selectedType || material?.type === selectedType;
    if (!typeMatches) return false;
    if (!query || contextMatches) return true;

    const searchable = normalize(`${material.title || ""} ${material.description || ""} ${material.format || ""}`);
    return searchable.includes(query);
  });
}

function renderCatalog() {
  const query = normalize(searchInput.value.trim());
  const selectedType = typeFilter.value;
  const fragment = document.createDocumentFragment();
  let visibleCourses = 0;
  let visibleLessons = 0;
  let visibleMaterials = 0;

  for (const [courseIndex, course] of courses.entries()) {
    const courseMatches = normalize(`${course?.title || ""} ${course?.description || ""}`).includes(query);
    const modules = Array.isArray(course?.modules) ? course.modules : [];
    const moduleElements = [];

    for (const [moduleIndex, module] of modules.entries()) {
      const moduleMatches = courseMatches || normalize(module?.title || "").includes(query);
      const lessons = Array.isArray(module?.lessons) ? module.lessons : [];
      const lessonElements = [];

      for (const lesson of lessons) {
        const lessonMatches = moduleMatches || normalize(`${lesson?.title || ""} ${lesson?.description || ""}`).includes(query);
        const materials = matchingMaterials(lesson, lessonMatches, query, selectedType);
        const materialLinks = materials.map(createMaterialLink).filter(Boolean);
        if (materialLinks.length === 0) continue;

        const lessonElement = makeElement("article", "lesson");
        const details = makeElement("div", "lesson-details");
        details.append(makeElement("h4", "", lesson.title));
        if (lesson.description) details.append(makeElement("p", "lesson-description", lesson.description));

        const materialList = makeElement("div", "material-list");
        materialList.setAttribute("aria-label", `Materiais de ${lesson.title}`);
        materialList.append(...materialLinks);

        lessonElement.append(details, materialList);
        lessonElements.push(lessonElement);
        visibleLessons += 1;
        visibleMaterials += materialLinks.length;
      }

      if (lessonElements.length === 0) continue;
      const moduleElement = makeElement("section", "module");
      const moduleHeading = makeElement("h3");
      moduleHeading.append(makeElement("span", "module-number", String(moduleIndex + 1)));
      moduleHeading.append(document.createTextNode(module.title));
      moduleElement.append(moduleHeading, ...lessonElements);
      moduleElements.push(moduleElement);
    }

    if (moduleElements.length === 0 && (query || selectedType)) continue;
    const courseElement = makeElement("details", "course-card");
    courseElement.id = courseIds[courseIndex] || `curso-${courseIndex + 1}`;
    courseElement.open = Boolean(query || selectedType);
    const courseHeading = makeElement("summary", "course-heading");
    const courseDetails = makeElement("div", "course-heading-details");
    courseDetails.append(makeElement("p", "course-label", "CURSO"));
    courseDetails.append(makeElement("h2", "", course.title));
    if (course.description) courseDetails.append(makeElement("p", "course-description", course.description));
    courseHeading.append(courseDetails, makeElement("span", "course-toggle"));
    courseElement.append(courseHeading, ...moduleElements);
    if (moduleElements.length === 0) {
      courseElement.append(makeElement("p", "course-empty", "Nenhum material cadastrado neste curso."));
    }
    fragment.append(courseElement);
    visibleCourses += 1;
  }

  catalogContent.replaceChildren(fragment);

  if (courses.length === 0) {
    resultsCount.textContent = "";
    catalogContent.append(makeElement("p", "empty-state", "Nenhum curso cadastrado ainda."));
  } else if (visibleCourses === 0) {
    resultsCount.textContent = "";
    catalogContent.append(
      makeElement("p", "empty-state", "Nenhum material encontrado. Tente buscar por outro termo ou alterar o filtro.")
    );
  } else {
    resultsCount.textContent = `${visibleCourses} ${visibleCourses === 1 ? "curso" : "cursos"} · ${visibleLessons} ${visibleLessons === 1 ? "aula" : "aulas"} · ${visibleMaterials} ${visibleMaterials === 1 ? "material" : "materiais"}`;
  }
}

function populateCourseNav() {
  courseNav.replaceChildren();
  for (const [index, course] of courses.entries()) {
    const courseId = courseIds[index];
    const link = makeElement("a", "course-nav-link", course.title);
    link.href = `#${courseId}`;
    link.addEventListener("click", () => {
      let courseElement = document.getElementById(courseId);
      if (!courseElement) {
        searchInput.value = "";
        typeFilter.value = "";
        renderCatalog();
        courseElement = document.getElementById(courseId);
      }
      if (courseElement) courseElement.open = true;
    });
    courseNav.append(link);
  }
}

function populateTypeFilter() {
  const types = new Set();
  for (const course of courses) {
    const modules = Array.isArray(course?.modules) ? course.modules : [];
    for (const module of modules) {
      const lessons = Array.isArray(module?.lessons) ? module.lessons : [];
      for (const lesson of lessons) {
        const materials = Array.isArray(lesson?.materials) ? lesson.materials : [];
        for (const material of materials) {
          if (material?.type) types.add(material.type);
        }
      }
    }
  }

  for (const type of types) {
    const option = document.createElement("option");
    option.value = type;
    option.textContent = TYPE_LABELS[type] || type;
    typeFilter.append(option);
  }
}

function openCourseFromHash() {
  const rawHash = location.hash.slice(1);
  if (!rawHash) return;

  let targetId;
  try {
    targetId = decodeURIComponent(rawHash);
  } catch {
    return;
  }

  let linkedCourse = document.getElementById(targetId);
  if (!linkedCourse && courseIds.includes(targetId)) {
    searchInput.value = "";
    typeFilter.value = "";
    renderCatalog();
    linkedCourse = document.getElementById(targetId);
  }

  if (linkedCourse && linkedCourse.classList.contains("course-card")) {
    linkedCourse.open = true;
    linkedCourse.scrollIntoView();
  }
}

async function loadCatalog() {
  try {
    const response = await fetch("./data/materials.json");
    if (!response.ok) throw new Error(`Falha ao carregar o catálogo (${response.status}).`);

    const catalog = await response.json();
    if (!Array.isArray(catalog.courses)) throw new Error("O catálogo não contém uma lista de cursos válida.");

    courses = catalog.courses;
    courseIds = computeCourseIds(courses);
    populateTypeFilter();
    renderCatalog();
    populateCourseNav();
    openCourseFromHash();
  } catch (error) {
    console.error("Não foi possível carregar os materiais.", error);
    catalogContent.replaceChildren(
      makeElement("p", "error-state", "Não foi possível carregar os materiais. Atualize a página ou avise o responsável pelo site.")
    );
    resultsCount.textContent = "";
  }
}

searchInput.addEventListener("input", renderCatalog);
typeFilter.addEventListener("change", renderCatalog);
window.addEventListener("hashchange", openCourseFromHash);
loadCatalog();
