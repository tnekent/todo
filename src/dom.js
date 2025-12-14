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

function styleAddPropWhenNotEmpty(input, el) {
  const className = "add-prop--set";
  input.addEventListener("input", () => {
    const hasInput = input.value !== "";
    if (hasInput) {
      el.classList.add(className);
    } else {
      el.classList.remove(className);
    }
  })
}

class DOMTodoEntry {
  constructor(entry, id) {
    this.entry = entry;
    this.id = id;
    this.domEntry;
    this.editInputs = {
      title: null,
      desc: null,
      dueDate: null
    }
    entryStorage.storeEntry(entry, id);
  }

  createTitle() {
    const divTitle = document.createElement("div");
    const pTitle = document.createElement("p");
    const inputTitle = document.createElement("input");
    pTitle.classList.add("entry-prop-title");
    pTitle.textContent = this.entry.title;
    inputTitle.classList.add("entry-prop-title");
    inputTitle.placeholder = "Title";
    this.editInputs.title = inputTitle;

    this.domEntry.addEventListener("todo-edit", () => {
      divTitle.replaceChild(inputTitle, pTitle)
      inputTitle.value = this.entry.title;
    });
    this.domEntry.addEventListener("update", () => {
      divTitle.replaceChild(pTitle, inputTitle)
      pTitle.textContent = inputTitle.value;
    })
    divTitle.append(pTitle);
    return divTitle;
  }

  createDesc() {
    const divDesc = document.createElement("div");
    const pDesc = document.createElement("p");
    const inputDesc = document.createElement("input");
    pDesc.classList.add("entry-prop-desc");
    pDesc.textContent = this.entry.desc;
    inputDesc.classList.add("entry-prop-desc");
    inputDesc.placeholder + "Description";
    this.editInputs.desc = inputDesc;

    this.domEntry.addEventListener("todo-edit", () => {
      divDesc.replaceChild(inputDesc, pDesc);
      inputDesc.value = this.entry.desc;
    })
    this.domEntry.addEventListener("update", () => {
      divDesc.replaceChild(pDesc, inputDesc);
      pDesc.textContent = inputDesc.value;
    })
    divDesc.append(pDesc);
    return divDesc;
  }

  createDueDate() {
    const divDueDate = document.createElement("div");

    const pDueDate = this.createDueDateInfo();
    const inpDueDate = this.createDueDateInput();

    this.domEntry.addEventListener("todo-edit", () => {
      if (this.entry.dueDate) {
        divDueDate.replaceChild(inpDueDate, pDueDate);
      } else {
        divDueDate.append(inpDueDate);
      }
    })
    this.domEntry.addEventListener("update", () => {
      if (this.entry.dueDate) {
        pDueDate.setDueDateInfo();
        divDueDate.replaceChild(pDueDate, inpDueDate);
      } else {
        divDueDate.removeChild(inpDueDate);
      }
    })

    if (this.entry.dueDate) {
      divDueDate.append(pDueDate);
    }

    return divDueDate;
  }

  createDueDateInfo() {
    const pDueDate = document.createElement("p");

    pDueDate.setDueDateInfo = () => {
      pDueDate.textContent = moment(this.entry.dueDate).format("MMMM D, YYYY");
    }


    if (this.entry.dueDate) {
      pDueDate.setDueDateInfo();
    }
    pDueDate.classList.add("entry-prop-date", "add-prop", "add-prop--set");
    return pDueDate;
  }

  createDueDateInput() {
    const labelDate = document.createElement("label");
    const inpDate = document.createElement("input");
    const divDate = document.createElement("div");

    this.editInputs.dueDate = inpDate;
    inpDate.type = "date";
    inpDate.min = moment().format('yyyy-MM-DD');
    labelDate.textContent = "Due: ";
    divDate.append(labelDate, inpDate);
    divDate.classList.add("duedate-inp", "add-prop");
    styleAddPropWhenNotEmpty(inpDate, divDate);

    this.domEntry.addEventListener("todo-edit", () => {
      if (this.entry.dueDate) {
        inpDate.value = moment(this.entry.dueDate).format("yyyy-MM-DD");
      }
    })

    divDate.getInputValue = () => inpDate.value;
    return divDate;
  }

  createTextProperties() {
    const title = this.createTitle();
    const desc = this.createDesc();
    const divTextProps = document.createElement("div");

    divTextProps.classList.add("entry-text-props");
    divTextProps.append(title, desc);
    return divTextProps;
  }

  createProperties() {
    const dueDate = this.createDueDate();
    const divTextProps = this.createTextProperties();
    const divProps = document.createElement("div");

    divProps.classList.add("entry-props");
    divProps.append(divTextProps);
    if (dueDate) {
      divProps.append(dueDate);
    }
    return divProps;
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
        if (!this.editInputs.title.value) {
          alert("Title is required.");
          return;
        }
        entryStorage.changeEntryData(this.id, {
          title: this.editInputs.title.value,
          desc: this.editInputs.desc.value,
          dueDate: this.editInputs.dueDate.value,
        })
        this.domEntry.dispatchEvent(new CustomEvent("update"));
        isEditing = false;
      } else {
        this.domEntry.dispatchEvent(new CustomEvent("todo-edit"));
        isEditing = true;
      }
      btnEdit.classList.toggle("entry-edit-confirm");
    });
    return btnEdit;
  }

  createActionButtons() {
    const btnDelete = this.createDeleteButton();
    const btnEdit = this.createEditButton();
    const divActBtns = document.createElement("div");

    divActBtns.classList.add("entry-actions");
    this.domEntry.addEventListener("todo-edit", function () {
    })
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
    const doneToggle = this.createDoneToggle();
    const divEntry = document.createElement("div");

    this.domEntry = divEntry;
    divEntry.classList.add("entry");
    divEntry.dataset.entryId = this.id;
    divEntry.append(doneToggle, this.createProperties(), this.createActionButtons());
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
    styleAddPropWhenNotEmpty(inpDate, divDate);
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
