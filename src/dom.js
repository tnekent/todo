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

class DOMTodoEntry {
  constructor(entry, id) {
    this.entry = entry;
    this.id = id;
    this.domEntry;
    entryStorage.storeEntry(entry, id);
  }

  createTitle() {
    const pTitle = document.createElement("p");
    pTitle.classList.add("entry-prop-title");
    pTitle.textContent = this.entry.title;
    return pTitle;
  }

  createDesc() {
    const pDesc = document.createElement("p");
    pDesc.classList.add("entry-prop-desc");
    pDesc.textContent = this.entry.desc;
    return pDesc;
  }

  createDueDate() {
    if (!this.entry.dueDate) {
      return null;
    }
    console.log(this.entry.dueDate);
    const pDueDate = document.createElement("p");
    const formattedDate = this.entry.dueDate.toLocaleString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    pDueDate.textContent = formattedDate;
    pDueDate.classList.add("entry-prop-date");
    return pDueDate;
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

  createActionButtons() {
    const btnDelete = this.createDeleteButton();
    const divActBtns = document.createElement("div");

    divActBtns.classList.add("entry-actions");
    divActBtns.append(btnDelete);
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

  styleAddPropWhenNotEmpty(input, el) {
    const className = "addprop--colorize";
    input.addEventListener("input", () => {
      const hasInput = input.value !== "";
      console.log(input.value);
      if (hasInput) {
        el.classList.add(className);
      } else {
        el.classList.remove(className);
      }
    })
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
    divDate.classList.add("duedate-inp", "addprop-inps");
    this.styleAddPropWhenNotEmpty(inpDate, divDate);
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
