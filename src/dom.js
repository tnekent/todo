import { TodoEntryList } from "./todo";
import moment from "moment";

const entryStorage = (function () {
  const savedIDs = new Set();
  const refresh = () => {
    localStorage.setItem("entry-IDs", JSON.stringify(Array.from(savedIDs)));
  }
  const storeEntry = (entry, id) => {
    const entryJSON = entry.toJSONString();
    const key = "entry-" + id.toString();
    savedIDs.add(id);
    localStorage.setItem(key, entryJSON);
    refresh();
  };
  const changeEntryData = (id, data) => {
    const newEntry = TodoEntryList.changeEntry(id, data);
    const entryJSON = newEntry.toJSONString();
    const key = "entry-" + id.toString();
    localStorage.setItem(key, entryJSON);
  };
  const removeEntry = (id) => {
    const key = "entry-" + id.toString();
    savedIDs.delete(id);
    localStorage.removeItem(key);
    refresh();
  };
  const getSavedEntryMap = () => {
    const idList = JSON.parse(localStorage.getItem("entry-IDs"));
    for (const id of idList) {
      const entryJSON = localStorage.getItem("entry-" + id);
      const data = JSON.parse(entryJSON);
      TodoEntryList.addNewEntry(id, data);
    }
    return TodoEntryList.entries;
  };
  return {
    storeEntry,
    removeEntry,
    changeEntryData,
    getSavedEntryMap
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
  constructor() {
    this.updateFuns = [];
    this.inputTitle = null;
    this.inputDesc = null;
    this.inputDueDate = null;
  }

  updateInfo(data) {
    this.updateFuns.forEach(f => f(data));
  }

  areInputsValid() {
    return this.inputTitle.value.trim() !== "";
  }

  confirmInputs(id) {
    const newEntryData = {
      title: this.inputTitle.value.trim(),
      desc: this.inputDesc.value.trim(),
      dueDate: this.inputDueDate.value && moment(this.inputDueDate.value)
    };
    entryStorage.changeEntryData(id, newEntryData);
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

    this.attachTextInputs(container);
    this.attachDueDateInput(container);

    return container;
  }
}

class DOMTodoEntry {
  constructor(entry, id) {
    this.entry = entry;
    this.id = id;
    this.domEntry;
    this.validEdit = false;
    entryStorage.storeEntry(entry, id);
  }

  createBody() {
    const bodyInfo = new DOMTodoEntryBodyInfo(this.entry, this.id);
    const bodyEdit = new DOMTodoEntryBodyEdit();
    const bodyInfoNode = bodyInfo.generate();
    const bodyEditNode = bodyEdit.generate();

    bodyInfo.updateInfo(this.entry);

    this.domEntry.addEventListener("edit-start", () => {
      this.domEntry.replaceChild(bodyEditNode, bodyInfoNode);
      bodyEdit.updateInfo(this.entry);
    });
    this.domEntry.addEventListener("edit-confirm", () => {
      if (bodyEdit.areInputsValid()) {
        this.validEdit = true;
        bodyEdit.confirmInputs(this.id);
        this.domEntry.replaceChild(bodyInfoNode, bodyEditNode);
        bodyInfo.updateInfo(this.entry);
        this.domEntry.dispatchEvent(new CustomEvent("edit-synced"));
      } else {
        this.validEdit = false;
        alert("Title is required.");
        return;
      }
    });

    return bodyInfoNode;
  }

  createDeleteButton() {
    const btnDelete = document.createElement("button");

    btnDelete.addEventListener("click", () => {
      this.domEntry.remove();
      TodoEntryList.removeEntry(this.id);
      entryStorage.removeEntry(this.id);
    });
    btnDelete.classList.add("entry-delete", "entry-action");
    return btnDelete;
  }

  createEditButton() {
    const btnEdit = document.createElement("button");
    let isEditing = false;

    btnEdit.classList.add("entry-action", "entry-edit");
    btnEdit.addEventListener("click", () => {
      if (isEditing) {
        this.domEntry.dispatchEvent(new CustomEvent("edit-confirm"));
      } else {
        this.domEntry.dispatchEvent(new CustomEvent("edit-start"));
      }
      if (!isEditing || this.validEdit) {
        btnEdit.classList.toggle("entry-edit-confirm");
        isEditing = !isEditing;
      }
    });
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
      entryStorage.changeEntryData(this.id, { done: chkDone.checked });
    })
    chkDone.classList.add("done-toggle", "entry-action");
    return chkDone;
  }

  display(parent) {
    const divEntry = document.createElement("div");

    this.domEntry = divEntry;
    divEntry.classList.add("entry");
    divEntry.dataset.entryId = this.id;
    divEntry.append(this.createDoneToggle(), this.createBody(), this.createActionButtons());
    parent.append(divEntry);
  }
}

export class DOMTodoEntryList {
  constructor() {
    this.divList = document.createElement("div");
  }

  addEntryToDOM(entry, id) {
    const domEntry = new DOMTodoEntry(entry, id);
    domEntry.display(this.divList);
  }

  showStoredEntries() {
    const entryMap = entryStorage.getSavedEntryMap();
    for (const [id, entry] of entryMap) {
      this.addEntryToDOM(entry, id);
    }
  }

  display(parent) {
    this.showStoredEntries();
    this.divList.classList.add("entries-list");
    parent.append(this.divList);
  }
}

export class DOMTodoEntryMaker {
  constructor(domEntryList) {
    this.inpTitle;
    this.inpDesc;
    this.inpDate;
    this.domEntryList = domEntryList;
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
        alert("Title and description are required.");
        return;
      }

      const entry = TodoEntryList.addNewEntry(id, { title, desc, dueDate });
      this.domEntryList.addEntryToDOM(entry, id);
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
    divMaker.append(divTodoInps, submit);
    parent.append(divMaker);
  }
}
