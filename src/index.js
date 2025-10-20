import { DOMTodoEntryList, DOMTodoEntryMaker } from "./dom";
import { TodoEntryList } from "./todo";
import "./reset.css";
import "./todo.css";

const domEntryList = new DOMTodoEntryList();
const entrymaker = new DOMTodoEntryMaker(domEntryList);
entrymaker.display(document.body);

const id1 = crypto.randomUUID();
const id2 = crypto.randomUUID();
const entry = TodoEntryList.addNewEntry(id1, "buy food", "no sweets", new Date());
const entry2 = TodoEntryList.addNewEntry(id2, "sleep", "", new Date(2026, 7, 20));
domEntryList.addEntryToDOM(entry, id1);
domEntryList.addEntryToDOM(entry2, id2);
domEntryList.display(document.body);
