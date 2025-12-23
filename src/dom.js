import { TodoProject, TodoEntry } from "./todo";
import moment from "moment";

const projectStorage = (function () {
  const projects = new Map();
  const onEntryRemoveListeners = [];

  function syncProjectMetadata() {
    const metadata = [];
    for (const project of projects.values()) {
      metadata.push({ name: project.name, color: project.color });
    }
    localStorage.setItem("projects", JSON.stringify(metadata));
  }

  function syncProjectEntries(project) {
    const projectKey = "project-" + project.name;
    const ids = project.getAllEntryIDs();
    localStorage.setItem(projectKey, JSON.stringify(ids));
  }

  function syncEntry(id, entry) {
    const entryKey = "entry-" + id;
    const entryJSON = entry.toJSONString();
    localStorage.setItem(entryKey, entryJSON);
  }

  function createNewProject(projectName, projectColor) {
    const project = new TodoProject(projectName, projectColor);
    projects.set(projectName, project);
    syncProjectEntries(project);
    syncProjectMetadata();

    return project;
  }

  function doesProjectExist(projectName) {
    return projects.has(projectName);
  }

  function storeEntryToProject(projectName, id, entry) {
    const project = projects.get(projectName)

    project.addNewEntry(id, entry);
    syncProjectEntries(project)
    syncEntry(id, entry);
  }

  function updateEntryInProject(projectName, id, data) {
    const project = projects.get(projectName)

    const newEntry = project.changeEntry(id, data);
    syncEntry(id, newEntry);
  }

  function removeEntryFromProject(projectName, id) {
    const project = projects.get(projectName)
    const entryKey = "entry-" + id;

    project.removeEntry(id);
    localStorage.removeItem(entryKey);
    onEntryRemoveListeners.forEach(fn => fn(id));
    syncProjectEntries(project);
  }

  function moveEntryToProject(oldProjectName, newProjectName, id) {
    const oldProject = projects.get(oldProjectName);
    const newProject = projects.get(newProjectName);

    const entry = oldProject.popEntry(id);
    newProject.addNewEntry(id, entry);
  }

  function loadSavedProjects() {
    const projectMeta = JSON.parse(localStorage.getItem("projects"));
    if (!projectMeta) {
      return;
    }

    for (const pm of projectMeta) {
      const project = new TodoProject(pm.name, pm.color);
      const projectKey = "project-" + pm.name;
      const projectEntryIDs = JSON.parse(localStorage.getItem(projectKey));
      for (const id of projectEntryIDs) {
        const entryKey = "entry-" + id;
        const entry = TodoEntry.fromJSON(localStorage.getItem(entryKey));
        project.addNewEntry(id, entry);
      }
      projects.set(pm.name, project);
    }
  }

  function getProjects() {
    if (projects.size === 0) {
      createNewProject("General", "orange");
      // TEST
      createNewProject("Test1", "blue");
      createNewProject("Test2", "green");
    }
    return Array.from(projects.values());
  }

  function onEntryRemove(fn) {
    onEntryRemoveListeners.push(fn);
  }

  loadSavedProjects();

  return {
    createNewProject,
    doesProjectExist,
    storeEntryToProject,
    updateEntryInProject,
    removeEntryFromProject,
    moveEntryToProject,
    onEntryRemove,
    getProjects
  }
})()

function toggleAddPropFill(el, input) {
  const className = "add-prop--set";
  input.addEventListener("input", () => {
    if (input.value) {
      el.classList.add(className);
    } else {
      el.classList.remove(className);
    }
  })
}

class DOMTodoEntryBodyInfo {
  constructor() {
    this.updateFuns = [];
  }

  toggleElement(element, parent) {
    if (element.textContent && !element.parentNode) {
      parent.append(element);
    } else if (!element.textContent) {
      element.remove();
    }
  }

  updateInfo(data) {
    this.updateFuns.forEach(f => f(data));
  }

  attachTitle(parent) {
    const pTitle = document.createElement("p");
    pTitle.classList.add("entry-prop-title");
    this.updateFuns.push(({ title }) => { pTitle.textContent = title });

    parent.append(pTitle)
  }

  attachDesc(parent) {
    const pDesc = document.createElement("p");
    pDesc.classList.add("entry-prop-desc");

    this.updateFuns.push(({ desc }) => {
      pDesc.textContent = desc;
      this.toggleElement(pDesc, parent);
    });
  }

  attachTextProps(parent) {
    const container = document.createElement("div");

    container.classList.add("entry-text-props");

    this.attachTitle(container);
    this.attachDesc(container);
    parent.append(container);
  }

  attachDueDate(parent) {
    const pDueDate = document.createElement("p");

    this.updateFuns.push(({ dueDate }) => {
      pDueDate.textContent = dueDate && moment(dueDate).format("MMMM D, YYYY");
      this.toggleElement(pDueDate, parent);
    });
    pDueDate.classList.add("entry-prop-date", "add-prop", "add-prop--set");

    parent.append(pDueDate);
  }

  generate() {
    const container = document.createElement("div");
    container.classList.add("entry-props");

    this.attachTextProps(container);
    this.attachDueDate(container);

    return container;
  }
}

class DOMTodoEntryBodyEdit {
  constructor(project, parent) {
    this.project = project;
    this.parent = parent;
    this.updateFuns = [];
    this.inputTitle = null;
    this.inputDesc = null;
    this.inputDueDate = null;
    this.projectSelector = new DOMProjectSelector(project);
  }

  updateInfo(data) {
    this.updateFuns.forEach(f => f(data));
  }

  areInputsValid() {
    return this.inputTitle.value.trim() !== "";
  }

  confirmInputs(id) {
    const { selectedProject } = this.projectSelector;
    if (selectedProject !== this.project) {
      projectStorage.moveEntryToProject(this.project.name, selectedProject.name, id);
      this.project = selectedProject;
      this.parent.project = selectedProject;
      this.parent.style.setProperty("--project-color", selectedProject.color);
    }
    this.projectSelector.ensureCollapsed();

    const newEntryData = {
      title: this.inputTitle.value.trim(),
      desc: this.inputDesc.value.trim(),
      dueDate: this.inputDueDate.value && moment(this.inputDueDate.value)
    };

    projectStorage.updateEntryInProject(this.project.name, id, newEntryData);
  }

  attachTitle(parent) {
    const inputTitle = document.createElement("input");
    this.inputTitle = inputTitle;

    inputTitle.classList.add("entry-prop-title");
    inputTitle.placeholder = "Title";
    this.updateFuns.push(({ title }) => inputTitle.value = title);

    parent.append(inputTitle);
  }

  attachDesc(parent) {
    const inputDesc = document.createElement("input");
    this.inputDesc = inputDesc;

    inputDesc.classList.add("entry-prop-desc");
    inputDesc.placeholder + "Description";
    this.updateFuns.push(({ desc }) => inputDesc.value = desc);

    parent.append(inputDesc);
  }

  attachTextInputs(parent) {
    const container = document.createElement("div");
    container.classList.add("entry-text-props");

    this.attachTitle(container);
    this.attachDesc(container);

    parent.append(container);
  }

  attachProjectSelector(parent) {
    this.projectSelector.display(parent);
  }

  attachDueDateInput(parent) {
    const container = document.createElement("div");
    const labelDate = document.createElement("label");
    const inputDueDate = document.createElement("input");
    this.inputDueDate = inputDueDate;

    inputDueDate.type = "date";
    inputDueDate.min = moment().format('yyyy-MM-DD');
    labelDate.textContent = "Due: ";
    container.append(labelDate, inputDueDate);
    container.classList.add("duedate-inp", "add-prop");
    this.updateFuns.push(({ dueDate }) => {
      inputDueDate.value = moment(dueDate).format("yyyy-MM-DD");

      // For styling with toggleAddPropFill
      inputDueDate.dispatchEvent(new InputEvent("input"));
    });
    toggleAddPropFill(container, inputDueDate);

    parent.append(container);
  }

  generate() {
    const container = document.createElement("div");
    container.classList.add("entry-props");
    this.projectSelector.onSelectedProjectChange(selectedProject => {
      container.style.setProperty("--project-color", selectedProject.color);
    })
    this.parent.addEventListener("edit-cancel", () => {
      this.projectSelector.updateSelectedProject(this.project);
      container.style.removeProperty("--project-color");
    })

    this.attachTextInputs(container);
    this.attachDueDateInput(container);
    this.attachProjectSelector(container);

    return container;
  }
}

class DOMTodoEntry {
  constructor(entry, id, project) {
    this.entry = entry;
    this.id = id;
    this.project = project;

    this.domEntry;

    this.isEditing = false;
    this.validEdit = false;
  }

  createBody() {
    const bodyInfo = new DOMTodoEntryBodyInfo(this.entry, this.id);
    const bodyEdit = new DOMTodoEntryBodyEdit(this.project, this.domEntry);
    const bodyInfoNode = bodyInfo.generate();
    const bodyEditNode = bodyEdit.generate();

    bodyInfo.updateInfo(this.entry);

    this.domEntry.addEventListener("edit-start", () => {
      this.domEntry.replaceChild(bodyEditNode, bodyInfoNode);
      bodyEdit.updateInfo(this.entry);
      this.isEditing = true;
    });
    this.domEntry.addEventListener("edit-confirm", () => {
      if (bodyEdit.areInputsValid()) {
        this.validEdit = true;
        bodyEdit.confirmInputs(this.id);
        this.domEntry.replaceChild(bodyInfoNode, bodyEditNode);
        bodyInfo.updateInfo(this.entry);
        this.domEntry.dispatchEvent(new CustomEvent("edit-synced"));
        this.isEditing = false;
      } else {
        this.validEdit = false;
        alert("Title is required.");
        return;
      }
    });
    this.domEntry.addEventListener("edit-cancel", () => {
      this.domEntry.replaceChild(bodyInfoNode, bodyEditNode);
      this.isEditing = false;
    });

    return bodyInfoNode;
  }

  createDeleteButton() {
    const btnDelete = document.createElement("button");

    btnDelete.addEventListener("click", () => {
      this.domEntry.remove();
      projectStorage.removeEntryFromProject(this.project.name, this.id);
    });
    btnDelete.classList.add("entry-delete", "entry-action");
    return btnDelete;
  }

  createEditButton() {
    const btnEdit = document.createElement("button");

    btnEdit.classList.add("entry-action", "entry-edit");
    btnEdit.addEventListener("click", () => {
      if (this.isEditing) {
        this.domEntry.dispatchEvent(new CustomEvent("edit-confirm"));
      } else {
        this.domEntry.dispatchEvent(new CustomEvent("edit-start"));
      }

      btnEdit.classList.toggle("entry-edit-confirm");
    });

    this.domEntry.addEventListener("edit-cancel", () => {
      btnEdit.classList.remove("entry-edit-confirm");
      this.isEditing = false;
      return;
    })
    return btnEdit;
  }

  createActionButtons() {
    const btnDelete = this.createDeleteButton();
    const btnEdit = this.createEditButton();
    const divActBtns = document.createElement("div");

    divActBtns.classList.add("entry-actions");
    divActBtns.append(btnEdit, btnDelete);
    return divActBtns;
  }

  createDoneToggle() {
    const chkDone = document.createElement("input");
    chkDone.type = "checkbox";
    chkDone.checked = this.entry.done;
    chkDone.addEventListener("change", () => {
      projectStorage.updateEntryInProject(this.project.name, this.id, { done: chkDone.checked });
    })
    chkDone.classList.add("done-toggle", "entry-action");
    return chkDone;
  }

  display(parent) {
    const divEntry = document.createElement("div");
    divEntry.style.setProperty("--project-color", this.project.color);

    document.addEventListener("click", e => {
      if (this.isEditing && !(this.domEntry.contains(e.target) || this.domEntry.isSameNode(e.target)))
        this.domEntry.dispatchEvent(new CustomEvent("edit-cancel"));
    }, true);

    this.domEntry = divEntry;
    divEntry.classList.add("entry");
    divEntry.dataset.entryId = this.id;
    divEntry.append(this.createDoneToggle(), this.createBody(), this.createActionButtons());
    parent.append(divEntry);
  }
}

export class DOMTodoEntryList {
  constructor() {
    this.container = document.createElement("div");
    this.entries = new Map();
  }

  addEntryToList(entry, id, project) {
    const domEntry = new DOMTodoEntry(entry, id, project);
    this.entries.set(id, domEntry);
    domEntry.display(this.container);
  }

  removeEntryFromList(id) {
    this.entries.delete(id);
  }

  showAllEntries() {
    this.container.replaceChildren(...this.entries.map(e => e.domEntry));
  }

  filterEntries(projectName) {
    const filteredEntries = this.entries.filter(e => e.project.name === projectName);
    this.container.replaceChildren(...filteredEntries.map(e => e.domEntry));
  }

  showStoredProjects() {
    const projects = projectStorage.getProjects();
    const allEntries = [];
    if (!projects) {
      // TODO
    }

    for (const project of projects) {
      const entries = project.entries;
      for (const [id, entry] of entries.entries()) {
        allEntries.push({ entry, id, project });
      }
    }

    allEntries
      .sort(({ entry: entryA }, { entry: entryB }) => { return entryA.createDate - entryB.createDate; })
      .forEach(({ entry, id, project }) => this.addEntryToList(entry, id, project));
  }

  display(parent) {
    this.showStoredProjects();
    this.container.classList.add("project");
    projectStorage.onEntryRemove(this.removeEntryFromList.bind(this))
    parent.append(this.container);
  }
}

export class DOMProjectFilter {
  constructor(entryList) {
    this.projects = projectStorage.getProjects();
    this.entryList = entryList;
  }

  attachHeader(parent) {
    const header = document.createElement("h1");
    header.textContent = "Filter";

    parent.append(header);
  }

  attachAllFilter(parent) {
    const container = document.createElement("div");
    const pAllName = document.createElement("p");

    pAllName.textContent = "All";
    container.classList.add("_project-option", "_all-filter", "selected");

    container.append(pAllName);
    parent.append(container);
  }

  generateProjectFilter(project) {
    const itemContainer = document.createElement("div");
    const pProjectName = document.createElement("p")

    pProjectName.textContent = project.name;

    itemContainer.classList.add("_project-option");
    itemContainer.style.setProperty("--project-color", project.color);
    itemContainer.append(pProjectName);

    return itemContainer;
  }

  attachProjectFilters(parent) {
    const container = document.createElement("div");
    const projectFilterNodeList = new Map();

    container.classList.add("_project-list");
    this.attachAllFilter(container);

    for (const p of this.projects) {
      const projectFilter = this.generateProjectFilter(p);
      projectFilterNodeList.set(p.name, projectFilter);
    }

    container.append(...projectFilterNodeList.values())

    document.addEventListener("project-created", e => {
      const { project } = e.detail;
      const projectFilter = this.generateProjectFilter(project);
      container.append(projectFilter);
    })

    container.addEventListener("click", (e) => {
      const selectedFilter = e.target.classList.contains("_project-option") ?
        e.target : e.target.parentElement;
      const projectName = selectedFilter.textContent;
      const prevSelected = container.querySelector(".selected");

      if (prevSelected.isSameNode(selectedFilter)) {
        return;
      }

      prevSelected.classList.remove("selected");

      const projects = projectStorage.getProjects();
      if (projects.find(p => p.name === projectName)) {
        this.entryList.filterEntries(projectName);
      } else {
        // Clicked "All"
        this.entryList.showAllEntries();
      }

      selectedFilter.classList.add("selected");
    })

    parent.append(container);
  }

  display(parent) {
    const container = document.createElement("div");
    container.classList.add("project-filter");

    this.attachHeader(container);
    this.attachProjectFilters(container)

    parent.append(container);
  }
}

class DOMProjectSelector {
  constructor(selectedProject) {
    this.projects = projectStorage.getProjects();
    this.selectedProject = selectedProject || this.projects[0];
    this.rootNode = null;
    this.updateListeners = [];
    this.expanded = false;

    this.selectedProjectNode = null;
  }

  ensureCollapsed() {
    if (this.expanded) {
      this.rootNode.dispatchEvent(new CustomEvent("selector-clicked"));
      this.expanded = false;
      this.selectedProjectNode.classList.remove("__expanded");
    }
  }

  updateProjectList() {
    this.projects = projectStorage.getProjects();
  }

  updateSelectedProject(project) {
    this.selectedProject = project;
    this.rootNode.style.setProperty("--project-color", project.color);
    this.selectedProjectNode.textContent = project.name;
  }

  onSelectedProjectChange(fn) {
    this.updateListeners.push(fn);
  }

  attachCreateProjectInput(parent) {
    const container = document.createElement("div");
    const inputProjectName = document.createElement("input");
    const btnProjectAdd = document.createElement("button");

    container.classList.add("_option", "_option-add", "__hori-padding");

    inputProjectName.placeholder = "Create a new project";
    inputProjectName.classList.add("_option-add-input");

    btnProjectAdd.classList.add("_option-add-button");
    btnProjectAdd.addEventListener("click", () => {
      const projectName = inputProjectName.value;
      if (!projectName) {
        alert("You need a project name");
        return;
      }

      if (projectStorage.doesProjectExist(projectName)) {
        alert("Another project already uses this name");
        return;
      }

      const project = projectStorage.createNewProject(projectName, "red");

      inputProjectName.value = "";
      document.dispatchEvent(new CustomEvent("project-created", {
        detail: {
          project
        }
      }));
    })

    container.append(inputProjectName, btnProjectAdd);
    parent.append(container);
  }

  attachProjectOptions(parent) {
    const container = document.createElement("div");
    const optListContainer = document.createElement("div");
    container.classList.add("_option-list");

    const generateOptions = () => {
      const options = [];

      this.projects.forEach(p => {
        const optContainer = document.createElement("div");
        const optName = document.createElement("p");

        optName.textContent = p.name;
        optContainer.style.setProperty("--project-color", p.color);
        optContainer.classList.add("_option", "_project-option", "__hori-padding");

        optContainer.addEventListener("click", () => {
          this.selectedProject = p;
          this.updateListeners.forEach(fn => fn(p));
          this.updateSelectedProject(p);
          this.ensureCollapsed();
        })

        optContainer.append(optName);
        options.push(optContainer);
      })

      return options;
    }

    const options = generateOptions();
    optListContainer.append(...options);
    container.append(optListContainer);

    this.rootNode.addEventListener("selector-clicked", () => {
      if (this.expanded) {
        this.expanded = false;
        parent.removeChild(container);
      } else {
        this.expanded = true;
        parent.append(container);
      }
    })

    document.addEventListener("project-created", () => {
      this.updateProjectList();
      const newOptions = generateOptions();
      optListContainer.replaceChildren(...newOptions);
    });

    this.attachCreateProjectInput(container);
  }

  attachProjectDisplay(parent) {
    const pSelectedProject = document.createElement("p");
    this.selectedProjectNode = pSelectedProject;

    pSelectedProject.textContent = this.selectedProject.name;
    pSelectedProject.classList.add("_selected-project-name", "__hori-padding");
    pSelectedProject.addEventListener("click", () => {
      this.rootNode.dispatchEvent(new CustomEvent("selector-clicked"));
      pSelectedProject.classList.toggle("__expanded");
    })

    this.attachProjectOptions(parent);
    parent.append(pSelectedProject);
  }

  display(parent) {
    const container = document.createElement("div");

    container.classList.add("project-selector");

    this.rootNode = container;
    this.rootNode.addEventListener("selector-clicked", () => {
      container.classList.toggle("__expanded")
    });

    document.addEventListener("click", (e) => {
      if (!container.contains(e.target))
        this.ensureCollapsed();
    })

    this.attachProjectDisplay(container);

    parent.append(container);
  }
}

export class DOMTodoEntryMaker {
  constructor(domEntryList) {
    this.inpTitle;
    this.inpDesc;
    this.inpDate;
    this.domEntryList = domEntryList;
    this.projectSelector = new DOMProjectSelector();
    this.selectedProject = null;
  }

  createTitleInput() {
    const inpTitle = document.createElement("input");
    const divTitle = document.createElement("div");

    this.inpTitle = inpTitle;
    inpTitle.placeholder = "Title";
    divTitle.classList.add("title-inp");
    divTitle.append(inpTitle);
    return divTitle;
  }

  createDescInput() {
    const inpDesc = document.createElement("input");
    const divDesc = document.createElement("div");

    this.inpDesc = inpDesc;
    inpDesc.placeholder = "Description";
    divDesc.classList.add("desc-inp");
    divDesc.append(inpDesc);
    return divDesc;
  }

  createDueDateInput() {
    const labelDate = document.createElement("label");
    const inpDate = document.createElement("input");
    const divDate = document.createElement("div");

    this.inpDate = inpDate;
    inpDate.type = "date";
    inpDate.min = moment().format('yyyy-MM-DD');
    labelDate.textContent = "Due: ";
    divDate.append(labelDate, inpDate);
    divDate.classList.add("duedate-inp", "add-prop");
    toggleAddPropFill(divDate, inpDate);

    return divDate;
  }

  createTodoInputs() {
    const titleInputs = this.createTitleInput();
    const descInputs = this.createDescInput();
    const dueDateInputs = this.createDueDateInput();
    const divInputs = document.createElement("div");

    divInputs.classList.add("todo-inps");
    divInputs.append(titleInputs, descInputs, dueDateInputs);
    return divInputs;
  }

  createSubmit() {
    const btnSubmit = document.createElement("button");
    btnSubmit.textContent = "Submit";
    btnSubmit.classList.add("submit-inp");
    btnSubmit.addEventListener("click", (e) => {
      const title = this.inpTitle.value;
      const desc = this.inpDesc.value;
      const dueDate = this.inpDate.value;
      const id = crypto.randomUUID();

      if (!title) {
        alert("Title is required.");
        return;
      }

      const entry = new TodoEntry({ title, desc, dueDate });
      const project = this.projectSelector.selectedProject;

      projectStorage.storeEntryToProject(project.name, id, entry);
      this.domEntryList.addEntryToList(entry, id, project);

      this.projectSelector.ensureCollapsed();
      this.resetInputs();
    })
    return btnSubmit;
  }

  resetInputs() {
    this.inpTitle.value = "";
    this.inpDesc.value = "";
    this.inpDate.value = null;
    this.inpDate.dispatchEvent(new InputEvent("input"));
  }

  display(parent) {
    const submit = this.createSubmit();
    const divMaker = document.createElement("div");
    const divTodoInps = this.createTodoInputs();

    divMaker.classList.add("entrymaker");

    divMaker.style.setProperty("--project-color", this.projectSelector.selectedProject.color);
    this.projectSelector.onSelectedProjectChange(selectedProject => {
      divMaker.style.setProperty("--project-color", selectedProject.color);
    })

    this.projectSelector.display(divMaker);
    divMaker.append(divTodoInps, submit);
    parent.append(divMaker);
  }
}
