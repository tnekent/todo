import { DOMTodoEntryList, DOMTodoEntryMaker } from "./dom";
import { TodoEntryList } from "./todo";
import "./reset.css";
import "./todo.css";

const domEntryList = new DOMTodoEntryList();
const entrymaker = new DOMTodoEntryMaker(domEntryList);
entrymaker.display(document.body);

const entry = TodoEntryList.addNewEntry(crypto.randomUUID(), "buy food", "no sweets", new Date());
const entry2 = TodoEntryList.addNewEntry(crypto.randomUUID(), "sleep", "", new Date(2026, 7, 20));
domEntryList.addEntryToDOM(entry);
domEntryList.addEntryToDOM(entry2);
domEntryList.display(document.body);
